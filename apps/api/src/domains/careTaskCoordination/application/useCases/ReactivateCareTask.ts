import { ICareTaskRepository } from "../interfaces/ICareTaskRepository";

export class ReactivateCareTask {
  constructor(private readonly repo: ICareTaskRepository) {}

  async execute(input: { careTaskId: string; caregiverId: string; expectedVersion: number }) {
    const task = await this.repo.findById(input.careTaskId);
    if (!task) throw new Error("Care task unavailable.");
    task.assertVersion(input.expectedVersion);
    task.reactivate(input.caregiverId);
    return this.repo.save(task, "REACTIVATED");
  }
}
