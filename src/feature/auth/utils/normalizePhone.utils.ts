/** Normalizes a pasted international number or a national number for the selected calling code. */
export function normalizePhone(value: string, callingCode: string) {
	const entered = value.trim();
	if (!/^\+?[\d\s().-]+$/.test(entered)) return "";
	const compact = entered.replace(/[\s().-]/g, "");
	if (compact.startsWith("+")) return compact;
	if (compact.startsWith("00")) return "+" + compact.slice(2);
	const national = callingCode === "+1" ? compact : compact.replace(/^0/, "");
	return national ? callingCode + national : "";
}
