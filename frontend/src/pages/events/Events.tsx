import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import BookingDialog from "../../components/events/BookingDialog";
import EventGrid from "../../components/events/EventGrid";
import FilterBar from "../../components/events/FilterBar";
import Hero from "../../components/events/Hero";
import Navbar from "../../components/layout/Navbar";

import { useAuth } from "../../context/AuthContext";
import { mockEvents } from "../../data/mockEvents";
import { eventService } from "../../services/event.service";
import type { EventFilters, IEvent } from "../../types/event.types";

const emptyFilters: EventFilters = {
  name: "",
  venue: "",
  category: "",
  date: "",
  minPrice: "",
  maxPrice: "",
};

export default function Events() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<IEvent | null>(null);

  const readFiltersFromUrl = (params: URLSearchParams): EventFilters => ({
    name: params.get("name") || "",
    venue: params.get("venue") || "",
    category: params.get("category") || "",
    date: params.get("date") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
  });

  const [filters, setFilters] = useState<EventFilters>(() =>
    readFiltersFromUrl(searchParams),
  );

  const updateUrl = useCallback(
    (next: EventFilters) => {
      const params = new URLSearchParams();

      Object.entries(next).forEach(([key, value]) => {
        if (value.trim()) {
          params.set(key, value.trim());
        }
      });

      setSearchParams(params, { replace: true });
    },
    [setSearchParams],
  );

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await eventService.getEvents(filters);
      setEvents(result);
    } catch (err: unknown) {
      const error = err as {
        response?: { data?: { message?: string } };
      };

      if (!error.response) {
        const mock = mockEvents.filter((event) => {
          const matchesName =
            !filters.name ||
            event.name.toLowerCase().includes(filters.name.toLowerCase());

          const matchesVenue =
            !filters.venue ||
            event.venue.toLowerCase().includes(filters.venue.toLowerCase());

          const matchesCategory =
            !filters.category ||
            event.category.toLowerCase() === filters.category;

          const matchesDate =
            !filters.date || event.dateTime.slice(0, 10) === filters.date;

          const matchesMin =
            filters.minPrice === "" || event.price >= Number(filters.minPrice);

          const matchesMax =
            filters.maxPrice === "" || event.price <= Number(filters.maxPrice);

          return (
            matchesName &&
            matchesVenue &&
            matchesCategory &&
            matchesDate &&
            matchesMin &&
            matchesMax
          );
        });

        setEvents(mock);
        toast.info("Showing sample events. The server is unavailable.");
      } else {
        setError(error.response.data?.message || "Unable to load events.");
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  // Update URL after searching.
  const handleSearch = () => {
    updateUrl(filters);
    void fetchEvents();
  };

  // Reset all filters.
  const clearFilters = () => {
    setFilters(emptyFilters);
    setSearchParams({}, { replace: true });
  };

  // Restore filters when using browser back/forward.
  useEffect(() => {
    setFilters(readFiltersFromUrl(searchParams));
  }, [readFiltersFromUrl]);

  // Open the requested booking after login.
  useEffect(() => {
    const bookingEventId = location.state?.bookingEventId;

    if (!user || !bookingEventId || !events.length) return;

    const event = events.find((item) => item._id === bookingEventId);

    if (event && event.seatsAvailable > 0) {
      setSelectedEvent(event);
    }

    navigate(location.pathname + location.search, {
      replace: true,
      state: null,
    });
  }, [user, events, location, navigate]);

  const handleBook = (event: IEvent) => {
    if (event._id.startsWith("mock-")) {
      toast.warning("Sample events cannot be booked.");
      return;
    }

    if (!user) {
      toast.info("Please log in to book tickets.");

      navigate("/login", {
        state: {
          from: `${location.pathname}${location.search}`,
          bookingEventId: event._id,
        },
      });

      return;
    }

    setSelectedEvent(event);
  };

  const handleBookingSuccess = (eventId: string, tickets: number) => {
    setEvents((current) =>
      current.map((event) =>
        event._id === eventId
          ? {
              ...event,
              seatsAvailable: Math.max(0, event.seatsAvailable - tickets),
            }
          : event,
      ),
    );

    setSelectedEvent((current) =>
      current?._id === eventId
        ? {
            ...current,
            seatsAvailable: Math.max(0, current.seatsAvailable - tickets),
          }
        : current,
    );

    toast.success("Your tickets have been booked!");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <Navbar />

      <Hero />

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onSearch={handleSearch}
        onClear={clearFilters}
      />

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-12">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-600">
            Explore
          </p>

          <h2 className="mt-1 text-3xl font-black">Upcoming Events</h2>

          <p className="mt-2 text-sm text-slate-500">
            {events.length} events available to explore.
          </p>
        </div>

        <EventGrid
          events={events}
          loading={loading}
          error={error}
          onBook={handleBook}
          onRetry={fetchEvents}
          onReset={clearFilters}
        />
      </main>

      {selectedEvent && user && (
        <BookingDialog
          event={selectedEvent}
          user={user}
          onClose={() => setSelectedEvent(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
