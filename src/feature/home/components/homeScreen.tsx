import Link from "next/link";

type Props = { isBackdrop?: boolean };

const navItems = [
	["Nav 1", "/"],
	["Nav 2", "/website"],
	["Nav 3", "/bookings"],
	["Nav 4", "/bookings/setup"],
] as const;

/** Renders the low-fidelity landing frame and entry points into the creator flows. */
export function HomeScreen({ isBackdrop = false }: Props) {
	return (
		<div
			inert={isBackdrop}
			aria-hidden={isBackdrop || undefined}
			className="min-h-[max(100dvh,1396px)] bg-[#fafafa] font-inter text-[#333]"
		>
			<header className="relative flex min-h-[65px] items-center justify-between gap-4 bg-[#f5f5f5] px-4 sm:px-6">
				<Link
					href="/"
					aria-label="Creators.app home"
					className="h-6 w-[74px] shrink-0 bg-[#bfbfbf] sm:w-[110px]"
				/>
				<nav
					aria-label="Primary"
					className="hidden items-center gap-8 bg-white text-sm leading-[17px] text-[#737373] md:flex lg:absolute lg:left-[28.935%] lg:w-[250px] lg:justify-between"
				>
					{navItems.map(([label, href]) => (
						<Link
							href={href}
							key={label}
							className="hover:underline"
						>
							{label}
						</Link>
					))}
				</nav>
				<div className="flex shrink-0 items-center gap-4 text-sm leading-[17px] sm:gap-6">
					{!isBackdrop && <Link href="/auth" className="text-black hover:underline">
						Sign In
					</Link>}
					<Link
						href="/auth/signup"
						className="rounded bg-[#202020] text-center sm:w-[145px] px-4 py-2 text-white"
					>
						Join as a Creator
					</Link>
				</div>
			</header>
			<main className="mx-auto px-4 pt-24 text-center">
				<p className="mx-auto w-fit text-xs leading-[15px] tracking-[1.2px] text-[#8c8c8c]">
					PLACEHOLDER EYEBROW TEXT
				</p>
				<h1 className="mx-auto mt-5 max-w-[760px] text-[clamp(34px,4.5vw,48px)] leading-[1.20834] font-bold">
					Lo-Fi Dummy Headline Goes{" "}<br className="hidden lg:block" />Here
				</h1>
				<p className="mx-auto mt-5 max-w-[560px] text-lg leading-[22px] text-[#737373]">
					Placeholder supporting copy for the dummy landing page. This
					text stands in for real messaging until content is
					finalized.
				</p>
				<div className="mx-auto mt-5 flex w-fit justify-center gap-3 bg-white text-sm leading-[17px]">
					<Link
						href="/auth/signup"
						className="inline-flex min-h-[43px] w-[126px] items-center justify-center rounded-sm bg-[#484848] text-white"
					>
						Get Started
					</Link>
					<Link
						href="/bookings/setup"
						className="inline-flex min-h-[43px] w-[126px] items-center justify-center rounded-sm border border-[#b5b5b5] bg-white text-[#4d4d4d]"
					>
						Learn More
					</Link>
				</div>
				<div className="mx-auto mt-5 grid aspect-[50/23] w-full max-w-[1000px] place-items-center bg-[#d9d9d9] text-sm text-[#8c8c8c]">
					IMAGE PLACEHOLDER
				</div>
			</main>
		</div>
	);
}
