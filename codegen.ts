import "dotenv/config";
import { config } from "./src/config";
import type { CodegenConfig } from "@graphql-codegen/cli";

const codegenConfig: CodegenConfig = {
  documents: "src/**/*.graphql",
  generates: {
    "./src/lib/contentful/generated/graphql.schema.json": {
      plugins: ["introspection"],
    },
    "./src/lib/contentful/generated/schema.graphql": {
      plugins: ["schema-ast"],
    },
    "./src/lib/contentful/generated/sdk.ts": {
      config: {
        scalars: {
          DateTime: "string",
          JSONString: "string",
          UUID: "string",
        },
      },
      plugins: [
        "typescript",
        "typescript-graphql-request",
        "typescript-operations",
      ],
    },
  },
  overwrite: true,
  require: ["dotenv/config"],
  schema: config.CONTENTFUL_GRAPHQL_ENDPOINT,
};

export default codegenConfig;
