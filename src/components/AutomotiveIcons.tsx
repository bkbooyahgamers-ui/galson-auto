import type {SVGProps} from 'react';
import type {ServiceIconKey} from '../data/galsonData';

type IconProps = SVGProps<SVGSVGElement>;

const baseProps: IconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function GalsonMark({className = 'w-6 h-6', ...props}: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      <path d="M5 10L12.5 5H27L22 10H5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M5 10V22L12.5 27H27V16.5H15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 16.5H27" stroke="#E40000" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function EngineIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M7 9H17L19 11V17L17 19H8L6 16V11L7 9Z" />
      <path d="M9.5 6H14.5M12 6V9" />
      <path d="M3 12V16M3 14H6" />
      <path d="M21 11.5V16.5M19 14H21" />
      <path d="M9.5 13H14.5M9.5 16H12.5" />
    </svg>
  );
}

export function BrakesIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="11.5" cy="12" r="7.5" />
      <circle cx="11.5" cy="12" r="2.75" />
      <path d="M15.5 5.2C18.8 6.4 21 9 21 12C21 14.3 19.9 16.3 18.2 17.7" />
      <path d="M17.2 7.5L19 9.5M17.5 15.8L19.2 14.2" />
      <circle cx="11.5" cy="7.2" r="0.4" fill="currentColor" />
      <circle cx="6.7" cy="12" r="0.4" fill="currentColor" />
      <circle cx="11.5" cy="16.8" r="0.4" fill="currentColor" />
    </svg>
  );
}

export function TransmissionIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="7" cy="7" r="2.2" />
      <circle cx="17" cy="7" r="2.2" />
      <circle cx="7" cy="17" r="2.2" />
      <path d="M7 9.2V14.8M17 9.2V12H7M12 7V17" />
      <path d="M15 17H20M17.5 14.5V19.5" />
    </svg>
  );
}

export function SuspensionIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M8 4H16M12 4V6.5" />
      <path d="M8.5 7.5L15.5 9.5L8.5 11.5L15.5 13.5L8.5 15.5L15.5 17.5" />
      <path d="M12 17.5V20M8 20H16" />
    </svg>
  );
}

export function TiresIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
      <path d="M12 7V10.5M16.3 14.5L13.3 12.8M7.7 14.5L10.7 12.8M8.5 8.5L11 11M15.5 8.5L13 11" />
    </svg>
  );
}

export function BatteryIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="3" y="7" width="18" height="12" rx="1.5" />
      <path d="M7 7V5H9.5V7M14.5 7V5H17V7" />
      <path d="M6.5 13H9.5M8 11.5V14.5M14.5 13H17.5" />
    </svg>
  );
}

export function DiagnosticsIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="3.5" y="4.5" width="17" height="12.5" rx="1.5" />
      <path d="M6.5 11H8.8L10.5 7.8L13 13.6L14.8 11H17.5" />
      <path d="M8.5 20H15.5M12 17V20" />
    </svg>
  );
}

export function AirConditioningIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4" />
      <path d="M10 5L12 6.8L14 5M10 19L12 17.2L14 19M5 10L6.8 12L5 14M19 10L17.2 12L19 14" />
    </svg>
  );
}

export function CollisionIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M3 15.5L5.2 10.5C5.7 9.4 6.8 8.7 8 8.7H14.2L17.5 12H20.5V15.5H3Z" />
      <circle cx="7.5" cy="16.5" r="2" />
      <circle cx="16.5" cy="16.5" r="2" />
      <path d="M17.5 4.5L19 6.8L21.5 6.2M19.5 8.5L21.2 9.5M15.8 6.8L14.2 5.4" />
    </svg>
  );
}

export function PaintBoothIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M5 10.5H13V13.5L11 19H7.5L8.5 13.5H5V10.5Z" />
      <path d="M13 11.5H15.5V9.5L13 8.5V11.5Z" />
      <path d="M17.5 10L20.5 8.5M18 12H21M17.5 14L20.5 15.5" />
      <path d="M6.5 6.5H11.5V10.5H6.5V6.5Z" />
    </svg>
  );
}

export function TowingIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M3 16.5H13.5M13.5 16.5V10.5H18L21 13.5V16.5H18.5" />
      <path d="M3 16.5L10.5 9.5L13.5 10.5" />
      <circle cx="6.5" cy="17.5" r="2" />
      <circle cx="16.5" cy="17.5" r="2" />
      <path d="M9.5 9.5L11.5 6.5H14" />
    </svg>
  );
}

