"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DesignIcon } from "@/components/designIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { profileSchema } from "@/feature/auth/schemas/auth.schema";
import { ApiClientError } from "@/service/apiClient.service";
import type { CreatorProfile } from "@/types/api.types";
import { useSaveCreatorProfileMutation } from "../queries/auth.queries";
import { cropAvatar } from "../utils/cropAvatar.utils";

type Props = { initialProfile?: CreatorProfile | null; editing?: boolean; onComplete: () => void };

const visibleCropRatio = 280 / 376;
const usernameTakenMessage = "This username is already taken.";

/** Collects the creator name, username and profile photo for onboarding or profile edits. */
export function CreatorProfileForm({ initialProfile, editing, onComplete }: Props) {
	const save = useSaveCreatorProfileMutation(onComplete);
	const [firstName, setFirstName] = useState(initialProfile?.firstName ?? "");
	const [lastName, setLastName] = useState(initialProfile?.lastName ?? "");
	const [username, setUsername] = useState(initialProfile?.username ?? "");
	const [avatar, setAvatar] = useState(initialProfile?.avatar ?? "");
	const [photo, setPhoto] = useState("");
	const [cropFailed, setCropFailed] = useState(false);
	const [zoom, setZoom] = useState(1);
	const [error, setError] = useState("");
	const [fileError, setFileError] = useState("");
	const upload = useRef<HTMLInputElement>(null);
	const surname = lastName.toLowerCase().replace(/[^a-z0-9]/g, "");
	const stem = username.slice(0, 25).replace(/[._]+$/, "");
	const suggestions = [
		stem + "." + (surname.slice(0, 29 - stem.length) || "co"),
		stem + "_" + (surname[0] || "me"),
		"its" + stem,
	];

	useEffect(
		() => () => {
			if (photo) URL.revokeObjectURL(photo);
		},
		[photo],
	);

	/** Opens the crop preview after checking the selected image type and dimensions. */
	async function choosePhoto(file?: File) {
		if (!file) return;
		if (file.size > 5 * 1024 * 1024) {
			setFileError("This file is too large. Please use a PNG or JPG under 5MB.");
			return;
		}
		if (!["image/png", "image/jpeg"].includes(file.type)) {
			setFileError("Please choose a PNG or JPG image.");
			return;
		}
		const source = URL.createObjectURL(file);
		try {
			const bitmap = await createImageBitmap(file);
			const isLargeEnough = bitmap.width >= 300 && bitmap.height >= 300;
			bitmap.close();
			if (!isLargeEnough)
				throw new Error("Image dimensions are too small.");
			setFileError("");
			setCropFailed(false);
			setZoom(1);
			setPhoto(source);
		} catch {
			URL.revokeObjectURL(source);
			setFileError("Upload a valid image at least 300 × 300px.");
		}
	}

	/** Updates the profile picture with the crop currently shown in the preview. */
	async function applyPhoto() {
		setCropFailed(false);
		try {
			setAvatar(await cropAvatar(photo, zoom / visibleCropRatio));
			setPhoto("");
		} catch {
			setCropFailed(true);
		}
	}

	/** Validates and saves profile details before returning control to the caller. */
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (save.isPending) return;
		if (!initialProfile && !avatar) {
			setFileError("A profile photo is required");
			return;
		}
		const profile = profileSchema.safeParse({
			firstName,
			lastName,
			username,
			avatar,
		});
		if (!profile.success) {
			setError(profile.error.issues[0].message);
			return;
		}
		try {
			await save.mutateAsync(profile.data);
		} catch (failure) {
			if (failure instanceof ApiClientError && failure.fields?.avatar) {
				setFileError(failure.message);
				return;
			}
			setError(
				failure instanceof ApiClientError
					? failure.message
					: "Couldn’t save your profile.",
			);
		}
	}

	return (
		<form
			onSubmit={(event) => void submit(event)}
			onPaste={(event) => {
				const file = event.clipboardData.files[0];
				if (!file || photo || save.isPending) return;
				event.preventDefault();
				void choosePhoto(file);
			}}
			onDragOver={(event) => {
				if (event.dataTransfer.types.includes("Files")) event.preventDefault();
			}}
			onDrop={(event) => {
				if (!event.dataTransfer.types.includes("Files")) return;
				event.preventDefault();
				if (!photo && !save.isPending) void choosePhoto(event.dataTransfer.files[0]);
			}}
			className="grid gap-6 px-6 py-10 font-inter sm:px-10 sm:py-12"
		>
			<div className="text-center font-inter">
				<h1
					id="auth-title"
					className="text-[28px] leading-[34px] font-bold text-label"
				>
					{editing ? "Edit your profile" : "Complete your profile"}
				</h1>
				<p className="mt-6 text-sm leading-[17px] text-muted">
					This is how fans will see you.
				</p>
			</div>
			<div className="grid justify-items-center gap-2">
				<button
					type="button"
					aria-label={avatar ? "Replace profile photo" : "Upload profile photo"}
					title="Choose, drop or paste a PNG or JPG, at least 300 × 300px and up to 5MB"
					disabled={save.isPending}
					onClick={() => upload.current?.click()}
					className="grid justify-items-center gap-1.5"
				>
					<span className={`relative grid place-items-center rounded-full bg-[#d9d9d9] ${photo ? "size-[68px]" : "size-[90px]"} ${fileError ? "ring-1 ring-[#e5484d]" : ""}`}>
						{avatar ? (
							<Image
								unoptimized
								src={avatar}
								alt="Profile photo preview"
								width={90}
								height={90}
								className="size-full rounded-full"
							/>
						) : (
							<>
								<DesignIcon name="profile" size={32} />
								<span aria-hidden="true" className="absolute right-0 bottom-0 grid size-[22px] place-items-center rounded-full bg-label text-sm font-bold text-white">
									+
								</span>
							</>
						)}
					</span>
					{avatar && !photo && error !== usernameTakenMessage && (
						<span className="text-[13px] leading-4 font-medium text-muted">Replace Photo</span>
					)}
				</button>
				<input
					ref={upload}
					type="file"
					accept="image/png,image/jpeg"
					hidden
					onChange={(event) => {
						void choosePhoto(event.target.files?.[0]);
						event.target.value = "";
					}}
				/>
			</div>
			{fileError && (
				<p role="alert" className="flex items-center justify-center gap-1.5 text-xs leading-4 text-[#9c2226]">
					<DesignIcon name="warning" size={16} />
					{fileError}
				</p>
			)}
			<div className="grid grid-cols-2 gap-3">
				<label className="grid gap-1.5 text-[13px] leading-4 font-medium text-muted">
					First Name
					<input
						required
						autoComplete="given-name"
						className="field font-sans text-base font-normal"
						placeholder="First name"
						value={firstName}
						onChange={(event) => setFirstName(event.target.value)}
					/>
				</label>
				<label className="grid gap-1.5 text-[13px] leading-4 font-medium text-muted">
					Last Name
					<input
						required
						autoComplete="family-name"
						className="field font-sans text-base font-normal"
						placeholder="Last name"
						value={lastName}
						onChange={(event) => setLastName(event.target.value)}
					/>
				</label>
			</div>
			<div className="grid gap-1.5">
				<label htmlFor="creator-username" className="text-[13px] leading-4 font-medium text-muted">Username</label>
				<input
					id="creator-username"
					required
					autoComplete="username"
					spellCheck={false}
					className="field font-sans text-base font-normal"
					placeholder="Choose a username"
					aria-invalid={Boolean(error)}
					aria-describedby={error ? "username-error" : undefined}
					value={username}
					onChange={(event) => {
						setUsername(event.target.value.toLowerCase());
						setError("");
					}}
				/>
				{error && (
					<p id="username-error" role="alert" className="flex items-center gap-1.5 text-xs leading-[15px] text-[#db332e]">
						<DesignIcon name="warning" size={14} />
						{error}
					</p>
				)}
				{error === usernameTakenMessage && (
					<div className="flex flex-wrap items-center gap-2 text-xs leading-[15px] text-muted">
						Try:{" "}
						{suggestions.map((name) => (
							<button
								className="rounded-full bg-wash px-2.5 py-1 text-ink"
								type="button"
								key={name}
								onClick={() => {
									setUsername(name);
									setError("");
								}}
							>
								{name}
							</button>
						))}
					</div>
				)}
			</div>
			<p className="break-all text-center text-xs leading-[15px] text-subtle">
				creators.app/{username || "username"}
			</p>
			<button
				data-photo-error={fileError && !avatar ? true : undefined}
				className={"button button-dark min-h-12 w-full rounded-[8px] px-6 font-sans text-base font-semibold " +
					(avatar && !error ? "border-[#592eff] bg-[#592eff] hover:bg-[#4d28db]" : "")}
				disabled={
					save.isPending ||
					Boolean(fileError && !avatar) ||
					!firstName.trim() ||
					!lastName.trim() ||
					!username
				}
			>
				{save.isPending ? "Saving…" : editing ? "Save changes" : "Continue"}
			</button>
			{photo && (
				<SurfaceDialog
					titleId="crop-title"
					onClose={() => setPhoto("")}
					maxWidth={440}
					className="auth-crop-dialog bg-white"
				>
					<div className="grid gap-5 p-6 sm:p-8">
						<h2
							id="crop-title"
							className="text-center text-[22px] leading-[27px] font-bold text-label"
						>
							{cropFailed ? "Upload failed" : "Crop your photo"}
						</h2>
						{cropFailed ? (
							<p role="alert" className="text-center text-[13px] leading-4 text-muted">
								Try again or choose a different image.
							</p>
						) : (
							<p className="mx-auto min-h-8 text-center text-[13px] leading-4 text-muted">
								For best results, use a PNG or JPG image at least 300 × 300px.
							</p>
						)}
						<div className="relative mx-auto aspect-square w-full overflow-hidden rounded-[12px] bg-[#f1f0ec]">
							<Image
								unoptimized
								src={photo}
								alt="Photo crop preview"
								fill
								sizes="376px"
								className={`object-cover ${cropFailed ? "invisible" : ""}`}
								style={{ transform: "scale(" + zoom + ")" }}
							/>
							{cropFailed ? (
								<div className="absolute inset-0 grid content-center justify-items-center gap-3.5 text-sm font-medium text-label">
									<span className="grid size-14 place-items-center rounded-full bg-white"><DesignIcon name="warning" size={28} /></span>
									Upload failed
								</div>
							) : (
								<div
									aria-hidden="true"
									className="pointer-events-none absolute top-1/2 left-1/2 aspect-square -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_100vmax_#0000004d]"
									style={{ width: 100 * visibleCropRatio + "%" }}
								/>
							)}
						</div>
						{!cropFailed && <label className="grid h-5 grid-cols-[16px_minmax(0,1fr)_20px] items-center gap-3.5">
							<span className="sr-only">Zoom</span>
							<DesignIcon name="photo" size={16} />
							<input
								type="range"
								min="1"
								max="3"
								step=".05"
								value={zoom}
								className="crop-zoom w-full accent-ink"
								onChange={(event) =>
									setZoom(Number(event.target.value))
								}
							/>
							<DesignIcon name="photo" size={20} />
						</label>}
						<div className="grid grid-cols-[158fr_206fr] gap-3">
							<button
								type="button"
								className="button button-quiet min-h-12 font-medium text-muted"
								onClick={() => setPhoto("")}
							>
								Cancel
							</button>
							<button
								type="button"
								className="button button-dark min-h-12 rounded-lg font-sans text-base font-semibold"
								onClick={() => void applyPhoto()}
							>
								{cropFailed ? "Try Again" : "Save Photo"}
							</button>
						</div>
					</div>
				</SurfaceDialog>
			)}
		</form>
	);
}
