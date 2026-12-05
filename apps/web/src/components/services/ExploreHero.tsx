import { buttonClasses } from "@repo/ui/Button";

export function ExploreHero() {
  return (
    <section className="mb-8 sm:mb-12">
      <div className="relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden rounded-3xl bg-primary p-6 text-center sm:min-h-[300px] sm:p-8">
        <div className="absolute inset-0 bg-primary/20 backdrop-blur-[2px]" />
        <h1 className="relative z-10 mb-5 font-display text-display-sm text-on-primary drop-shadow-lg sm:mb-6 md:text-display-lg">
          Engineering Solutions Discovery
        </h1>
        <div className="group relative z-10 w-full max-w-2xl">
          <div className="glass flex items-center gap-2 rounded-full p-1.5 pl-4 transition-all group-focus-within:ring-2 ring-secondary-container/50 sm:gap-3 sm:p-2 sm:pl-6">
            {/* Decorative — drop it below sm so the input and button keep room. */}
            <span className="material-icon hidden text-on-surface-variant sm:inline-block">
              search
            </span>
            <input
              type="text"
              placeholder="Search services, leaks..."
              className="min-h-[44px] w-full min-w-0 border-none bg-transparent font-sans text-base text-on-surface placeholder:text-outline focus:outline-none focus:ring-0"
            />
            <button
              type="button"
              className={buttonClasses({ variant: "primary", pill: true, className: "h-11 px-5" })}
            >
              Find
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
