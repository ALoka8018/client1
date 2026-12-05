import Link from "next/link";

export function PaymentMethods() {
  return (
    <div className="glass rounded-3xl p-5 sm:p-8">
      <h3 className="mb-6 font-display text-headline-md text-primary-container">
        Payment & Billing
      </h3>
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <span className="material-icon text-2xl">shield_locked</span>
            </div>
            <div>
              <p className="font-sans text-label-lg font-semibold text-primary">
                Secure On-Demand Payments
              </p>
              <p className="mt-1 font-sans text-body-md text-on-surface-variant">
                We do not store your credit/debit card numbers on file. When an engineer or technician completes an inspection, an invoice is generated and can be settled instantly via UPI (GPay, PhonePe, Paytm), NetBanking, or Cards powered by Razorpay.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/bookings"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-outline-variant py-4 font-sans text-label-md text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
        >
          <span className="material-icon text-lg">receipt_long</span>
          View Invoices & Billing History
        </Link>
      </div>
    </div>
  );
}
