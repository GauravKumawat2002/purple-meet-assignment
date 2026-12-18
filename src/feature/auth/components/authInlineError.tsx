import { DesignIcon } from "@/components/designIcon";

/** Announces a validation error next to the field that needs attention. */
export function AuthInlineError({ id, message }: { id: string; message: string }) {
	return (
		<p id={id} role="alert" className="flex min-h-[15px] min-w-0 items-start gap-1.5 text-xs leading-[15px] wrap-anywhere text-red-700">
			<DesignIcon name="warning" size={14} className="mt-px" />
			{message}
		</p>
	);
}
