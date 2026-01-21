import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class Domain {
  @Field(() => ID)
  id: string;

  @Field()
  origin: string;

  @Field(() => String)
  configuration: string; // JSON string

  @Field()
  active: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
