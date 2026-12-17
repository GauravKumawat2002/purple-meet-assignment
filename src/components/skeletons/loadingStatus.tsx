import type { ReactNode } from "react";

/** Announces a loading region once and hides its visual placeholders from assistive technology. */
export function LoadingStatus({ label, children }: { label: string; children: ReactNode }) {
	return (
		<>
			<span role="status" className="sr-only">{label}</span>
			<div aria-hidden="true">{children}</div>
		</>
	);
}
