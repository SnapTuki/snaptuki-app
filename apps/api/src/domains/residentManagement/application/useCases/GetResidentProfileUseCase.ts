import type { IResidentRepo } from '../interfaces/IResidentRepo';
import { ResidentMap } from '../../infrastructure/prisma/mappers/ResidentMap';

export class GetResidentProfileUseCase {
  constructor(private readonly repo: IResidentRepo) {}
  async execute(id: string) {
    const resident = await this.repo.getById(id);
    return resident ? { ...ResidentMap.toDTO(resident), ...resident.clinicalProfile() } : null;
  }
}
