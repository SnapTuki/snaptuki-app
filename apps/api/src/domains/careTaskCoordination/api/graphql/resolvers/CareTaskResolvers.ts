// src/domains/taskManagement/api/graphql/resolvers/TaskResolver.ts

import { Resolver, Query, Mutation, Arg, Ctx } from "type-graphql";
import { AssignedToResidentType, AssignedToCaregiverType, CareTaskDetailsType, CareTaskType } from "../types/CareTaskType";
import { CreateCareTaskInput } from "../inputs/CreateCareTaskInput";
import { GraphQLContext } from "../../../../../lib/graphqlContext";
import { CreateCareTask } from "../../../application/useCases/CreateCareTask";
import { ViewTodayCareTasks } from "../../../application/useCases/ViewTodayCareTasks";
import { CareTaskListItemType } from "../types/CareTaskType";
import { CareTaskPriorityGraphQLMapper, CareTaskStatusGraphQLMapper } from "../mappers";
import { ReactivateCareTask } from "../../../application/useCases/ReactivateCareTask";
import { ReactivateCareTaskInput, UpdateCareTaskInput } from "../inputs/updateCareTaskInput";
import { UpdateCareTask } from "../../../application/useCases/UpdateCareTask";
import { AssignCareTask } from "../../../application/useCases/AssignCareTask";
import { AssignCareTaskInput, CancelCareTaskInput, ChangeCareTaskPriorityInput, CompleteCareTaskInput, RescheduleCareTaskInput } from "../inputs/graphqlInputTypes";
import { ChangeCareTaskPriority } from "../../../application/useCases/ChangeCareTaskPriority";
import { RescheduleCareTask } from "../../../application/useCases/RescheduelCareTask";
import { CancelCareTask } from "../../../application/useCases/CancelCareTask";
import { CompleteCareTask } from "../../../application/useCases/CompleteCareTask";
import {ViewCareTaskDetails} from "../../../application/useCases/ViewCareTaskDetails";
import {ViewTomorrowCareTasks} from "../../../application/useCases/ViewTomorrowCareTasks";
@Resolver(() => CareTaskType)
export class CareTaskResolvers {

