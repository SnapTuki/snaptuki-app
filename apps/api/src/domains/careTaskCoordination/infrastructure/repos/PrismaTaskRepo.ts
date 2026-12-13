// src/domains/taskManagement/infrastructure/repos/PrismaTaskRepo.ts

import { CareTaskAction, ICareTaskRepository, SavedCareTask } from "../../application/interfaces/ICareTaskRepository";
import { CareTask, staleCareTaskMessage } from "../../domain/entities/CareTask";
import { CareTaskStatuses } from "../../domain/types/CareTaskStatus";
import { Prisma, PrismaClient } from "../../../../generated/prisma";
import { CareTaskMapper } from "../mappers/CareTaskMapper";
import {CareTaskDetailsDTO, CareTaskPriorityDto, CareTaskStatusDto} from "../../application/dtos/CareTaskDetailsDto";
import { CareTaskListItemDto } from "../../application/dtos/CareTaskListItemDto";

export class PrismaCareTaskRepository implements ICareTaskRepository {

  constructor(private readonly prisma: PrismaClient, private readonly scope?: {
    userId: string; agencyId: number; coordinator: boolean;
  }) {}

  private get access(): Prisma.CareTaskWhereInput {
    if (!this.scope) throw new Error("Authentication required.");
    return {
      resident: { agencyId: this.scope.agencyId },
      assignedStaffId: this.scope.coordinator ? undefined : this.scope.userId,
    };
  }

  async listAssignmentResidents() {
    if (!this.scope?.coordinator) throw new Error("Care coordinator permission required.");
    return this.prisma.resident.findMany({
      where: { agencyId: this.scope.agencyId },
      select: { residentId: true, firstName: true, lastName: true },
    });
  }

  async listAssignmentCaregivers(search: string) {
    if (!this.scope?.coordinator) throw new Error("Care coordinator permission required.");
    const users = await this.prisma.user.findMany({
      where: { agencyId: this.scope.agencyId, active: true }, select: { userId: true },
    });
    return this.prisma.staff.findMany({
      where: {
        id: { in: users.map(user => user.userId) },
        OR: [{ firstName: { contains: search, mode: 'insensitive' } }, { lastName: { contains: search, mode: 'insensitive' } }],
      },
      select: { id: true, firstName: true, lastName: true },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });
  }

  async save(task: CareTask, action?: CareTaskAction): Promise<SavedCareTask> {
    const next = CareTaskMapper.toPersistence(task);
    const scope = this.scope;
    if (!scope) throw new Error("Authentication required.");
    if (!next.assignedToCaregiverId) throw new Error("Select a caregiver.");
    const assignedStaffId = next.assignedToCaregiverId;
    const fields = {
      title: next.title, description: next.description, priority: next.priority,
      status: next.status, assignedStaffId, dueAt: next.dueTime,
      completionNote: next.completionNote,
    };

    return this.prisma.$transaction(async tx => {
      if ((next.version === undefined || action) && !scope.coordinator) {
        throw new Error("Care coordinator permission required.");
      }
      const where = { id: next.id, ...this.access };
      if (next.version !== undefined) {
        // Serialize competing writers before testing the deadline and the editor's version.
        await tx.$queryRaw`SELECT id FROM care_tasks WHERE id = ${next.id} FOR UPDATE`;
      }
      const current = next.version === undefined ? null : await tx.careTask.findFirst({ where });
      if (next.version !== undefined && (!current || current.version !== next.version)) {
        throw new Error(staleCareTaskMessage);
      }
      if (!current) {
        const resident = await tx.resident.findFirst({
          where: { residentId: next.residentId, agencyId: scope.agencyId }, select: { residentId: true },
        });
        if (!resident) throw new Error("Resident unavailable.");
      }
      if (!current || current.assignedStaffId !== assignedStaffId || action) {
        const caregiver = await tx.user.findFirst({
          where: { userId: assignedStaffId, active: true, agencyId: scope.agencyId },
          select: { userId: true },
        });
        if (!caregiver) throw new Error("Select a caregiver from this care team.");
      }
      if (action) {
        const [clock] = await tx.$queryRaw<{ now: Date }[]>`SELECT clock_timestamp() AS now`;
        if (current?.completedAt) throw new Error("Completed care tasks cannot be changed.");
        if (next.dueTime <= clock.now) throw new Error("The care task deadline has passed.");
      }
      let changes: Prisma.CareTaskUncheckedUpdateInput = fields;
      if (action === "AMENDED") {
        changes = { title: next.title, description: next.description, priority: next.priority };
      } else if (action === "REACTIVATED") {
        changes = { assignedStaffId, status: next.status };
      }
      const saved = current
        ? await tx.careTask.update({
            where: { ...this.access, id: current.id, version: current.version },
            data: { ...changes, version: { increment: 1 } },
          })
        : await tx.careTask.create({ data: { id: next.id, residentId: next.residentId, ...fields } });

      if (action && current) {
        const history = (record: typeof saved) => ({
          title: record.title, description: record.description, priority: record.priority,
          status: record.status, caregiverId: record.assignedStaffId,
        });
        await tx.careTaskChange.create({ data: {
          taskId: saved.id, version: saved.version, actorId: scope.userId, action,
          before: history(current), after: history(saved),
        } });
      }
      return { ...saved, assignedCaregiverId: assignedStaffId, dueTime: saved.dueAt };
    });
  }

