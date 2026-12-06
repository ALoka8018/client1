import Link from "next/link";
import { buttonClasses } from "@repo/ui/Button";
import { COMPANY } from "@/lib/company";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
      <span className="mb-3 rounded-full bg-primary/10 px-4 py-1 font-sans text-label-md uppercase tracking-widest text-primary">
        404 · Page Not Found
      </span>
      <h1 className="mb-4 max-w-xl font-display text-display-sm text-primary md:text-headline-lg">
        We couldn&apos;t find that page.
      </h1>
      <p className="mb-8 max-w-md font-sans text-body-md text-on-surface-variant">
        The link may have moved or expired. Explore {COMPANY.brandName} services or book a leak inspection directly.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link href="/" className={buttonClasses({ variant: "primary", size: "lg" })}>
          Back to Home
        </Link>
        <Link href="/book" className={buttonClasses({ variant: "accent", size: "lg" })}>
          Book Inspection
        </Link>
      </div>
    </main>
  );
}
