"use client";

const LOGOS = [
  { src: "/logos/openai.svg", alt: "OpenAI" },
  { src: "/logos/anthropic.svg", alt: "Anthropic" },
  { src: "/logos/aws.svg", alt: "AWS" },
  { src: "/logos/GCP.svg", alt: "Google Cloud" },
  { src: "/logos/stripe.svg", alt: "Stripe" },
  { src: "/logos/vercel.svg", alt: "Vercel" },
  { src: "/logos/cloudflare.svg", alt: "Cloudflare" },
  { src: "/logos/twilio.svg", alt: "Twilio" },
  { src: "/logos/sendgrid.svg", alt: "SendGrid" },
  { src: "/logos/datadog.svg", alt: "Datadog" },
  { src: "/logos/langsmith.svg", alt: "LangSmith" },
  { src: "/logos/openclaw.svg", alt: "OpenClaw" },
  { src: "/logos/Pinecone.svg", alt: "Pinecone" },
  { src: "/logos/tavily.svg", alt: "Tavily" },
  { src: "/logos/btc.svg", alt: "Bitcoin" },
  { src: "/logos/eth.svg", alt: "Ethereum" },
  { src: "/logos/tether.svg", alt: "Tether" },
];

export function ProviderMarquee() {
  // Duplicate for seamless infinite loop
  const allLogos = [...LOGOS, ...LOGOS];

  return (
    <div
      className="w-full overflow-hidden"
      style={{
        WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)",
        maskImage: "linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)",
      }}
    >
      <div className="marquee-track">
        {allLogos.map((logo, i) => (
          <div
            key={`${logo.alt}-${i}`}
            className="flex-shrink-0 flex items-center justify-center mx-5 md:mx-7"
          >
            <img
              src={logo.src}
              alt={logo.alt}
              className="h-7 w-auto md:h-8 hover:opacity-90 transition-opacity duration-200 object-contain"
              style={{ filter: "grayscale(100%) brightness(0.55)", opacity: 0.7 }}
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
