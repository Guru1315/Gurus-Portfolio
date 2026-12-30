import type { MetadataRoute } from "next";
import { site } from "@/components/sites/portfolio/content";

// /manifest.webmanifest: what lets browsers install the site as an app. Next links it from every page.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",   // the app's identity: changing it would make every installed copy a different app
    name: `${site.name} · Portfolio`,
    short_name: site.name,   // under the icon
    description: site.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#1A1818",   // the splash screen, the same colour the page loader opens on
    theme_color: "#1A1818",
    lang: "en",
    categories: ["portfolio", "business"],
    icons: [
      { src: "/app/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Android crops these to its own shape, so the door sits further in
      { src: "/app/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/app/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // shown in the browser's install box, like an app store page
    screenshots: [
      { src: "/app/phone-home.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "Home" },
      { src: "/app/phone-doors.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "A door for every skill" },
      { src: "/app/phone-story.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "My story" },
      { src: "/app/wide-home.jpg", sizes: "1440x900", type: "image/jpeg", form_factor: "wide", label: "Home" },
      { src: "/app/wide-doors.jpg", sizes: "1440x900", type: "image/jpeg", form_factor: "wide", label: "A door for every skill" },
    ],
  };
}
