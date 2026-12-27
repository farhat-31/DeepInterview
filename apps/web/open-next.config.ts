import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = defineCloudflareConfig();

export default {
  ...config,
  // Webpack, not Turbopack: Turbopack aliases external packages with hashed
  // names (e.g. "@aws-sdk/client-s3-<hash>") that the Workers bundle can't resolve.
  buildCommand: "npx next build --webpack",
};
