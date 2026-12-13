import { Resolver, Query, Mutation, Arg, Ctx } from 'type-graphql';
import { ResidentType, ResidentProfile } from '../types/ResidentTypes';
import { RegisterResidentInput, AddResidentAllergyInput, AddResidentMedicationInput, EmergencyContactInput, UpdateResidentIdentityInput, UpdateResidentPlacementInput } from '../inputs/ResidentInputs';
import { GraphQLContext } from '../../../../../lib/graphqlContext';
import { agencyActor } from '../../../../../lib/agencyAccess';
import { RegisterResidentUseCase } from '../../../application/useCases/RegisterResidentUseCase';
import { AddResidentAllergyUseCase } from '../../../application/useCases/AddResidentAllergyUseCase';
import { AddResidentMedicationUseCase } from '../../../application/useCases/AddResidentMedicationUseCase';
import { DischargeResidentUseCase } from '../../../application/useCases/DischargeResidentUseCase';
import { UpdateResidentIdentityUseCase } from '../../../application/useCases/UpdateResidentIdentityUseCase';
import { UpdateResidentPlacementUseCase } from '../../../application/useCases/UpdateResidentPlacementUseCase';
import { UpdateEmergencyContactsUseCase } from '../../../application/useCases/UpdateEmergencyContactsUseCase';
import { ListResidentsUseCase } from '../../../application/useCases/ListResidentsUseCase';
import { GetResidentProfileUseCase } from '../../../application/useCases/GetResidentProfileUseCase';
import type { IResidentRepo } from '../../../application/interfaces/IResidentRepo';

function writeResident(ctx: GraphQLContext, operation: (repo: IResidentRepo) => Promise<{ resident: ResidentType }>) {
  const { agencyID } = agencyActor(ctx, true);
  return ctx.residentManagement.write(agencyID, async repo => (await operation(repo)).resident);
}

@Resolver(() => ResidentType)
export class ResidentResolver {
  @Query(() => [ResidentType])
  async residentList(@Ctx() ctx: GraphQLContext) {
    const repo = ctx.residentManagement.forAgency(agencyActor(ctx).agencyID);
    return (await new ListResidentsUseCase(repo).execute()).residents;
  }

  @Query(() => ResidentProfile, { nullable: true })
  getResidentById(@Arg('residentId', () => String) residentId: string, @Ctx() ctx: GraphQLContext) {
    const repo = ctx.residentManagement.forAgency(agencyActor(ctx).agencyID);
    return new GetResidentProfileUseCase(repo).execute(residentId);
  }

  @Mutation(() => ResidentType)
  registerResident(@Arg('input', () => RegisterResidentInput) input: RegisterResidentInput, @Ctx() ctx: GraphQLContext) {
    const { agencyID } = agencyActor(ctx, true);
    return writeResident(ctx, repo => new RegisterResidentUseCase(repo).execute({ ...input, agencyId: agencyID }));
  }

  @Mutation(() => ResidentType)
  dischargeResident(@Arg('id', () => String) id: string, @Ctx() ctx: GraphQLContext) {
    return writeResident(ctx, repo => new DischargeResidentUseCase(repo).execute(id));
  }

  @Mutation(() => ResidentType)
  updateResidentIdentity(@Arg('input', () => UpdateResidentIdentityInput) input: UpdateResidentIdentityInput, @Ctx() ctx: GraphQLContext) {
    return writeResident(ctx, repo => new UpdateResidentIdentityUseCase(repo).execute(input));
  }

  @Mutation(() => ResidentType)
  updateResidentPlacement(@Arg('input', () => UpdateResidentPlacementInput) input: UpdateResidentPlacementInput, @Ctx() ctx: GraphQLContext) {
    return writeResident(ctx, repo => new UpdateResidentPlacementUseCase(repo).execute({ ...input, id: input.residentId }));
  }

  @Mutation(() => ResidentType)
  addResidentAllergy(@Arg('input', () => AddResidentAllergyInput) input: AddResidentAllergyInput, @Ctx() ctx: GraphQLContext) {
    return writeResident(ctx, repo => new AddResidentAllergyUseCase(repo).execute(input));
  }

  @Mutation(() => ResidentType)
  addResidentMedication(@Arg('input', () => AddResidentMedicationInput) input: AddResidentMedicationInput, @Ctx() ctx: GraphQLContext) {
    return writeResident(ctx, repo => new AddResidentMedicationUseCase(repo).execute({
      ...input, startDate: input.startDate.toISOString(), endDate: input.endDate?.toISOString(),
    }));
  }

  @Mutation(() => ResidentType)
  updateEmergencyContacts(@Arg('residentId', () => String) residentId: string, @Arg('contacts', () => [EmergencyContactInput]) contacts: EmergencyContactInput[], @Arg('expectedUpdatedAt', () => String, { nullable: true }) expectedUpdatedAt: string | undefined, @Ctx() ctx: GraphQLContext) {
    return writeResident(ctx, repo => new UpdateEmergencyContactsUseCase(repo).execute(residentId, contacts, expectedUpdatedAt));
  }
}
