import Image from "next/image";

type Props = { name: string; size?: number; className?: string };

/** Displays a decorative icon exported from the local design, sized in CSS pixels. */
export function DesignIcon({ name, size = 16, className = "" }: Props) {
  return <Image unoptimized src={"/design/icons/" + name + ".svg"} alt="" width={size} height={size} className={"shrink-0 object-contain " + className} />;
}
