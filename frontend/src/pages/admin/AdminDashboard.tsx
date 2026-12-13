import { useEffect, useState } from "react";
import { CalendarDays, IndianRupee, Ticket, Users } from "lucide-react";
import { toast } from "sonner";
import StatCard from "../../components/admin/StatCard";
import {
  adminService,
  type AdminBooking,
  type AdminEvent,
  type AdminUser,
} from "../../services/admin.service";

export default function AdminDashboard() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminService.getEvents(),
      adminService.getBookings(),
      adminService.getUsers(),
    ])
      .then(([eventData, bookingData, userData]) => {
        if (!active) return;
        setEvents(eventData);
        setBookings(bookingData);
        setUsers(userData);
      })
      .catch(() => {
        if (active)
          toast.error(
            "Could not load dashboard data. Check admin API endpoints.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const confirmed = bookings.filter(
    (booking) => booking.status === "confirmed",
  );
  const revenue = confirmed.reduce(
    (sum, booking) => sum + Number(booking.totalPrice || 0),
    0,
  );
  const recent = [...bookings]
    .sort(
      (a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime(),
    )
    .slice(0, 5);
  const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  return (
    <div>
      <div className="mb-7">
        <p className="text-sm font-semibold uppercase tracking-wider text-violet-600">
          Overview
        </p>
        <h1 className="mt-1 text-3xl font-black">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-500">
          A quick overview of your event booking platform.
        </p>
      </div>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total events"
              value={events.length}
              icon={<CalendarDays />}
            />
            <StatCard
              title="Total bookings"
              value={bookings.length}
              icon={<Ticket />}
            />
            <StatCard
              title="Registered users"
              value={users.length}
              icon={<Users />}
            />
            <StatCard
              title="Confirmed revenue"
              value={money.format(revenue)}
              description="Based on confirmed bookings"
              icon={<IndianRupee />}
            />
          </div>
          <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 p-5 dark:border-slate-800">
              <h2 className="font-bold">Recent bookings</h2>
              <p className="mt-1 text-xs text-slate-500">
                Latest five booking records
              </p>
            </div>
            {recent.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No bookings found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800">
                    <tr>
                      <th className="px-5 py-3">Booking</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Tickets</th>
                      <th className="px-5 py-3">Amount</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((b) => (
                      <tr
                        key={b._id}
                        className="border-t border-slate-100 dark:border-slate-800"
                      >
                        <td className="px-5 py-4 font-medium">
                          #{b._id.slice(-7)}
                        </td>
                        <td className="px-5 py-4">
                          {typeof b.user === "object"
                            ? b.user.name || b.user.email
                            : "—"}
                        </td>
                        <td className="px-5 py-4">{b.tickets}</td>
                        <td className="px-5 py-4">
                          {money.format(b.totalPrice)}
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize dark:bg-slate-800">
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
