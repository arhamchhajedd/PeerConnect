"use client";

import { useEffect } from "react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("[app/global-error]", error.digest ?? "unexpected_error");
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#fbf6f2",
          color: "#141414",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "24px",
        }}
      >
        <main
          style={{
            width: "100%",
            maxWidth: "480px",
            backgroundColor: "#ffffff",
            border: "2.5px solid #141414",
            borderRadius: "30px",
            boxShadow: "5px 5px 0 #141414",
            padding: "36px 28px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              backgroundColor: "#fff8d6",
              border: "2px solid #141414",
              borderRadius: "9999px",
              padding: "4px 14px",
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            PeerConnect · Recovery
          </div>
          <h1
            style={{
              marginTop: "16px",
              marginBottom: "10px",
              fontSize: "28px",
              fontWeight: 800,
              lineHeight: 1.15,
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              margin: "0 0 24px",
              fontSize: "15px",
              lineHeight: 1.6,
              color: "#5b564f",
            }}
          >
            An unexpected error interrupted this page. Try reloading to continue.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              cursor: "pointer",
              backgroundColor: "#1e1e1e",
              color: "#ffffff",
              border: "2px solid #141414",
              borderRadius: "9999px",
              boxShadow: "3px 3px 0 #141414",
              padding: "12px 24px",
              fontSize: "14px",
              fontWeight: 800,
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
