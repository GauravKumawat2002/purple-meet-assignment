import { connection } from "next/server";
import { apiFailure, apiJson } from "@/server/http/apiError";
import { getRuntime } from "@/server/runtime/runtime";

/** Exposes enabled authentication methods without leaking provider configuration. */
export async function GET() {
	await connection();
	try {
		return apiJson(getRuntime().config.capabilities);
	} catch (error) {
		return apiFailure(error);
	}
}
