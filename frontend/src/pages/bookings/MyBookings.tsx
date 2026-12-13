import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  Ticket,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import Navbar from "../../components/layout/Navbar";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

interface BookingEvent {
  _id: string;
  name: string;
  eventCode: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
}

interface Booking {
  _id: string;
  event: BookingEvent | string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: "confirmed" | "cancelled";
}

interface BookingsResponse {
  bookings?: Booking[];
  data?: Booking[];
  count?: number;
}

export default function MyBookings() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Fetch logged-in user's bookings.
  const fetchBookings = useCallback(async () => {
    if (!user) {
      setLoading(false);
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get<Booking[] | BookingsResponse>(
        "/bookings/my",
      );

      const result = response.data;

      if (Array.isArray(result)) {
        setBookings(result);
      } else {
        setBookings(result.bookings ?? result.data ?? []);
      }
    } catch (err: unknown) {
      const apiError = err as {
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      setError(
        apiError.response?.data?.message || "Unable to load your bookings.",
      );
    } finally {
      setLoading(false);
    }
  }, [user, navigate]);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  // Cancel a booking.
  const handleCancel = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);

      await api.patch(`/bookings/${bookingId}/cancel`);

      toast.success("Booking cancelled successfully.");

      await fetchBookings();
    } catch (err: unknown) {
      const apiError = err as {
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      toast.error(
        apiError.response?.data?.message || "Unable to cancel this booking.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  const getEvent = (event: BookingEvent | string) =>
    typeof event === "object" ? event : null;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "confirmed",
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "cancelled",
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-10">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-violet-600">
              Your Account
            </p>

            <h1 className="mt-2 text-3xl font-black sm:text-4xl">
              My Bookings
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Manage and view all your event tickets.
            </p>
          </div>

          <button
            onClick={() => void fetchBookings()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Booking statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Bookings"
            value={bookings.length}
            icon={<Ticket size={22} />}
          />

          <StatCard
            title="Confirmed"
            value={confirmedCount}
            icon={<CalendarDays size={22} />}
          />

          <StatCard
            title="Cancelled"
            value={cancelledCount}
            icon={<XCircle size={22} />}
          />
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-4 h-5 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="mb-3 h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/30">
            <p className="font-semibold text-red-600">{error}</p>

            <button
              onClick={() => void fetchBookings()}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-violet-600 dark:bg-violet-950">
              <Ticket size={30} />
            </div>

            <h2 className="text-xl font-bold">No bookings yet</h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              You haven't booked any events. Explore events and book your first
              ticket!
            </p>

            <button
              onClick={() => navigate("/events")}
              className="mt-6 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              Explore Events
            </button>
          </div>
        )}

        {/* Booking list */}
        {!loading && !error && bookings.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {bookings.map((booking) => {
              const event = getEvent(booking.event);

              return (
                <div
                  key={booking._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                        {event?.category || "Event"}
                      </p>

                      <h2 className="mt-1 text-xl font-bold">
                        {event?.name || "Event details unavailable"}
                      </h2>

                      {event?.eventCode && (
                        <p className="mt-1 text-xs text-slate-500">
                          Code: {event.eventCode}
                        </p>
                      )}
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                        booking.status === "confirmed"
                          ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                          : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="space-y-4 p-5">
                    <InfoRow
                      icon={<MapPin size={17} />}
                      label="Venue"
                      value={event?.venue || "Not available"}
                    />

                    <InfoRow
                      icon={<CalendarDays size={17} />}
                      label="Event Date"
                      value={
                        event?.dateTime
                          ? formatDateTime(event.dateTime)
                          : "Not available"
                      }
                    />

                    <InfoRow
                      icon={<Clock size={17} />}
                      label="Booked On"
                      value={formatDate(booking.bookedAt)}
                    />

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <div>
                        <p className="text-xs text-slate-500">Tickets</p>
                        <p className="mt-1 font-bold">{booking.tickets}</p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Total Amount</p>
                        <p className="mt-1 font-bold text-violet-600">
                          ₹{booking.totalPrice.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {booking.status === "confirmed" && (
                      <button
                        onClick={() => void handleCancel(booking._id)}
                        disabled={cancellingId === booking._id}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/40"
                      >
                        <XCircle size={17} />

                        {cancellingId === booking._id
                          ? "Cancelling..."
                          : "Cancel Booking"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

// Statistics card.
function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>

        <div className="rounded-xl bg-violet-100 p-2 text-violet-600 dark:bg-violet-950">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-3xl font-black">{value}</p>
    </div>
  );
}

// Booking information row.
function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-violet-600">{icon}</div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="truncate text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}
