"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DesignIcon } from "@/components/designIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { demoAccount, type CreatorProfile } from "../data/authDemo.data";
import { cropAvatar } from "../utils/cropAvatar.utils";

type Props = { onComplete: (profile: CreatorProfile) => void };

/** Collects the creator name and username, with a preview and optional cropped photo. */
export function CreatorProfileForm({ onComplete }: Props) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [photo, setPhoto] = useState("");
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const upload = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  /** Opens the crop preview after checking the selected image type and dimensions. */
  async function choosePhoto(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setFileError("Choose a PNG or JPG image up to 5 MB.");
      return;
    }
    const source = URL.createObjectURL(file);
    try {
      const bitmap = await createImageBitmap(file);
      const isLargeEnough = bitmap.width >= 300 && bitmap.height >= 300;
      bitmap.close();
      if (!isLargeEnough) throw new Error("Image dimensions are too small.");
      setFileError("");
      setZoom(1);
      setPhoto(source);
    } catch {
      URL.revokeObjectURL(source);
      setFileError("Upload a valid image at least 300 × 300px.");
    }
  }

  /** Updates the profile picture with the crop currently shown in the preview. */
  async function applyPhoto() {
    try {
      setAvatar(await cropAvatar(photo, zoom));
      setPhoto("");
    } catch {
      setPhoto("");
      setFileError("Upload failed. Please try again.");
    }
  }

  /** Validates the username and sends the finished profile to onboarding. */
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[a-z0-9._]{3,30}$/.test(username)) {
      setError("Use 3–30 letters, numbers, dots, or underscores.");
      return;
    }
    if (demoAccount.reservedUsernames.includes(username)) {
      setError("This username is already taken.");
      return;
    }
    onComplete({ firstName: firstName.trim(), lastName: lastName.trim(), username, avatar });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 px-6 py-10 sm:px-10 sm:py-12">
      <div className="text-center font-inter">
        <h1 id="auth-title" className="text-[28px] leading-tight font-bold text-label">Complete your profile</h1>
        <p className="mt-6 text-sm text-muted">This is how fans will see you.</p>
      </div>
      <div className="grid justify-items-center gap-2">
        <button type="button" aria-label="Upload profile photo" onClick={() => upload.current?.click()} className="relative grid size-[90px] place-items-center rounded-full bg-[#d7d7d7]">
          {avatar ? <Image unoptimized src={avatar} alt="Profile photo preview" width={90} height={90} className="rounded-full" /> : <DesignIcon name="profile" size={24} />}
          <span className="absolute right-0 bottom-0 grid size-[22px] place-items-center rounded-full bg-label text-sm text-white">+</span>
        </button>
        <input ref={upload} type="file" accept="image/png,image/jpeg" hidden onChange={(event) => { void choosePhoto(event.target.files?.[0]); event.target.value = ""; }} />
        {fileError && <p role="alert" className="text-sm text-red-600">{fileError}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1 text-[13px] text-muted">First Name
          <input required autoComplete="given-name" className="field text-base" placeholder="First name" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
        </label>
        <label className="grid gap-1 text-[13px] text-muted">Last Name
          <input required autoComplete="family-name" className="field text-base" placeholder="Last name" value={lastName} onChange={(event) => setLastName(event.target.value)} />
        </label>
      </div>
      <label className="grid gap-1 text-[13px] text-muted">Username
        <input required autoComplete="username" spellCheck={false} className="field text-base" placeholder="Username" aria-invalid={Boolean(error)} aria-describedby={error ? "username-error" : undefined} value={username} onChange={(event) => { setUsername(event.target.value.toLowerCase()); setError(""); }} />
      </label>
      {error && <p id="username-error" role="alert" className="-mt-4 text-sm text-red-600">{error}</p>}
      {error === "This username is already taken." && <div className="-mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">Try: {demoAccount.suggestions.map((name) => <button className="rounded-full bg-wash px-3 py-1" type="button" key={name} onClick={() => { setUsername(name); setError(""); }}>{name}</button>)}</div>}
      <p className="text-center text-xs text-subtle">creators.app/{username || "username"}</p>
      <button className="button button-dark min-h-12 w-full justify-start rounded-[8px] px-6 text-base font-semibold" disabled={!firstName.trim() || !lastName.trim() || !username}>Continue</button>
      {photo && <SurfaceDialog titleId="crop-title" onClose={() => setPhoto("")} maxWidth={440}>
        <div className="grid gap-4 p-6 sm:p-8">
          <h2 id="crop-title" className="text-center text-xl font-semibold">Crop your photo</h2>
          <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full bg-wash">
            <Image unoptimized src={photo} alt="Photo crop preview" fill sizes="376px" className="object-cover" style={{ transform: "scale(" + zoom + ")" }} />
          </div>
          <label className="grid gap-1 text-xs text-muted">Zoom<input type="range" min="1" max="3" step=".05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label>
          <p className="text-center text-xs text-muted">For best results, use a PNG or JPG image at least 300 × 300px.</p>
          <div className="flex justify-end gap-2">
            <button type="button" className="button" onClick={() => setPhoto("")}>Cancel</button>
            <button type="button" className="button button-dark" onClick={() => void applyPhoto()}>Save photo</button>
          </div>
        </div>
      </SurfaceDialog>}
    </form>
  );
}
