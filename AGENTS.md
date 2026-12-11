# SnapTuki — Agent Instructions

## Project overview

SnapTuki is a platform for automating healthcare care tasks workflows in elder-care homes. Bu the help of this application, caregivers and other healthcare staff can reduce their mistakes such as medication mistakes etc.

## Architecture

- Follow Domain-Driven Design principles.
- Respect existing bounded context boundaries.
- Use ubiquitous language throughout the codebase.
- Keep business logic independent of presentation and infrastructure concerns where appropriate.
- Follow the existing project architecture.
- Do not introduce new architectural patterns without approval.

## Business rules

- The CareTaskCoordination bounded context is a primary MVP focus.
- A care task cannot be created without an assigned caregiver.
- Do not introduce a PLANNED care task status.
- Business invariants must be enforced by the backend.
- Authorization must be enforced on the server.

## Development principles

- Prefer simple, maintainable and testable solutions.
- Follow existing naming conventions.
- Reuse existing components and utilities.
- Avoid unnecessary dependencies.
- Avoid unrelated refactoring.
- Do not use TypeScript `any` unless explicitly justified.

## Frontend

- Follow existing React Native conventions.
- Use existing navigation and component patterns.
- Keep UI components focused and reusable.
- Ensure consistent, accessible and modern user interfaces.

## Backend

- Respect existing application and domain boundaries.
- Keep business logic out of GraphQL resolvers where appropriate.
- Validate incoming data.
- Enforce authorization and domain invariants.
- Use database transactions where atomicity is required.

## Testing

- Add or update tests for changed business behavior.
- Test important domain invariants.
- Run relevant tests, linting and type checking.
- Never remove tests merely to make a build pass.
- Report verification commands and their results.

## Security

- Never expose credentials or secrets.
- Never use real patient or elderly-person data in development.
- Do not access production databases.
- Do not execute destructive database commands without approval.

## Git workflow

- Never push directly to main.
- Do not commit or push without explicit permission.
- Keep changes focused on the assigned user story.
- Do not overwrite unrelated changes.

## Task completion

Before completing a task, report:

1. What was implemented.
2. Which files were changed.
3. Which architectural decisions were made.
4. Which tests and checks were executed.
5. Remaining risks or unresolved problems.

## Project Structure

SnapTuki has two TypeScript applications with separate package manifests and lockfiles. Run app-specific npm commands from the corresponding directory.

- `apps/api/src/domains/` contains identity and access, staff, resident, and care-task modules. Keep business rules in domain entities or value objects, orchestration in application use cases, GraphQL operations in resolvers, and database access in infrastructure repositories.
- `apps/api/src/server.ts` assembles the GraphQL schema and request context. `apps/api/src/prisma/` holds the PostgreSQL schema, migrations, and seed script.
- `apps/staff-portal/src/` contains React routes in `pages/`, feature components and GraphQL documents in `features/`, and shared UI in `components/`. Place imported assets in `src/assets/` and static files in `public/`.

## Development Commands

- From the repository root, run `npm run dev` to build and start the development stack. Run `npm run down` to stop it.
- With the stack running, use `npm run db:setup` on a fresh local database to apply the Prisma schema and seed development data.
- In `apps/api`, run `npx prisma generate` after schema changes and `npm run build` to compile the API.
- In `apps/staff-portal`, use `npm run dev` for Vite, `npm run lint` for ESLint, and `npm run build` for the production bundle.

## Style and Testing

Match the surrounding indentation. Portal components commonly use two spaces, while API modules vary. Use PascalCase for React components and domain classes, and camelCase for functions and variables. When changing a GraphQL operation, check both the registered resolver and the portal document that calls it.

API tests use Vitest. Place `*.test.ts` beside the relevant domain code in its test directory. Run `npm run test:unit` from `apps/api`. For database-backed cases, use `*.integration.test.ts` and run `docker compose -f docker-compose.test.yml up --build --abort-on-container-exit --exit-code-from integration-runner` there. The repository defines no coverage threshold.

## Commits and Pull Requests

Follow the common commit style with short, imperative subjects such as `Fix Task Center imports`. Target `main`, describe the behavior change, link the relevant issue when available, and list the checks you ran. Include a screenshot for visible portal changes.
