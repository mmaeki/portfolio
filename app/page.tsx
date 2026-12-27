import type { Metadata } from "next";
import Doodles from "@/components/Doodles";
import City from "@/components/city/City";
import { siteConfig, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Tells search engines who the site is about, and which profiles are the same person */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: siteConfig.name,
      alternateName: "mz",
    },
    {
      "@type": "ProfilePage",
      url: siteUrl,
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: siteConfig.name,
        description: siteConfig.searchDescription,
        url: siteUrl,
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: "Massachusetts Institute of Technology",
          sameAs: "https://www.mit.edu",
        },
        sameAs: [siteConfig.github, siteConfig.linkedin],
      },
    },
  ],
};

/** Wraps the glowing word in a heading line, if the line has it. */
function HeadlineLine({ line }: { line: string }) {
  const { glowingWord } = siteConfig;
  const at = line.indexOf(glowingWord);
  if (at === -1) return line;

  return (
    <>
      {line.slice(0, at)}
      <span className="name-glow">{glowingWord}</span>
      {line.slice(at + glowingWord.length)}
    </>
  );
}

export default function HomePage() {
  return (
    <section className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Doodles page="home" />
      <City />

      {/* clicks and drags pass through the words to the city behind them */}
      <div className="enter-rise pointer-events-none absolute inset-x-6 top-21 z-10 max-w-[430px] text-cocoa md:top-28 beside:top-1/2 md:right-auto md:left-20 beside:-translate-y-[54%]">
        <h1 className="font-heading text-[40px] leading-[1.12] tracking-[-0.02em] md:text-[58px]">
          {siteConfig.headline.map((line) => (
            <span key={line} className="block md:whitespace-nowrap">
              <HeadlineLine line={line} />
            </span>
          ))}
        </h1>
        <p className="mt-3 leading-[1.65] italic md:mt-[22px] md:text-[clamp(13px,1.25vw,18px)] md:whitespace-nowrap">
          {siteConfig.description}
        </p>

        <div className="mt-4 text-[13px] leading-[1.7] md:mt-7 md:text-[clamp(13px,1.2vw,15px)]">
          <p>{siteConfig.enjoysLabel}</p>
          <ul className="mt-1 list-disc pl-5 marker:text-accent">
            {siteConfig.enjoys.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
