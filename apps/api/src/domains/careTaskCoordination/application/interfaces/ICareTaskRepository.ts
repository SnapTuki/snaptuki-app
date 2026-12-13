import { CareTask } from '../../domain/entities/CareTask';
import { CareTaskDetailsDTO } from '../../application/dtos/CareTaskDetailsDto';
import { CareTaskListItemDto } from '../dtos/CareTaskListItemDto';
export type CareTaskAction = "AMENDED" | "REACTIVATED";
export interface SavedCareTask {
  id: string;
  version: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  residentId: string;
  assignedCaregiverId: string;
  dueTime: Date;
  createdAt: Date;
  completedAt: Date | null;
}

export interface ICareTaskRepository {
  save(careTask: CareTask, action?: CareTaskAction): Promise<SavedCareTask>;

  findById(careTaskId: string): Promise<CareTask | null>;

  findTodayCareTasks(params: { date: Date; }): Promise<CareTaskListItemDto[]>;

  markOverdueCareTasks(currentTime: Date): Promise<number>;

  findTasksEligibleForMissed(currentTime: Date,): Promise<CareTask[]>;

  findCareTaskDetailsById(careTaskId: string): Promise<CareTaskDetailsDTO | null>;
}
