import {useEffect, useState} from 'react';
import {Menu, X} from 'lucide-react';
import {BUSINESS} from '../data/galsonData';

export const GALSON_LOGO_SRC = '/assets/aistudio/file_00000000d32c92119c3c315590da8005_f64e7eb4.png';

export interface NavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const NAV_LINKS = [
  {label: 'Services', path: '/services'},
  {label: 'Collision', path: '/collision-repair'},
  {label: 'Fleet', path: '/fleet'},
  {label: 'About', path: '/about'},
  {label: 'Contact', path: '/contact'},
];

export function Navbar({currentPath, onNavigate}: NavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, {passive: true});
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (path: string) => {
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
        scrolled || menuOpen
          ? 'glass-nav'
          : 'bg-gradient-to-b from-[#0D0D0F]/90 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Real Galson Auto & Body brand logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          aria-label={`${BUSINESS.name} Home`}
          className="inline-flex items-center bg-white rounded-md px-2.5 py-1 shadow-sm border border-white/80 shrink-0 hover:opacity-95 transition-opacity"
        >
          <img
            src={GALSON_LOGO_SRC}
            alt="Galson Auto & Body — Auto Repair, Collision Repair, Maintenance"
            className="h-8 sm:h-9 w-auto object-contain block"
          />
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active =
              currentPath === link.path ||
              (link.path === '/services' && currentPath.startsWith('/services/'));
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.path);
                }}
                className={`relative text-sm font-medium whitespace-nowrap shrink-0 py-1 transition-colors ${
                  active ? 'text-[#F5F7FA]' : 'text-[#C4CBD1]/80 hover:text-[#F5F7FA]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#E40000] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/book')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Service
          </button>
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#F5F7FA] border border-[#C4CBD1]/20 rounded hover:border-[#C4CBD1]/45 transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-[#0D0D0F] border-t border-[#C4CBD1]/12 px-5 py-6">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => {
              const active = currentPath === link.path;
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.path);
                  }}
                  className={`py-3 text-base font-medium border-b border-[#C4CBD1]/8 transition-colors ${
                    active ? 'text-[#E40000]' : 'text-[#F5F7FA]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('/book')}
              className="mt-5 w-full py-3.5 text-sm font-semibold bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] rounded transition-colors cursor-pointer"
            >
              Book an Appointment
            </button>
            <a
              href={BUSINESS.phoneHref}
              className="mt-2 py-3 text-center text-sm font-medium text-[#C4CBD1] border border-[#C4CBD1]/16 rounded tabular-nums"
            >
              Call {BUSINESS.phoneDisplay}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
