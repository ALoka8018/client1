import { ImageResponse } from "next/og";
import { COMPANY } from "@/lib/company";

export const alt = `${COMPANY.brandName} — Non-Invasive Leak Detection & Waterproofing`;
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
          padding: "64px 72px",
          background: "linear-gradient(135deg, #120438 0%, #240046 55%, #3c096c 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: "#ff9e00",
            }}
          >
            <span>{COMPANY.brandName.toUpperCase()}</span>
          </div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(255, 109, 0, 0.2)",
              border: "1px solid rgba(255, 158, 0, 0.5)",
              color: "#ffd166",
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            PAN-INDIA DIAGNOSTICS
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              maxWidth: "960px",
            }}
          >
            Find Hidden Water Leaks Without Breaking Your Walls.
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#e0d7f5",
              maxWidth: "880px",
              lineHeight: 1.4,
            }}
          >
            Thermal Imaging • Acoustic Sensors • Precision Waterproofing • 5–15 Year Warranty
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.18)",
            paddingTop: "24px",
            fontSize: 24,
            color: "#d4c7f0",
          }}
        >
          <span>{COMPANY.legalName}</span>
          <span style={{ color: "#ffffff", fontWeight: 700 }}>{COMPANY.phoneDisplay}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
