import { BookingsTabs } from "@/components/bookings/BookingsTabs";

export default function BookingsPage() {
  return (
    <div className="container-max py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="mb-2 font-display text-headline-lg-mobile text-primary md:text-headline-lg">
          My Booking History
        </h1>
        <p className="font-sans text-body-md text-on-surface-variant">
          Track your active service enquiries, assigned engineers, and completed inspection history.
        </p>
      </div>
      <BookingsTabs />
    </div>
  );
}
