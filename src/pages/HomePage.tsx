import {useEffect, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ArrowDown, ArrowUpRight, Phone} from 'lucide-react';
import {
  BUSINESS,
  FLEET_BENEFITS,
  MEDIA,
  SEO_FAQS,
  SERVICES,
  TESTIMONIALS,
  WHY_GALSON,
  type ServiceCategory,
} from '../data/galsonData';
import {MirrorIconBadge} from '../components/AutomotiveIcons';
import {ServiceCard} from '../components/ServiceCard';
import {AutomotiveShowcase3D} from '../components/AutomotiveShowcase3D';
import {AppointmentForm} from '../components/AppointmentForm';
import {
  BeforeAfterSlider,
  MagneticButton,
  ResilientImage,
} from '../components/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

export function HomePage({onNavigate}: {onNavigate: (path: string) => void}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [serviceTab, setServiceTab] = useState<'all' | ServiceCategory>('all');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Hero staggered entrance (compositor-only properties)
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.hero-bg-img', {
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Subtle parallax images in gallery & editorial bands
      gsap.utils.toArray<HTMLElement>('.parallax-media').forEach((el) => {
        gsap.fromTo(
          el,
          {y: -18},
          {
            y: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });

      // Gentle entrance on major section headings (desktop only so mobile never shows blank opacity-0 gaps)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((el) => {
          gsap.from(el, {
            y: 22,
            opacity: 0,
            duration: 0.7,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
          });
        });
      });
    }, rootRef);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      window.removeEventListener('load', onLoad);
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => window.clearTimeout(id);
  }, [serviceTab]);

  const filteredServices =
    serviceTab === 'all' ? SERVICES : SERVICES.filter((s) => s.category === serviceTab);

  const featuredPhotos =
    serviceTab === 'all' ? filteredServices.slice(0, 4) : filteredServices.slice(0, 2);
  const gridServices =
    serviceTab === 'all' ? filteredServices.slice(4) : filteredServices.slice(2);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <div ref={rootRef} className="bg-[#0D0D0F] text-[#F5F7FA]">
      {/* SECTION 01 — CINEMATIC HERO */}
      <section className="hero-section relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#0D0D0F]">
        {/* Full-bleed photographic backdrop */}
        <div className="absolute inset-0 overflow-hidden">
          <ResilientImage
            src={MEDIA.heroSedan}
            alt="Metallic dark graphite sports sedan inside Galson architectural service studio"
            loading="eager"
            className="hero-bg-img w-full h-full object-cover object-[68%_center] sm:object-center will-change-transform"
            fallbackIcon="engine"
            fallbackTitle="Galson Auto & Body Studio"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0F]/94 via-[#0D0D0F]/62 to-[#0D0D0F]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0F] via-transparent to-[#0D0D0F]/45" />
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-32 sm:pt-40 pb-16 flex-1 flex flex-col justify-center">
          <div className="max-w-2xl space-y-6">
            <p className="hero-stagger text-xs font-medium tracking-wide text-[#C4CBD1] flex items-center gap-2">
              <span>Cypress, Texas</span>
              <span aria-hidden="true">·</span>
              <span>Family-Owned Since 1993</span>
            </p>

            <h1 className="hero-stagger text-[clamp(2.5rem,5.4vw,4.6rem)] font-semibold tracking-[-0.03em] leading-[1.03] text-[#F5F7FA]">
              Engineered for the road ahead.
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-[#C4CBD1]/90 leading-relaxed max-w-xl">
              Precision automotive repair, expert collision restoration, and dependable care under
              one roof in Northwest Houston.
            </p>

            <div className="hero-stagger pt-3 flex flex-wrap items-center gap-4">
              <MagneticButton
                onClick={() => onNavigate('/book')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-sm font-semibold rounded transition-colors cursor-pointer"
              >
                Book an Appointment
                <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>
              <button
                type="button"
                onClick={() => scrollToSection('services-showcase')}
                className="inline-flex items-center justify-center px-6 py-3.5 border border-[#C4CBD1]/25 hover:border-[#F5F7FA]/60 text-[#F5F7FA] text-sm font-medium rounded transition-colors cursor-pointer"
              >
                Explore Our Services
              </button>
            </div>
          </div>
        </div>

        {/* Clean Hero Bottom Strip with Glass Backing */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pb-8">
          <div className="glass-panel rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-xs text-[#E3E8EE] tabular-nums">
              <span>{BUSINESS.street}, Cypress TX</span>
              <a href={BUSINESS.phoneHref} className="hover:text-[#E40000] transition-colors">
                {BUSINESS.phoneDisplay}
              </a>
              <span className="text-[#C4CBD1]/80">Mon–Fri 8AM–6PM · Sat 8AM–12PM</span>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('brand-intro')}
              className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-[#F5F7FA] hover:text-[#E40000] transition-colors cursor-pointer"
            >
              <span>Scroll to explore</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 02 — BRAND INTRODUCTION */}
      <section id="brand-intro" className="py-24 lg:py-32 border-t border-[#C4CBD1]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 reveal-block flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-[#858D96]">
                  Galson Auto &amp; Body · Established in Cypress
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight leading-[1.08] text-[#F5F7FA]">
                  More than repair. A commitment to excellence.
                </h2>
                <p className="text-base text-[#C4CBD1]/85 leading-relaxed max-w-xl">
                  Family-owned and operated since 1993 under President Harjit Galhotra, Galson Auto
                  &amp; Body was built around straightforward diagnosis, skilled workmanship, and
                  long-term relationships with Cypress drivers.
                </p>
                <p className="text-sm text-[#858D96] leading-relaxed max-w-xl">
                  By uniting ASE-certified mechanical technicians with a complete collision and
                  water-borne PPG paint facility under one roof, every system on your vehicle is
                  evaluated and restored cohesively—backed by an A+ Better Business Bureau rating
                  since 1998.
                </p>
              </div>

              <div className="pt-8 border-t border-[#C4CBD1]/12 flex flex-wrap items-end justify-between gap-6">
                <div>
                  <span className="block text-[clamp(3.5rem,7vw,5.75rem)] font-semibold leading-none tracking-[-0.04em] metallic-text tabular-nums font-[family-name:var(--font-display)]">
                    1993
                  </span>
                  <span className="mt-2 block text-xs text-[#858D96]">
                    Continuous family operation in Cypress, Texas
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F7FA] hover:text-[#E40000] transition-colors cursor-pointer"
                >
                  Our story &amp; facility
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[480px] overflow-hidden rounded-lg border border-[#C4CBD1]/12 bg-[#16161A]">
              <ResilientImage
                src={MEDIA.workshopInterior}
                alt="Spotless modern automotive service bays and hydraulic lifts inside Galson Auto & Body"
                className="parallax-media w-full h-[112%] -mt-[6%] object-cover"
                fallbackIcon="engine"
                fallbackTitle="Galson Cypress Workshop"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#0D0D0F]/90 to-transparent flex items-center justify-between text-xs text-[#C4CBD1]">
                <span>Mechanical &amp; Collision Facility</span>
                <span>Foreign &amp; Domestic Vehicles</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — SERVICES EXPERIENCE (Clean Solid Dark Photographic Cards — Zero Glass Clutter) */}
      <section
        id="services-showcase"
        className="py-24 lg:py-32 bg-[#0D1013] border-t border-[#C4CBD1]/10"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="reveal-block flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#858D96]">
                16 Specialized Services
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.08] text-[#F5F7FA]">
                Complete automotive care. One trusted destination.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter services by category"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#121215] border border-[#C4CBD1]/12 rounded-md self-start"
            >
              {(
                [
                  {id: 'all', label: 'All (16)'},
                  {id: 'mechanical', label: 'Mechanical (9)'},
                  {id: 'collision', label: 'Body & Paint (4)'},
                  {id: 'fleet-support', label: 'Fleet & Support (3)'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={serviceTab === tab.id}
                  type="button"
                  onClick={() => setServiceTab(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    serviceTab === tab.id
                      ? 'bg-[#E40000] text-[#F5F7FA]'
                      : 'text-[#858D96] hover:text-[#F5F7FA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Asymmetrical Featured Real-Photo Cards */}
          {featuredPhotos.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
              {featuredPhotos.map((service, idx) => {
                const spanClass =
                  featuredPhotos.length <= 2
                    ? 'lg:col-span-6'
                    : idx === 0
                    ? 'lg:col-span-7'
                    : idx === 1
                    ? 'lg:col-span-5'
                    : idx === 2
                    ? 'lg:col-span-5'
                    : 'lg:col-span-7';
                return (
                  <div key={service.slug} className={spanClass}>
                    <ServiceCard service={service} onNavigate={onNavigate} variant="hero-card" />
                  </div>
                );
              })}
            </div>
          )}

          {/* Crisp Real-Photo Grid for Remaining Services */}
          {gridServices.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {gridServices.map((service) => (
                <ServiceCard key={service.slug} service={service} onNavigate={onNavigate} />
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#C4CBD1]/10">
            <p className="text-xs text-[#858D96]">
              Every service links to a dedicated overview with symptoms, process steps, and direct booking.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F7FA] hover:text-[#E40000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Full service index
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 04 — INTERACTIVE 3D AUTOMOTIVE SHOWCASE */}
      <AutomotiveShowcase3D onNavigate={onNavigate} />

      {/* SECTION 05 — COLLISION REPAIR EXPERIENCE */}
      <section className="py-24 lg:py-32 bg-[#0D0D0F]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
          <div className="reveal-block flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#858D96]">
                Auto Body &amp; PPG Water-Borne Paint Booth
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.08] text-[#F5F7FA]">
                Damaged to restored. Crafted with precision.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/collision-repair')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F7FA] hover:text-[#E40000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Collision &amp; paint process
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <BeforeAfterSlider
            beforeSrc={MEDIA.collisionBefore}
            afterSrc={MEDIA.collisionAfter}
            beforeLabel="Prep Bay · Illustrative Damage"
            afterLabel="Downdraft Booth · Illustrative Finish"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-[#C4CBD1]/10">
            {[
              {title: 'Collision & Frame Repair', desc: 'Structural alignment verified back to OEM panel clearances.'},
              {title: 'Eco-Friendly PPG Paint', desc: 'Water-borne color matching blended seamlessly across adjacent panels.'},
              {title: 'Insurance Coordination', desc: 'Direct estimate and repair documentation with major insurance carriers.'},
              {title: 'Finishing & Glass', desc: 'Headlight restoration, detailing, bedliners, and windshield replacement.'},
            ].map((item, idx) => (
              <div key={item.title} className="space-y-2">
                <span className="font-mono text-xs text-[#E40000] tabular-nums">0{idx + 1}</span>
                <h3 className="text-base font-semibold text-[#F5F7FA]">{item.title}</h3>
                <p className="text-sm text-[#858D96] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 06 — WHY GALSON */}
      <section className="ambient-glass-bg py-24 lg:py-32 bg-[#0D1013] border-t border-[#C4CBD1]/10 overflow-hidden">
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-14">
          <div className="reveal-block flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#858D96]">
                Verified Credentials &amp; Standards
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.08] text-[#F5F7FA]">
                The difference is in the details.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/why-galson')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F7FA] hover:text-[#E40000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Why drivers choose Galson
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_GALSON.map((item) => (
              <div
                key={item.index}
                className="group glass-panel glass-panel-hover rounded-xl p-7 flex flex-col justify-between space-y-6"
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-sm text-[#858D96] tabular-nums pt-1">
                    {item.index}
                  </span>
                  <MirrorIconBadge name={item.icon} size="md" tone="electric" />
                </div>
                <div className="space-y-2.5">
                  <h3 className="text-xl font-semibold text-[#F5F7FA] tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#C4CBD1]/78 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 07 — OUR WORKSHOP GALLERY */}
      <section className="py-24 lg:py-32 bg-[#0D0D0F] border-t border-[#C4CBD1]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <p className="text-xs font-medium tracking-wide text-[#858D96]">
                12900 Cypress North Houston Rd
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.08] text-[#F5F7FA]">
                Built for precision diagnostics and clean craftsmanship.
              </h2>
            </div>
            <p className="text-sm text-[#858D96] max-w-sm leading-relaxed">
              Modern lifts, calibrated diagnostics, downdraft paint finishing, and a customer lounge
              with Wi-Fi and coffee.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <figure className="lg:col-span-7 relative aspect-[16/10] overflow-hidden rounded-lg border border-[#C4CBD1]/12 bg-[#16161A]">
              <ResilientImage
                src={MEDIA.workshopInterior}
                alt="Galson Auto & Body main architectural service floor with hydraulic lifts"
                className="parallax-media w-full h-[112%] -mt-[6%] object-cover"
                fallbackIcon="engine"
                fallbackTitle="Main Service Facility"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#0D0D0F]/90 to-transparent text-xs text-[#F5F7FA]">
                Main Mechanical &amp; Service Floor · Cypress, TX
              </figcaption>
            </figure>

            <div className="lg:col-span-5 grid grid-cols-1 gap-5">
              <figure className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[#C4CBD1]/12 bg-[#16161A]">
                <ResilientImage
                  src={MEDIA.engineDiagnostics}
                  alt="Technician performing live digital engine diagnostic inspection"
                  className="w-full h-full object-cover"
                  fallbackIcon="diagnostics"
                  fallbackTitle="Diagnostic Bay"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0D0D0F]/90 to-transparent text-xs text-[#F5F7FA]">
                  Electronic Diagnostics &amp; Engine Care
                </figcaption>
              </figure>
              <figure className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[#C4CBD1]/12 bg-[#16161A]">
                <ResilientImage
                  src={MEDIA.brakeSuspension}
                  alt="Close-up precision brake rotor and coilover suspension hardware"
                  className="w-full h-full object-cover"
                  fallbackIcon="brakes"
                  fallbackTitle="Brake & Suspension Work"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0D0D0F]/90 to-transparent text-xs text-[#F5F7FA]">
                  Brake, Suspension &amp; Chassis Precision
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 08 — CUSTOMER EXPERIENCE (VERIFIED TESTIMONIALS) */}
      <section className="py-24 lg:py-32 bg-[#0D1013] border-t border-[#C4CBD1]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-14">
          <div className="reveal-block flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#858D96]">
                Authentic Customer Reviews
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.08] text-[#F5F7FA]">
                Trust built over decades.
              </h2>
            </div>
            <p className="text-xs text-[#858D96] tabular-nums">
              BBB A+ Rated Since {BUSINESS.bbbSince} · Family-Owned Since {BUSINESS.foundedYear}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="surface-card rounded-lg p-8 flex flex-col justify-between space-y-8"
              >
                <p className="text-base text-[#F5F7FA]/92 leading-relaxed">“{item.quote}”</p>
                <footer className="pt-5 border-t border-[#C4CBD1]/10 space-y-1">
                  <cite className="not-italic block text-sm font-semibold text-[#F5F7FA]">
                    {item.author}
                  </cite>
                  <span className="block text-xs text-[#858D96]">{item.context}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 09 — FLEET SERVICES */}
      <section className="ambient-glass-bg py-16 sm:py-20 lg:py-32 bg-[#0D0D0F] border-t border-[#C4CBD1]/10 overflow-hidden">
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6 reveal-block">
              <p className="text-xs font-medium tracking-wide text-[#858D96]">
                Commercial Fleet Care
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.08] text-[#F5F7FA]">
                Keep your business moving.
              </h2>
              <p className="text-sm sm:text-base text-[#C4CBD1]/85 leading-relaxed">
                Unplanned downtime costs more than a repair invoice. Partner with Galson for
                preventive maintenance planning, coordinated repairs, and collision restoration from
                one accountable Cypress shop.
              </p>
              <div className="pt-2">
                <MagneticButton
                  onClick={() => onNavigate('/fleet')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#F5F7FA] hover:bg-[#C4CBD1] text-[#0D0D0F] text-sm font-semibold rounded transition-colors cursor-pointer"
                >
                  Fleet Service Inquiry
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {FLEET_BENEFITS.map((benefit) => (
                <div
                  key={benefit.title}
                  className="group p-6 rounded-xl glass-panel glass-panel-hover space-y-4"
                >
                  <MirrorIconBadge name={benefit.icon} size="sm" tone="electric" />
                  <h3 className="text-base font-semibold text-[#F5F7FA]">{benefit.title}</h3>
                  <p className="text-sm text-[#C4CBD1]/78 leading-relaxed">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 — APPOINTMENT BOOKING */}
      <section
        id="book-appointment"
        className="ambient-glass-bg py-14 sm:py-20 lg:py-32 bg-[#0D1013] border-t border-[#C4CBD1]/10 overflow-hidden"
      >
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5 sm:space-y-6 reveal-block">
              <p className="text-xs font-medium tracking-wide text-[#858D96]">
                Schedule Service
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.08] text-[#F5F7FA]">
                Request your appointment.
              </h2>
              <p className="text-sm sm:text-base text-[#858D96] leading-relaxed">
                Tell us about your vehicle and preferred date. Need immediate towing or same-day
                help? Call our service desk directly at{' '}
                <a href={BUSINESS.phoneHref} className="text-[#F5F7FA] hover:text-[#E40000]">
                  {BUSINESS.phoneDisplay}
                </a>
                .
              </p>
              <div className="pt-4 space-y-2.5 text-sm text-[#C4CBD1]/85 border-t border-[#C4CBD1]/10">
                {BUSINESS.conveniences.map((c) => (
                  <p key={c}>{c}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 surface-card rounded-lg p-6 sm:p-8">
              <AppointmentForm />
            </div>
          </div>
        </div>
      </section>

      {/* AEO & GEO — Frequently Asked Questions & Local Service Areas */}
      <section className="py-20 lg:py-24 bg-[#0D0D0F] border-t border-[#C4CBD1]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-medium tracking-wide text-[#858D96]">
              Common Questions · Cypress, TX
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.1]">
              Quick answers before you visit.
            </h2>
            <p className="text-sm text-[#858D96] leading-relaxed">
              Serving drivers and commercial fleets across{' '}
              {BUSINESS.serviceAreas.join(', ')}.
            </p>
          </div>
          <div className="lg:col-span-7 divide-y divide-[#C4CBD1]/12 border-t border-b border-[#C4CBD1]/12">
            {SEO_FAQS.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-base font-medium text-[#F5F7FA]">
                  <span>{faq.question}</span>
                  <span className="text-[#858D96] group-open:rotate-45 transition-transform text-xl leading-none shrink-0">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-[#9AA3AC] leading-relaxed max-w-2xl">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 11 — FINAL CTA */}
      <section className="relative py-28 lg:py-36 overflow-hidden border-t border-[#C4CBD1]/10">
        <div className="absolute inset-0">
          <ResilientImage
            src={MEDIA.collisionAfter}
            alt="Restored metallic sedan inside Galson downdraft studio booth"
            className="w-full h-full object-cover object-center opacity-40"
            fallbackIcon="paint"
            fallbackTitle="Galson Auto & Body"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0F] via-[#0D0D0F]/75 to-[#0D0D0F]/90" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 text-center space-y-7">
          <h2 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.06] text-[#F5F7FA] max-w-3xl mx-auto">
            Your vehicle deserves the right hands.
          </h2>
          <p className="text-base text-[#C4CBD1]/85 max-w-xl mx-auto">
            Mechanical repair, diagnostics, collision restoration, and fleet support — serving
            Cypress, Texas since 1993.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              onClick={() => onNavigate('/book')}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-sm font-semibold rounded transition-colors cursor-pointer"
            >
              Book Your Service
              <ArrowUpRight className="w-4 h-4" />
            </MagneticButton>
            <a
              href={BUSINESS.phoneHref}
              className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#C4CBD1]/30 hover:border-[#F5F7FA] text-[#F5F7FA] text-sm font-medium rounded transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4" />
              Call Galson · {BUSINESS.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
