/** Accepts a public booking route as an internal destination after authentication. */
export function bookingReturnPath(value: unknown) {
	return typeof value === "string" && /^\/book\/[a-z0-9][a-z0-9._]{1,28}[a-z0-9]$/.test(value)
		? value
		: undefined;
}
