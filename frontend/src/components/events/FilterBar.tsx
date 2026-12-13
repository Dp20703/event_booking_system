import type { EventFilters } from "../../types/event.types";
import { EVENT_CATEGORIES } from "../../types/event.types";

interface FilterBarProps {
  filters: EventFilters;
  onChange: (filters: EventFilters) => void;
  onSearch: () => void;
  onClear: () => void;
}

export default function FilterBar({
  filters,
  onChange,
  onSearch,
  onClear,
}: FilterBarProps) {
  const updateFilter = (key: keyof EventFilters, value: string) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  return (
    <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5">
          <h2 className="text-xl font-bold">Find Your Event</h2>
          <p className="text-sm text-slate-500">
            Search and filter upcoming events.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Event name */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Event Name
            </label>
            <input
              type="text"
              placeholder="Search event name"
              value={filters.name}
              onChange={(e) => updateFilter("name", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-violet-500 dark:border-slate-700"
            />
          </div>

          {/* Venue */}
          <div>
            <label className="mb-2 block text-sm font-semibold">Venue</label>
            <input
              type="text"
              placeholder="Enter venue"
              value={filters.venue}
              onChange={(e) => updateFilter("venue", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-violet-500 dark:border-slate-700"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-semibold">Category</label>
            <select
              value={filters.category}
              onChange={(e) => updateFilter("category", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">All Categories</option>
              {EVENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Event Date
            </label>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => updateFilter("date", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-violet-500 dark:border-slate-700"
            />
          </div>

          {/* Minimum price */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Minimum Price (₹)
            </label>
            <input
              type="number"
              min="0"
              placeholder="Min price"
              value={filters.minPrice}
              onChange={(e) => updateFilter("minPrice", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-violet-500 dark:border-slate-700"
            />
          </div>

          {/* Maximum price */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Maximum Price (₹)
            </label>
            <input
              type="number"
              min="0"
              placeholder="Max price"
              value={filters.maxPrice}
              onChange={(e) => updateFilter("maxPrice", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-violet-500 dark:border-slate-700"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Clear Filters
          </button>

          <button
            type="button"
            onClick={onSearch}
            className="rounded-lg bg-violet-600 px-6 py-2 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Search Events
          </button>
        </div>
      </div>
    </section>
  );
}
