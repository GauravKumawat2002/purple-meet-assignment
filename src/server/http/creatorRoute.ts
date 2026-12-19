import { getRuntime } from "../runtime/runtime";
import { apiFailure, apiJson, ApiError } from "./apiError";
import { requireSameOrigin } from "./request";

type Runtime = ReturnType<typeof getRuntime>;
type Actor = NonNullable<Awaited<ReturnType<Runtime["auth"]["api"]["getSession"]>>>["user"];

/** Runs an authenticated route using the actor in the verified server-side session. */
export async function creatorRoute<T>(
  request: Request,
  action: (context: { runtime: Runtime; actor: Actor }) => Promise<T>,
  status = 200,
): Promise<Response> {
  try {
    const runtime = getRuntime();
    if (request.method !== "GET" && request.method !== "HEAD") requireSameOrigin(request, runtime.config.webOrigins);
    const current = await runtime.auth.api.getSession({ headers: request.headers });
    if (!current) throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
    return apiJson(await action({ runtime, actor: current.user }), status);
  } catch (error) {
    return apiFailure(error);
  }
}
