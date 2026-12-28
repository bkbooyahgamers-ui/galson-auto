import {ArrowLeft, ArrowUpRight, Phone} from 'lucide-react';
import {BUSINESS, SERVICES, getServiceBySlug} from '../data/galsonData';
import {MirrorIconBadge, TechnicalSchematic} from '../components/AutomotiveIcons';
import {ResilientImage} from '../components/MotionPrimitives';
import {ServiceCard} from '../components/ServiceCard';

export function ServiceDetailPage({
  slug,
  onNavigate,
}: {
  slug: string;
  onNavigate: (path: string) => void;
}) {
  const service = getServiceBySlug(slug);

  if (!service) {
    return (
      <div className="pt-36 pb-28 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 text-center space-y-5">
        <h1 className="text-3xl font-semibold text-[#F5F7FA]">Service not found.</h1>
        <button
          type="button"
          onClick={() => onNavigate('/services')}
          className="px-6 py-3 bg-[#E40000] text-[#F5F7FA] text-sm font-semibold rounded cursor-pointer"
        >
          Browse All Services
        </button>
      </div>
    );
  }

  const related = SERVICES.filter(
    (s) => s.category === service.category && s.slug !== service.slug,
  ).slice(0, 3);

  return (
    <div className="pt-28 pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={() => onNavigate('/services')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#858D96] hover:text-[#F5F7FA] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Services
        </button>

        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <div className="flex items-center gap-4 text-xs text-[#858D96]">
                <MirrorIconBadge name={service.icon} size="md" tone="electric" />
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums text-[#C4CBD1]">{service.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>{service.categoryLabel}</span>
                </div>
              </div>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
                {service.title}
              </h1>
              <p className="text-base sm:text-lg text-[#C4CBD1]/90 leading-relaxed">
                {service.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                type="button"
                onClick={() =>
                  onNavigate(`/book?service=${encodeURIComponent(service.title)}`)
                }
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-sm font-semibold rounded transition-colors cursor-pointer"
              >
                Book This Service
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <a
                href={BUSINESS.phoneHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#C4CBD1]/20 hover:border-[#F5F7FA]/50 text-[#F5F7FA] text-sm font-medium rounded transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4" />
                {BUSINESS.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[400px] rounded-lg overflow-hidden border border-[#C4CBD1]/12 bg-[#14191E]">
            {service.image ? (
              <ResilientImage
                src={service.image}
                alt={service.imageAlt || service.title}
                loading="eager"
                className="w-full h-full object-cover"
                fallbackIcon={service.icon}
                fallbackTitle={service.title}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-10">
                <TechnicalSchematic
                  type={service.schematicType || 'drivetrain'}
                  className="w-full max-w-md h-48"
                />
                <p className="mt-4 text-xs text-[#858D96]">
                  Technical Overview · {service.title}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Highlights & Warning Signs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-[#C4CBD1]/12">
          <div className="space-y-5">
            <h2 className="text-2xl font-semibold text-[#F5F7FA]">What’s Included</h2>
            <ul className="space-y-3.5">
              {service.highlights.map((h) => (
                <li
                  key={h}
                  className="pb-3.5 border-b border-[#C4CBD1]/8 text-sm text-[#C4CBD1]/90 leading-relaxed"
                >
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            <h2 className="text-2xl font-semibold text-[#F5F7FA]">Common Signs to Watch For</h2>
            <ul className="space-y-3.5">
              {service.signs.map((sign) => (
                <li
                  key={sign}
                  className="pb-3.5 border-b border-[#C4CBD1]/8 text-sm text-[#858D96] leading-relaxed"
                >
                  {sign}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Service Process */}
        <div className="pt-12 border-t border-[#C4CBD1]/12 space-y-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F5F7FA]">Our Service Process</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {service.process.map((item, idx) => (
              <div
                key={item.step}
                className="p-6 rounded-xl glass-panel glass-panel-hover space-y-3"
              >
                <span className="font-mono text-xs text-[#E40000] tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="text-base font-semibold text-[#F5F7FA]">{item.step}</h3>
                <p className="text-sm text-[#858D96] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Related Services */}
        {related.length > 0 && (
          <div className="pt-12 border-t border-[#C4CBD1]/12 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-[#F5F7FA]">Related Services</h2>
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="text-xs font-medium text-[#E40000] hover:underline cursor-pointer"
              >
                View all 16
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((rel) => (
                <ServiceCard
                  key={rel.slug}
                  service={rel}
                  onNavigate={onNavigate}
                  variant="compact"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
