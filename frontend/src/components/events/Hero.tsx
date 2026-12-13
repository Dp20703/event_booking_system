import { Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-violet-950 via-indigo-950 to-slate-950 px-5 pb-28 pt-20 text-white md:pb-32 md:pt-28">
      <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-violet-100">
          <Sparkles size={16} /> Discover experiences worth remembering
        </div>

        <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-6xl">
          Find your next
          <span className="block text-violet-300">unforgettable event.</span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-7 text-indigo-100 md:text-lg">
          Discover live music, conferences, workshops and more. Explore events
          and book your next experience.
        </p>
      </div>
    </section>
  );
}
