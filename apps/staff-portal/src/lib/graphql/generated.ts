export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** A date-time string at UTC, such as 2007-12-03T10:15:30Z, compliant with the `date-time` format outlined in section 5.6 of the RFC 3339 profile of the ISO 8601 standard for representation of dates and times using the Gregorian calendar. */
  DateTime: { input: unknown; output: unknown; }
};

export type AddResidentAllergyInput = {
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  reaction: Scalars['String']['input'];
  residentId: Scalars['ID']['input'];
  severity: AllergySeverity;
};

export type AddResidentMedicationInput = {
  dosage: Scalars['String']['input'];
  endDate?: InputMaybe<Scalars['DateTime']['input']>;
  frequency: Scalars['String']['input'];
  name: Scalars['String']['input'];
  prescribedBy?: InputMaybe<Scalars['String']['input']>;
  residentId: Scalars['ID']['input'];
  startDate: Scalars['DateTime']['input'];
};

export const AllergySeverity = {
  Mild: 'MILD',
  Moderate: 'MODERATE',
  Severe: 'SEVERE'
} as const;

export type AllergySeverity = typeof AllergySeverity[keyof typeof AllergySeverity];
export type AssignCareTaskInput = {
  careTaskId: Scalars['ID']['input'];
  caregiverId: Scalars['ID']['input'];
};

export type AssignedToCaregiver = {
  __typename?: 'AssignedToCaregiver';
  firstName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  lastName: Scalars['String']['output'];
};

export type AssignedToResident = {
  __typename?: 'AssignedToResident';
  firstName: Scalars['String']['output'];
  lastName: Scalars['String']['output'];
  residentId: Scalars['ID']['output'];
};

export type AuthResultGql = {
  __typename?: 'AuthResultGQL';
  token: Scalars['String']['output'];
  user: User;
};

export type AuthenticateInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type CancelCareTaskInput = {
  careTaskId: Scalars['ID']['input'];
};

