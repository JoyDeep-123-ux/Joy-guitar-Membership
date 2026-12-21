export function GET() {
  return Response.json(
    {
      name: "Joy Admin",
      short_name: "Joy Admin",
      description: "Approve Joy's Guitar Lessons students fast.",
      start_url: "/admin",
      scope: "/",
      display: "standalone",
      orientation: "portrait",
      background_color: "#fff8ec",
      theme_color: "#0d4f4a",
      icons: [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