export function FleetIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M3 14.5V9.5H13V14.5H3Z" />
      <path d="M13 11H16.5L19 13.5V14.5H13" />
      <circle cx="6.5" cy="16.2" r="1.7" />
      <circle cx="16" cy="16.2" r="1.7" />
      <path d="M7 6.5H18.5L21 9V11.5" />
    </svg>
  );
}

export function InspectionIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="5" y="4" width="14" height="17" rx="1.5" />
      <path d="M9 4V2.8H15V4" />
      <path d="M8.5 12.2L10.8 14.5L15.8 9.2" />
      <path d="M8.5 17.5H14" />
    </svg>
  );
}

export function BookingIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="1.5" />
      <path d="M3.5 9.5H20.5M8 3.2V6.6M16 3.2V6.6" />
      <path d="M9 14.5L11.2 16.6L15.4 12.6" />
    </svg>
  );
}

export function ServiceIcon({name, className = 'w-6 h-6'}: {name: ServiceIconKey; className?: string}) {
  switch (name) {
    case 'engine':
      return <EngineIcon className={className} />;
    case 'brakes':
      return <BrakesIcon className={className} />;
    case 'transmission':
      return <TransmissionIcon className={className} />;
    case 'suspension':
      return <SuspensionIcon className={className} />;
    case 'tires':
      return <TiresIcon className={className} />;
    case 'battery':
      return <BatteryIcon className={className} />;
    case 'diagnostics':
      return <DiagnosticsIcon className={className} />;
    case 'ac':
      return <AirConditioningIcon className={className} />;
    case 'collision':
      return <CollisionIcon className={className} />;
    case 'paint':
      return <PaintBoothIcon className={className} />;
    case 'towing':
      return <TowingIcon className={className} />;
    case 'fleet':
      return <FleetIcon className={className} />;
    case 'inspection':
      return <InspectionIcon className={className} />;
    case 'booking':
      return <BookingIcon className={className} />;
    default:
      return <EngineIcon className={className} />;
  }
}

export function MirrorIconBadge({
  name,
  size = 'md',
  tone = 'chrome',
}: {
  name: ServiceIconKey;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'chrome' | 'electric';
}) {
  const dims =
    size === 'sm'
      ? {box: 'w-11 h-11', icon: 'w-5 h-5', refl: 'w-5 h-3 -mt-1.5'}
      : size === 'lg'
      ? {box: 'w-16 h-16', icon: 'w-7 h-7', refl: 'w-7 h-4 -mt-2'}
      : {box: 'w-13 h-13', icon: 'w-6 h-6', refl: 'w-6 h-3.5 -mt-1.5'};

  const iconColor =
    tone === 'electric'
      ? 'text-[#FFE8E8] drop-shadow-[0_0_6px_rgba(228,0,0,0.55)]'
      : 'text-[#F5F7FA] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]';

  return (
    <span className={`mirror-icon-box shrink-0 ${dims.box}`} aria-hidden="true">
      <ServiceIcon name={name} className={`relative z-10 ${dims.icon} ${iconColor}`} />
      <span
        className="w-7 h-px bg-gradient-to-r from-transparent via-[#F5F7FA]/35 to-transparent mt-0.5"
        aria-hidden="true"
      />
      <ServiceIcon
        name={name}
        className={`mirror-icon-reflection ${dims.refl} ${
          tone === 'electric' ? 'text-[#E40000]' : 'text-[#C4CBD1]'
        }`}
      />
    </span>
  );
}

