// src/domains/caregiverManagement/application/interfaces/ICaregiverRepo.ts
import { Staff } from "../../domain/entities/Staff";

export interface IStaffRepo {
  getById(id: string): Promise<Staff | null>;
  getByEmail(email: string): Promise<Staff | null>;
  create(caregiver: Staff): Promise<void>;
  save(caregiver: Staff): Promise<void>;
}