  async findById(careTaskId: string): Promise<CareTask | null> {
    const record = await this.prisma.careTask.findFirst({ where: { id: careTaskId, ...this.access } });
    return record ? CareTaskMapper.toDomain(record) : null;
  }

  async findTodayCareTasks(params: { date: Date; }): Promise<CareTaskListItemDto[]> {
    const startOfDay = new Date(params.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);

    const careTaskRecords = await this.prisma.careTask.findMany({
      where: {
        ...this.access,
        dueAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        assignedStaff: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        resident: {
          select: {
            residentId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return careTaskRecords.map((record) => ({
      id: record.id,
      title: record.title,
      dueTime: record.dueAt,
      priority: record.priority,
      status: record.status,
      assignedToCaregiver: record.assignedStaff ? {
        id: record.assignedStaff.id,
        firstName: record.assignedStaff.firstName,
        lastName: record.assignedStaff.lastName
      } : null,
      assignedToResident: record.resident ? {
        residentId: record.resident.residentId,
        firstName: record.resident.firstName,
        lastName: record.resident.lastName
      } : null
    }));
  }

  async markOverdueCareTasks(currentTime: Date): Promise<number> {
    const { count } = await this.prisma.careTask.updateMany({
      where: {
        dueAt: { lt: currentTime },
        completedAt: null,
        status: {
          in: [CareTaskStatuses.PLANNED, CareTaskStatuses.ASSIGNED, CareTaskStatuses.NEED_ASSISTANCE],
        },
      },
      data: { status: CareTaskStatuses.OVERDUE, version: { increment: 1 } },
    });
    return count;
  }

  async findTasksEligibleForMissed(): Promise<CareTask[]> {
    const records = await this.prisma.careTask.findMany({
      where: {
        status: {
          in: ["OVERDUE"]
        }
      }
    })

    return records.map(CareTaskMapper.toDomain);
  }

  async findCareTaskDetailsById(careTaskId: string): Promise<CareTaskDetailsDTO | null> {
    const careTaskRecord = await this.prisma.careTask.findFirst({
      where: { id: careTaskId, ...this.access },
      include: {
        assignedStaff: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        resident: {
          select: {
            residentId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!careTaskRecord) {
      return null;
    }

    return {
      id: careTaskRecord.id,
      version: careTaskRecord.version,
      title: careTaskRecord.title,
      description: careTaskRecord.description,
      priority: careTaskRecord.priority as CareTaskPriorityDto,
      status: careTaskRecord.status as CareTaskStatusDto,
      dueTime: careTaskRecord.dueAt,
      assignedToCaregiver: careTaskRecord.assignedStaff ? {
        id: careTaskRecord.assignedStaff.id,
        firstName: careTaskRecord.assignedStaff.firstName,
        lastName: careTaskRecord.assignedStaff.lastName
      } : null,
      assignedToResident: careTaskRecord.resident ? {
        residentId: careTaskRecord.resident.residentId,
        firstName: careTaskRecord.resident.firstName,
        lastName: careTaskRecord.resident.lastName
      } : null,

      completionNote: careTaskRecord.completionNote
    };
  }


}
