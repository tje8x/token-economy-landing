"use client";

export function Logo({ size = "large" }: { size?: "large" | "small" }) {
  const fontSize = size === "large" ? "text-4xl md:text-5xl" : "text-xl";

  return (
    <span
      className={`${fontSize} font-bold tracking-tight`}
      style={{ fontFamily: "var(--font-mono)", color: "var(--amber)" }}
    >
      ANVX
    </span>
  );
}
