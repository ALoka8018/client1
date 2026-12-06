import Image from "next/image";
import { COMPANY } from "@/lib/company";

export function OurStory() {
  return (
    <section className="py-section-mobile md:py-section-desktop">
      <div className="container-max grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-level-2">
          <Image
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLNHeIvNlcofyiisADUyexVdBBItuF51mItN4Sq-jWyKrUbvvUCBcsRa4MAPL4rFUYwTmPwsQncbvnmmIvfWcRoS7crsXXnK3BGObx8B6dgo3A8xNTnGNnAF1KGHaf0wpZcLwB28QQY3U27-9pY6fzBwUf1T37mQBMCco3zCMvIPeBbG2u3YV20aDShcbbdfZ-ANvoDFfO_U5rlL6OoJ3QSZdkimqRhFhsdDEc0R5VvVY1KOzAiLSZXa0-WHQXE7bPtlTuELL1Fn8"
            alt={`${COMPANY.brandName} diagnostic engineering team`}
            fill
            className="object-cover"
          />
        </div>
        <div>
          <span className="mb-4 inline-block font-sans text-label-md uppercase tracking-widest text-secondary">
            Our Story
          </span>
          <h2 className="mb-6 font-display text-headline-md text-primary md:text-headline-lg">
            Replacing Guesswork with Non-Destructive Engineering.
          </h2>
          <p className="mb-4 font-sans text-body-md text-on-surface-variant">
            {COMPANY.legalName} ({COMPANY.brandName}) was founded in{" "}
            {COMPANY.foundedYear} to solve a frustrating gap in Indian property
            maintenance: hidden seepage and pipeline leaks were routinely
            treated by breaking tiles and applying temporary surface patches
            without finding the real source.
          </p>
          <p className="font-sans text-body-md text-on-surface-variant">
            Our diagnostic-first methodology pairs thermal imaging, acoustic
            sensors, moisture mapping, and borescope inspection with permanent
            waterproofing and plumbing engineering—designed to scale across
            cities nationwide with transparent pricing and written warranties.
          </p>
        </div>
      </div>
    </section>
  );
}