  @Query(() => [AssignedToResidentType])
  async careTaskResidents(@Ctx() ctx: GraphQLContext) {
    const repo = await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true);
    return repo.listAssignmentResidents();
  }

  @Query(() => [AssignedToCaregiverType])
  async careTaskCaregivers(@Arg("search", () => String) search: string, @Ctx() ctx: GraphQLContext) {
    const repo = await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true);
    return repo.listAssignmentCaregivers(search);
  }

  @Query(() => CareTaskDetailsType, { nullable: true })
  async careTaskDetails(@Arg("careTaskId", () => String) careTaskId: string, @Ctx() ctx: GraphQLContext) {
    const useCase = new ViewCareTaskDetails(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId));
    const result = await useCase.execute(careTaskId);

    if (!result) {
      return null;
    }

    return {
      id: result.id,
      version: result.version,
      title: result.title,
      description: result.description,
      priority: CareTaskPriorityGraphQLMapper.toGraphQL(result.priority),
      status: CareTaskStatusGraphQLMapper.toGraphQL(result.status),
      dueTime: result.dueTime,
      completionNote: result.completionNote,
      assignedToCaregiver: result.assignedToCaregiver ? {
        id: result.assignedToCaregiver.id,
        firstName: result.assignedToCaregiver.firstName,
        lastName: result.assignedToCaregiver.lastName
      } : null,
      assignedToResident: result.assignedToResident ? {
        residentId: result.assignedToResident.residentId,
        firstName: result.assignedToResident.firstName,
        lastName: result.assignedToResident.lastName
      } : null
    };
  }


  @Query(() => [CareTaskListItemType])
  async todayCareTasks(@Ctx() ctx: GraphQLContext): Promise<CareTaskListItemType[]> {
    const useCase = new ViewTodayCareTasks(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId));
    const result = await useCase.execute();
    return result.map((task) => ({
      id: task.id,
      title: task.title,
      priority: CareTaskPriorityGraphQLMapper.toGraphQL(task.priority),
      status: CareTaskStatusGraphQLMapper.toGraphQL(task.status),
      dueTime: task.dueTime,
      assignedToCaregiver: task.assignedToCaregiver ? {
        id: task.assignedToCaregiver.id,
        firstName: task.assignedToCaregiver.firstName,
        lastName: task.assignedToCaregiver.lastName
      } : null,
      assignedToResident: task.assignedToResident ? {
        residentId: task.assignedToResident.residentId,
        firstName: task.assignedToResident.firstName,
        lastName: task.assignedToResident.lastName
      } : null
    }));
  }


  @Query(() => [CareTaskListItemType])
  async tomorrowCareTasks(@Ctx() ctx: GraphQLContext): Promise<CareTaskListItemType[]>{

    const useCase = new ViewTomorrowCareTasks(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId));
    const result = await useCase.execute();

    return result.map((task) => ({
        id: task.id,
        title: task.title,
        priority: CareTaskPriorityGraphQLMapper.toGraphQL(task.priority),
        status: CareTaskStatusGraphQLMapper.toGraphQL(task.status),
        dueTime: task.dueTime,
        assignedToCaregiver: task.assignedToCaregiver ? {
          id: task.assignedToCaregiver.id,
          firstName: task.assignedToCaregiver.firstName,
          lastName: task.assignedToCaregiver.lastName
        } : null,
        assignedToResident: task.assignedToResident ? {
          residentId: task.assignedToResident.residentId,
          firstName: task.assignedToResident.firstName,
          lastName: task.assignedToResident.lastName
        } : null
      }))
    

  }

  @Mutation(() => CareTaskType)
  async createCareTask(
    @Arg("input", () => CreateCareTaskInput) input: CreateCareTaskInput,
    @Ctx() ctx: GraphQLContext
  ) {
    const useCase = new CreateCareTask(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true));


    const result = await useCase.execute({
      title: input.title,
      description: input.description,
      priority: input.priority,
      assignedToResidentId: input.residentId,
      assignedToCaregiverId: input.caregiverId,
      dueTime: input.dueTime,
      status: input.status,
    });

    return {...result, 
      priority: CareTaskPriorityGraphQLMapper.toGraphQL(result.priority), 
      status: CareTaskStatusGraphQLMapper.toGraphQL(result.status)}
  }

  @Mutation(() => CareTaskType)
  async updateCareTask(@Arg("input", () => UpdateCareTaskInput)
  input: UpdateCareTaskInput, @Ctx() ctx: GraphQLContext) {

    const updateUseCase = new UpdateCareTask(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true))
    return await updateUseCase.execute({
      careTaskId: input.id,
      title: input.title,
      description: input.description,
      priority: input.priority,
      expectedVersion: input.expectedVersion,
    })

  }

  @Mutation(() => CareTaskType)
  async reactivateCareTask(@Arg("input", () => ReactivateCareTaskInput) input: ReactivateCareTaskInput, @Ctx() ctx: GraphQLContext) {
    const repo = await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true);
    return new ReactivateCareTask(repo).execute(input);
  }

  @Mutation(() => CareTaskType)
  async assignCareTask(
    @Arg("input", () => AssignCareTaskInput) input: AssignCareTaskInput,
    @Ctx() ctx: GraphQLContext) {
    const assignUseCase = new AssignCareTask(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true));
    return assignUseCase.execute(input);
  }

  @Mutation(() => CareTaskType)
  async changeCareTaskPriority(
    @Arg("input", () => ChangeCareTaskPriorityInput)
    input: ChangeCareTaskPriorityInput,

    @Ctx()
    ctx: GraphQLContext,
  ) {
    const useCase = new ChangeCareTaskPriority(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true));
    return useCase.execute(input);
  }

  @Mutation(() => CareTaskType)
  async rescheduleCareTask(
    @Arg("input", () => RescheduleCareTaskInput)
    input: RescheduleCareTaskInput,

    @Ctx()
    ctx: GraphQLContext
  ) {

    const useCase = new RescheduleCareTask(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true));
    return useCase.execute(input);
  }

  @Mutation(() => CareTaskType)
  async cancelCareTask(
    @Arg("input", () => CancelCareTaskInput)
    input: CancelCareTaskInput,

    @Ctx()
    ctx: GraphQLContext
  ) {
    const useCase = new CancelCareTask(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId, true));
    return useCase.execute(input);
  }

  @Mutation(() => CareTaskType)
  async completeCareTask(@Arg("input", () => CompleteCareTaskInput)
  input: CompleteCareTaskInput,

    @Ctx()
    ctx: GraphQLContext) {

      const useCase = new CompleteCareTask(await ctx.careTaskCoordination.forActor(ctx.currentUser?.userId));
      return useCase.execute(input)
  }



}
