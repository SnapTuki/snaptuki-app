import prisma from "../../../prisma/client";
import { PrismaCareTaskRepository } from "./repos/PrismaTaskRepo";

export function createCareTaskCoordinationContainer() {
  return {
    async forActor(userId: string | undefined, coordinatorOnly = false) {
      if (!userId) throw new Error("Authentication required.");
      const user = await prisma.user.findUnique({
        where: { userId }, select: { agencyId: true, roles: true, active: true },
      });
      if (!user?.active || user.agencyId == null) throw new Error("Care team access required.");
      const coordinator = user.roles.includes("COORDINATOR");
      if (coordinatorOnly && !coordinator) throw new Error("Care coordinator permission required.");
      return new PrismaCareTaskRepository(prisma, { userId, coordinator, agencyId: user.agencyId });
    },
  };
}
