import { CalendarX } from "lucide-react";
import type { IEvent } from "../../types/event.types";
import EventCard from "./EventCard";
import { Button } from "../ui/button";

interface Props {
  events: IEvent[];
  loading: boolean;
  error: string;
  onBook: (event: IEvent) => void;
  onRetry: () => void;
  onReset: () => void;
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
      <div className="mb-5 h-6 w-24 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="h-7 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="mt-6 h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="mt-3 h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="mt-8 h-10 rounded bg-slate-200 dark:bg-slate-700" />
    </div>
  );
}

export default function EventGrid({
  events,
  loading,
  error,
  onBook,
  onRetry,
  onReset,
}: Props) {
  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center dark:border-red-900 dark:bg-red-950/30">
        <p
          role="alert"
          className="font-semibold text-red-700 dark:text-red-300"
        >
          {error}
        </p>
        <Button onClick={onRetry} className="mt-4">
          Try again
        </Button>
      </div>
    );
  }

  if (!events.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-16 text-center dark:border-slate-700">
        <CalendarX className="mx-auto mb-4 text-slate-400" size={42} />
        <h3 className="text-xl font-bold">No events match your filters</h3>
        <p className="mt-2 text-sm text-slate-500">
          Try another category, date, or venue.
        </p>
        <Button variant="outline" onClick={onReset} className="mt-5">
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event._id} event={event} onBook={onBook} />
      ))}
    </div>
  );
}
