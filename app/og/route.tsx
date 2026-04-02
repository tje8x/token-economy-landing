import { ImageResponse } from "next/og";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#ffffff",
          fontFamily: "monospace",
          position: "relative",
        }}
      >
        <div
          style={{
            fontSize: 120,
            fontWeight: 700,
            color: "#E8731A",
            letterSpacing: "-0.02em",
            display: "flex",
          }}
        >
          ANVX
        </div>
        <div
          style={{
            fontSize: 28,
            color: "#1a1a2e",
            marginTop: 20,
            display: "flex",
          }}
        >
          Token Economy Intelligence
        </div>
        <div
          style={{
            fontSize: 18,
            color: "#52526a",
            marginTop: 12,
            display: "flex",
            textAlign: "center",
            maxWidth: 800,
          }}
        >
          Unified intelligence and execution across all your finances — LLM inference, APIs, cloud, crypto, and traditional banking.
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
