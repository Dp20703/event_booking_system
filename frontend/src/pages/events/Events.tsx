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

const readFiltersFromUrl = (params: URLSearchParams): EventFilters => ({
  name: params.get("name") || "",
  venue: params.get("venue") || "",
  category: params.get("category") || "",
  date: params.get("date") || "",
  minPrice: params.get("minPrice") || "",
  maxPrice: params.get("maxPrice") || "",
});

const areFiltersEqual = (a: EventFilters, b: EventFilters): boolean =>
  a.name === b.name &&
  a.venue === b.venue &&
  a.category === b.category &&
  a.date === b.date &&
  a.minPrice === b.minPrice &&
  a.maxPrice === b.maxPrice;

export default function Events() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFilters = readFiltersFromUrl(searchParams);

  const [filters, setFilters] = useState<EventFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<EventFilters>(initialFilters);

  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<IEvent | null>(null);

  // Update URL when Search is clicked.
  const updateUrl = (nextFilters: EventFilters) => {
    const params = new URLSearchParams();

    Object.entries(nextFilters).forEach(([key, value]) => {
      if (value.trim()) {
        params.set(key, value.trim());
      }
    });

    if (params.toString() !== searchParams.toString()) {
      setSearchParams(params, { replace: true });
    }
  };

  // Filter sample events when the backend is unavailable.
  const getMockEvents = useCallback(() => {
    return mockEvents.filter((event) => {
      const matchesName =
        !appliedFilters.name ||
        event.name.toLowerCase().includes(appliedFilters.name.toLowerCase());

      const matchesVenue =
        !appliedFilters.venue ||
        event.venue.toLowerCase().includes(appliedFilters.venue.toLowerCase());

      const matchesCategory =
        !appliedFilters.category ||
        event.category.toLowerCase() === appliedFilters.category.toLowerCase();

      const matchesDate =
        !appliedFilters.date ||
        event.dateTime.slice(0, 10) === appliedFilters.date;

      const matchesMin =
        appliedFilters.minPrice === "" ||
        event.price >= Number(appliedFilters.minPrice);

      const matchesMax =
        appliedFilters.maxPrice === "" ||
        event.price <= Number(appliedFilters.maxPrice);

      return (
        matchesName &&
        matchesVenue &&
        matchesCategory &&
        matchesDate &&
        matchesMin &&
        matchesMax
      );
    });
  }, [appliedFilters]);

  // Fetch events from the backend.
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await eventService.getEvents(appliedFilters);
      setEvents(result);
    } catch (err: unknown) {
      const apiError = err as {
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      if (!apiError.response) {
        setEvents(getMockEvents());
        toast.info("Showing sample events. The server is unavailable.");
      } else {
        setEvents([]);
        setError(
          apiError.response.data?.message ||
            "Unable to load events. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, getMockEvents]);

  // Fetch when applied filters change.
  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  // Apply filters.
  const handleSearch = () => {
    updateUrl(filters);
    setAppliedFilters({ ...filters });
  };

  // Clear filters and reload all events.
  const clearFilters = () => {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setSearchParams({}, { replace: true });
  };

  // Restore filters when browser Back/Forward is used.
  useEffect(() => {
    const urlFilters = readFiltersFromUrl(searchParams);

    setFilters((current) =>
      areFiltersEqual(current, urlFilters) ? current : urlFilters,
    );

    setAppliedFilters((current) =>
      areFiltersEqual(current, urlFilters) ? current : urlFilters,
    );
  }, [searchParams]);

  // Open a booking requested before login.
  useEffect(() => {
    const bookingEventId = location.state?.bookingEventId;

    if (!user || user.role === "admin" || !bookingEventId || loading) return;

    const event = events.find((item) => item._id === bookingEventId);

    if (event && event.seatsAvailable > 0) {
      setSelectedEvent(event);
    }

    navigate(location.pathname + location.search, {
      replace: true,
      state: null,
    });
  }, [
    user,
    events,
    loading,
    location.state,
    location.pathname,
    location.search,
    navigate,
  ]);

  const canBook = user?.role !== "admin";

  // Handle Book Now.
  const handleBook = (event: IEvent) => {
    if (user?.role === "admin") {
      toast.error("Admin accounts cannot book tickets.");
      return;
    }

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

  // Update seats after successful booking.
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
          canBook={canBook}
        />
      </main>

      {selectedEvent && user && user.role !== "admin" && (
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
