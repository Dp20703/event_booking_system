import { useEffect, useState } from "react";
import type { AdminEvent } from "../../services/admin.service";

type EventForm = Omit<AdminEvent, "_id">;

const blank: EventForm = {
  eventCode: "", name: "", venue: "", category: "concert",
  dateTime: "", price: 0, seatsAvailable: 0,
};

interface Props {
  open: boolean;
  event: AdminEvent | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (values: EventForm) => void;
}

export default function EventFormDialog({ open, event, loading = false, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<EventForm>(blank);
  const [dateValue, setDateValue] = useState("");

  useEffect(() => {
    if (!open) return;
    if (event) {
      setForm({
        eventCode: event.eventCode,
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: event.dateTime,
        price: event.price,
        seatsAvailable: event.seatsAvailable,
      });
      const date = new Date(event.dateTime);
      const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      setDateValue(local);
    } else {
      setForm(blank);
      setDateValue("");
    }
  }, [open, event]);

  if (!open) return null;

  const update = (key: keyof EventForm, value: string | number) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...form, dateTime: new Date(dateValue).toISOString() });
  };

  const inputClass = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-950";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <form onSubmit={submit} className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">
        <div className="mb-5">
          <h2 className="text-xl font-bold">{event ? "Edit event" : "Create event"}</h2>
          <p className="mt-1 text-sm text-slate-500">Enter the event information below.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Event code<input required value={form.eventCode} onChange={(e) => update("eventCode", e.target.value.toUpperCase())} className={inputClass} /></label>
          <label className="text-sm font-medium">Event name<input required value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClass} /></label>
          <label className="text-sm font-medium">Venue<input required value={form.venue} onChange={(e) => update("venue", e.target.value)} className={inputClass} /></label>
          <label className="text-sm font-medium">Category<select value={form.category} onChange={(e) => update("category", e.target.value)} className={inputClass}><option value="concert">Concert</option><option value="conference">Conference</option><option value="sports">Sports</option><option value="theatre">Theatre</option></select></label>
          <label className="text-sm font-medium">Date and time<input required type="datetime-local" value={dateValue} onChange={(e) => setDateValue(e.target.value)} className={inputClass} /></label>
          <label className="text-sm font-medium">Price (INR)<input required min="0" type="number" value={form.price} onChange={(e) => update("price", Number(e.target.value))} className={inputClass} /></label>
          <label className="text-sm font-medium sm:col-span-2">Available seats<input required min="0" type="number" value={form.seatsAvailable} onChange={(e) => update("seatsAvailable", Number(e.target.value))} className={inputClass} /></label>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold dark:border-slate-700">Cancel</button>
          <button disabled={loading || !dateValue} className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">{loading ? "Saving..." : "Save event"}</button>
        </div>
      </form>
    </div>
  );
}
