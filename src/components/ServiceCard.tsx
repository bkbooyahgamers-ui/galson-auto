import {ArrowUpRight} from 'lucide-react';
import type {AutomotiveService} from '../data/galsonData';
import {ServiceIcon} from './AutomotiveIcons';
import {ResilientImage} from './MotionPrimitives';

export function ServiceCard({
  service,
  onNavigate,
  variant = 'standard',
}: {
  service: AutomotiveService;
  onNavigate: (path: string) => void;
  variant?: 'hero-card' | 'standard' | 'compact';
}) {
  const isHeroCard = variant === 'hero-card';

  if (isHeroCard) {
    return (
      <a
        href={`/services/${service.slug}`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(`/services/${service.slug}`);
        }}
        className="group relative block overflow-hidden rounded-lg border border-[#C4CBD1]/14 bg-[#121215] hover:border-[#E40000]/50 transition-colors min-h-[340px] lg:min-h-[380px]"
      >
        <ResilientImage
          src={service.image}
          alt={service.imageAlt}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          fallbackIcon={service.icon}
          fallbackTitle={service.title}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1115]/95 via-[#0E1115]/48 to-[#0E1115]/10" />

        <div className="relative h-full p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#E4E9EE]">
            <span className="font-mono tabular-nums">{service.index}</span>
            <ServiceIcon name={service.icon} className="w-6 h-6 text-[#F5F7FA]" />
          </div>

          <div className="pt-28 space-y-2 max-w-md">
            <p className="text-xs text-[#C4CBD1]/85">{service.categoryLabel}</p>
            <h3 className="text-2xl font-semibold text-[#F5F7FA] tracking-tight leading-tight">
              {service.title}
            </h3>
            <p className="text-sm text-[#D6DCE2]/88 leading-relaxed">{service.summary}</p>
            <span className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F7FA] group-hover:text-[#E40000] transition-colors">
              Explore service
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </a>
    );
  }

  return (
    <a
      href={`/services/${service.slug}`}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(`/services/${service.slug}`);
      }}
      className="group flex flex-col justify-between rounded-lg border border-[#C4CBD1]/12 bg-[#121215] hover:bg-[#18181D] hover:border-[#E40000]/45 transition-colors overflow-hidden"
    >
      <div>
        {/* Crisp Full-Width Real Service Photography (NO glassmorphism overlay inside cards) */}
        <div className={`relative overflow-hidden bg-[#0F1317] ${variant === 'compact' ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
          <ResilientImage
            src={service.image}
            alt={service.imageAlt}
            objectPosition={service.imagePosition}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            fallbackIcon={service.icon}
            fallbackTitle={service.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121215] via-transparent to-transparent opacity-80" />
        </div>

        <div className={variant === 'compact' ? 'p-5 pt-4' : 'p-6 pt-4'}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs text-[#858D96]">
              <span className="font-mono tabular-nums text-[#C4CBD1]">{service.index}</span>
              <span aria-hidden="true">·</span>
              <span>{service.categoryLabel}</span>
            </div>
            <ServiceIcon
              name={service.icon}
              className="w-5 h-5 text-[#C4CBD1] group-hover:text-[#E40000] transition-colors"
            />
          </div>

          <h3 className="text-lg font-semibold text-[#F5F7FA] tracking-tight leading-snug">
            {service.title}
          </h3>
          <p className="mt-2 text-sm text-[#9AA3AC] leading-relaxed">{service.summary}</p>
        </div>
      </div>

      <div className={`${variant === 'compact' ? 'mx-5 mb-5' : 'mx-6 mb-6'} pt-3.5 border-t border-[#C4CBD1]/10 flex items-center justify-between text-xs font-medium text-[#C4CBD1] group-hover:text-[#E40000] transition-colors`}>
        <span>View details</span>
        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </a>
  );
}
