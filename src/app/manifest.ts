// Web app manifest: lets phones install the console from the browser
// ("Add to Home screen" / "Install app") so it opens full-screen from an icon.
// Next.js serves this at /manifest.webmanifest and links it from every page.
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UK Stylish Club Management",
    short_name: "UKSC",
    description: "Operations console for UK Stylish Club.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f1f2f4",
    theme_color: "#008060",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
