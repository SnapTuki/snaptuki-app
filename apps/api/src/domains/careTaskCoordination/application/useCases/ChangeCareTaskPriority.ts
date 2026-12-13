import { UpdateCareTask } from "./UpdateCareTask";
import { ICareTaskRepository } from "../interfaces/ICareTaskRepository";

export class ChangeCareTaskPriority {
  constructor(private readonly repo: ICareTaskRepository) {}

  execute(input: { careTaskId: string; expectedVersion: number; newPriority: string }) {
    return new UpdateCareTask(this.repo).execute({ ...input, priority: input.newPriority });
  }
}
