import { agencyActor } from '../../../../lib/agencyAccess';
import { Arg, Ctx, Mutation, Resolver } from 'type-graphql';
import { AuthenticateInput } from '../inputs/authenticateInput';
import { AuthResultGQL } from '../types/authGQL';
import { RegisterUserInput } from '../inputs/registerUserInput';
import { UserAuthData, UserRole } from '../types/userAuthData';

// Import use-cases (application layer)
import { AuthenticateUser } from '../../application/useCases/authenticateUser';
import { RegisterUser } from '../../application/useCases/registerUser';

import { GraphQLContext } from '../../../../lib/graphqlContext';

@Resolver()
export class AuthResolver {

    @Mutation(() => AuthResultGQL)
    async authenticateUser(
        @Arg('input', () => AuthenticateInput) input: AuthenticateInput,
        @Ctx() ctx: GraphQLContext
    ): Promise<AuthResultGQL> {
        const { repo, hasher, tokens } = ctx.identityAccess;
        const uc = new AuthenticateUser(repo, hasher, tokens);

        const result = await uc.execute({ email: input.email, password: input.password });

        return {
            token: result.token,
            user: {
                userId: result.userId,
                roles: result.roles,
                agencyId: result.agencyId
            } as unknown as UserAuthData,
        };
    }

    @Mutation(() => UserAuthData)
    async registerUser(
        @Arg('input', () => RegisterUserInput) input: RegisterUserInput,
        @Ctx() ctx: GraphQLContext
    ): Promise<UserAuthData> {
        const { repo, hasher } = ctx.identityAccess;
        const actor = agencyActor(ctx, true);
        if (input.roles.includes(UserRole.SUPER_ADMIN)) throw new Error('Unsupported care team role.');
        const uc = new RegisterUser(repo, hasher);

        const { user } = await uc.execute({
            email: input.email,
            password: input.password,
            roles: input.roles,
            firstName: input.firstName,
            lastName: input.lastName,
            agencyId: actor.agencyID,
        });

        return { userId: user.id, roles: input.roles.length ? input.roles : [UserRole.COORDINATOR], agencyId: actor.agencyID };
    }
}
