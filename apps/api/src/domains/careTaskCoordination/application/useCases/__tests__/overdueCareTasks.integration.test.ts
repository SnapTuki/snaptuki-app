import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import prisma from "../../../../../prisma/client";
import { PrismaCareTaskRepository } from "../../../infrastructure/repos/PrismaTaskRepo";
import { FindAndMarkOverdueCareTasks } from "../FindAndMarkOverdueCareTasks";

it("marks only unfinished eligible tasks strictly past due, once", async () => {
  const cutoff = new Date("2000-01-02T00:00:00Z");
  const past = new Date(cutoff.getTime() - 1);
  const future = new Date(cutoff.getTime() + 1);
  const resident = await prisma.resident.create({
    data: {
      firstName: "Test", lastName: "Resident", mrn: randomUUID(), ssn: randomUUID(),
      birthDate: new Date("1950-01-01"), gender: "OTHER", mobilityLevel: "ASSISTED",
      agency: { create: { name: "Scheduler test" } },
    },
  });
  const caregiver = await prisma.staff.create({
    data: { id: randomUUID(), role: "NURSE", email: randomUUID() + "@example.test",
      firstName: "Test", lastName: "Caregiver", phone: "", hireDate: past, employmentType: "FULL_TIME" },
  });
  const cases = [
    { status: "PLANNED", dueAt: past, expected: "OVERDUE" },
    { status: "ASSIGNED", dueAt: past, expected: "OVERDUE" },
    { status: "NEED_ASSISTANCE", dueAt: past, expected: "OVERDUE" },
    { status: "ASSIGNED", dueAt: cutoff, expected: "ASSIGNED" },
    { status: "ASSIGNED", dueAt: future, expected: "ASSIGNED" },
    { status: "ASSIGNED", dueAt: past, completedAt: past, expected: "ASSIGNED" },
    ...["COMPLETED", "CANCELLED", "MISSED", "OVERDUE", "IN_PROGRESS", "UNABLE_TO_COMPLETE"]
      .map(status => ({ status, dueAt: past, expected: status })),
  ].map(task => ({ ...task, id: randomUUID() }));

  try {
    await prisma.careTask.createMany({
      data: cases.map(({ expected, ...task }) => ({
        ...task, assignedStaffId: caregiver.id, title: "Test task", description: "Test instructions",
        residentId: resident.residentId, priority: "NORMAL",
      })),
    });
    const job = new FindAndMarkOverdueCareTasks(new PrismaCareTaskRepository(prisma));
    expect(await job.execute(cutoff)).toBe(3);
    expect(await job.execute(cutoff)).toBe(0);
    const tasks = await prisma.careTask.findMany({ where: { residentId: resident.residentId } });
    expect(Object.fromEntries(tasks.map(task => [task.id, task.status]))).toEqual(
      Object.fromEntries(cases.map(task => [task.id, task.expected])),
    );
  } finally {
    await prisma.careTask.deleteMany({ where: { residentId: resident.residentId } });
    await prisma.staff.delete({ where: { id: caregiver.id } });
    await prisma.resident.delete({ where: { residentId: resident.residentId } });
    await prisma.careHomeAgency.delete({ where: { id: resident.agencyId } });
  }
});
