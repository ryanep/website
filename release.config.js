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
          build_context: "static-assets=./dist",
        },
        dockerFile: "dockerfile",
        dockerRegistry: process.env.DOCKER_REGISTRY,
      },
    ],
  ],
};

export default releaseConfig;
