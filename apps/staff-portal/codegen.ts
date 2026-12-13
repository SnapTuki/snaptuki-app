import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: process.env.GRAPHQL_SCHEMA_PATH ?? 'http://localhost:4000/graphql',
  documents: ['src/features/**/graphql/*.ts', 'src/features/**/graphql/*.tsx'],
  generates: {
    'src/lib/graphql/generated.ts': {
      plugins: ['typescript', 'typescript-operations'],
      config: { enumsAsConst: true, defaultScalarType: 'unknown' },
    },
  },
};
export default config;
