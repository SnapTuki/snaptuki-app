// src/domains/residentManagement/api/graphql/types/ResidentTypes.ts

import { GraphQLDateTime } from "graphql-scalars";
import { ObjectType, Field, ID, registerEnumType, Int } from "type-graphql";

// 1. IMPORT ENUMS EXCLUSIVELY FROM THE DOMAIN (No Prisma leaks!)
import { Gender, MobilityLevel, ResidentStatus } from "../../../domain/entities/Resident";

registerEnumType(Gender, { name: "Gender" });
registerEnumType(MobilityLevel, { name: "MobilityLevel" });
registerEnumType(ResidentStatus, { name: "ResidentStatus" });

@ObjectType()
export class ResidentType {
  @Field(() => ID) residentId!: string;
  @Field(() => String) mrn!: string;
  @Field(() => String) firstName!: string;
  @Field(() => String) lastName!: string;
  @Field(() => GraphQLDateTime) birthDate!: Date;
  @Field(() => Gender) gender!: Gender;
  @Field(() => ResidentStatus) status!: ResidentStatus;
  @Field(() => MobilityLevel) mobilityLevel!: MobilityLevel;
  @Field(() => String, { nullable: true }) room!: string | null;

  @Field(() => GraphQLDateTime) createdAt!: Date;
  @Field(() => GraphQLDateTime) updatedAt!: Date;

}

@ObjectType()
class ResidentAllergy {
  @Field(() => String) id!: string;
  @Field(() => String) name!: string;
  @Field(() => String) reaction!: string;
  @Field(() => String) severity!: string;
  @Field(() => String, { nullable: true }) notes!: string | null;
}

@ObjectType()
class ResidentMedication {
  @Field(() => String) id!: string;
  @Field(() => String) name!: string;
  @Field(() => String) dosage!: string;
  @Field(() => String) frequency!: string;
  @Field(() => GraphQLDateTime) startDate!: Date;
  @Field(() => GraphQLDateTime, { nullable: true }) endDate!: Date | null;
  @Field(() => String, { nullable: true }) prescribedBy!: string | null;
}

@ObjectType()
class ResidentContact {
  @Field(() => String) id!: string;
  @Field(() => String) name!: string;
  @Field(() => String) relation!: string;
  @Field(() => String) phone!: string;
  @Field(() => String, { nullable: true }) email!: string | null;
}

@ObjectType()
export class ResidentProfile extends ResidentType {
  @Field(() => [ResidentAllergy]) allergies!: ResidentAllergy[];
  @Field(() => [ResidentMedication]) medications!: ResidentMedication[];
  @Field(() => [ResidentContact]) contacts!: ResidentContact[];
}
