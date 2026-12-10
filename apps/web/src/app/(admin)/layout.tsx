import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Console | Seepage Leakage All Solutions",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
