const releaseConfig = {
  branches: ["main"],
  plugins: [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    "@semantic-release/github",
    [
      "@codedependant/semantic-release-docker",
      {
        dockerBuildFlags: {
          no_cache_filter: "builder",
          secret:
            "id=contentful_graphql_endpoint,env=CONTENTFUL_GRAPHQL_ENDPOINT",
        },
        dockerFile: "dockerfile",
        dockerRegistry: process.env.DOCKER_REGISTRY,
      },
    ],
  ],
};

export default releaseConfig;
