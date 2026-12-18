import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const dynamic = "force-static";
export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          background: "#080d19",
          color: "#f8fafc",
        }}
      >
        <div style={{ display: "flex", height: 8, width: 360 }}>
          <div style={{ flex: 1, background: "#00d4ff" }} />
          <div style={{ flex: 1, background: "#ff9900" }} />
          <div style={{ flex: 1, background: "#8b5cf6" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, letterSpacing: -2 }}>{profile.name}</div>
          <div style={{ fontSize: 42, color: "#00d4ff", marginTop: 12 }}>{profile.role}</div>
        </div>
        <div style={{ fontSize: 30, color: "#94a3b8" }}>AWS, OpenStack, Linux, API gateways, CI/CD</div>
      </div>
    ),
    size,
  );
}