export type CareTask = {
  __typename?: 'CareTask';
  assignedCaregiverId?: Maybe<Scalars['ID']['output']>;
  completedAt?: Maybe<Scalars['DateTime']['output']>;
  createdAt: Scalars['DateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  dueTime: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  priority: CareTaskPriority;
  residentId?: Maybe<Scalars['ID']['output']>;
  status: CareTaskStatus;
  title: Scalars['String']['output'];
  version: Scalars['Int']['output'];
};

export type CareTaskDetails = {
  __typename?: 'CareTaskDetails';
  assignedToCaregiver?: Maybe<AssignedToCaregiver>;
  assignedToResident?: Maybe<AssignedToResident>;
  completionNote?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  dueTime: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  priority: CareTaskPriority;
  status: CareTaskStatus;
  title: Scalars['String']['output'];
  version: Scalars['Int']['output'];
};

export type CareTaskListItem = {
  __typename?: 'CareTaskListItem';
  assignedToCaregiver?: Maybe<AssignedToCaregiver>;
  assignedToResident?: Maybe<AssignedToResident>;
  dueTime: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  priority: CareTaskPriority;
  status: CareTaskStatus;
  title: Scalars['String']['output'];
};

/** The priority level of a care task. */
export const CareTaskPriority = {
  Critical: 'CRITICAL',
  High: 'HIGH',
  Low: 'LOW',
  Normal: 'NORMAL'
} as const;

export type CareTaskPriority = typeof CareTaskPriority[keyof typeof CareTaskPriority];
/** The current lifecycle status of a care task. */
export const CareTaskStatus = {
  Assigned: 'ASSIGNED',
  Cancelled: 'CANCELLED',
  Completed: 'COMPLETED',
  InProgress: 'IN_PROGRESS',
  Missed: 'MISSED',
  NeedAssistance: 'NEED_ASSISTANCE',
  Overdue: 'OVERDUE',
  Planned: 'PLANNED',
  UnableToComplete: 'UNABLE_TO_COMPLETE'
} as const;

export type CareTaskStatus = typeof CareTaskStatus[keyof typeof CareTaskStatus];
export type CertificationType = {
  __typename?: 'CertificationType';
  id: Scalars['ID']['output'];
  issuer: Scalars['String']['output'];
  name: Scalars['String']['output'];
  validFrom: Scalars['DateTime']['output'];
  validTo?: Maybe<Scalars['DateTime']['output']>;
};

export type ChangeCareTaskPriorityInput = {
  careTaskId: Scalars['ID']['input'];
  expectedVersion: Scalars['Int']['input'];
  newPriority: CareTaskPriority;
};

export type ChangePasswordInput = {
  newPassword: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
};

export type CompleteCareTaskInput = {
  careTaskId: Scalars['ID']['input'];
  completionNote?: InputMaybe<Scalars['String']['input']>;
};

export type CreateCareTaskInput = {
  caregiverId: Scalars['ID']['input'];
  description: Scalars['String']['input'];
  dueTime: Scalars['String']['input'];
  priority: Scalars['String']['input'];
  residentId: Scalars['ID']['input'];
  status: Scalars['String']['input'];
  title: Scalars['String']['input'];
};

export type EmergencyContactInput = {
  email?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  name: Scalars['String']['input'];
  phone: Scalars['String']['input'];
  relation: Scalars['String']['input'];
};

export const EmploymentType = {
  Contract: 'CONTRACT',
  FullTime: 'FULL_TIME',
  PartTime: 'PART_TIME'
} as const;

export type EmploymentType = typeof EmploymentType[keyof typeof EmploymentType];
export const Gender = {
  Female: 'FEMALE',
  Male: 'MALE',
  Other: 'OTHER',
  Unspecified: 'UNSPECIFIED'
} as const;

export type Gender = typeof Gender[keyof typeof Gender];
export const MobilityLevel = {
  Assisted: 'Assisted',
  Independent: 'Independent',
  Memory: 'Memory'
} as const;

export type MobilityLevel = typeof MobilityLevel[keyof typeof MobilityLevel];
export type Mutation = {
  __typename?: 'Mutation';
  addResidentAllergy: ResidentType;
  addResidentMedication: ResidentType;
  assignCareTask: CareTask;
  authenticateUser: AuthResultGql;
  cancelCareTask: CareTask;
  changeCareTaskPriority: CareTask;
  changePassword: Scalars['Boolean']['output'];
  completeCareTask: CareTask;
  createCareTask: CareTask;
  dischargeResident: ResidentType;
  onboardCaregiver: StaffType;
  reactivateCareTask: CareTask;
  registerCaregiver: StaffType;
  registerResident: ResidentType;
  registerUser: User;
  rescheduleCareTask: CareTask;
  setCaregiverActive: Scalars['Boolean']['output'];
  updateCareTask: CareTask;
  updateCaregiverContact: StaffType;
  updateEmergencyContacts: ResidentType;
  updateResidentIdentity: ResidentType;
  updateResidentPlacement: ResidentType;
};


export type MutationAddResidentAllergyArgs = {
  input: AddResidentAllergyInput;
};


export type MutationAddResidentMedicationArgs = {
  input: AddResidentMedicationInput;
};


export type MutationAssignCareTaskArgs = {
  input: AssignCareTaskInput;
};


export type MutationAuthenticateUserArgs = {
  input: AuthenticateInput;
};


export type MutationCancelCareTaskArgs = {
  input: CancelCareTaskInput;
};


export type MutationChangeCareTaskPriorityArgs = {
  input: ChangeCareTaskPriorityInput;
};


export type MutationChangePasswordArgs = {
  input: ChangePasswordInput;
};


export type MutationCompleteCareTaskArgs = {
  input: CompleteCareTaskInput;
};


export type MutationCreateCareTaskArgs = {
  input: CreateCareTaskInput;
};


export type MutationDischargeResidentArgs = {
  id: Scalars['String']['input'];
};


export type MutationOnboardCaregiverArgs = {
  input: OnboardCaregiverInput;
};


export type MutationReactivateCareTaskArgs = {
  input: ReactivateCareTaskInput;
};


export type MutationRegisterCaregiverArgs = {
  input: RegisterCaregiverInputGql;
};


export type MutationRegisterResidentArgs = {
  input: RegisterResidentInput;
};


export type MutationRegisterUserArgs = {
  input: RegisterUserInput;
};


export type MutationRescheduleCareTaskArgs = {
  input: RescheduleCareTaskInput;
};


export type MutationSetCaregiverActiveArgs = {
  active: Scalars['Boolean']['input'];
  id: Scalars['String']['input'];
};


export type MutationUpdateCareTaskArgs = {
  input: UpdateCareTaskInput;
};


export type MutationUpdateCaregiverContactArgs = {
  input: UpdateCaregiverContactInputGql;
};


export type MutationUpdateEmergencyContactsArgs = {
  contacts: Array<EmergencyContactInput>;
  expectedUpdatedAt?: InputMaybe<Scalars['String']['input']>;
  residentId: Scalars['String']['input'];
};


export type MutationUpdateResidentIdentityArgs = {
  input: UpdateResidentIdentityInput;
};


export type MutationUpdateResidentPlacementArgs = {
  input: UpdateResidentPlacementInput;
};

export type OnboardCaregiverInput = {
  birthDate: Scalars['String']['input'];
  email: Scalars['String']['input'];
  employmentType: EmploymentType;
  firstName: Scalars['String']['input'];
  hireDate: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
  password: Scalars['String']['input'];
  phone: Scalars['String']['input'];
  role: StaffRole;
};

export type Query = {
  __typename?: 'Query';
  careTaskCaregivers: Array<AssignedToCaregiver>;
  careTaskDetails?: Maybe<CareTaskDetails>;
  careTaskResidents: Array<AssignedToResident>;
  caregiverById?: Maybe<StaffType>;
  caregiverList: Array<StaffType>;
  getResidentById?: Maybe<ResidentProfile>;
  me?: Maybe<User>;
  residentList: Array<ResidentType>;
  todayCareTasks: Array<CareTaskListItem>;
  tomorrowCareTasks: Array<CareTaskListItem>;
};


export type QueryCareTaskCaregiversArgs = {
  search: Scalars['String']['input'];
};


export type QueryCareTaskDetailsArgs = {
  careTaskId: Scalars['String']['input'];
};


export type QueryCaregiverByIdArgs = {
  id: Scalars['String']['input'];
};


export type QueryCaregiverListArgs = {
  search?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetResidentByIdArgs = {
  residentId: Scalars['String']['input'];
};

export type ReactivateCareTaskInput = {
  careTaskId: Scalars['ID']['input'];
  caregiverId: Scalars['ID']['input'];
  expectedVersion: Scalars['Int']['input'];
};

export type RegisterCaregiverInputGql = {
  birthDate: Scalars['String']['input'];
  email: Scalars['String']['input'];
  employmentType: EmploymentType;
  firstName: Scalars['String']['input'];
  hireDate: Scalars['String']['input'];
  id: Scalars['ID']['input'];
  lastName: Scalars['String']['input'];
  phone: Scalars['String']['input'];
  role: StaffRole;
};

export type RegisterResidentInput = {
  agencyId?: InputMaybe<Scalars['Int']['input']>;
  birthDate: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  gender: Gender;
  lastName: Scalars['String']['input'];
  mobilityLevel: MobilityLevel;
  room?: InputMaybe<Scalars['String']['input']>;
  ssn: Scalars['String']['input'];
};

export type RegisterUserInput = {
  agencyId?: InputMaybe<Scalars['Float']['input']>;
  email: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
  password: Scalars['String']['input'];
  roles: Array<UserRole>;
};

export type RescheduleCareTaskInput = {
  careTaskId: Scalars['ID']['input'];
  newDueTime: Scalars['DateTime']['input'];
};

export type ResidentAllergy = {
  __typename?: 'ResidentAllergy';
  id: Scalars['String']['output'];
  name: Scalars['String']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  reaction: Scalars['String']['output'];
  severity: Scalars['String']['output'];
};

export type ResidentContact = {
  __typename?: 'ResidentContact';
  email?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  name: Scalars['String']['output'];
  phone: Scalars['String']['output'];
  relation: Scalars['String']['output'];
};

export type ResidentMedication = {
  __typename?: 'ResidentMedication';
  dosage: Scalars['String']['output'];
  endDate?: Maybe<Scalars['DateTime']['output']>;
  frequency: Scalars['String']['output'];
  id: Scalars['String']['output'];
  name: Scalars['String']['output'];
  prescribedBy?: Maybe<Scalars['String']['output']>;
  startDate: Scalars['DateTime']['output'];
};

export type ResidentProfile = {
  __typename?: 'ResidentProfile';
  allergies: Array<ResidentAllergy>;
  birthDate: Scalars['DateTime']['output'];
  contacts: Array<ResidentContact>;
  createdAt: Scalars['DateTime']['output'];
  firstName: Scalars['String']['output'];
  gender: Gender;
  lastName: Scalars['String']['output'];
  medications: Array<ResidentMedication>;
  mobilityLevel: MobilityLevel;
  mrn: Scalars['String']['output'];
  residentId: Scalars['ID']['output'];
  room?: Maybe<Scalars['String']['output']>;
  status: ResidentStatus;
  updatedAt: Scalars['DateTime']['output'];
};

export const ResidentStatus = {
  Active: 'Active',
  Discharged: 'Discharged'
} as const;

export type ResidentStatus = typeof ResidentStatus[keyof typeof ResidentStatus];
export type ResidentType = {
  __typename?: 'ResidentType';
  birthDate: Scalars['DateTime']['output'];
  createdAt: Scalars['DateTime']['output'];
  firstName: Scalars['String']['output'];
  gender: Gender;
  lastName: Scalars['String']['output'];
  mobilityLevel: MobilityLevel;
  mrn: Scalars['String']['output'];
  residentId: Scalars['ID']['output'];
  room?: Maybe<Scalars['String']['output']>;
  status: ResidentStatus;
  updatedAt: Scalars['DateTime']['output'];
};

export const StaffRole = {
  Coordinator: 'COORDINATOR',
  Doctor: 'DOCTOR',
  HeadNurse: 'HEAD_NURSE',
  Manager: 'MANAGER',
  Nurse: 'NURSE',
  PracticalNurse: 'PRACTICAL_NURSE'
} as const;

export type StaffRole = typeof StaffRole[keyof typeof StaffRole];
export type StaffType = {
  __typename?: 'StaffType';
  active: Scalars['Boolean']['output'];
  birthDate?: Maybe<Scalars['DateTime']['output']>;
  certifications: Array<CertificationType>;
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['String']['output'];
  employmentType: EmploymentType;
  firstName: Scalars['String']['output'];
  hireDate: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  lastName: Scalars['String']['output'];
  phone?: Maybe<Scalars['String']['output']>;
  role: StaffRole;
  updatedAt: Scalars['DateTime']['output'];
};

export type UpdateCareTaskInput = {
  description: Scalars['String']['input'];
  expectedVersion: Scalars['Int']['input'];
  id: Scalars['ID']['input'];
  priority: CareTaskPriority;
  title: Scalars['String']['input'];
};

export type UpdateCaregiverContactInputGql = {
  id: Scalars['ID']['input'];
  phone: Scalars['String']['input'];
};

export type UpdateResidentIdentityInput = {
  birthDate?: InputMaybe<Scalars['DateTime']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  gender?: InputMaybe<Gender>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  residentId: Scalars['ID']['input'];
};

export type UpdateResidentPlacementInput = {
  mobilityLevel?: InputMaybe<MobilityLevel>;
  residentId: Scalars['ID']['input'];
  room?: InputMaybe<Scalars['String']['input']>;
};

export type User = {
  __typename?: 'User';
  agencyId: Scalars['Float']['output'];
  roles: Array<UserRole>;
  userId: Scalars['ID']['output'];
};

export const UserRole = {
  Coordinator: 'COORDINATOR',
  Doctor: 'DOCTOR',
  HeadNurse: 'HEAD_NURSE',
  Nurse: 'NURSE',
  PracticalNurse: 'PRACTICAL_NURSE',
  SuperAdmin: 'SUPER_ADMIN'
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];
export type AuthenticateUserMutationVariables = Exact<{
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
}>;


export type AuthenticateUserMutation = { __typename?: 'Mutation', authenticateUser: { __typename?: 'AuthResultGQL', token: string, user: { __typename?: 'User', roles: Array<UserRole>, userId: string, agencyId: number } } };

export type OnboardCaregiverMutationVariables = Exact<{
  input: OnboardCaregiverInput;
}>;


export type OnboardCaregiverMutation = { __typename?: 'Mutation', onboardCaregiver: { __typename?: 'StaffType', id: string } };

export type UpdateCaregiverContactMutationVariables = Exact<{
  input: UpdateCaregiverContactInputGql;
}>;


export type UpdateCaregiverContactMutation = { __typename?: 'Mutation', updateCaregiverContact: { __typename?: 'StaffType', id: string, phone?: string | null } };

export type SetCaregiverActiveMutationVariables = Exact<{
  id: Scalars['String']['input'];
  active: Scalars['Boolean']['input'];
}>;


export type SetCaregiverActiveMutation = { __typename?: 'Mutation', setCaregiverActive: boolean };

export type StaffProfileFieldsFragment = { __typename?: 'StaffType', id: string, firstName: string, lastName: string, email: string, phone?: string | null, role: StaffRole, active: boolean, employmentType: EmploymentType, hireDate: unknown, birthDate?: unknown | null, certifications: Array<{ __typename?: 'CertificationType', id: string, name: string, issuer: string, validFrom: unknown, validTo?: unknown | null }> };

export type CaregiverListQueryVariables = Exact<{ [key: string]: never; }>;


export type CaregiverListQuery = { __typename?: 'Query', caregiverList: Array<{ __typename?: 'StaffType', id: string, firstName: string, lastName: string, email: string, phone?: string | null, role: StaffRole, active: boolean, employmentType: EmploymentType, hireDate: unknown, birthDate?: unknown | null, certifications: Array<{ __typename?: 'CertificationType', id: string, name: string, issuer: string, validFrom: unknown, validTo?: unknown | null }> }> };

export type GetCaregiverProfileQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;


export type GetCaregiverProfileQuery = { __typename?: 'Query', caregiverById?: { __typename?: 'StaffType', id: string, firstName: string, lastName: string, email: string, phone?: string | null, role: StaffRole, active: boolean, employmentType: EmploymentType, hireDate: unknown, birthDate?: unknown | null, certifications: Array<{ __typename?: 'CertificationType', id: string, name: string, issuer: string, validFrom: unknown, validTo?: unknown | null }> } | null };

export type RegisterResidentMutationVariables = Exact<{
  input: RegisterResidentInput;
}>;


export type RegisterResidentMutation = { __typename?: 'Mutation', registerResident: { __typename?: 'ResidentType', residentId: string } };

export type UpdateResidentIdentityMutationVariables = Exact<{
  input: UpdateResidentIdentityInput;
}>;


export type UpdateResidentIdentityMutation = { __typename?: 'Mutation', updateResidentIdentity: { __typename?: 'ResidentType', residentId: string } };

export type UpdatePlacementMutationVariables = Exact<{
  input: UpdateResidentPlacementInput;
}>;


export type UpdatePlacementMutation = { __typename?: 'Mutation', updateResidentPlacement: { __typename?: 'ResidentType', residentId: string } };

export type DischargeResidentMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;


export type DischargeResidentMutation = { __typename?: 'Mutation', dischargeResident: { __typename?: 'ResidentType', residentId: string } };

export type AddResidentAllergyMutationVariables = Exact<{
  input: AddResidentAllergyInput;
}>;


export type AddResidentAllergyMutation = { __typename?: 'Mutation', addResidentAllergy: { __typename?: 'ResidentType', residentId: string } };

export type AddResidentMedicationMutationVariables = Exact<{
  input: AddResidentMedicationInput;
}>;


export type AddResidentMedicationMutation = { __typename?: 'Mutation', addResidentMedication: { __typename?: 'ResidentType', residentId: string } };

export type UpdateEmergencyContactsMutationVariables = Exact<{
  residentId: Scalars['String']['input'];
  contacts: Array<EmergencyContactInput> | EmergencyContactInput;
  expectedUpdatedAt: Scalars['String']['input'];
}>;


export type UpdateEmergencyContactsMutation = { __typename?: 'Mutation', updateEmergencyContacts: { __typename?: 'ResidentType', residentId: string } };

export type ResidentListQueryVariables = Exact<{ [key: string]: never; }>;


export type ResidentListQuery = { __typename?: 'Query', residentList: Array<{ __typename?: 'ResidentType', residentId: string, mrn: string, firstName: string, lastName: string, birthDate: unknown, gender: Gender, mobilityLevel: MobilityLevel, room?: string | null, status: ResidentStatus }> };

export type GetResidentByIdQueryVariables = Exact<{
  residentId: Scalars['String']['input'];
}>;


export type GetResidentByIdQuery = { __typename?: 'Query', getResidentById?: { __typename?: 'ResidentProfile', residentId: string, mrn: string, firstName: string, lastName: string, birthDate: unknown, gender: Gender, mobilityLevel: MobilityLevel, room?: string | null, status: ResidentStatus, updatedAt: unknown, allergies: Array<{ __typename?: 'ResidentAllergy', id: string, name: string, severity: string, reaction: string, notes?: string | null }>, medications: Array<{ __typename?: 'ResidentMedication', id: string, name: string, dosage: string, frequency: string, startDate: unknown, endDate?: unknown | null, prescribedBy?: string | null }>, contacts: Array<{ __typename?: 'ResidentContact', id: string, name: string, relation: string, phone: string, email?: string | null }> } | null };

export type CreateAdHocTaskMutationVariables = Exact<{
  input: CreateCareTaskInput;
}>;


export type CreateAdHocTaskMutation = { __typename?: 'Mutation', createCareTask: { __typename?: 'CareTask', id: string } };

export type UpdateCareTaskMutationVariables = Exact<{
  input: UpdateCareTaskInput;
}>;


export type UpdateCareTaskMutation = { __typename?: 'Mutation', updateCareTask: { __typename?: 'CareTask', id: string } };

export type CompleteCareTaskMutationVariables = Exact<{
  input: CompleteCareTaskInput;
}>;


export type CompleteCareTaskMutation = { __typename?: 'Mutation', completeCareTask: { __typename?: 'CareTask', id: string } };

export type CancelCareTaskMutationVariables = Exact<{
  input: CancelCareTaskInput;
}>;


export type CancelCareTaskMutation = { __typename?: 'Mutation', cancelCareTask: { __typename?: 'CareTask', id: string } };

export type ReactivateCareTaskMutationVariables = Exact<{
  input: ReactivateCareTaskInput;
}>;


export type ReactivateCareTaskMutation = { __typename?: 'Mutation', reactivateCareTask: { __typename?: 'CareTask', id: string, status: CareTaskStatus } };

export type AssignTaskCaregiverMutationVariables = Exact<{
  input: AssignCareTaskInput;
}>;


export type AssignTaskCaregiverMutation = { __typename?: 'Mutation', assignCareTask: { __typename?: 'CareTask', id: string } };

export type RescheduleTaskMutationVariables = Exact<{
  input: RescheduleCareTaskInput;
}>;


export type RescheduleTaskMutation = { __typename?: 'Mutation', rescheduleCareTask: { __typename?: 'CareTask', id: string } };

export type ScheduleTaskFragment = { __typename?: 'CareTaskListItem', id: string, title: string, priority: CareTaskPriority, status: CareTaskStatus, dueTime: unknown, assignedToCaregiver?: { __typename?: 'AssignedToCaregiver', id: string, firstName: string, lastName: string } | null, assignedToResident?: { __typename?: 'AssignedToResident', residentId: string, firstName: string, lastName: string } | null };

export type GetTaskScheduleQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTaskScheduleQuery = { __typename?: 'Query', today: Array<{ __typename?: 'CareTaskListItem', id: string, title: string, priority: CareTaskPriority, status: CareTaskStatus, dueTime: unknown, assignedToCaregiver?: { __typename?: 'AssignedToCaregiver', id: string, firstName: string, lastName: string } | null, assignedToResident?: { __typename?: 'AssignedToResident', residentId: string, firstName: string, lastName: string } | null }>, tomorrow: Array<{ __typename?: 'CareTaskListItem', id: string, title: string, priority: CareTaskPriority, status: CareTaskStatus, dueTime: unknown, assignedToCaregiver?: { __typename?: 'AssignedToCaregiver', id: string, firstName: string, lastName: string } | null, assignedToResident?: { __typename?: 'AssignedToResident', residentId: string, firstName: string, lastName: string } | null }> };

export type GetTodayCareTasksQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTodayCareTasksQuery = { __typename?: 'Query', tasks: Array<{ __typename?: 'CareTaskListItem', id: string, title: string, priority: CareTaskPriority, status: CareTaskStatus, dueTime: unknown, assignedToCaregiver?: { __typename?: 'AssignedToCaregiver', id: string, firstName: string, lastName: string } | null, assignedToResident?: { __typename?: 'AssignedToResident', residentId: string, firstName: string, lastName: string } | null }> };

export type GetCareTaskDetailsQueryVariables = Exact<{
  careTaskId: Scalars['String']['input'];
}>;


export type GetCareTaskDetailsQuery = { __typename?: 'Query', careTaskDetails?: { __typename?: 'CareTaskDetails', id: string, title: string, description?: string | null, version: number, priority: CareTaskPriority, status: CareTaskStatus, dueTime: unknown, completionNote?: string | null, assignedToCaregiver?: { __typename?: 'AssignedToCaregiver', id: string, firstName: string, lastName: string } | null, assignedToResident?: { __typename?: 'AssignedToResident', residentId: string, firstName: string, lastName: string } | null } | null };

export type GetTomorrowCareTasksQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTomorrowCareTasksQuery = { __typename?: 'Query', tasks: Array<{ __typename?: 'CareTaskListItem', id: string, title: string, priority: CareTaskPriority, status: CareTaskStatus, dueTime: unknown, assignedToCaregiver?: { __typename?: 'AssignedToCaregiver', id: string, firstName: string, lastName: string } | null, assignedToResident?: { __typename?: 'AssignedToResident', residentId: string, firstName: string, lastName: string } | null }> };

export type SearchResidentsQueryVariables = Exact<{ [key: string]: never; }>;


export type SearchResidentsQuery = { __typename?: 'Query', residentList: Array<{ __typename?: 'AssignedToResident', residentId: string, firstName: string, lastName: string }> };

export type SearchTaskCaregiversQueryVariables = Exact<{
  search: Scalars['String']['input'];
}>;


export type SearchTaskCaregiversQuery = { __typename?: 'Query', caregiverList: Array<{ __typename?: 'AssignedToCaregiver', id: string, firstName: string, lastName: string }> };
