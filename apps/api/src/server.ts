
import "reflect-metadata";
import { ApolloServer } from "@apollo/server";
import {expressMiddleware} from "@as-integrations/express5";
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { buildSchema } from "type-graphql";
import { GraphQLDateTime } from "graphql-scalars";
// IdentityAccess BC imports
import { createIdentityAccessContainer } from "./domains/identityAccess/infrastructure";
import { JwtTokenService } from "./domains/identityAccess/infrastructure/security/jwtTokenService";
import { AuthResolver } from "./domains/identityAccess/api/resolvers/authResolver";
import { UserResolver } from "./domains/identityAccess/api/resolvers/userResolver";
import { ResidentResolver } from "./domains/residentManagement/api/graphql/resolvers/ResidentResolvers";
import { CareTaskResolvers } from "./domains/careTaskCoordination/api/graphql/resolvers/CareTaskResolvers";
// CaregiverManagement BC imports
import { StaffResolvers } from "./domains/staffManagement/api/resolvers/StaffResolvers";

import { createCaregiverManagementContainer } from "./domains/staffManagement/infrastructure";
import { createResidentManagementContainer } from "./domains/residentManagement/infrastructure/prisma";
import { createCareTaskCoordinationContainer } from "./domains/careTaskCoordination/infrastructure";
import prisma from "./prisma/client";
import { config } from "./config";
import { initializeTaskScheduler } from "./domains/careTaskCoordination/infrastructure/schedulers/TaskSchedulers";


async function buildApplicationSchema() {
    return await buildSchema({
        resolvers: [
            AuthResolver,
            UserResolver, 
            StaffResolvers,
            ResidentResolver,
            CareTaskResolvers,
        ],
        scalarsMap: [{ type: Date, scalar: GraphQLDateTime }],
        validate: false,
    });
}



// -------------------------------------------------------
// 👇 Gateway Context Builder<a
// -------------------------------------------------------
async function buildContext({ req }: any) {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
        ? authHeader.replace("Bearer ", "")
        : null;

    // Token service to decode JWT
    const tokens = new JwtTokenService(config.jwtSecret);

    let currentUser = null;

    if (token) {
        try {
            const payload = tokens.verify<{ sub: string; roles: string[] }>(token);
            if (typeof payload.sub === 'string') {
                const account = await prisma.user.findUnique({ where: { userId: payload.sub }, select: { userId: true, roles: true, agencyId: true, active: true } });
                if (account?.active) currentUser = { userId: account.userId, roles: account.roles, agencyID: account.agencyId };
            }
        } catch {
            // invalid/expired token → currentUser stays null
        }
    }

    const identityAccess = createIdentityAccessContainer();
    const caregiverManagement = createCaregiverManagementContainer();
    const residentManagement = createResidentManagementContainer();
    const careTaskCoordination = createCareTaskCoordinationContainer();
    return {
        currentUser,
        identityAccess,
        caregiverManagement,
        residentManagement,
        careTaskCoordination,
    };

}


// -------------------------------------------------------
// 👇 Start Gateway server - Express
// -------------------------------------------------------
export async function startGatewayServer() {
    const schema = await buildApplicationSchema();

    const apollo = new ApolloServer({
        schema,
        introspection: true
    });

    await apollo.start();

    const app = express();
    app.use(
        cors({
            origin: config.frontendOriginURL,
            credentials: true,
        })
    )

    app.use(bodyParser.json());

    //mount apollow middleware
    app.use(
        "/graphql",
        expressMiddleware(apollo, {context: buildContext})
    );



    const PORT = config.serverPort || 4000;
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 Gateway server running at http://localhost:${PORT}/graphql`);

        console.log('⏳ Booting up background services...');
        initializeTaskScheduler();
    })
}
