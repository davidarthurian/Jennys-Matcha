import { ThemeToggle } from "@/components/ThemeToggle";
/*
 * Jenny's Matcha — Home Page
 * Design: Japonisme meets Parisian Couture
 * Sections: Nav, Hero, About, Services, Menu, Gallery, Contact, Footer
 */

import { useEffect, useState } from "react";
import { Contact, ContactLinks, addOns, packages } from "@/components/EventQuote";
import { Menu as MenuIcon, X, ChevronDown, Leaf } from "lucide-react";

// ─── Scroll Reveal Hook ───────────────────────────────────────────────────────
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// ─── Navigation ───────────────────────────────────────────────────────────────
function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);


  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "About", href: "/about" },
    { label: "Services", href: "#services" },
    { label: "Menu", href: "#menu" },
    { label: "Gallery", href: "#gallery" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || open ? "bg-[var(--ivory)] shadow-sm" : "nav-light"
      }`}
    >
      <div className="container flex items-center justify-between py-5">
        {/* Logo */}
        <a href="#" className="flex flex-col leading-none">
          <span
            className="font-display text-2xl font-light italic tracking-wide"
            style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
          >
            Jenny's Matcha
          </span>
          <span
            className="text-xs tracking-[0.25em] uppercase mt-0.5"
            style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            Luxury Matcha Bar
          </span>
        </a>

        {/* Desktop links */}
        <div className="hidden lg:flex items-center gap-5 xl:gap-8">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="text-sm tracking-widest uppercase transition-all duration-300 relative group"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 400 }}
            >
              {l.label}
              <span
                className="absolute -bottom-0.5 left-0 h-px w-0 group-hover:w-full transition-all duration-300"
                style={{ background: "var(--gold)" }}
              />
            </a>
          ))}
          <a
            href="#contact"
            className="nav-quote px-6 py-3 text-xs tracking-widest uppercase border transition-colors"
            style={{
              borderColor: "var(--matcha)",
              color: "var(--matcha)",
              fontFamily: "var(--font-body)",
              fontWeight: 400,
            }}
          >
            Build your quote
          </a>
        </div>

        <div className="flex items-center gap-1">
        <ThemeToggle />
        <button
          className="lg:hidden p-2"
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen(!open)}
          style={{ color: "var(--charcoal)" }}
        >
          {open ? <X size={22} /> : <MenuIcon size={22} />}
        </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          className="lg:hidden border-t py-6 px-6 flex flex-col gap-5"
          style={{ background: "var(--ivory)", borderColor: "var(--border)" }}
        >
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="text-sm tracking-widest uppercase"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
            >
              {l.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="mt-2 px-6 py-3 text-xs tracking-widest uppercase border text-center"
            style={{
              borderColor: "var(--matcha)",
              color: "var(--matcha)",
              fontFamily: "var(--font-body)",
            }}
          >
            Build your quote
          </a>
        </div>
      )}
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative hero min-h-svh flex items-end overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src="/images/hero.webp"
          alt="Matcha pouring over iced milk" fetchPriority="high"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, oklch(0.15 0.02 145 / 0.65) 0%, oklch(0.15 0.02 145 / 0.2) 60%, transparent 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, oklch(0.1 0.02 145 / 0.5) 0%, transparent 50%)" }} />
      </div>

      {/* Content */}
      <div className="relative container pb-20 pt-32 md:pb-24 md:pt-36">
        <div className="max-w-2xl">
          <p
            className="text-xs tracking-[0.35em] uppercase mb-6 animate-fade-in"
            style={{ color: "var(--gold-light)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            Mobile Matcha Bar · Los Angeles
          </p>
          <h1
            className="font-display text-[clamp(3rem,12vw,4rem)] md:text-7xl lg:text-8xl font-light italic leading-[1.05] mb-8 text-white"
            style={{ fontFamily: "var(--font-display)", textShadow: "0 2px 40px oklch(0.1 0.02 145 / 0.4)" }}
          >
            The Art of
            <br />
            <span style={{ color: "var(--gold-light)" }}>Matcha</span>
            <br />
            at Your Event
          </h1>
          <p
            className="text-base md:text-lg leading-relaxed mb-10 max-w-md"
            style={{ color: "oklch(0.92 0.005 85 / 0.9)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            Jenny brings a mobile matcha bar to weddings, company gatherings, and private parties across Los Angeles. Every cup is whisked by hand.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="#contact"
              className="px-8 py-4 text-xs tracking-widest uppercase text-center transition-all duration-300 hover:opacity-90"
              style={{
                background: "var(--gold)",
                color: "#162017",
                fontFamily: "var(--font-body)",
                fontWeight: 500,
              }}
            >
              Build your quote
            </a>
            <a
              href="#services"
              className="px-8 py-4 text-xs tracking-widest uppercase text-center border transition-all duration-300 hover:bg-white/10"
              style={{
                borderColor: "oklch(0.92 0.005 85 / 0.5)",
                color: "oklch(0.92 0.005 85)",
                fontFamily: "var(--font-body)",
                fontWeight: 400,
              }}
            >
              Our Services
            </a>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <ChevronDown size={20} color="var(--gold-light)" />
      </div>
    </section>
  );
}

// ─── Brand Strip ──────────────────────────────────────────────────────────────
function BrandStrip() {
  const items = [
    "Weddings",
    "Corporate Events",
    "Bridal Showers",
    "Galas",
    "Private Celebrations",
    "Styled Shoots",
  ];
  return (
    <div
      className="py-4 overflow-hidden"
      style={{ background: "var(--forest)" }}
    >
      <div aria-hidden="true" className="flex w-max gap-16 pr-16 animate-marquee whitespace-nowrap py-2">
        {[...items, ...items, ...items, ...items].map((item, i) => (
          <span
            key={i}
            className="text-xs tracking-[0.3em] uppercase flex items-center gap-3 flex-shrink-0"
            style={{ color: "oklch(0.92 0.005 85 / 0.8)", fontFamily: "var(--font-body)", fontWeight: 300, minWidth: "fit-content" }}
          >
            <Leaf size={10} style={{ color: "var(--gold-light)" }} />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── About ────────────────────────────────────────────────────────────────────
function About() {
  return (
    <section id="about" className="py-28 md:py-36">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Image side */}
          <div className="relative reveal">
            <div
              className="absolute -top-6 -left-6 w-full h-full border"
              style={{ borderColor: "var(--gold)", opacity: 0.3 }}
            />
            <img loading="lazy"
              src="/images/ceremony.webp"
              alt="A bamboo whisk frothing matcha in a ceramic bowl"
              className="w-full aspect-[3/4] object-cover relative img-hover"
            />
          </div>

          {/* Text side */}
          <div className="reveal" style={{ transitionDelay: "0.15s" }}>
            <p
              className="text-xs tracking-[0.35em] uppercase mb-4"
              style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
            >
              Our Story
            </p>
            <h2
              className="font-display text-5xl md:text-6xl font-light italic leading-tight mb-8"
              style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
            >
              Where Ceremony
              <br />
              Meets Celebration
            </h2>
            <div className="rule-gold mb-8 w-24" />
            <p
              className="text-base leading-relaxed mb-6"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              At Jenny Jang’s mobile bar, guests can watch a bamboo whisk turn fine green tea into a smooth layer of foam. Some prefer their matcha straight from the bowl. Others love it poured over ice and oat milk.
            </p>
            <p
              className="text-base leading-relaxed mb-10"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              Planning a garden wedding or a team lunch? Tell Jenny about your space, the time you have, and the drinks your guests love. She’ll put together a menu and a quote for your event.
            </p>
            <a href="/about" className="underline underline-offset-8 text-sm">Meet Jenny →</a>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Services ─────────────────────────────────────────────────────────────────
function Services({ choose }: { choose: (name: string) => void }) {
  const services = [
    {
      title: packages[0],
      subtitle: "For Your Perfect Day",
      description:
        "Welcome guests with iced matcha before the ceremony or serve warm lattes alongside dessert. Ask Jenny about styling the bar to match your reception.",
      features: ["Custom bar styling", "Floral & greenery décor", "Personalized menu cards", "Hand-whisked drinks"],
      image: "/images/wedding.webp",
    },
    {
      title: packages[1],
      subtitle: "Impress Your Guests",
      description:
        "Bring the bar to a team breakfast, product launch, or afternoon break. Share your headcount and schedule so Jenny can plan service around your program.",
      features: ["Branded bar signage", "Bulk service capacity", "Dairy-free options", "Flexible setup times"],
      image: "/images/corporate.webp",
    },
    {
      title: packages[2],
      subtitle: "Bridal Showers & More",
      description:
        "Choose a signature latte for a bridal shower, birthday, or brunch. For a hands-on gathering, ask about a matcha demonstration.",
      features: ["Small gatherings", "Ceremony demonstration", "Takeaway matcha kits", "Custom packaging"],
      image: "/images/latte.webp",
    },
  ];

  return (
    <section id="services" className="py-28 md:py-36" style={{ background: "var(--ivory-deep)" }}>
      <div className="container">
        <div className="text-center mb-20 reveal">
          <p
            className="text-xs tracking-[0.35em] uppercase mb-4"
            style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
          >
            What We Offer
          </p>
          <h2
            className="font-display text-5xl md:text-6xl font-light italic"
            style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
          >
            Our Services
          </h2>
          <div className="divider-botanical mt-6 max-w-xs mx-auto">
            <Leaf size={14} style={{ color: "var(--gold)" }} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {services.map((s, i) => (
            <div
              key={s.title}
              className="reveal group"
              style={{ transitionDelay: `${i * 0.12}s` }}
            >
              <div className="overflow-hidden mb-6">
                <img loading="lazy"
                  src={s.image}
                  alt={s.title}
                  className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <p
                className="text-xs tracking-[0.3em] uppercase mb-2"
                style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
              >
                {s.subtitle}
              </p>
              <h3
                className="font-display text-3xl font-light italic mb-4"
                style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
              >
                {s.title}
              </h3>
              <p
                className="text-sm leading-relaxed mb-6"
                style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
              >
                {s.description}
              </p>
              <ul className="space-y-2 mb-8">
                {s.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-3 text-sm"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                  >
                    <span
                      className="w-1 h-1 rounded-full flex-shrink-0"
                      style={{ background: "var(--gold)" }}
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                onClick={() => choose(s.title)}
                className="text-xs tracking-widest uppercase border-b pb-0.5 transition-all duration-300 hover:opacity-60"
                style={{
                  borderColor: "var(--matcha)",
                  color: "var(--matcha)",
                  fontFamily: "var(--font-body)",
                }}
              >
                Build your quote →
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Full-width Banner ────────────────────────────────────────────────────────
function EventsBanner() {
  return (
    <section className="relative py-32 overflow-hidden">
      <img loading="lazy"
        src="/images/wedding.webp"
        alt="Luxury wedding matcha bar"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{ background: "oklch(0.15 0.04 145 / 0.72)" }}
      />
      <div className="relative container text-center">
        <div className="reveal max-w-3xl mx-auto">
          <p
            className="text-xs tracking-[0.4em] uppercase mb-6"
            style={{ color: "var(--gold-light)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            Planning your event
          </p>
          <h2 className="font-display text-4xl md:text-6xl font-light italic mb-6 text-white">
            How booking works
          </h2>
          <p className="text-base leading-relaxed text-white max-w-xl mx-auto">
            Build your quote and share your preferred date and venue. You can schedule a call with Jenny on Calendly. Once you agree on the details, Jenny will send a Stripe invoice for a nonrefundable deposit that counts toward your total. The balance is due within 24 hours of service completion.
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── Menu ─────────────────────────────────────────────────────────────────────
function DrinkMenu() {
  const items = [
    {
      name: "Ceremonial Matcha",
      description: "Traditional hand-whisked matcha prepared in a chawan bowl. Pure, grassy, and deeply umami.",
      tag: "Signature",
      image: "/images/ceremony.webp",
    },
    {
      name: "Matcha Latte",
      description: "Ceremonial grade matcha with your choice of oat, almond, or whole milk, topped with delicate latte art.",
      tag: "Classic",
      image: "/images/latte.webp",
    },
    {
      name: "Iced Matcha Latte",
      description: "Vibrant ceremonial matcha over ice with silky oat milk. Refreshing, elegant, and utterly beautiful.",
      tag: "Summer Favorite",
      image: "/images/hero.webp",
    },
  ];

  return (
    <section id="menu" className="py-28 md:py-36">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Left: heading */}
          <div className="reveal">
            <p
              className="text-xs tracking-[0.35em] uppercase mb-4"
              style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
            >
              The Menu
            </p>
            <h2
              className="font-display text-5xl md:text-6xl font-light italic leading-tight mb-8"
              style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
            >
              Crafted with
              <br />
              Ceremony
            </h2>
            <div className="rule-gold mb-8 w-24" />
            <p
              className="text-base leading-relaxed mb-10"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              Start with a bowl of whisked matcha or a latte served hot or over ice. Mention any flavor requests in your event notes. Jenny will confirm the options available for your date.
            </p>
            <div>
              <p
                className="text-xs tracking-[0.3em] uppercase mb-5"
                style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
              >
                Add-ons & customizations
              </p>
              <div className="flex flex-wrap gap-3">
                {addOns.map((a) => (
                  <span
                    key={a}
                    className="px-4 py-2 text-xs tracking-wide border"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--charcoal)",
                      fontFamily: "var(--font-body)",
                      fontWeight: 300,
                    }}
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: menu items */}
          <div className="space-y-8">
            {items.map((item, i) => (
              <div
                key={item.name}
                className="reveal flex gap-6 items-start group"
                style={{ transitionDelay: `${i * 0.1}s` }}
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 overflow-hidden">
                  <img loading="lazy"
                    style={{ objectPosition: "80% center" }}
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="flex-1 pt-1">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h3
                      className="font-display text-2xl font-light italic"
                      style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
                    >
                      {item.name}
                    </h3>
                    <span
                      className="text-xs tracking-wide px-2 py-0.5"
                      style={{
                        background: "oklch(0.72 0.1 75 / 0.12)",
                        color: "var(--gold-dark)",
                        fontFamily: "var(--font-body)",
                      }}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                  >
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Gallery ──────────────────────────────────────────────────────────────────
function Gallery() {
  const images = [
    { src: "/images/wedding.webp", alt: "Garden wedding matcha bar", span: "col-span-2 row-span-2" },
    { src: "/images/latte.webp", alt: "Matcha latte art", span: "" },
    { src: "/images/ceremony.webp", alt: "Hand-whisked tea", span: "" },
    { src: "/images/corporate.webp", alt: "Iced matcha for an office gathering", span: "col-span-2" },
    { src: "/images/hero.webp", alt: "Iced matcha latte", span: "" },
  ];

  return (
    <section id="gallery" className="py-28 md:py-36" style={{ background: "var(--ivory-deep)" }}>
      <div className="container">
        <div className="text-center mb-16 reveal">
          <p
            className="text-xs tracking-[0.35em] uppercase mb-4"
            style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
          >
            The Experience
          </p>
          <h2
            className="font-display text-5xl md:text-6xl font-light italic"
            style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
          >
            Gallery
          </h2>
          <p className="mt-4 text-sm">AI-generated illustrations of menu and event ideas.</p>
          <div className="divider-botanical mt-6 max-w-xs mx-auto">
            <Leaf size={14} style={{ color: "var(--gold)" }} />
          </div>
        </div>

        <div className="grid grid-cols-3 grid-rows-3 gap-3 reveal" style={{ height: "clamp(320px, 65vw, 720px)" }}>
          {images.map((img, i) => (
            <div key={i} className={`${img.span} overflow-hidden`}>
              <img loading="lazy"
                style={{ objectPosition: "75% center" }}
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer
      className="py-16"
      style={{ background: "var(--forest)", color: "#faf9f2" }}
    >
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <p
              className="font-display text-3xl font-light italic mb-3"
              style={{ fontFamily: "var(--font-display)", color: "var(--gold-light)" }}
            >
              Jenny's Matcha
            </p>
            <p
              className="text-xs tracking-[0.25em] uppercase mb-6"
              style={{ color: "oklch(0.85 0.005 85 / 0.6)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              Luxury Matcha Bar · Weddings & Events
            </p>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "oklch(0.85 0.005 85 / 0.7)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              A mobile matcha bar for weddings, corporate events, and celebrations in Los Angeles, CA.
            </p>
          </div>

          {/* Links */}
          <div>
            <p
              className="text-xs tracking-[0.3em] uppercase mb-6"
              style={{ color: "var(--gold-light)", fontFamily: "var(--font-body)" }}
            >
              Navigate
            </p>
            <div className="space-y-3">
              {["About", "Services", "Menu", "Gallery", "Contact"].map((l) => (
                <a
                  key={l}
                  href={l==="About"?"/about":`#${l.toLowerCase()}`}
                  className="block text-sm transition-opacity duration-300 hover:opacity-60"
                  style={{ color: "oklch(0.85 0.005 85 / 0.8)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                >
                  {l}
                </a>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <p
              className="text-xs tracking-[0.3em] uppercase mb-6"
              style={{ color: "var(--gold-light)", fontFamily: "var(--font-body)" }}
            >
              Contact
            </p>
            <div className="space-y-3">
              <ContactLinks />
            </div>
          </div>
        </div>

        <div
          className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
          style={{ borderTop: "1px solid oklch(0.85 0.005 85 / 0.15)" }}
        >
          <p
            className="text-xs"
            style={{ color: "oklch(0.85 0.005 85 / 0.5)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            © {new Date().getFullYear()} Jenny's Matcha. All rights reserved.
          </p>
          <p
            className="text-xs"
            style={{ color: "oklch(0.85 0.005 85 / 0.5)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            Crafted with care · Ceremonial Grade Always
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function Home() {
  useScrollReveal();
  useEffect(() => {
    const section = document.getElementById(location.hash.slice(1));
    if (section) section.scrollIntoView({ behavior: "instant" });
  }, []);
  const [service, setService] = useState("");

  return (
    <div className="min-h-screen" style={{ background: "var(--ivory)" }}>
      <Nav />
      <Hero />
      <BrandStrip />
      <About />
      <Services choose={setService} />
      <EventsBanner />
      <DrinkMenu />
      <Gallery />
      <Contact service={service} choose={setService} />
      <Footer />
    </div>
  );
}
