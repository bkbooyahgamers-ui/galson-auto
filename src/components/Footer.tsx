import {ArrowUpRight, Mail, MapPin, Phone} from 'lucide-react';
import {BUSINESS} from '../data/galsonData';
import {GALSON_LOGO_SRC} from './Navbar';

export function Footer({onNavigate}: {onNavigate: (path: string) => void}) {
  const link = (path: string, label: string) => (
    <a
      href={path}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(path);
      }}
      className="text-sm text-[#858D96] hover:text-[#F5F7FA] transition-colors"
    >
      {label}
    </a>
  );

  return (
    <footer className="bg-[#09090B] border-t border-white/12 text-[#C4CBD1]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              aria-label={`${BUSINESS.name} Home`}
              className="inline-flex items-center bg-white rounded-md px-3 py-1.5 shadow-sm border border-white/80 hover:opacity-95 transition-opacity"
            >
              <img
                src={GALSON_LOGO_SRC}
                alt="Galson Auto & Body — Auto Repair, Collision Repair, Maintenance"
                className="h-11 sm:h-12 w-auto object-contain block"
              />
            </a>
            <p className="text-sm leading-relaxed text-[#858D96] max-w-sm">
              Family-owned precision mechanical repair, engine diagnostics, collision restoration, and
              eco-friendly water-borne PPG paint refinishing serving Cypress, Texas since 1993.
            </p>
            <div className="text-xs text-[#858D96] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>BBB A+ Rated Since 1998</span>
              <span aria-hidden="true">·</span>
              <span>ASE-Certified Technicians</span>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/book')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-xs font-semibold rounded transition-colors cursor-pointer"
              >
                Book an Appointment
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold text-[#F5F7FA] tracking-wide">Navigation</h3>
            <div className="flex flex-col gap-2.5">
              {link('/', 'Home')}
              {link('/about', 'About Us')}
              {link('/why-galson', 'Why Choose Galson')}
              {link('/before-after', 'Before & After')}
              {link('/fleet', 'Fleet Services')}
              {link('/contact', 'Contact')}
            </div>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold text-[#F5F7FA] tracking-wide">Automotive Services</h3>
            <div className="flex flex-col gap-2.5">
              {link('/auto-repair', 'Auto Repair')}
              {link('/collision-repair', 'Auto Body & Collision')}
              {link('/services/engine-diagnostics', 'Engine Diagnostics')}
              {link('/services/brake-system-repair', 'Brake System Repair')}
              {link('/services/automotive-painting', 'PPG Paint Booth')}
              {link('/services', 'View All 16 Services')}
            </div>
          </div>

          {/* Contact & Hours */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold text-[#F5F7FA] tracking-wide">Cypress Facility</h3>
            <div className="space-y-3 text-sm">
              <a
                href={BUSINESS.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 text-[#858D96] hover:text-[#F5F7FA] transition-colors"
              >
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#C4CBD1]/60" />
                <span>
                  {BUSINESS.street}
                  <br />
                  {BUSINESS.cityStateZip}
                </span>
              </a>
              <a
                href={BUSINESS.phoneHref}
                className="flex items-center gap-2.5 text-[#C4CBD1] hover:text-[#F5F7FA] transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 shrink-0 text-[#C4CBD1]/60" />
                <span>{BUSINESS.phoneDisplay}</span>
              </a>
              <a
                href={BUSINESS.emailHref}
                className="flex items-center gap-2.5 text-[#858D96] hover:text-[#F5F7FA] transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0 text-[#C4CBD1]/60" />
                <span>{BUSINESS.email}</span>
              </a>
            </div>

            <div className="pt-3 border-t border-[#C4CBD1]/10 space-y-1.5 text-xs text-[#858D96] tabular-nums">
              <div className="flex justify-between gap-2">
                <span>Mon – Fri</span>
                <span className="text-[#C4CBD1]">8:00 AM – 6:00 PM</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Saturday (Auto / Body)</span>
                <span className="text-[#C4CBD1]">8 AM / 9 AM – 12 PM</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Sunday</span>
                <span>Closed</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#C4CBD1]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#858D96]">
          <p>© {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a
              href={BUSINESS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5F7FA] transition-colors inline-flex items-center gap-1"
            >
              Google Maps Directions
              <ArrowUpRight className="w-3 h-3" />
            </a>
            <a
              href={BUSINESS.website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5F7FA] transition-colors inline-flex items-center gap-1"
            >
              galsonauto.com
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
