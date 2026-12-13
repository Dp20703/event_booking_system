import { format } from "date-fns";
import { CalendarDays, MapPin, Search, X } from "lucide-react";
import { useState } from "react";
import type { EventFilters } from "../../types/event.types";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";
import { Input } from "../ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

interface Props {
  categories: string[];
  filters: EventFilters;
  onChange: (filters: EventFilters) => void;
  onSearch: () => void;
  onClear: () => void;
}

export default function FilterBar({
  categories,
  filters,
  onChange,
  onSearch,
  onClear,
}: Props) {
  const [dateOpen, setDateOpen] = useState(false);

  return (
    <div className="relative z-10 mx-auto -mt-16 max-w-7xl px-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-indigo-950/10 dark:border-slate-800 dark:bg-slate-900 md:p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr_auto]">
          <Select
            value={filters.category || "all"}
            onValueChange={(value) =>
              onChange({ ...filters, category: value === "all" ? "" : value })
            }
          >
            <SelectTrigger aria-label="Filter by category">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Popover open={dateOpen} onOpenChange={setDateOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="justify-start gap-2 font-normal"
              >
                <CalendarDays size={16} />
                {filters.date
                  ? format(new Date(`${filters.date}T00:00:00`), "dd MMM yyyy")
                  : "Any date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={
                  filters.date
                    ? new Date(`${filters.date}T00:00:00`)
                    : undefined
                }
                onSelect={(date) => {
                  onChange({
                    ...filters,
                    date: date ? format(date, "yyyy-MM-dd") : "",
                  });
                  setDateOpen(false);
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <div className="relative">
            <MapPin
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={17}
            />
            <Input
              aria-label="Search venue"
              placeholder="Search venue..."
              value={filters.venue}
              onChange={(e) => onChange({ ...filters, venue: e.target.value })}
              className="pl-10"
            />
          </div>

          <Button
            onClick={onSearch}
            className="gap-2 bg-violet-600 hover:bg-violet-700"
          >
            <Search size={17} /> Search
          </Button>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1 text-sm text-slate-500 transition hover:text-violet-600"
          >
            <X size={14} /> Clear filters
          </button>
        </div>
      </div>
    </div>
  );
}
