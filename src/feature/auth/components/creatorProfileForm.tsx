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

type Props = { initialProfile?: CreatorProfile | null; onComplete: () => void };

/** Collects the creator name, username and profile photo for onboarding or profile edits. */
export function CreatorProfileForm({ initialProfile, onComplete }: Props) {
	const save = useSaveCreatorProfileMutation();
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

	useEffect(
		() => () => {
			if (photo) URL.revokeObjectURL(photo);
		},
		[photo],
	);

	/** Opens the crop preview after checking the selected image type and dimensions. */
	async function choosePhoto(file?: File) {
		if (!file) return;
		if (
			!["image/png", "image/jpeg"].includes(file.type) ||
			file.size > 5 * 1024 * 1024
		) {
			setFileError("Choose a PNG or JPG image up to 5 MB.");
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
			setAvatar(await cropAvatar(photo, zoom));
			setPhoto("");
		} catch {
			setCropFailed(true);
		}
	}

	/** Validates the username and sends the finished profile to onboarding. */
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
			onComplete();
		} catch (failure) {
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
			className="grid gap-6 px-6 py-10 sm:px-10 sm:py-12"
		>
			<div className="text-center font-inter">
				<h1
					id="auth-title"
					className="text-[28px] leading-tight font-bold text-label"
				>
					Complete your profile
				</h1>
				<p className="mt-6 text-sm text-muted">
					This is how fans will see you.
				</p>
			</div>
			<div className="grid justify-items-center gap-2">
				<button
					type="button"
					aria-label={avatar ? "Replace profile photo" : "Upload profile photo"}
					onClick={() => upload.current?.click()}
					className="grid justify-items-center gap-1.5"
				>
					<span className="relative grid size-[90px] place-items-center rounded-full bg-[#d7d7d7]">
						{avatar ? (
							<Image
								unoptimized
								src={avatar}
								alt="Profile photo preview"
								width={90}
								height={90}
								className="rounded-full"
							/>
						) : (
							<>
								<DesignIcon name="profile" size={24} />
								<span aria-hidden="true" className="absolute right-0 bottom-0 grid size-[22px] place-items-center rounded-full bg-label text-sm text-white">
									+
								</span>
							</>
						)}
					</span>
					{avatar && <span className="text-xs leading-4 text-label">Replace Photo</span>}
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
				{fileError && (
					<p role="alert" className="text-sm text-red-600">
						{fileError}
					</p>
				)}
			</div>
			<div className="grid grid-cols-2 gap-3">
				<label className="grid gap-1 text-[13px] text-muted">
					First Name
					<input
						required
						autoComplete="given-name"
						className="field text-base"
						placeholder="First name"
						value={firstName}
						onChange={(event) => setFirstName(event.target.value)}
					/>
				</label>
				<label className="grid gap-1 text-[13px] text-muted">
					Last Name
					<input
						required
						autoComplete="family-name"
						className="field text-base"
						placeholder="Last name"
						value={lastName}
						onChange={(event) => setLastName(event.target.value)}
					/>
				</label>
			</div>
			<label className="grid gap-1 text-[13px] text-muted">
				Username
				<input
					required
					autoComplete="username"
					spellCheck={false}
					className="field text-base"
					placeholder="Username"
					aria-invalid={Boolean(error)}
					aria-describedby={error ? "username-error" : undefined}
					value={username}
					onChange={(event) => {
						setUsername(event.target.value.toLowerCase());
						setError("");
					}}
				/>
			</label>
			{error && (
				<p
					id="username-error"
					role="alert"
					className="-mt-4 text-sm text-red-600"
				>
					{error}
				</p>
			)}
			{error === "This username is already taken." && (
				<div className="-mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
					Try:{" "}
					{[
						username.slice(0, 25) + ".co",
						username.slice(0, 25) + "_me",
						"its" + username.slice(0, 25),
					].map((name) => (
						<button
							className="rounded-full bg-wash px-3 py-1"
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
			<p className="text-center text-xs text-subtle">
				creators.app/{username || "username"}
			</p>
			<button
				className="button button-dark min-h-12 w-full justify-start rounded-[8px] px-6 text-base font-semibold"
				disabled={
					save.isPending ||
					!firstName.trim() ||
					!lastName.trim() ||
					!username
				}
			>
				{save.isPending ? "Saving…" : "Continue"}
			</button>
			{photo && (
				<SurfaceDialog
					titleId="crop-title"
					onClose={() => setPhoto("")}
					maxWidth={440}
				>
					<div className="grid gap-4 p-6 sm:p-8">
						<h2
							id="crop-title"
							className="text-center text-xl font-semibold"
						>
							{cropFailed ? "Upload failed" : "Crop your photo"}
						</h2>
						{cropFailed && (
							<p role="alert" className="text-center text-sm text-muted">
								Try cropping the photo again or choose a different image.
							</p>
						)}
						<div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full bg-wash">
							<Image
								unoptimized
								src={photo}
								alt="Photo crop preview"
								fill
								sizes="376px"
								className="object-cover"
								style={{ transform: "scale(" + zoom + ")" }}
							/>
						</div>
						<label className="grid gap-1 text-xs text-muted">
							Zoom
							<input
								type="range"
								min="1"
								max="3"
								step=".05"
								value={zoom}
								onChange={(event) =>
									setZoom(Number(event.target.value))
								}
							/>
						</label>
						<p className="text-center text-xs text-muted">
							For best results, use a PNG or JPG image at least
							300 × 300px.
						</p>
						<div className="flex justify-end gap-2">
							<button
								type="button"
								className="button"
								onClick={() => setPhoto("")}
							>
								Cancel
							</button>
							<button
								type="button"
								className="button button-dark"
								onClick={() => void applyPhoto()}
							>
								{cropFailed ? "Try again" : "Save photo"}
							</button>
						</div>
					</div>
				</SurfaceDialog>
			)}
		</form>
	);
}
