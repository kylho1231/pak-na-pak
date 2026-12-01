import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://pak-na-pak.vercel.app";
  const lastModified = new Date("2026-12-02T00:00:00.000Z");

  return [
    { url: `${baseUrl}`, lastModified, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/menu`, lastModified, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/best-sellers`, lastModified, changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/unlimited`, lastModified, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/samgyupsal`, lastModified, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/location`, lastModified, changeFrequency: "weekly", priority: 0.8 },
  ];
}
