"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackPhoneClick, trackWhatsAppClick } from "@/lib/tracking";

interface TrackedLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  trackingKind: "phone" | "whatsapp";
  trackingLocation: string;
}

export function TrackedLink({
  trackingKind,
  trackingLocation,
  onClick,
  ...props
}: TrackedLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        if (trackingKind === "phone") {
          trackPhoneClick(trackingLocation);
        } else {
          trackWhatsAppClick(trackingLocation);
        }
        onClick?.(event);
      }}
    />
  );
}
