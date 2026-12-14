import { ThemeToggle } from "@/components/ThemeToggle";
import { ContactLinks } from "@/components/EventQuote";
import { useEffect } from "react";

export default function About() {
  useEffect(() => {
    document.title = "Meet Jenny Jang | Jenny’s Matcha";
  }, []);
  return (
    <main className="min-h-svh bg-[var(--ivory)] text-[var(--matcha)]">
      <header className="container flex items-center justify-between py-7 border-b">
        <a href="/" className="font-display italic text-2xl">
          Jenny’s Matcha
        </a>
        <a href="/#menu" className="hidden sm:block text-xs tracking-widest uppercase">
          Our menu →
        </a>
        <ThemeToggle />
      </header>
      <article className="container grid items-center gap-10 md:grid-cols-2 lg:gap-24 py-12 md:py-20">
        <img
          src="/images/jenny.webp"
          alt="Jenny Jang holding an iced matcha latte"
          className="w-full max-h-[75svh] object-cover object-[center_32%] aspect-[4/5]"
        />
        <div className="max-w-lg space-y-6">
          <p className="uppercase text-xs tracking-[.25em]">
            Founder · Los Angeles
          </p>
          <h1 className="italic text-6xl md:text-7xl">Meet Jenny Jang</h1>
          <div className="rule-gold w-28" />
          <p className="text-lg leading-relaxed">
            Jenny is the person behind Jenny’s Matcha, a mobile matcha bar based
            in Los Angeles. Her idea is simple. Bring the experience of stopping
            for a favorite matcha latte to the places where friends, families
            and coworkers gather.
          </p>
          <p className="leading-relaxed">
            At a wedding, that might mean an iced latte while the couple takes
            photos. At a team breakfast, it might be a warm cup and a few
            minutes to watch the bamboo whisk at work. Jenny plans the drinks
            around each gathering, from the first conversation about the menu to
            the last cup at the bar.
          </p>
          <a className="quote-action" href="/#contact">
            Plan an event with Jenny
          </a>
          <div className="space-y-3">
            <ContactLinks />
          </div>
        </div>
      </article>
    </main>
  );
}
