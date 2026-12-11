import { ICareTaskRepository } from '../interfaces/ICareTaskRepository';

export class FindAndMarkOverdueCareTasks {
  constructor(
    private readonly careTaskRepository: ICareTaskRepository,
  ) {}

  execute(currentTime: Date = new Date()): Promise<number> {
    return this.careTaskRepository.markOverdueCareTasks(currentTime);
  }
}
