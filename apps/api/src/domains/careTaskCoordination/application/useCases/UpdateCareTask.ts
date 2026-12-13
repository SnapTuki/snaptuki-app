import { ICareTaskRepository } from "../interfaces/ICareTaskRepository";
import { CareTaskTitle } from "../../domain/valueObjects/CareTaskTitle";
import { CareTaskDescription } from "../../domain/valueObjects/CareTaskDescription";
import { CareTaskPriority } from "../../domain/valueObjects/CareTaskPriority";

export interface UpdateCareTaskCommand {
  careTaskId: string;
  expectedVersion: number;
  title?: string;
  description?: string;
  priority: string;
}

export class UpdateCareTask {
  constructor(private readonly repo: ICareTaskRepository) {}

  async execute(command: UpdateCareTaskCommand) {
    const task = await this.repo.findById(command.careTaskId);
    if (!task) throw new Error("Care task unavailable.");
    task.assertVersion(command.expectedVersion);
    task.amend({
      title: command.title === undefined ? undefined : CareTaskTitle.create(command.title),
      description: command.description === undefined ? undefined : CareTaskDescription.create(command.description),
      priority: CareTaskPriority.create(command.priority),
    });
    return this.repo.save(task, "AMENDED");
  }
}
