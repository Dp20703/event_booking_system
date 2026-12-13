import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Armchair } from "lucide-react";
import { toast } from "sonner";
import EventFormDialog from "../../components/admin/EventFormDialog";
import DeleteConfirmDialog from "../../components/admin/DeleteConfirmDialog";
import { adminService, type AdminEvent } from "../../services/admin.service";

export default function AdminEvents() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [deleting, setDeleting] = useState<AdminEvent | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setEvents(await adminService.getEvents());
    } catch {
      toast.error("Unable to load events. Check GET /events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = events.filter((event) =>
    `${event.name} ${event.eventCode} ${event.venue}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const save = async (values: Omit<AdminEvent, "_id">) => {
    try {
      setSaving(true);
      if (editing) await adminService.updateEvent(editing._id, values);
      else await adminService.createEvent(values);
      toast.success(editing ? "Event updated." : "Event created.");
      setFormOpen(false);
      setEditing(null);
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not save event.");
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    if (!deleting) return;
    try {
      await adminService.deleteEvent(deleting._id);
      toast.success("Event deleted.");
      setDeleting(null);
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not delete event.");
    }
  };
  const addSeats = async (event: AdminEvent) => {
    const raw = window.prompt(
      `How many seats should be added to ${event.name}?`,
    );
    if (raw === null) return;
    const seats = Number(raw);
    if (!Number.isInteger(seats) || seats <= 0) {
      toast.error("Enter a positive whole number.");
      return;
    }
    try {
      await adminService.addSeats(event._id, seats);
      toast.success("Seats added.");
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not add seats.");
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-600">
            Administration
          </p>
          <h1 className="mt-1 text-3xl font-black">Manage Events</h1>
          <p className="mt-2 text-sm text-slate-500">
            Create, update, and manage event availability.
          </p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
        >
          <Plus size={17} /> Add event
        </button>
      </div>
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-900">
        <Search size={17} className="text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by event, code, or venue..."
          className="w-full bg-transparent py-3 text-sm outline-none"
        />
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <p className="p-8 text-sm text-slate-500">Loading events...</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No events found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800">
                <tr>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Venue</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Seats</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((event) => (
                  <tr
                    key={event._id}
                    className="border-t border-slate-100 dark:border-slate-800"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold">{event.name}</p>
                      <p className="text-xs text-slate-500">
                        {event.eventCode} · {event.category}
                      </p>
                    </td>
                    <td className="px-5 py-4">{event.venue}</td>
                    <td className="px-5 py-4">
                      {new Date(event.dateTime).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-4">
                      ₹{event.price.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-4">{event.seatsAvailable}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="Add seats"
                          onClick={() => void addSeats(event)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Armchair size={16} />
                        </button>
                        <button
                          title="Edit"
                          onClick={() => {
                            setEditing(event);
                            setFormOpen(true);
                          }}
                          className="rounded-lg p-2 text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          title="Delete"
                          onClick={() => setDeleting(event)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <EventFormDialog
        open={formOpen}
        event={editing}
        loading={saving}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={save}
      />
      <DeleteConfirmDialog
        open={!!deleting}
        title="Delete event?"
        description={`Delete ${deleting?.name ?? "this event"}? This cannot be undone.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void remove()}
      />
    </div>
  );
}
