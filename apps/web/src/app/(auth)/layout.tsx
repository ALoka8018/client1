import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account Access | Seepage Leakage All Solutions",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden overflow-y-auto bg-surface-container-low px-margin-mobile py-6 sm:py-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/5 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-secondary-container/10 blur-[120px]"
      />
      <div className="relative z-10 w-full flex flex-col items-center">
        {children}
      </div>
    </main>
  );
}
