import Image from "next/image";

type Props = { name: string; photo?: string; size?: number };

/** Renders a design avatar or the corresponding person's initial. */
export function PersonAvatar({ name, photo, size = 32 }: Props) {
  if (photo) return <Image src={"/design/" + photo + ".png"} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  return <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full bg-wash text-sm" style={{ width: size, height: size }}>{name[0]}</span>;
}
