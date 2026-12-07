import { ImageResponse } from "next/og";

export const alt = "PeerConnect — Campus-Only Peer Skill Swapping";
export const size = {
  width: 1200,
  height: 630,
};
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
          backgroundColor: "#fbf6f2",
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#141414",
        }}
      >
        {/* Top Row: Brand + Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "18px",
                backgroundColor: "#a78bfa",
                border: "3px solid #141414",
                boxShadow: "4px 4px 0 #141414",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 900,
                color: "#141414",
              }}
            >
              PC
            </div>
            <span
              style={{
                fontSize: "34px",
                fontWeight: 800,
                letterSpacing: "-0.03em",
              }}
            >
              PeerConnect
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#fff8d6",
              border: "3px solid #141414",
              borderRadius: "9999px",
              boxShadow: "4px 4px 0 #141414",
              padding: "10px 22px",
              fontSize: "18px",
              fontWeight: 800,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Campus-Only · 100% Free
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "64px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.04em",
            }}
          >
            <span>Teach what you&apos;re good at.</span>
            <span
              style={{
                marginTop: "10px",
                display: "flex",
                alignSelf: "flex-start",
                backgroundColor: "#a78bfa",
                border: "3px solid #141414",
                borderRadius: "20px",
                boxShadow: "6px 6px 0 #141414",
                padding: "6px 20px",
              }}
            >
              Learn what you need.
            </span>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: "24px",
              fontWeight: 600,
              color: "#5b564f",
              maxWidth: "880px",
            }}
          >
            Trade skills directly with complementary peers on your campus—no
            paid tutors, real-time accepted chat, and 5-star peer reviews.
          </p>
        </div>

        {/* Bottom Feature Pills */}
        <div style={{ display: "flex", gap: "16px" }}>
          <div
            style={{
              backgroundColor: "#d2f1e8",
              border: "2.5px solid #141414",
              borderRadius: "9999px",
              boxShadow: "3px 3px 0 #141414",
              padding: "10px 20px",
              fontSize: "18px",
              fontWeight: 800,
            }}
          >
            Reciprocal Skill Matching
          </div>
          <div
            style={{
              backgroundColor: "#ffe3c4",
              border: "2.5px solid #141414",
              borderRadius: "9999px",
              boxShadow: "3px 3px 0 #141414",
              padding: "10px 20px",
              fontSize: "18px",
              fontWeight: 800,
            }}
          >
            Accepted-Only Chat
          </div>
          <div
            style={{
              backgroundColor: "#ffd9df",
              border: "2.5px solid #141414",
              borderRadius: "9999px",
              boxShadow: "3px 3px 0 #141414",
              padding: "10px 20px",
              fontSize: "18px",
              fontWeight: 800,
            }}
          >
            5-Star Campus Reviews
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
