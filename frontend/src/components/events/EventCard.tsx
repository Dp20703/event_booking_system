import { motion } from "framer-motion";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { IEvent } from "../../types/event.types";

interface Props {
  event: IEvent;
  onBook: (event: IEvent) => void;
}

const categoryColors: Record<string, string> = {
  Technology: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  Music: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  Business: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Design:
    "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
};

export default function EventCard({ event, onBook }: Props) {
  const seats = event.seatsAvailable;
  const seatColor =
    seats === 0
      ? "text-red-600"
      : seats < 5
        ? "text-red-600"
        : seats < 20
          ? "text-amber-600"
          : "text-emerald-600";

  const seatLabel =
    seats === 0
      ? "Sold out"
      : seats < 5
        ? `${seats} seats left`
        : seats < 20
          ? `Only ${seats} seats left`
          : `${seats} seats available`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <Badge
          className={
            categoryColors[event.category] || "bg-violet-100 text-violet-700"
          }
        >
          {event.category}
        </Badge>
        <span className="font-mono text-xs text-slate-400">
          {event.eventCode}
        </span>
      </div>

      <h3 className="min-h-14 text-xl font-bold leading-snug text-slate-900 dark:text-white">
        {event.name}
      </h3>

      <div className="mt-4 space-y-3 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <CalendarDays size={17} className="shrink-0 text-violet-500" />
          <span>
            {format(new Date(event.dateTime), "EEE, dd MMM yyyy · h:mm a")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <MapPin size={17} className="shrink-0 text-violet-500" />
          <span className="line-clamp-1">{event.venue}</span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
        <div>
          <p className="text-xs text-slate-400">Ticket price</p>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {event.price === 0
              ? "Free"
              : new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                }).format(event.price)}
          </p>
        </div>

        <div
          className={`flex items-center gap-1.5 text-xs font-semibold ${seatColor}`}
        >
          <Ticket size={15} />
          {seatLabel}
        </div>
      </div>

      <Button
        disabled={seats === 0}
        onClick={() => onBook(event)}
        className="mt-5 w-full rounded-xl bg-violet-600 hover:bg-violet-700"
      >
        {seats === 0 ? "Sold Out" : "Book Now"}
      </Button>
    </motion.article>
  );
}
