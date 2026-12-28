import {useState} from 'react';
import {Search} from 'lucide-react';
import {SERVICES, type ServiceCategory} from '../data/galsonData';
import {ServiceCard} from '../components/ServiceCard';

export function AllServicesPage({onNavigate}: {onNavigate: (path: string) => void}) {
  const [category, setCategory] = useState<'all' | ServiceCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = SERVICES.filter((s) => {
    const matchesCat = category === 'all' || s.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.summary.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="pt-28 pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs font-medium text-[#858D96]">Complete Capabilities</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
            All automotive &amp; body services.
          </h1>
          <p className="text-base text-[#C4CBD1]/85 leading-relaxed">
            Explore all 16 mechanical repair, collision restoration, paint booth, inspection, fleet,
            and roadside services available at our Cypress, Texas facility.
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#C4CBD1]/12">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#16161A] border border-[#C4CBD1]/12 rounded-md self-start">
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
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === tab.id
                    ? 'bg-[#E40000] text-[#F5F7FA]'
                    : 'text-[#858D96] hover:text-[#F5F7FA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#858D96] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services..."
              aria-label="Search automotive services"
              className="w-full bg-[#16161A] border border-[#C4CBD1]/14 focus:border-[#E40000] rounded pl-10 pr-4 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#858D96] outline-none transition-colors"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center space-y-3 border border-[#C4CBD1]/10 rounded-lg bg-[#14191E]">
            <p className="text-base text-[#F5F7FA]">No services match “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="text-xs font-medium text-[#E40000] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((service) => (
              <ServiceCard key={service.slug} service={service} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
