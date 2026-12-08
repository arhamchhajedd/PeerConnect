/**
 * Dynamic 1200x630 Open Graph preview card rendered via `next/og`.
 */

import { ImageResponse } from "next/og";
import type { CSSProperties, ReactElement } from "react";

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const WEIGHT_SEMIBOLD = 600;
const WEIGHT_EXTRABOLD = 800;
const WEIGHT_BLACK = 900;
const HEADLINE_LINE_HEIGHT = 1.08;

export const alt = "PeerConnect — Campus-Only Peer Skill Swapping";
export const size = { width: OG_WIDTH, height: OG_HEIGHT };
export const contentType = "image/png";

const FEATURE_PILLS = [
  { label: "Reciprocal Skill Matching", bg: "#d2f1e8" },
  { label: "Accepted-Only Chat", bg: "#ffe3c4" },
  { label: "5-Star Campus Reviews", bg: "#ffd9df" },
] as const;

const CANVAS_STYLE: CSSProperties = {
  width: "100%",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  backgroundColor: "#fbf6f2",
  padding: "56px 64px",
  fontFamily: "system-ui, -apple-system, sans-serif",
  color: "#141414",
};

const LOGO_BADGE_STYLE: CSSProperties = {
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
  fontWeight: WEIGHT_BLACK,
  color: "#141414",
};

const TOP_PILL_STYLE: CSSProperties = {
  display: "flex",
  alignItems: "center",
  backgroundColor: "#fff8d6",
  border: "3px solid #141414",
  borderRadius: "9999px",
  boxShadow: "4px 4px 0 #141414",
  padding: "10px 22px",
  fontSize: "18px",
  fontWeight: WEIGHT_EXTRABOLD,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
};

const HIGHLIGHT_STYLE: CSSProperties = {
  marginTop: "10px",
  display: "flex",
  alignSelf: "flex-start",
  backgroundColor: "#a78bfa",
  border: "3px solid #141414",
  borderRadius: "20px",
  boxShadow: "6px 6px 0 #141414",
  padding: "6px 20px",
};

function renderHeader(): ReactElement {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={LOGO_BADGE_STYLE}>PC</div>
        <span
          style={{
            fontSize: "34px",
            fontWeight: WEIGHT_EXTRABOLD,
            letterSpacing: "-0.03em",
          }}
        >
          PeerConnect
        </span>
      </div>
      <div style={TOP_PILL_STYLE}>Campus-Only · 100% Free</div>
    </div>
  );
}

function renderFeaturePills(): ReactElement {
  return (
    <div style={{ display: "flex", gap: "16px" }}>
      {FEATURE_PILLS.map((pill) => (
        <div
          key={pill.label}
          style={{
            backgroundColor: pill.bg,
            border: "2.5px solid #141414",
            borderRadius: "9999px",
            boxShadow: "3px 3px 0 #141414",
            padding: "10px 20px",
            fontSize: "18px",
            fontWeight: WEIGHT_EXTRABOLD,
          }}
        >
          {pill.label}
        </div>
      ))}
    </div>
  );
}

/**
 * Generates the PeerConnect Open Graph social card image.
 */
export default function OpenGraphImage(): ImageResponse {
  return new ImageResponse(
    (
      <div style={CANVAS_STYLE}>
        {renderHeader()}

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "64px",
              fontWeight: WEIGHT_BLACK,
              lineHeight: HEADLINE_LINE_HEIGHT,
              letterSpacing: "-0.04em",
            }}
          >
            <span>Teach what you&apos;re good at.</span>
            <span style={HIGHLIGHT_STYLE}>Learn what you need.</span>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: "24px",
              fontWeight: WEIGHT_SEMIBOLD,
              color: "#5b564f",
              maxWidth: "880px",
            }}
          >
            Trade skills directly with complementary peers on your campus—no
            paid tutors, real-time accepted chat, and 5-star peer reviews.
          </p>
        </div>

        {renderFeaturePills()}
      </div>
    ),
    { ...size }
  );
}
