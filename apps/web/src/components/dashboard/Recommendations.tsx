import Link from "next/link";

const RECOMMENDATIONS = [
  {
    icon: "roofing",
    title: "Terrace Moisture Scan",
    description: "Schedule precision moisture mapping to detect slab micro-cracks before seasonal rainwater enters.",
    href: "/book",
  },
  {
    icon: "plumbing",
    title: "Bathroom Grouting & Pipe Audit",
    description: "Inspect tile grout failures and concealed plumbing lines causing wall efflorescence and paint peeling.",
    href: "/book",
  },
  {
    icon: "foundation",
    title: "Basement Waterproofing Shield",
    description: "Crystalline chemical barrier injection to permanently block subterranean groundwater ingress.",
    href: "/services",
  },
];

export function Recommendations() {
  return (
    <section className="glass flex-grow rounded-3xl p-6">
      <h4 className="mb-6 font-display text-headline-md text-primary">
        Recommended For You
      </h4>
      <div className="space-y-4">
        {RECOMMENDATIONS.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="group block w-full rounded-2xl border border-white bg-surface-container-low p-4 text-left transition-all hover:border-primary/20 hover:shadow-sm"
          >
            <div className="mb-2 flex items-center gap-3">
              <span className="material-icon text-primary">
                {item.icon}
              </span>
              <h5 className="font-bold text-primary transition-colors group-hover:text-secondary">
                {item.title}
              </h5>
            </div>
            <p className="font-sans text-label-md text-on-surface-variant">
              {item.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
