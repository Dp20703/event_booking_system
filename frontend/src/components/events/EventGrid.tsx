import type { IEvent } from "../../types/event.types";
import EventCard from "./EventCard";

interface EventGridProps {
  events: IEvent[];
  loading: boolean;
  error: string;
  onBook: (event: IEvent) => void;
  onRetry: () => void;
  onReset: () => void;
  canBook?: boolean;
}

export default function EventGrid({
  events,
  loading,
  error,
  onBook,
  onRetry,
  onReset,
  canBook = true,
}: EventGridProps) {
  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 p-8 text-center">
        <p className="font-semibold text-red-600">{error}</p>
        <button
          onClick={onRetry}
          className="mt-4 rounded-lg bg-violet-600 px-5 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!events.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
        <h3 className="text-xl font-bold">No events found</h3>
        <p className="mt-2 text-sm text-slate-500">
          Try changing your search filters.
        </p>

        <button
          onClick={onReset}
          className="mt-5 rounded-lg bg-violet-600 px-5 py-2 text-white"
        >
          Clear Filters
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard
          key={event._id}
          event={event}
          onBook={onBook}
          canBook={canBook}
        />
      ))}
    </div>
  );
}
