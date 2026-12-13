export type CurrentUser = {
  userId: string;
  roles: string[];
  agencyID: number | null;
} | null;

export type IdentityAccessContainer = {
  repo: any;     // PrismaUserAccountRepository
  hasher: any;   // Argon2PasswordHasher
  tokens: any;   // JwtTokenService
};

export type CaregiverManagementContainer = ReturnType<typeof import("../domains/staffManagement/infrastructure").createCaregiverManagementContainer>;
export type ResidentManagementContainer = ReturnType<typeof import("../domains/residentManagement/infrastructure/prisma").createResidentManagementContainer>;

export type CareTaskCoordinationContainer = ReturnType<typeof import("../domains/careTaskCoordination/infrastructure").createCareTaskCoordinationContainer>;


export type GraphQLContext = {
  currentUser: CurrentUser;
  identityAccess: IdentityAccessContainer;
  caregiverManagement: CaregiverManagementContainer;
  residentManagement: ResidentManagementContainer;
  careTaskCoordination: CareTaskCoordinationContainer;
};
