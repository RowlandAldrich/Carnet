import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Carnet",
    short_name: "Carnet",
    description: "Service records for mechanics and car owners.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#eef1ec",
    theme_color: "#f8faf6",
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
  }
}
