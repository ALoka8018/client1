const INDICATORS = [
  { icon: "sensors", stat: "Non-Destructive", label: "Thermal & Acoustic Scans" },
  { icon: "verified_user", stat: "5–15 Year Warranty", label: "Written Service Coverage" },
  { icon: "engineering", stat: "Pan-India Dispatch", label: "Certified Field Engineers" },
];

export function TrustIndicators() {
  return (
    <section className="border-y border-outline-variant/30 bg-surface-container-low py-10 md:py-12">
      <div className="container-max grid grid-cols-1 gap-4 sm:flex sm:flex-wrap sm:justify-center sm:gap-8 md:justify-around">
        {INDICATORS.map((item) => (
          <div
            key={item.stat}
            className="flex items-center gap-4 rounded-2xl bg-surface-container-lowest px-5 py-4 sm:rounded-full sm:px-8"
          >
            <span
              className="material-icon shrink-0 scale-110 text-primary sm:scale-125"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {item.icon}
            </span>
            <div className="min-w-0">
              <div className="font-display text-headline-md text-primary">
                {item.stat}
              </div>
              <div className="font-sans text-label-sm uppercase text-on-surface-variant sm:text-label-md">
                {item.label}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
