import type { Metadata } from "next";
import "@fontsource-variable/figtree";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/urbanist";
import { WebsiteScreen } from "@/feature/website/components/websiteScreen";

export const metadata: Metadata = { title: "Your website" };

/** Opens the creator website preview and customization screen. */
export default function WebsitePage() {
  return <WebsiteScreen />;
}
