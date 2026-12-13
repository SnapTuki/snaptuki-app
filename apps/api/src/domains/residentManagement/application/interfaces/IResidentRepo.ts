import { Resident, MobilityLevel } from '../../domain/entities/Resident';
import type { ResidentDTO } from '../dtos/ResidentDTO';

export type ResidentChange = 'identity' | 'placement' | 'discharge' | 'allergy' | 'medication' | 'contacts';

export interface IResidentRepo {
  getById(id: string): Promise<Resident | null>;
  list(params?: { search?: string | null; mobilityLevel?: MobilityLevel | null }): Promise<ResidentDTO[]>;
  save(resident: Resident, change?: ResidentChange): Promise<void>;
}
