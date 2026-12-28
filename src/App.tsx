import {useCallback, useEffect, useState} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {Navbar} from './components/Navbar';
import {Footer} from './components/Footer';
import {ScrollProgressBar} from './components/MotionPrimitives';
import {HomePage} from './pages/HomePage';
import {AllServicesPage} from './pages/AllServicesPage';
import {ServiceDetailPage} from './pages/ServiceDetailPage';
import {
  AboutPage,
  AutoRepairPage,
  BeforeAfterPage,
  CollisionRepairPage,
  WhyGalsonPage,
} from './pages/CategoryPages';
import {FleetServicesPage} from './pages/FleetServicesPage';
import {BookingPage, ContactPage} from './pages/ContactAndBookingPages';
import {Embed3DPage, EmbedBeforeAfterPage} from './pages/EmbedPages';
import {getServiceBySlug} from './data/galsonData';

gsap.registerPlugin(ScrollTrigger);

function getRouteMeta(pathname: string): {title: string; description: string} {
  if (pathname === '/') {
    return {
      title: 'Galson Auto & Body — Precision Repair & Collision | Cypress, TX',
      description:
        'Family-owned since 1993, Galson Auto & Body delivers mechanical auto repair, engine diagnostics, PPG collision restoration, and fleet care in Cypress, Texas.',
    };
  }
  if (pathname === '/services') {
    return {
      title: 'All Automotive Services — Galson Auto & Body | Cypress, TX',
      description:
        'Browse all 16 mechanical repair, collision restoration, PPG paint, fleet, inspection, and 24/7 towing services in Cypress, Texas.',
    };
  }
  if (pathname.startsWith('/services/')) {
    const svc = getServiceBySlug(pathname.replace('/services/', ''));
    if (svc) {
      return {
        title: `${svc.title} — Galson Auto & Body | Cypress, TX`,
        description: svc.summary,
      };
    }
  }
  const map: Record<string, {title: string; description: string}> = {
    '/auto-repair': {
      title: 'Auto Repair & Diagnostics — Galson Auto & Body | Cypress, TX',
      description: 'Foreign and domestic mechanical repair, brakes, engine diagnostics, AC, and maintenance.',
    },
    '/collision-repair': {
      title: 'Auto Body & Collision Repair — Galson Auto & Body | Cypress, TX',
      description: 'Collision restoration, frame repair, insurance coordination, and water-borne PPG paint booth finishes.',
    },
    '/before-after': {
      title: 'Before & After Showcase — Galson Auto & Body | Cypress, TX',
      description: 'Interactive collision restoration demonstration and staged repair overview.',
    },
    '/fleet': {
      title: 'Commercial Fleet Maintenance — Galson Auto & Body | Cypress, TX',
      description: 'Preventive maintenance, mechanical & body care, and priority scheduling for business fleets.',
    },
    '/about': {
      title: 'About Us Since 1993 — Galson Auto & Body | Cypress, TX',
      description: 'Family-owned and BBB A+ rated since 1998 serving Cypress and Northwest Houston.',
    },
    '/why-galson': {
      title: 'Why Choose Galson — Galson Auto & Body | Cypress, TX',
      description: 'ASE-certified technicians, mechanical and collision under one roof, and authentic customer feedback.',
    },
    '/contact': {
      title: 'Contact & Directions — Galson Auto & Body | Cypress, TX',
      description: 'Visit 12900 Cypress North Houston Rd, Cypress, TX 77429 or call 281-469-6432.',
    },
    '/book': {
      title: 'Book an Appointment — Galson Auto & Body | Cypress, TX',
      description: 'Request mechanical service, collision estimates, or fleet maintenance online.',
    },
  };
  return (
    map[pathname] || {
      title: 'Galson Auto & Body — Precision Repair & Collision | Cypress, TX',
      description:
        'Family-owned automotive repair and collision restoration serving Cypress, Texas since 1993.',
    }
  );
}

export default function App() {
  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  }));

  const isEmbedRoute =
    locationState.pathname === '/embed-3d' ||
    locationState.pathname === '/embed-before-after';

  // Smooth scrolling via Lenis (respects prefers-reduced-motion; disabled inside iframe embeds)
  useEffect(() => {
    if (isEmbedRoute) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    lenis.on('scroll', ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [isEmbedRoute]);

  // Sync browser back/forward history
  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update document title & description on route change
  useEffect(() => {
    const meta = getRouteMeta(locationState.pathname);
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);
    ScrollTrigger.refresh();
  }, [locationState.pathname]);

  const navigate = useCallback((to: string) => {
    const [pathname, searchPart] = to.split('?');
    const search = searchPart ? `?${searchPart}` : '';
    if (window.location.pathname !== pathname || window.location.search !== search) {
      window.history.pushState({}, '', `${pathname}${search}`);
      setLocationState({pathname: pathname || '/', search});
    }
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);

  const params = new URLSearchParams(locationState.search);
  const preselectedService = params.get('service') || '';
  const path = locationState.pathname;

  let page = <HomePage onNavigate={navigate} />;
  if (path === '/services') {
    page = <AllServicesPage onNavigate={navigate} />;
  } else if (path.startsWith('/services/')) {
    page = (
      <ServiceDetailPage slug={path.replace('/services/', '')} onNavigate={navigate} />
    );
  } else if (path === '/auto-repair') {
    page = <AutoRepairPage onNavigate={navigate} />;
  } else if (path === '/collision-repair') {
    page = <CollisionRepairPage onNavigate={navigate} />;
  } else if (path === '/before-after') {
    page = <BeforeAfterPage onNavigate={navigate} />;
  } else if (path === '/fleet') {
    page = <FleetServicesPage />;
  } else if (path === '/about') {
    page = <AboutPage onNavigate={navigate} />;
  } else if (path === '/why-galson') {
    page = <WhyGalsonPage onNavigate={navigate} />;
  } else if (path === '/contact') {
    page = <ContactPage />;
  } else if (path === '/book') {
    page = <BookingPage defaultService={preselectedService} />;
  }

  if (path === '/embed-3d') {
    return <Embed3DPage onNavigate={navigate} />;
  }
  if (path === '/embed-before-after') {
    return <EmbedBeforeAfterPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0D0D0F] text-[#F5F7FA]">
      <ScrollProgressBar />
      <Navbar currentPath={path} onNavigate={navigate} />
      <main className="flex-1">{page}</main>
      <Footer onNavigate={navigate} />
    </div>
  );
}
