import { gql, type TypedDocumentNode } from '@apollo/client';

export interface NewCaregiver {
  firstName: string; lastName: string; email: string; password: string; phone: string;
  role: string; employmentType: string; hireDate: string; birthDate: string;
}
export const ONBOARD_CAREGIVER: TypedDocumentNode<{ onboardCaregiver: { id: string } }, { input: NewCaregiver }> = gql`
  mutation OnboardCaregiver($input: OnboardCaregiverInput!) { onboardCaregiver(input: $input) { id } }`;
export const SAVE_CONTACT: TypedDocumentNode<{ updateCaregiverContact: { id: string; phone: string } }, { input: { id: string; phone: string } }> = gql`
  mutation UpdateCaregiverContact($input: UpdateCaregiverContactInputGql!) { updateCaregiverContact(input: $input) { id phone } }`;
export const SET_ACTIVE: TypedDocumentNode<{ setCaregiverActive: boolean }, { id: string; active: boolean }> = gql`
  mutation SetCaregiverActive($id: String!, $active: Boolean!) { setCaregiverActive(id: $id, active: $active) }`;
