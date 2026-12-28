import {ArrowUpRight, Phone} from 'lucide-react';
import {
  BUSINESS,
  MEDIA,
  SERVICES,
  TESTIMONIALS,
  WHY_GALSON,
} from '../data/galsonData';
import {ServiceCard} from '../components/ServiceCard';
import {MirrorIconBadge} from '../components/AutomotiveIcons';
import {BeforeAfterSlider, ResilientImage} from '../components/MotionPrimitives';

export function AutoRepairPage({onNavigate}: {onNavigate: (path: string) => void}) {
  const mechanical = SERVICES.filter((s) => s.category === 'mechanical');
  return (
    <div className="pt-28 pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#858D96]">Mechanical Repair · Cypress, TX</p>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
              Precision mechanical auto repair.
            </h1>
            <p className="text-base text-[#C4CBD1]/85 leading-relaxed max-w-xl">
              From routine 20k–120k milestone maintenance to check engine diagnostics, brakes,
              transmissions, suspension, and AC systems—Galson services foreign and domestic
              vehicles with honest estimates and ASE-certified expertise.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/book?service=General%20Auto%20Repair')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-sm font-semibold rounded transition-colors cursor-pointer"
              >
                Schedule Mechanical Service
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <a
                href={BUSINESS.phoneHref}
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#C4CBD1]/20 text-[#F5F7FA] text-sm font-medium rounded tabular-nums"
              >
                <Phone className="w-4 h-4" />
                {BUSINESS.phoneDisplay}
              </a>
            </div>
          </div>
          <div className="lg:col-span-6 relative min-h-[300px] rounded-lg overflow-hidden border border-[#C4CBD1]/12 bg-[#16161A]">
            <ResilientImage
              src={MEDIA.engineDiagnostics}
              alt="ASE-certified technician inspecting modern engine bay with diagnostic scanner"
              loading="eager"
              className="w-full h-full object-cover"
              fallbackIcon="diagnostics"
              fallbackTitle="Auto Repair"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mechanical.map((s) => (
            <ServiceCard key={s.slug} service={s} onNavigate={onNavigate} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function CollisionRepairPage({onNavigate}: {onNavigate: (path: string) => void}) {
  const bodyServices = SERVICES.filter((s) => s.category === 'collision');
  return (
    <div className="pt-28 pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs font-medium text-[#858D96]">Auto Body &amp; PPG Paint Booth</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
            Collision restoration &amp; factory-grade refinishing.
          </h1>
          <p className="text-base text-[#C4CBD1]/85 leading-relaxed">
            Direct insurance coordination, complete frame and panel repair, eco-friendly
            water-borne PPG paints, custom restorations, Rhino Linings spray-on bedliners, and
            windshield replacement—integrated directly with our mechanical shop.
          </p>
        </div>

        <BeforeAfterSlider
          beforeSrc={MEDIA.collisionBefore}
          afterSrc={MEDIA.collisionAfter}
          beforeLabel="Prep Bay · Illustrative Damage"
          afterLabel="Downdraft Booth · Illustrative Finish"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bodyServices.map((s) => (
            <ServiceCard
              key={s.slug}
              service={s}
              onNavigate={onNavigate}
              variant={s.image ? 'hero-card' : 'standard'}
            />
          ))}
        </div>

        <div className="surface-card rounded-lg p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold text-[#F5F7FA]">
              Need a collision estimate or insurance claim help?
            </h2>
            <p className="text-sm text-[#858D96]">
              Body shop hours: Mon–Fri 8AM–6PM (12–1PM lunch) · Sat 9AM–12PM.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/book?service=Collision%20Repair')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-sm font-semibold rounded whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request Estimate
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function BeforeAfterPage({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <div className="pt-28 pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-14">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs font-medium text-[#858D96]">Collision &amp; Refinish Showcase</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
            Before &amp; after restoration.
          </h1>
          <p className="text-base text-[#C4CBD1]/85 leading-relaxed">
            Explore how our body and paint team approaches structural repair, panel alignment, and
            water-borne PPG booth refinishing. The visual comparison below uses clearly labeled
            illustrative AI-generated scenes rather than customer repair photographs.
          </p>
        </div>

        <BeforeAfterSlider
          beforeSrc={MEDIA.collisionBefore}
          afterSrc={MEDIA.collisionAfter}
          beforeLabel="Prep Bay · Illustrative Front-Quarter Damage"
          afterLabel="Downdraft Booth · Illustrative PPG Finish"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#C4CBD1]/12">
          {[
            {
              title: 'Stage 01 · Teardown & Blueprint',
              desc: 'Panels, clips, sensors, and underlying brackets are documented so hidden collision damage is addressed up front.',
            },
            {
              title: 'Stage 02 · Structural & Bodywork',
              desc: 'Frame alignment, metal straightening, and OEM-grade panel fitment restore factory gap symmetry.',
            },
            {
              title: 'Stage 03 · PPG Paint & Assembly',
              desc: 'Eco-friendly water-borne basecoat and clearcoat cure inside our downdraft booth, followed by final buff and inspection.',
            },
          ].map((stage) => (
            <div key={stage.title} className="surface-card rounded-lg p-7 space-y-3">
              <h2 className="text-lg font-semibold text-[#F5F7FA]">{stage.title}</h2>
              <p className="text-sm text-[#858D96] leading-relaxed">{stage.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/book?service=Collision%20Repair')}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-sm font-semibold rounded cursor-pointer"
          >
            Schedule Body Shop Estimate
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function WhyGalsonPage({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <div className="pt-28 pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs font-medium text-[#858D96]">Verified Credentials</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
            Why Cypress drivers choose Galson.
          </h1>
          <p className="text-base text-[#C4CBD1]/85 leading-relaxed">
            Built on three decades of honest diagnosis, skilled technicians, and full-spectrum
            mechanical and collision capability under one roof.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {WHY_GALSON.map((item) => (
            <div
              key={item.index}
              className="group glass-panel glass-panel-hover rounded-xl p-8 flex flex-col justify-between space-y-6"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-sm text-[#858D96] tabular-nums pt-1">
                  {item.index}
                </span>
                <MirrorIconBadge name={item.icon} size="md" tone="electric" />
              </div>
              <div className="space-y-2.5">
                <h2 className="text-xl font-semibold text-[#F5F7FA]">{item.title}</h2>
                <p className="text-sm text-[#858D96] leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-12 border-t border-[#C4CBD1]/12 space-y-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F5F7FA]">
            Authentic Customer Feedback
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.author} className="surface-card rounded-lg p-7 space-y-5">
                <p className="text-sm sm:text-base text-[#F5F7FA]/90 leading-relaxed">“{t.quote}”</p>
                <footer className="text-xs text-[#858D96]">
                  <span className="font-semibold text-[#F5F7FA]">{t.author}</span> · {t.context}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/book')}
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-sm font-semibold rounded cursor-pointer"
        >
          Book an Appointment
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function AboutPage({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <div className="pt-28 pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#858D96]">Our Story · Since 1993</p>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
              Family-owned precision in Cypress, Texas.
            </h1>
            <p className="text-base text-[#C4CBD1]/85 leading-relaxed">
              Founded in 1993 and led by President {BUSINESS.president}, Galson Auto &amp; Body
              serves Cypress and the greater Northwest Houston community with mechanical repair and
              complete auto body restoration in one dependable facility.
            </p>
            <p className="text-sm text-[#858D96] leading-relaxed">
              We have maintained an A+ rating with the Better Business Bureau since {BUSINESS.bbbSince}
              by focusing on transparent diagnostics, clear communication, fair estimates, and
              quality craftsmanship across foreign and domestic vehicles.
            </p>
            <div className="pt-4 grid grid-cols-2 gap-6 border-t border-[#C4CBD1]/12">
              <div>
                <span className="text-3xl font-semibold text-[#F5F7FA] tabular-nums">1993</span>
                <p className="text-xs text-[#858D96] mt-1">Year Established</p>
              </div>
              <div>
                <span className="text-3xl font-semibold text-[#F5F7FA]">A+ BBB</span>
                <p className="text-xs text-[#858D96] mt-1">Accredited Since 1998</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[340px] rounded-lg overflow-hidden border border-[#C4CBD1]/12 bg-[#16161A]">
            <ResilientImage
              src={MEDIA.workshopInterior}
              alt="Interior view of Galson Auto & Body modern Cypress automotive facility"
              loading="eager"
              className="w-full h-full object-cover"
              fallbackIcon="engine"
              fallbackTitle="Galson Facility"
            />
          </div>
        </div>

        <div className="pt-12 border-t border-[#C4CBD1]/12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-[#F5F7FA]">Customer Conveniences</h2>
            <ul className="space-y-3 text-sm text-[#C4CBD1]/85">
              {BUSINESS.conveniences.map((c) => (
                <li key={c} className="pb-3 border-b border-[#C4CBD1]/8">
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="surface-card rounded-lg p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-[#F5F7FA]">Visit Our Facility</h2>
              <p className="text-sm text-[#858D96]">{BUSINESS.fullAddress}</p>
              <p className="text-sm text-[#C4CBD1] tabular-nums">{BUSINESS.phoneDisplay}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/book')}
                className="px-6 py-3 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-sm font-semibold rounded cursor-pointer"
              >
                Book Service
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="px-6 py-3 border border-[#C4CBD1]/20 text-[#F5F7FA] text-sm font-medium rounded cursor-pointer"
              >
                Directions &amp; Hours
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
