import { buttonClasses } from "@repo/ui/Button";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { COMPANY } from "@/lib/company";

export function EmergencyBanner() {
  return (
    <section className="py-10 md:py-16">
      <div className="container-max">
        <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-secondary-container p-6 sm:gap-8 sm:p-10 md:flex-row md:rounded-[2rem] md:p-12">
          <div className="absolute -top-10 -right-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10 text-center md:text-left">
            <h2 className="mb-2 font-display text-headline-lg-mobile text-on-secondary-container md:text-headline-lg">
              Need Immediate Leak Detection?
            </h2>
            <p className="font-sans text-body-md text-on-secondary-container/85 sm:text-body-lg">
              Emergency response teams available 24/7 for critical
              infrastructure leaks.
            </p>
          </div>
          <TrackedLink
            trackingKind="phone"
            trackingLocation="emergency_banner"
            href={COMPANY.phoneHref}
            className={buttonClasses({
              variant: "primary",
              size: "lg",
              fullWidth: true,
              className:
                "relative z-10 rounded-2xl bg-on-secondary-container md:w-auto",
            })}
          >
            Call Emergency Hotline
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
