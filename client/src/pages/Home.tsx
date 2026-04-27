/*
 * Jenny's Matcha — Home Page
 * Design: Japonisme meets Parisian Couture
 * Sections: Nav, Hero, About, Services, Menu, Gallery, Testimonials, Contact, Footer
 */

import { useEffect, useState } from "react";
import { Menu as MenuIcon, X, ChevronDown, Leaf, Star, Instagram, Mail, Phone, MapPin } from "lucide-react";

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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Menu", href: "#menu" },
    { label: "Gallery", href: "#gallery" },
    { label: "Testimonials", href: "#testimonials" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-[oklch(0.985_0.006_85/0.97)] backdrop-blur-md shadow-sm" : "bg-transparent"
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
        <div className="hidden md:flex items-center gap-8">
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
            className="px-6 py-2.5 text-xs tracking-widest uppercase border transition-all duration-300 hover:bg-[oklch(0.22_0.025_145)] hover:text-[oklch(0.985_0.006_85)]"
            style={{
              borderColor: "var(--matcha)",
              color: "var(--matcha)",
              fontFamily: "var(--font-body)",
              fontWeight: 400,
            }}
          >
            Book Now
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2"
          onClick={() => setOpen(!open)}
          style={{ color: "var(--charcoal)" }}
        >
          {open ? <X size={22} /> : <MenuIcon size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          className="md:hidden border-t py-6 px-6 flex flex-col gap-5"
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
            Book Now
          </a>
        </div>
      )}
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex items-end overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src="/manus-storage/hero_063474de.jpg"
          alt="Jenny's Matcha bar at a luxury wedding"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, oklch(0.15 0.02 145 / 0.65) 0%, oklch(0.15 0.02 145 / 0.2) 60%, transparent 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, oklch(0.1 0.02 145 / 0.5) 0%, transparent 50%)" }} />
      </div>

      {/* Content */}
      <div className="relative container pb-24 pt-40">
        <div className="max-w-2xl">
          <p
            className="text-xs tracking-[0.35em] uppercase mb-6 animate-fade-in"
            style={{ color: "var(--gold-light)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            Ceremonial Grade · Bespoke Events
          </p>
          <h1
            className="font-display text-6xl md:text-7xl lg:text-8xl font-light italic leading-[1.05] mb-8 text-white"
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
            Jenny's Matcha brings a bespoke ceremonial matcha bar experience to your wedding, corporate event, or private celebration. Elegance in every cup.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="#contact"
              className="px-8 py-4 text-xs tracking-widest uppercase text-center transition-all duration-300 hover:opacity-90"
              style={{
                background: "var(--gold)",
                color: "var(--charcoal)",
                fontFamily: "var(--font-body)",
                fontWeight: 500,
              }}
            >
              Enquire for Your Event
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
      style={{ background: "var(--matcha)" }}
    >
      <div className="flex gap-16 animate-marquee whitespace-nowrap py-2">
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
            <img
              src="/manus-storage/about_0652cccf.jpg"
              alt="Jenny whisking ceremonial matcha"
              className="w-full aspect-[3/4] object-cover relative img-hover"
            />
            <div
              className="absolute bottom-8 -right-8 bg-white px-6 py-5 shadow-lg"
              style={{ border: "1px solid var(--border)" }}
            >
              <p
                className="font-display text-3xl font-light italic"
                style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
              >
                200+
              </p>
              <p
                className="text-xs tracking-widest uppercase mt-1"
                style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
              >
                Events Served
              </p>
            </div>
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
              Jenny's Matcha was born from a deep reverence for the Japanese tea ceremony and a passion for creating unforgettable moments. Founded by Jenny Jang, a certified matcha sommelier trained in Uji, Japan, we bring the meditative art of matcha preparation to life's most meaningful celebrations.
            </p>
            <p
              className="text-base leading-relaxed mb-10"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              Each event is a bespoke experience — from the hand-selected ceremonial grade matcha sourced directly from single-origin farms in Kyoto, to the custom-designed bar that complements your venue's aesthetic. We don't just serve matcha; we craft a moment.
            </p>
            <div className="flex gap-10">
              {[
                { num: "5★", label: "Average Rating" },
                { num: "3", label: "Years of Excellence" },
                { num: "100%", label: "Ceremonial Grade" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p
                    className="font-display text-3xl font-light italic"
                    style={{ color: "var(--gold-dark)", fontFamily: "var(--font-display)" }}
                  >
                    {stat.num}
                  </p>
                  <p
                    className="text-xs tracking-widest uppercase mt-1"
                    style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                  >
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Services ─────────────────────────────────────────────────────────────────
function Services() {
  const services = [
    {
      title: "Wedding Matcha Bar",
      subtitle: "For Your Perfect Day",
      description:
        "A fully styled matcha bar that becomes a centrepiece of your reception. Custom signage, floral arrangements, and uniformed baristas who hand-whisk each cup with ceremony.",
      features: ["Custom bar styling", "Floral & greenery décor", "Personalised menu cards", "Up to 150 guests"],
      image: "/manus-storage/gallery1_ad2eeaa6.jpg",
    },
    {
      title: "Corporate Events",
      subtitle: "Impress Your Guests",
      description:
        "Elevate your corporate gathering with a sophisticated matcha experience. From product launches to annual galas, our sleek bar setup adds a refined, memorable touch.",
      features: ["Branded bar signage", "Bulk service capacity", "Dairy-free options", "Flexible setup times"],
      image: "/manus-storage/gallery3_b9aac716.jpg",
    },
    {
      title: "Intimate Celebrations",
      subtitle: "Bridal Showers & More",
      description:
        "For smaller, more intimate gatherings — bridal showers, baby showers, milestone birthdays — we offer a refined, scaled experience without compromising on luxury.",
      features: ["Minimum 20 guests", "Ceremony demonstration", "Takeaway matcha kits", "Custom packaging"],
      image: "/manus-storage/gallery2_6dc308d3.jpg",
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
                <img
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
                className="text-xs tracking-widest uppercase border-b pb-0.5 transition-all duration-300 hover:opacity-60"
                style={{
                  borderColor: "var(--matcha)",
                  color: "var(--matcha)",
                  fontFamily: "var(--font-body)",
                }}
              >
                Enquire →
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
      <img
        src="/manus-storage/events_bg_5e58e725.jpg"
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
            Bespoke · Ceremonial · Unforgettable
          </p>
          <blockquote
            className="font-display text-4xl md:text-5xl lg:text-6xl font-light italic leading-tight mb-8 text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            "Every cup is a moment of
            <span style={{ color: "var(--gold-light)" }}> pure ceremony</span>,
            crafted just for you."
          </blockquote>
          <p
            className="text-sm tracking-widest uppercase"
            style={{ color: "var(--gold-light)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            — Jenny Jang, Founder & Matcha Sommelier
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
      image: "/manus-storage/menu_ceremony_60dcae02.jpg",
    },
    {
      name: "Matcha Latte",
      description: "Ceremonial grade matcha with your choice of oat, almond, or whole milk, topped with delicate latte art.",
      tag: "Most Loved",
      image: "/manus-storage/menu_latte_0aa4049b.jpg",
    },
    {
      name: "Iced Matcha Latte",
      description: "Vibrant ceremonial matcha over ice with silky oat milk. Refreshing, elegant, and utterly beautiful.",
      tag: "Summer Favourite",
      image: "/manus-storage/menu_iced_a31516c2.jpg",
    },
  ];

  const addOns = [
    "Vanilla Bean Syrup",
    "Rose Water",
    "Lavender Honey",
    "Cardamom Spice",
    "Oat Milk Upgrade",
    "Extra Matcha Shot",
    "Custom Latte Art",
    "Ceremonial Demonstration",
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
              Every drink on our menu is made with single-origin ceremonial grade matcha sourced directly from Uji, Kyoto. We work exclusively with small-batch farms that share our commitment to quality and tradition.
            </p>
            <div>
              <p
                className="text-xs tracking-[0.3em] uppercase mb-5"
                style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
              >
                Add-Ons & Customisations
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
                <div className="w-24 h-24 flex-shrink-0 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="flex-1 pt-1">
                  <div className="flex items-center gap-3 mb-2">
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
    { src: "/manus-storage/gallery1_ad2eeaa6.jpg", alt: "Outdoor wedding matcha bar", span: "col-span-2 row-span-2" },
    { src: "/manus-storage/menu_latte_0aa4049b.jpg", alt: "Matcha latte art", span: "col-span-1 row-span-1" },
    { src: "/manus-storage/gallery2_6dc308d3.jpg", alt: "Barista pouring matcha", span: "col-span-1 row-span-1" },
    { src: "/manus-storage/menu_ceremony_60dcae02.jpg", alt: "Matcha ceremony set", span: "col-span-1 row-span-1" },
    { src: "/manus-storage/gallery3_b9aac716.jpg", alt: "Corporate gala matcha bar", span: "col-span-2 row-span-1" },
    { src: "/manus-storage/menu_iced_a31516c2.jpg", alt: "Iced matcha latte", span: "col-span-1 row-span-1" },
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
          <div className="divider-botanical mt-6 max-w-xs mx-auto">
            <Leaf size={14} style={{ color: "var(--gold)" }} />
          </div>
        </div>

        <div className="grid grid-cols-3 grid-rows-3 gap-3 reveal" style={{ height: "600px" }}>
          {images.map((img, i) => (
            <div key={i} className={`${img.span} overflow-hidden`}>
              <img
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

// ─── Testimonials ─────────────────────────────────────────────────────────────
function Testimonials() {
  const reviews = [
    {
      quote: "Jenny's Matcha was the most talked-about element of our entire wedding. Every single guest came back for a second cup. The bar was stunning, the service was impeccable, and Jenny herself is an absolute gem.",
      name: "Sophie & James",
      event: "Wedding, The Grounds of Alexandria",
      stars: 5,
    },
    {
      quote: "We hired Jenny's Matcha for our annual company gala and it was a revelation. The matcha cocktails were extraordinary and the bar setup looked like it belonged in a five-star hotel. Our clients were incredibly impressed.",
      name: "Marcus T.",
      event: "Corporate Gala, Sydney CBD",
      stars: 5,
    },
    {
      quote: "For my bridal shower, I wanted something different and memorable. Jenny created a bespoke menu with lavender honey matcha lattes that matched our floral theme perfectly. Pure magic.",
      name: "Isabelle R.",
      event: "Bridal Shower, Private Residence",
      stars: 5,
    },
  ];

  return (
    <section id="testimonials" className="py-28 md:py-36">
      <div className="container">
        <div className="text-center mb-20 reveal">
          <p
            className="text-xs tracking-[0.35em] uppercase mb-4"
            style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
          >
            Kind Words
          </p>
          <h2
            className="font-display text-5xl md:text-6xl font-light italic"
            style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
          >
            Testimonials
          </h2>
          <div className="divider-botanical mt-6 max-w-xs mx-auto">
            <Leaf size={14} style={{ color: "var(--gold)" }} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((r, i) => (
            <div
              key={r.name}
              className="reveal p-8 relative"
              style={{
                background: "var(--ivory-deep)",
                border: "1px solid var(--border)",
                transitionDelay: `${i * 0.12}s`,
              }}
            >
              <div className="flex gap-1 mb-6">
                {Array.from({ length: r.stars }).map((_, j) => (
                  <Star key={j} size={12} fill="currentColor" style={{ color: "var(--gold)" }} />
                ))}
              </div>
              <blockquote
                className="font-display text-xl font-light italic leading-relaxed mb-8"
                style={{ color: "var(--charcoal)", fontFamily: "var(--font-display)" }}
              >
                "{r.quote}"
              </blockquote>
              <div className="rule-gold mb-6 w-12" />
              <p
                className="text-sm font-medium"
                style={{ color: "var(--matcha)", fontFamily: "var(--font-body)" }}
              >
                {r.name}
              </p>
              <p
                className="text-xs tracking-wide mt-1"
                style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)", fontWeight: 300 }}
              >
                {r.event}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Contact ──────────────────────────────────────────────────────────────────
function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    eventType: "",
    date: "",
    guests: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const inputClass =
    "w-full px-4 py-3 text-sm border-b bg-transparent outline-none transition-all duration-300 focus:border-b-[var(--gold)]";
  const inputStyle = {
    borderColor: "var(--border)",
    color: "var(--charcoal)",
    fontFamily: "var(--font-body)",
    fontWeight: 300,
  };

  return (
    <section id="contact" className="py-28 md:py-36" style={{ background: "var(--ivory-deep)" }}>
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Left: info */}
          <div className="reveal">
            <p
              className="text-xs tracking-[0.35em] uppercase mb-4"
              style={{ color: "var(--gold-dark)", fontFamily: "var(--font-body)" }}
            >
              Get in Touch
            </p>
            <h2
              className="font-display text-5xl md:text-6xl font-light italic leading-tight mb-8"
              style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
            >
              Book Jenny's
              <br />
              Matcha
            </h2>
            <div className="rule-gold mb-8 w-24" />
            <p
              className="text-base leading-relaxed mb-10"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              We'd love to be part of your special day. Fill in the enquiry form and Jenny will personally respond within 24 hours to discuss your vision and create a bespoke package for your event.
            </p>

            <div className="space-y-6">
              {[
                { icon: <Mail size={16} />, label: "Email", value: "janggjenny@gmail.com" },
                { icon: <Phone size={16} />, label: "Phone", value: "+1 (213) 247-6034" },
                { icon: <MapPin size={16} />, label: "Location", value: "Los Angeles, CA" },
                { icon: <Instagram size={16} />, label: "Instagram", value: "@jiyoonjangg" },
              ].map((c) => {
                const isInstagram = c.label === "Instagram";
                const href = isInstagram ? "https://www.instagram.com/jiyoonjangg/" : undefined;
                return (
                  <div key={c.label} className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                      style={{ border: "1px solid var(--border)", color: "var(--gold-dark)" }}
                    >
                      {c.icon}
                    </div>
                    <div>
                      <p
                        className="text-xs tracking-widest uppercase"
                        style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                      >
                        {c.label}
                      </p>
                      {isInstagram ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm mt-0.5 hover:opacity-70 transition-opacity"
                          style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                        >
                          {c.value}
                        </a>
                      ) : (
                        <p
                          className="text-sm mt-0.5"
                          style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                        >
                          {c.value}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: form */}
          <div className="reveal" style={{ transitionDelay: "0.15s" }}>
            {submitted ? (
              <div
                className="h-full flex flex-col items-center justify-center text-center p-12"
                style={{ border: "1px solid var(--border)" }}
              >
                <Leaf size={32} style={{ color: "var(--gold)" }} className="mb-6" />
                <h3
                  className="font-display text-3xl font-light italic mb-4"
                  style={{ color: "var(--matcha)", fontFamily: "var(--font-display)" }}
                >
                  Thank You
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                >
                  Your enquiry has been received. Jenny will be in touch within 24 hours to begin crafting your bespoke matcha experience.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      className="text-xs tracking-widest uppercase block mb-2"
                      style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                    >
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      className={inputClass}
                      style={inputStyle}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label
                      className="text-xs tracking-widest uppercase block mb-2"
                      style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                    >
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      className={inputClass}
                      style={inputStyle}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      className="text-xs tracking-widest uppercase block mb-2"
                      style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                    >
                      Phone
                    </label>
                    <input
                      type="tel"
                      className={inputClass}
                      style={inputStyle}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label
                      className="text-xs tracking-widest uppercase block mb-2"
                      style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                    >
                      Event Type *
                    </label>
                    <select
                      required
                      className={inputClass}
                      style={{ ...inputStyle, cursor: "pointer" }}
                      value={form.eventType}
                      onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                    >
                      <option value="">Select...</option>
                      <option value="wedding">Wedding</option>
                      <option value="corporate">Corporate Event</option>
                      <option value="bridal">Bridal Shower</option>
                      <option value="birthday">Birthday / Celebration</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      className="text-xs tracking-widest uppercase block mb-2"
                      style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                    >
                      Event Date
                    </label>
                    <input
                      type="date"
                      className={inputClass}
                      style={inputStyle}
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label
                      className="text-xs tracking-widest uppercase block mb-2"
                      style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                    >
                      Estimated Guests
                    </label>
                    <input
                      type="number"
                      className={inputClass}
                      style={inputStyle}
                      placeholder="e.g. 80"
                      value={form.guests}
                      onChange={(e) => setForm({ ...form, guests: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label
                    className="text-xs tracking-widest uppercase block mb-2"
                    style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
                  >
                    Tell Us About Your Vision
                  </label>
                  <textarea
                    rows={4}
                    className={inputClass}
                    style={{ ...inputStyle, resize: "none", borderBottom: "1px solid var(--border)" }}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-4 text-xs tracking-widest uppercase transition-all duration-300 hover:opacity-90"
                  style={{
                    background: "var(--matcha)",
                    color: "var(--ivory)",
                    fontFamily: "var(--font-body)",
                    fontWeight: 500,
                  }}
                >
                  Send Enquiry
                </button>
              </form>
            )}
          </div>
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
      style={{ background: "var(--matcha)", color: "var(--ivory)" }}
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
              Bringing the art of Japanese tea ceremony to life's most meaningful celebrations across Australia.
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
              {["About", "Services", "Menu", "Gallery", "Testimonials", "Contact"].map((l) => (
                <a
                  key={l}
                  href={`#${l.toLowerCase()}`}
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
              {[
                "janggjenny@gmail.com",
                "+1 (213) 247-6034",
                "Los Angeles, CA",
                "@jiyoonjangg",
              ].map((c) => (
                <p
                  key={c}
                  className="text-sm"
                  style={{ color: "oklch(0.85 0.005 85 / 0.8)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                >
                  {c}
                </p>
              ))}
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
            © 2024 Jenny's Matcha. All rights reserved.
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

  return (
    <div className="min-h-screen" style={{ background: "var(--ivory)" }}>
      <Nav />
      <Hero />
      <BrandStrip />
      <About />
      <Services />
      <EventsBanner />
      <DrinkMenu />
      <Gallery />
      <Testimonials />
      <Contact />
      <Footer />
    </div>
  );
}
