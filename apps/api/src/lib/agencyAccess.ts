import type { GraphQLContext } from './graphqlContext';

export function agencyActor(ctx: GraphQLContext, coordinatorOnly = false) {
  const actor = ctx.currentUser;
  if (!actor || actor.agencyID == null) throw new Error('Care team access required.');
  if (coordinatorOnly && !actor.roles.includes('COORDINATOR')) throw new Error('Care coordinator permission required.');
  return actor;
}

export function requireContactEditor(ctx: GraphQLContext, id: string) {
  const actor = agencyActor(ctx);
  if (actor.userId !== id && !actor.roles.includes('COORDINATOR')) throw new Error('Care coordinator permission required.');
  return actor;
}
