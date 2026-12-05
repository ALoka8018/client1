import { getWhatsAppUrl } from "@/lib/whatsapp";

const CONTACTS = [
  {
    icon: "call",
    label: "Call Expert",
    value: "+91 674 230 4500",
    href: "tel:+916742304500",
    accent: "primary" as const,
    valueClassName: "font-display text-headline-md text-on-surface",
  },
  {
    icon: "chat",
    label: "WhatsApp Support",
    value: "+91 94370 00000",
    href: getWhatsAppUrl(),
    accent: "secondary" as const,
    valueClassName: "font-display text-headline-md text-on-surface",
  },
  {
    icon: "alternate_email",
    label: "Email Us",
    value: "solutions@aiasengineering.com",
    href: "mailto:solutions@aiasengineering.com",
    accent: "primary" as const,
    valueClassName: "font-sans text-body-md sm:text-body-lg text-on-surface break-all",
  },
  {
    icon: "location_on",
    label: "Headquarters",
    value: "Infocity Road, Patia, Bhubaneswar, Odisha 751024",
    href: undefined,
    accent: "primary" as const,
    valueClassName: "font-sans text-body-md text-on-surface",
  },
];

export function ContactDetails() {
  return (
    <div className="space-y-8">
      <h3 className="font-display text-headline-md text-primary-container">
        Direct Contact
      </h3>
      <div className="grid grid-cols-1 gap-4">
        {CONTACTS.map((contact) => {
          const content = (
            <>
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface-container-lowest shadow-sm sm:h-14 sm:w-14 ${
                  contact.accent === "secondary" ? "text-secondary" : "text-primary"
                }`}
              >
                <span className="material-icon">{contact.icon}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-sans text-label-sm uppercase tracking-widest text-outline sm:text-label-md">
                  {contact.label}
                </p>
                <p className={contact.valueClassName}>{contact.value}</p>
              </div>
            </>
          );

          const className =
            "group flex items-center gap-4 rounded-3xl border border-transparent bg-surface-container p-4 transition-all hover:border-primary/20 hover:bg-surface-container-high sm:gap-6 sm:p-6";

          return contact.href ? (
            <a key={contact.label} href={contact.href} className={className}>
              {content}
            </a>
          ) : (
            <div key={contact.label} className={className}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
