import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

if (process.argv.includes("dev")) initOpenNextCloudflareForDev({ remoteBindings: false });

const nextConfig: NextConfig = {
	transpilePackages: ["@fabio7maia/domain"],
};

export default nextConfig;
