"use client";

import Link from "next/link";
import { buttonClasses } from "@repo/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
      <span className="mb-3 rounded-full bg-error-container/40 px-4 py-1 font-sans text-label-md uppercase tracking-widest text-error">
        Something Went Wrong
      </span>
      <h1 className="mb-4 max-w-xl font-display text-headline-md text-primary md:text-headline-lg">
        Unable to load this view right now.
      </h1>
      <p className="mb-8 max-w-md font-sans text-body-md text-on-surface-variant">
        Please try again or return to the homepage.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className={buttonClasses({ variant: "accent", size: "lg" })}
        >
          Try Again
        </button>
        <Link href="/" className={buttonClasses({ variant: "outline", size: "lg" })}>
          Go Home
        </Link>
      </div>
    </main>
  );
}
