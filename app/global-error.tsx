"use client";

/**
 * Root-level global error boundary with self-contained inline styles
 * so recovery still renders even when root layout CSS fails to load.
 */

import { useEffect, type CSSProperties, type ReactElement } from "react";

import { logError } from "@/lib/logger";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const FONT_WEIGHT_BOLD = 800;
const HEADING_LINE_HEIGHT = 1.15;
const BODY_LINE_HEIGHT = 1.6;

const BODY_STYLE: CSSProperties = {
  margin: 0,
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#fbf6f2",
  color: "#141414",
  fontFamily: "system-ui, -apple-system, sans-serif",
  padding: "24px",
};

const CARD_STYLE: CSSProperties = {
  width: "100%",
  maxWidth: "480px",
  backgroundColor: "#ffffff",
  border: "2.5px solid #141414",
  borderRadius: "30px",
  boxShadow: "5px 5px 0 #141414",
  padding: "36px 28px",
  textAlign: "center",
};

const BADGE_STYLE: CSSProperties = {
  display: "inline-block",
  backgroundColor: "#fff8d6",
  border: "2px solid #141414",
  borderRadius: "9999px",
  padding: "4px 14px",
  fontSize: "12px",
  fontWeight: FONT_WEIGHT_BOLD,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
};

const HEADING_STYLE: CSSProperties = {
  marginTop: "16px",
  marginBottom: "10px",
  fontSize: "28px",
  fontWeight: FONT_WEIGHT_BOLD,
  lineHeight: HEADING_LINE_HEIGHT,
};

const COPY_STYLE: CSSProperties = {
  margin: "0 0 24px",
  fontSize: "15px",
  lineHeight: BODY_LINE_HEIGHT,
  color: "#5b564f",
};

const BUTTON_STYLE: CSSProperties = {
  cursor: "pointer",
  backgroundColor: "#1e1e1e",
  color: "#ffffff",
  border: "2px solid #141414",
  borderRadius: "9999px",
  boxShadow: "3px 3px 0 #141414",
  padding: "12px 24px",
  fontSize: "14px",
  fontWeight: FONT_WEIGHT_BOLD,
};

/**
 * Renders the last-resort full-document error recovery view.
 */
export default function GlobalError({
  error,
  reset,
}: GlobalErrorProps): ReactElement {
  useEffect(() => {
    logError("app/global-error", error.digest ?? "unexpected_error");
  }, [error]);

  return (
    <html lang="en">
      <body style={BODY_STYLE}>
        <main style={CARD_STYLE}>
          <div style={BADGE_STYLE}>PeerConnect · Recovery</div>
          <h1 style={HEADING_STYLE}>Something went wrong</h1>
          <p style={COPY_STYLE}>
            An unexpected error interrupted this page. Try reloading to continue.
          </p>
          <button type="button" onClick={reset} style={BUTTON_STYLE}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
