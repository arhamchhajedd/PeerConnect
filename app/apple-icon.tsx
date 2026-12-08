/**
 * Dynamic Apple touch icon (`180x180`) rendered via `next/og`.
 */

import { ImageResponse } from "next/og";
import type { CSSProperties } from "react";

const ICON_DIMENSION = 180;

export const size = {
  width: ICON_DIMENSION,
  height: ICON_DIMENSION,
};
export const contentType = "image/png";

const OUTER_STYLE: CSSProperties = {
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#fbf6f2",
  padding: "16px",
};

const TILE_STYLE: CSSProperties = {
  width: "140px",
  height: "140px",
  borderRadius: "36px",
  backgroundColor: "#a78bfa",
  border: "8px solid #141414",
  boxShadow: "10px 10px 0 #141414",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

/**
 * Generates the PeerConnect Apple touch icon PNG.
 */
export default function AppleIcon(): ImageResponse {
  return new ImageResponse(
    (
      <div style={OUTER_STYLE}>
        <div style={TILE_STYLE}>
          <svg
            width="84"
            height="84"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M16 23H48M48 23L38 13M48 23L38 33"
              stroke="#141414"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M48 41H16M16 41L26 31M16 41L26 51"
              stroke="#141414"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    ),
    { ...size }
  );
}
