import { gql, type TypedDocumentNode } from '@apollo/client';

export interface ResidentRow {
  residentId: string; mrn: string; firstName: string; lastName: string; birthDate: string;
  gender: string; mobilityLevel: string; room: string | null; status: 'Active' | 'Discharged';
}
export interface Contact { id: string; name: string; relation: string; phone: string; email: string | null }
export interface ResidentProfile extends ResidentRow {
  updatedAt: string;
  contacts: Contact[];
  allergies: { id: string; name: string; severity: string; reaction: string; notes: string | null }[];
  medications: { id: string; name: string; dosage: string; frequency: string; startDate: string; endDate: string | null; prescribedBy: string | null }[];
}

export const GET_RESIDENTS: TypedDocumentNode<{ residentList: ResidentRow[] }> = gql`
  query ResidentList {
    residentList { residentId mrn firstName lastName birthDate gender mobilityLevel room status }
  }`;
export const GET_RESIDENT_BY_ID: TypedDocumentNode<{ getResidentById: ResidentProfile | null }, { residentId: string }> = gql`
  query GetResidentById($residentId: String!) {
    getResidentById(residentId: $residentId) {
      residentId mrn firstName lastName birthDate gender mobilityLevel room status
      updatedAt
      allergies { id name severity reaction notes }
      medications { id name dosage frequency startDate endDate prescribedBy }
      contacts { id name relation phone email }
    }
  }`;
