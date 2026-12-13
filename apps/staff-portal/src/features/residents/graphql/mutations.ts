import { gql, type TypedDocumentNode } from '@apollo/client';
import type { Contact } from './queries';

type Result<Key extends string> = Record<Key, { residentId: string }>;
type Identity = { firstName: string; lastName: string; birthDate: string; gender: string };
type Placement = { room: string; mobilityLevel: string };
type WithId<T> = { input: T & { residentId: string } };

export const REGISTER_RESIDENT: TypedDocumentNode<Result<'registerResident'>, { input: Identity & Placement & { ssn: string } }> = gql`
  mutation RegisterResident($input: RegisterResidentInput!) { registerResident(input: $input) { residentId } }`;
export const UPDATE_RESIDENT_IDENTITY: TypedDocumentNode<Result<'updateResidentIdentity'>, WithId<Identity>> = gql`
  mutation UpdateResidentIdentity($input: UpdateResidentIdentityInput!) { updateResidentIdentity(input: $input) { residentId } }`;
export const UPDATE_PLACEMENT: TypedDocumentNode<Result<'updateResidentPlacement'>, WithId<Placement>> = gql`
  mutation UpdatePlacement($input: UpdateResidentPlacementInput!) { updateResidentPlacement(input: $input) { residentId } }`;
export const DISCHARGE_RESIDENT: TypedDocumentNode<Result<'dischargeResident'>, { id: string }> = gql`
  mutation DischargeResident($id: String!) { dischargeResident(id: $id) { residentId } }`;
export const ADD_ALLERGY: TypedDocumentNode<Result<'addResidentAllergy'>, WithId<{ name: string; reaction: string; severity: string; notes: string }>> = gql`
  mutation AddResidentAllergy($input: AddResidentAllergyInput!) { addResidentAllergy(input: $input) { residentId } }`;
export const ADD_MEDICATION: TypedDocumentNode<Result<'addResidentMedication'>, WithId<{ name: string; dosage: string; frequency: string; startDate: string; endDate: string | null; prescribedBy: string }>> = gql`
  mutation AddResidentMedication($input: AddResidentMedicationInput!) { addResidentMedication(input: $input) { residentId } }`;
export const UPDATE_CONTACTS: TypedDocumentNode<Result<'updateEmergencyContacts'>, { residentId: string; expectedUpdatedAt: string; contacts: (Omit<Contact, 'id'> & { id?: string })[] }> = gql`
  mutation UpdateEmergencyContacts($residentId: String!, $contacts: [EmergencyContactInput!]!, $expectedUpdatedAt: String!) {
    updateEmergencyContacts(residentId: $residentId, contacts: $contacts, expectedUpdatedAt: $expectedUpdatedAt) { residentId }
  }`;
