import type { IEvent } from "../../types/event.types";

interface EventCardProps {
  event: IEvent;
  onBook: (event: IEvent) => void;
  canBook?: boolean;
}

const categoryColors: Record<string, string> = {
  concert: "bg-pink-100 text-pink-700",
  conference: "bg-blue-100 text-blue-700",
  sports: "bg-green-100 text-green-700",
  theatre: "bg-purple-100 text-purple-700",
};

export default function EventCard({
  event,
  onBook,
  canBook = true,
}: EventCardProps) {
  const soldOut = event.seatsAvailable <= 0;

  const formattedDate = new Date(event.dateTime).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-36 items-center justify-center bg-gradient-to-br from-violet-600 to-indigo-600 text-5xl text-white">
        {event.category === "concert" && "🎵"}
        {event.category === "conference" && "💼"}
        {event.category === "sports" && "🏆"}
        {event.category === "theatre" && "🎭"}
      </div>

      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
              categoryColors[event.category.toLowerCase()] ||
              "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            {event.category}
          </span>

          <span className="text-xs text-slate-500">{event.eventCode}</span>
        </div>

        <h3 className="line-clamp-1 text-xl font-bold">{event.name}</h3>

        <p className="mt-2 text-sm text-slate-500">📍 {event.venue}</p>

        <p className="mt-2 text-sm text-slate-500">📅 {formattedDate}</p>

        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-lg font-black text-violet-600">
              {event.price === 0
                ? "Free"
                : `₹${event.price.toLocaleString("en-IN")}`}
            </p>

            <p className="text-xs text-slate-500">
              {event.seatsAvailable} seats available
            </p>
          </div>

          {canBook ? (
            <button
              type="button"
              disabled={soldOut}
              onClick={() => onBook(event)}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {soldOut ? "Sold Out" : "Book Now"}
            </button>
          ) : (
            <span className="text-xs font-medium text-slate-500">
              Admins can't book
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
