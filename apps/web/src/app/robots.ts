import type { MetadataRoute } from "next";
import { COMPANY } from "@/lib/company";

const DISALLOWED_PATHS = [
  "/admin",
  "/admin/",
  "/dashboard",
  "/account",
  "/account/",
  "/bookings",
  "/support",
  "/technician",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/auth/",
  "/api/",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = COMPANY.siteUrl.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
          "Applebot",
        ],
        allow: ["/", "/llms.txt"],
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
