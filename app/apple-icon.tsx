import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#fbf6f2",
          padding: "16px",
        }}
      >
        <div
          style={{
            width: "140px",
            height: "140px",
            borderRadius: "36px",
            backgroundColor: "#a78bfa",
            border: "8px solid #141414",
            boxShadow: "10px 10px 0 #141414",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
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

