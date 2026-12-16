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
			className="min-h-[max(100dvh,1396px)] bg-[#fafafa] font-inter text-[#303030]"
		>
			<header className="relative flex min-h-[65px] items-center justify-between gap-4 bg-[#f5f5f5] px-4 sm:px-6">
				<Link
					href="/"
					aria-label="Creators.app home"
					className="h-6 w-[74px] shrink-0 bg-[#b9bbba] sm:w-[110px]"
				/>
				<nav
					aria-label="Primary"
					className="hidden items-center gap-8 text-sm text-[#737373] md:flex lg:absolute lg:left-[29%]"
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
				<div className="flex shrink-0 items-center gap-4 text-sm sm:gap-6">
					<Link href="/auth" className="text-black hover:underline">
						Sign In
					</Link>
					<Link
						href="/auth/signup"
						className="rounded bg-[#202020] px-4 py-2 text-white"
					>
						Join as a Creator
					</Link>
				</div>
			</header>
			<main className="mx-auto px-4 pt-24 text-center">
				<p className="text-xs tracking-[.1em] text-[#8c8c8c]">
					PLACEHOLDER EYEBROW TEXT
				</p>
				<h1 className="mx-auto mt-5 max-w-[720px] text-[clamp(34px,4.5vw,48px)] leading-[1.18] font-bold">
					Lo-Fi Dummy Headline Goes Here
				</h1>
				<p className="mx-auto mt-6 max-w-[550px] text-lg leading-[1.2] text-[#676767]">
					Placeholder supporting copy for the dummy landing page. This
					text stands in for real messaging until content is
					finalized.
				</p>
				<div className="mt-5 flex justify-center gap-3 text-sm">
					<Link
						href="/auth/signup"
						className="rounded-sm bg-[#484848] px-6 py-3 text-white"
					>
						Get Started
					</Link>
					<Link
						href="/bookings/setup"
						className="rounded-sm border border-[#b5b5b5] bg-white px-6 py-3"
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
