import type { IResidentRepo } from '../interfaces/IResidentRepo';

export class ListResidentsUseCase {
  constructor(private readonly repo: IResidentRepo) {}
  async execute(params?: Parameters<IResidentRepo['list']>[0]) {
    return { residents: await this.repo.list(params) };
  }
}
