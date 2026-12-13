import { ICareTaskRepository } from "../interfaces/ICareTaskRepository";


export class AssignCareTask {
  constructor(
    private readonly careTaskRepository: ICareTaskRepository,
  ) {}

  async execute(
    command: {caregiverId: string, careTaskId: string},
  ) {
    const careTask = await this.careTaskRepository.findById(
      command.careTaskId,
    );

    if (!careTask) {
      throw new Error("CareTask not found");
    }

    careTask.assignToCaregiver(command.caregiverId);
    return this.careTaskRepository.save(careTask);
  }
}
