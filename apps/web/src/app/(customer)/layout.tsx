import type { Metadata } from "next";
import { PortalShell } from "@/components/shared/PortalShell";

export const metadata: Metadata = {
  title: "Customer Portal | Seepage Leakage All Solutions",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function CustomerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <PortalShell>{children}</PortalShell>;
}
