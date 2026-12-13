import { Resolver, Query, Mutation, Arg, Ctx } from 'type-graphql';
import { StaffType, StaffRoleAPI } from '../types/StaffTypes';
import { RegisterCaregiverInputGql, OnboardCaregiverInput, UpdateCaregiverContactInputGql } from '../inputs/CreateCaregiverInput';
import { StaffMap } from '../../infrastructure/mappers/StaffMaps';
import { CreateStaffProfileUseCase } from '../../application/useCases/CreateCaregiverProfileUseCas';
import { UpdateCaregiverContactUseCase } from '../../application/useCases/UpdateCaregiverContactUseCase';
import { GraphQLContext } from '../../../../lib/graphqlContext';
import { agencyActor, requireContactEditor } from '../../../../lib/agencyAccess';

function staffRole(role: StaffRoleAPI) {
  if (role === StaffRoleAPI.MANAGER) throw new Error('Unsupported care team role.');
  return role;
}

@Resolver(() => StaffType)
export class StaffResolvers {
  @Query(() => [StaffType])
  caregiverList(@Ctx() ctx: GraphQLContext, @Arg('search', () => String, { nullable: true }) search?: string) {
    return ctx.caregiverManagement.forAgency(agencyActor(ctx).agencyID).directory(search);
  }

  @Query(() => StaffType, { nullable: true })
  async caregiverById(@Arg('id', () => String) id: string, @Ctx() ctx: GraphQLContext) {
    const repo = ctx.caregiverManagement.forAgency(agencyActor(ctx).agencyID);
    const staff = await repo.getById(id);
    return staff ? StaffMap.toDTO(staff, (await repo.account(id))?.active) : null;
  }

  @Mutation(() => StaffType)
  async onboardCaregiver(@Arg('input', () => OnboardCaregiverInput) input: OnboardCaregiverInput, @Ctx() ctx: GraphQLContext) {
    const actor = agencyActor(ctx, true);
    const staff = await ctx.caregiverManagement.onboard(actor.agencyID, { ...input, role: staffRole(input.role) });
    return StaffMap.toDTO(staff);
  }

  @Mutation(() => StaffType)
  async registerCaregiver(@Arg('input', () => RegisterCaregiverInputGql) input: RegisterCaregiverInputGql, @Ctx() ctx: GraphQLContext) {
    const repo = ctx.caregiverManagement.forAgency(agencyActor(ctx, true).agencyID);
    return StaffMap.toDTO(await new CreateStaffProfileUseCase(repo).execute({ ...input, role: staffRole(input.role) }));
  }

  @Mutation(() => StaffType)
  async updateCaregiverContact(@Arg('input', () => UpdateCaregiverContactInputGql) input: UpdateCaregiverContactInputGql, @Ctx() ctx: GraphQLContext) {
    const repo = ctx.caregiverManagement.forAgency(requireContactEditor(ctx, input.id).agencyID);
    const staff = await new UpdateCaregiverContactUseCase(repo).execute(input);
    return StaffMap.toDTO(staff, (await repo.account(input.id))?.active);
  }

  @Mutation(() => Boolean)
  setCaregiverActive(@Arg('id', () => String) id: string, @Arg('active', () => Boolean) active: boolean, @Ctx() ctx: GraphQLContext) {
    const actor = agencyActor(ctx, true);
    if (actor.userId === id && !active) throw new Error('You cannot deactivate your own account.');
    return ctx.caregiverManagement.setActive(actor.agencyID, id, active);
  }
}
