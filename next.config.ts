import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	distDir: process.env.CREATORS_DIST_DIR ?? ".next",
	cacheComponents: true,
	partialPrefetching: true,
	/** Keep browser requests same-origin on the separately deployed web frontend. */
	async rewrites() {
		const origin = process.env.NEXT_PUBLIC_CREATORS_API_ORIGIN;
		if (!origin) return [];
		const target = new URL(origin);
		if (target.origin !== origin || target.protocol !== "https:") {
			throw new Error("The hosted API requires a bare HTTPS origin.");
		}
		return {
			beforeFiles: [{ source: "/api/:path*", destination: origin + "/api/:path*" }],
			afterFiles: [],
			fallback: [],
		};
	},
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
				as: "*.css",
			},
		},
	},
};

export default nextConfig;
