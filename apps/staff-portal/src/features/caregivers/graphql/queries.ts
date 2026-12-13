import { gql, type TypedDocumentNode } from '@apollo/client';

export interface CaregiverProfile {
  id: string; firstName: string; lastName: string; email: string; phone: string | null; role: string;
  employmentType: string; hireDate: string; birthDate: string | null; active: boolean;
  certifications: { id: string; name: string; issuer: string; validFrom: string; validTo: string | null }[];
}
const fields = gql`fragment StaffProfileFields on StaffType {
  id firstName lastName email phone role active employmentType hireDate birthDate
  certifications { id name issuer validFrom validTo }
}`;
export const GET_CAREGIVERS: TypedDocumentNode<{ caregiverList: CaregiverProfile[] }> = gql`
  query CaregiverList { caregiverList { ...StaffProfileFields } } ${fields}`;
export const GET_CAREGIVER_PROFILE: TypedDocumentNode<{ caregiverById: CaregiverProfile | null }, { id: string }> = gql`
  query GetCaregiverProfile($id: String!) { caregiverById(id: $id) { ...StaffProfileFields } } ${fields}`;
