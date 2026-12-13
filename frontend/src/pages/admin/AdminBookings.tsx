import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { adminService, type AdminBooking } from "../../services/admin.service";

export default function AdminBookings() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    adminService
      .getBookings()
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch(() => {
        if (active)
          toast.error("Unable to load bookings. Check GET /bookings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  console.log("Admin Bookings", bookings);
  const filtered = bookings.filter((b) => {
    const user =
      typeof b.user === "object"
        ? `${b.user.name ?? ""} ${b.user.email ?? ""}`
        : "";
    const event =
      typeof b.event === "object"
        ? `${b.event?.name ?? ""} ${b.event?.eventCode ?? ""}`
        : "";
    return `${user} ${event} ${b.status} ${b._id}`
      .toLowerCase()
      .includes(query.toLowerCase());
  });
  const money = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-violet-600">
          Administration
        </p>
        <h1 className="mt-1 text-3xl font-black">All Bookings</h1>
        <p className="mt-2 text-sm text-slate-500">
          Review customer reservations and booking statuses.
        </p>
      </div>

      <div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-900">
        <Search size={17} className="text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customer, event, or status..."
          className="w-full bg-transparent py-3 text-sm outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <p className="p-8 text-sm text-slate-500">Loading bookings...</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No bookings found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Tickets</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Booked on</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr
                    key={b._id}
                    className="border-t border-slate-100 dark:border-slate-800"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold">
                        {typeof b.user === "object"
                          ? b.user.name || "Customer"
                          : "User"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {typeof b.user === "object" ? b.user.email : b.user}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      {typeof b.event === "object"
                        ? b.event?.name || "Event"
                        : b.event}
                    </td>
                    <td className="px-5 py-4">{b.tickets}</td>
                    <td className="px-5 py-4">{money(b.totalPrice)}</td>
                    <td className="px-5 py-4">
                      {new Date(b.bookedAt).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${b.status === "confirmed" ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800"}`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
