import type { Metadata } from "next";
import Doodles from "@/components/Doodles";
import ScrollReveal from "@/components/ScrollReveal";
import SectionHeading from "@/components/SectionHeading";
import SocialIcons from "@/components/SocialIcons";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "contact",
  description: `get in touch with ${siteConfig.name} by email, github, or linkedin.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <Doodles page="contact" />
      <section className="relative w-full px-6 py-16 md:px-20 md:py-section-lg">
        <SectionHeading title="contact" />

        <ScrollReveal className="space-y-10 text-lg text-ink-muted">
          <p>
            reach me at{" "}
            <b className="email-glow font-medium text-primary">
              magg1ezhang [at] mit [dot] edu
            </b>
          </p>

          <div className="space-y-4">
            <p>you can also find me on:</p>
            <SocialIcons />
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