export function TechnicalSchematic({
  type,
  className = 'w-full h-full',
}: {
  type: 'drivetrain' | 'electrical' | 'thermal' | 'finish' | 'glass' | 'fleet' | 'inspection' | 'tow' | 'oil';
  className?: string;
}) {
  return (
    <svg viewBox="0 0 360 180" fill="none" className={className} aria-hidden="true">
      <defs>
        <pattern id={`grid-${type}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" stroke="rgba(196,203,209,0.06)" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="360" height="180" fill={`url(#grid-${type})`} />
      {type === 'drivetrain' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <rect x="64" y="64" width="68" height="52" rx="6" />
          <line x1="132" y1="90" x2="218" y2="90" stroke="#E40000" strokeWidth="2" />
          <circle cx="248" cy="90" r="24" />
          <circle cx="248" cy="90" r="8" stroke="#E40000" />
          <line x1="248" y1="42" x2="248" y2="138" strokeDasharray="4 4" />
          <rect x="228" y="34" width="40" height="16" rx="3" />
          <rect x="228" y="130" width="40" height="16" rx="3" />
          <path d="M80 78H116M80 90H116M80 102H116" strokeOpacity="0.6" />
        </g>
      )}
      {type === 'electrical' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <rect x="62" y="58" width="64" height="64" rx="4" />
          <path d="M82 90H106M94 78V102" stroke="#E40000" strokeWidth="1.8" />
          <path d="M126 78H168L182 54H202L218 124L234 90H298" stroke="#E40000" strokeWidth="1.6" />
          <circle cx="298" cy="90" r="10" />
          <path d="M126 106H188" strokeDasharray="4 4" />
        </g>
      )}
      {type === 'thermal' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <path d="M68 62H292M68 82H292M68 102H292M68 122H292" strokeOpacity="0.3" />
          <path d="M90 52V132C90 142 138 142 138 132V52" stroke="#E40000" strokeWidth="1.8" />
          <path d="M168 132V52C168 42 216 42 216 52V132" stroke="rgba(196,203,209,0.65)" />
          <circle cx="264" cy="90" r="28" />
          <path d="M264 62V118M236 90H292M244 70L284 110M284 70L244 110" stroke="#E40000" strokeWidth="1.3" />
        </g>
      )}
      {type === 'finish' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <path d="M58 132C116 56 244 56 302 132" stroke="#E40000" strokeWidth="1.8" />
          <path d="M84 132C130 78 230 78 276 132" />
          <path d="M116 132C150 98 210 98 244 132" strokeOpacity="0.5" />
          <line x1="180" y1="36" x2="180" y2="146" strokeDasharray="3 4" />
        </g>
      )}
      {type === 'glass' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <path d="M82 128L124 52H236L278 128H82Z" />
          <path d="M136 62L116 98M154 62L126 112" stroke="#E40000" strokeWidth="1.8" />
          <path d="M224 62L252 112" strokeOpacity="0.35" />
          <rect x="166" y="64" width="28" height="12" rx="2" stroke="#E40000" />
        </g>
      )}
      {type === 'fleet' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <path d="M46 118H314" strokeOpacity="0.35" />
          <rect x="64" y="68" width="66" height="38" rx="3" />
          <rect x="148" y="62" width="76" height="44" rx="3" stroke="#E40000" strokeWidth="1.6" />
          <rect x="242" y="72" width="54" height="34" rx="3" />
          <circle cx="84" cy="112" r="7" />
          <circle cx="114" cy="112" r="7" />
          <circle cx="168" cy="112" r="7" stroke="#E40000" />
          <circle cx="204" cy="112" r="7" stroke="#E40000" />
          <circle cx="258" cy="112" r="7" />
          <circle cx="282" cy="112" r="7" />
        </g>
      )}
      {type === 'inspection' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <line x1="68" y1="54" x2="292" y2="54" strokeOpacity="0.3" />
          <line x1="68" y1="126" x2="292" y2="126" strokeOpacity="0.3" />
          <line x1="120" y1="36" x2="120" y2="144" strokeDasharray="4 4" />
          <line x1="240" y1="36" x2="240" y2="144" strokeDasharray="4 4" />
          <rect x="108" y="60" width="24" height="60" rx="5" stroke="#E40000" strokeWidth="1.8" />
          <rect x="228" y="60" width="24" height="60" rx="5" stroke="#E40000" strokeWidth="1.8" />
          <line x1="132" y1="90" x2="228" y2="90" stroke="#E40000" />
        </g>
      )}
      {type === 'tow' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <path d="M56 126H304" strokeOpacity="0.35" />
          <path d="M74 114L176 74H238L268 102V114H74Z" />
          <path d="M176 74L126 114" stroke="#E40000" strokeWidth="1.8" />
          <circle cx="116" cy="120" r="10" />
          <circle cx="242" cy="120" r="10" stroke="#E40000" />
        </g>
      )}
      {type === 'oil' && (
        <g stroke="rgba(196,203,209,0.45)" strokeWidth="1.2">
          <circle cx="180" cy="90" r="46" strokeOpacity="0.35" />
          <circle cx="180" cy="90" r="32" stroke="#E40000" strokeWidth="1.8" />
          <path d="M180 42V58M180 122V138M132 90H148M212 90H228" />
          <path d="M180 68L194 94C194 102 187.7 108 180 108C172.3 108 166 102 166 94L180 68Z" stroke="#E40000" />
        </g>
      )}
    </svg>
  );
}
