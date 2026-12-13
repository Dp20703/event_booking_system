import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import Navbar from "../components/layout/Navbar";
import Hero from "../components/events/Hero";
import FilterBar from "../components/events/FilterBar";
import EventGrid from "../components/events/EventGrid";
import BookingDialog from "../components/events/BookingDialog";

import { useAuth } from "../context/AuthContext";
import { eventService } from "../services/event.service";
import { mockEvents } from "../data/mockEvents";
import { useDebounce } from "../hooks/useDebounce";

import type { IEvent, EventFilters } from "../types/event.types";

const emptyFilters: EventFilters = {
  name: "",
  venue: "",
  category: "",
  date: "",
  minPrice: undefined,
  maxPrice: undefined,
};

const getFiltersFromParams = (params: URLSearchParams): EventFilters => ({
  name: params.get("name") || "",
  venue: params.get("venue") || "",
  category: params.get("category") || "",
  date: params.get("date") || "",
  minPrice: params.has("minPrice") ? Number(params.get("minPrice")) : undefined,
  maxPrice: params.has("maxPrice") ? Number(params.get("maxPrice")) : undefined,
});

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<IEvent | null>(null);

  const [filters, setFilters] = useState<EventFilters>(() =>
    getFiltersFromParams(searchParams),
  );

  const debouncedName = useDebounce(filters.name, 400);
  const debouncedVenue = useDebounce(filters.venue, 400);

  const categories = useMemo(
    () => [...new Set(events.map((event) => event.category))].sort(),
    [events],
  );

  // Restore booking dialog after login.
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

  // Update URL with all filters.
  const updateUrl = useCallback(
    (next: EventFilters) => {
      const params = new URLSearchParams();

      if (next.name.trim()) params.set("name", next.name.trim());
      if (next.venue.trim()) params.set("venue", next.venue.trim());
      if (next.category) params.set("category", next.category);
      if (next.date) params.set("date", next.date);

      if (next.minPrice !== undefined) {
        params.set("minPrice", String(next.minPrice));
      }

      if (next.maxPrice !== undefined) {
        params.set("maxPrice", String(next.maxPrice));
      }

      setSearchParams(params, { replace: true });
    },
    [setSearchParams],
  );

  // Fetch events from backend.
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await eventService.getEvents({
        ...filters,
        name: debouncedName,
        venue: debouncedVenue,
      });

      setEvents(result);
    } catch (err: any) {
      // Use mock data only when the server is unavailable.
      if (!err.response) {
        const mock = mockEvents.filter((event) => {
          const matchesName =
            !debouncedName ||
            event.name.toLowerCase().includes(debouncedName.toLowerCase());

          const matchesVenue =
            !debouncedVenue ||
            event.venue.toLowerCase().includes(debouncedVenue.toLowerCase());

          const matchesCategory =
            !filters.category || event.category === filters.category;

          const eventDate = event.dateTime.slice(0, 10);
          const matchesDate = !filters.date || eventDate === filters.date;

          const matchesMinPrice =
            filters.minPrice === undefined || event.price >= filters.minPrice;

          const matchesMaxPrice =
            filters.maxPrice === undefined || event.price <= filters.maxPrice;

          return (
            matchesName &&
            matchesVenue &&
            matchesCategory &&
            matchesDate &&
            matchesMinPrice &&
            matchesMaxPrice
          );
        });

        setEvents(mock);
        toast.info("Showing sample events because the server is unavailable.");
      } else {
        setError(err.response?.data?.message || "Unable to load events.");
      }
    } finally {
      setLoading(false);
    }
  }, [
    filters.category,
    filters.date,
    filters.minPrice,
    filters.maxPrice,
    debouncedName,
    debouncedVenue,
  ]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  // Keep URL filters synchronized with the current filter state.
  useEffect(() => {
    updateUrl({
      ...filters,
      name: debouncedName,
      venue: debouncedVenue,
    });
  }, [
    filters.category,
    filters.date,
    filters.minPrice,
    filters.maxPrice,
    debouncedName,
    debouncedVenue,
    updateUrl,
  ]);

  // Restore filters when using browser back/forward navigation.
  useEffect(() => {
    const next = getFiltersFromParams(searchParams);

    setFilters((current) => {
      const unchanged =
        current.name === next.name &&
        current.venue === next.venue &&
        current.category === next.category &&
        current.date === next.date &&
        current.minPrice === next.minPrice &&
        current.maxPrice === next.maxPrice;

      return unchanged ? current : next;
    });
  }, [searchParams]);

  // Book an event.
  const handleBook = (event: IEvent) => {
    if (event._id.startsWith("mock-")) {
      toast.warning(
        "Sample events cannot be booked. Connect to the backend to book real events.",
      );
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

  // Update available seats after successful booking.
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

  // Clear all filters.
  const clearFilters = () => {
    setFilters(emptyFilters);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <Navbar />

      <Hero />

      <FilterBar
        categories={categories}
        filters={filters}
        onChange={setFilters}
        onSearch={() => updateUrl(filters)}
        onClear={clearFilters}
      />

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-violet-600">
              Explore
            </p>

            <h2 className="mt-1 text-3xl font-black">Upcoming Events</h2>

            <p className="mt-2 text-sm text-slate-500">
              Find something exciting to experience.
            </p>
          </div>

          {!loading && !error && (
            <span className="text-sm font-medium text-slate-500">
              {events.length} {events.length === 1 ? "event" : "events"} found
            </span>
          )}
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
