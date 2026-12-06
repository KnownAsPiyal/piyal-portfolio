import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/content";

// The preview card LinkedIn, WhatsApp, Slack and X show when someone shares a link to the site
export const alt = "Portfolio preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

export default async function OpengraphImage() {
  const s = await getSettings();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(160deg, #1a1630 0%, #0b0e1a 55%)",
          color: "#ece8de",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#a9acbd" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: s.available ? "#8fd3a8" : "#7d8197" }} />
          {s.status_line}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -2 }}>{s.name}</div>
          <div style={{ fontSize: 40, color: "#f4a259" }}>{s.role}</div>
          <div style={{ fontSize: 30, color: "#a9acbd", maxWidth: 960, lineHeight: 1.35 }}>{s.headline}</div>
        </div>
      </div>
    ),
    size,
  );
}
