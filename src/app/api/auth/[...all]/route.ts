import { emailSchema, phoneSchema } from "@/feature/auth/schemas/auth.schema";
import { applyAuthThrottle } from "@/server/auth/authThrottle.service";
import { ApiError, apiFailure } from "@/server/http/apiError";
import { readBody, readJson, requireSameOrigin } from "@/server/http/request";
import { getRuntime } from "@/server/runtime/runtime";

const limits = {
	"sign-in/email": { field: "email", max: 10, seconds: 300 },
	"sign-up/email": { field: "email", max: 5, seconds: 900 },
	"request-password-reset": { field: "email", max: 4, seconds: 900 },
	"send-verification-email": { field: "email", max: 4, seconds: 900 },
	"phone-number/send-otp": { field: "phoneNumber", max: 3, seconds: 300 },
	"phone-number/verify": { field: "phoneNumber", max: 10, seconds: 300 },
} as const;

/** Marks identity responses private while preserving redirects and session cookies. */
function protectAuthResponse(response: Response) {
	const headers = new Headers(response.headers);
	headers.set("Cache-Control", "no-store");
	headers.set("X-Content-Type-Options", "nosniff");
	return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/** Delegates session reads and OAuth redirects to the identity provider handler. */
export async function GET(request: Request) {
	try {
		return protectAuthResponse(await getRuntime().auth.handler(request));
	} catch (error) {
		return apiFailure(error);
	}
}

/** Bounds each auth request and applies recipient throttling before identity operations. */
export async function POST(request: Request) {
	try {
		const { config, auth, db } = getRuntime();
		const endpoint = new URL(request.url).pathname
			.slice("/api/auth/".length)
			.replace(/\/$/, "");
		const headers = new Headers(request.headers);
		headers.delete("content-length");
		if (endpoint === "callback/apple" && config.capabilities.apple) {
			const form = await readBody(request, 16_384);
			return protectAuthResponse(await auth.handler(
				new Request(request.url, {
					method: "POST",
					headers,
					body: form,
				}),
			));
		}
		requireSameOrigin(request, config.webOrigins);
		const body = await readJson(request, 16_384);
		const rule = Object.hasOwn(limits, endpoint) ? limits[endpoint as keyof typeof limits] : undefined;
		if (
			rule &&
			typeof body === "object" &&
			body !== null &&
			rule.field in body
		) {
			const raw = (body as Record<string, unknown>)[rule.field];
			const recipient = (
				rule.field === "email" ? emailSchema : phoneSchema
			).safeParse(raw);
			if (recipient.success) {
				// Reject unsupported delivery before creating an account or issuing a reset token.
				if (rule.field === "email" && endpoint !== "sign-in/email" &&
					config.testMailRecipient && recipient.data !== config.testMailRecipient) {
					throw new ApiError(422, "EMAIL_DELIVERY_RESTRICTED",
						"This demo can’t send links to this inbox. Use Google or sign in with an existing account.");
				}
				await applyAuthThrottle(
					db,
					config.BETTER_AUTH_SECRET,
					endpoint,
					recipient.data,
					rule.max,
					rule.seconds,
				);
			}
		}
		return protectAuthResponse(await auth.handler(
			new Request(request.url, {
				method: "POST",
				headers,
				body: JSON.stringify(body),
			}),
		));
	} catch (error) {
		return apiFailure(error);
	}
}
