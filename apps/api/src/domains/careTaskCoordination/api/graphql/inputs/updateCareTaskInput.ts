import { ID, Field, InputType, Int } from "type-graphql";
import { CareTaskPriorityGraphQL } from "../enums/CareTaskPriorityGraphQL";

@InputType()
export class UpdateCareTaskInput {
  @Field(() => ID)
  id!: string;

  @Field(() => Int)
  expectedVersion!: number;

  @Field(() => String)
  title!: string;

  @Field(() => String)
  description!: string;

  @Field(() => CareTaskPriorityGraphQL)
  priority!: CareTaskPriorityGraphQL;
}

@InputType()
export class ReactivateCareTaskInput {
  @Field(() => ID)
  careTaskId!: string;

  @Field(() => ID)
  caregiverId!: string;

  @Field(() => Int)
  expectedVersion!: number;
}
