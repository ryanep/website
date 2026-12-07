import { GraphQLClient } from "graphql-request";
import { z } from "zod";
import { getSdk } from "./generated/sdk";

export const createGraphqlClient = () => {
  const endpoint = z
    .url()
    .parse(
      import.meta.env.CONTENTFUL_GRAPHQL_ENDPOINT ??
        process.env.CONTENTFUL_GRAPHQL_ENDPOINT
    );
  return getSdk(new GraphQLClient(endpoint));
};
