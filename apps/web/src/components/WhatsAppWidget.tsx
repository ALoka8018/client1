import { TrackedLink } from "@/components/analytics/TrackedLink";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppWidget() {
  const href = getWhatsAppUrl();

  return (
    <TrackedLink
      trackingKind="whatsapp"
      trackingLocation="floating_widget"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-21 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container shadow-lg shadow-secondary/20 transition-transform hover:scale-105 active:scale-95 lg:right-6 lg:bottom-6 lg:z-50 lg:h-14 lg:w-14"
    >
      <span
        className="material-icon text-2xl lg:text-3xl"
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        chat
      </span>
    </TrackedLink>
  );
}
