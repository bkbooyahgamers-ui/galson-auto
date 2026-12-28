import React, {useState} from 'react';
import {AlertCircle, CheckCircle2, Phone} from 'lucide-react';
import {BUSINESS, FLEET_BENEFITS} from '../data/galsonData';
import {MirrorIconBadge} from '../components/AutomotiveIcons';

export function FleetServicesPage() {
  const [form, setForm] = useState({
    companyName: '',
    contactName: '',
    phone: '',
    email: '',
    fleetSize: '5–15 vehicles',
    details: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ok: boolean; referenceId?: string; message: string} | null>(
    null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setStatus(null);
    try {
      const res = await fetch('/api/fleet-inquiry', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setStatus({ok: false, message: data.message || 'Please check the form fields.'});
      } else {
        setStatus({ok: true, referenceId: data.referenceId, message: data.message});
        setForm({
          companyName: '',
          contactName: '',
          phone: '',
          email: '',
          fleetSize: '5–15 vehicles',
          details: '',
        });
      }
    } catch {
      setStatus({
        ok: false,
        message: `Network error. Please call ${BUSINESS.phoneDisplay} for fleet support.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full bg-[#0D0D0F] border ${
      errors[field] ? 'border-red-400/80' : 'border-[#C4CBD1]/16 focus:border-[#E40000]'
    } rounded px-4 py-3 text-sm text-[#F5F7FA] placeholder:text-[#858D96]/70 outline-none`;

  return (
    <div className="pt-24 sm:pt-28 pb-16 sm:pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10 sm:space-y-16">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs font-medium text-[#858D96]">Commercial Fleet Program</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
            Keep your business moving.
          </h1>
          <p className="text-base text-[#C4CBD1]/85 leading-relaxed">
            Preventive maintenance, mechanical diagnostics, tires, inspections, and collision
            restoration under one accountable Cypress partner—built to cut downtime across service
            vans, trucks, and executive vehicles.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FLEET_BENEFITS.map((item) => (
            <div
              key={item.title}
              className="group glass-panel glass-panel-hover rounded-xl p-7 space-y-4"
            >
              <MirrorIconBadge name={item.icon} size="md" tone="electric" />
              <h2 className="text-lg font-semibold text-[#F5F7FA]">{item.title}</h2>
              <p className="text-sm text-[#C4CBD1]/80 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 pt-8 lg:pt-12 border-t border-[#C4CBD1]/12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-3xl font-semibold text-[#F5F7FA]">Fleet Service Inquiry</h2>
            <p className="text-sm text-[#858D96] leading-relaxed">
              Share your vehicle count and maintenance priorities. You can also reach our service
              desk directly for urgent commercial vehicle turnaround.
            </p>
            <a
              href={BUSINESS.phoneHref}
              className="inline-flex items-center gap-2 pt-2 text-sm font-medium text-[#F5F7FA] hover:text-[#E40000] tabular-nums"
            >
              <Phone className="w-4 h-4" />
              {BUSINESS.phoneDisplay}
            </a>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 surface-card rounded-lg p-6 sm:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="fl-company" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                  Company Name *
                </label>
                <input
                  id="fl-company"
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({...form, companyName: e.target.value})}
                  className={inputClass('companyName')}
                />
                {errors.companyName && (
                  <p className="mt-1 text-xs text-red-400">{errors.companyName}</p>
                )}
              </div>
              <div>
                <label htmlFor="fl-contact" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                  Contact Name *
                </label>
                <input
                  id="fl-contact"
                  type="text"
                  value={form.contactName}
                  onChange={(e) => setForm({...form, contactName: e.target.value})}
                  className={inputClass('contactName')}
                />
                {errors.contactName && (
                  <p className="mt-1 text-xs text-red-400">{errors.contactName}</p>
                )}
              </div>
              <div>
                <label htmlFor="fl-phone" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                  Phone *
                </label>
                <input
                  id="fl-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({...form, phone: e.target.value})}
                  className={inputClass('phone')}
                />
                {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone}</p>}
              </div>
              <div>
                <label htmlFor="fl-email" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                  Email *
                </label>
                <input
                  id="fl-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                  className={inputClass('email')}
                />
                {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="fl-size" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                Approximate Fleet Size *
              </label>
              <select
                id="fl-size"
                value={form.fleetSize}
                onChange={(e) => setForm({...form, fleetSize: e.target.value})}
                className={inputClass('fleetSize')}
              >
                <option value="2–4 vehicles">2–4 vehicles</option>
                <option value="5–15 vehicles">5–15 vehicles</option>
                <option value="16–30 vehicles">16–30 vehicles</option>
                <option value="30+ vehicles">30+ vehicles</option>
              </select>
            </div>

            <div>
              <label htmlFor="fl-details" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                Vehicle Types &amp; Service Needs
              </label>
              <textarea
                id="fl-details"
                rows={4}
                value={form.details}
                onChange={(e) => setForm({...form, details: e.target.value})}
                placeholder="Cargo vans, pickup trucks, scheduled oil changes, collision accounts..."
                className={inputClass('details')}
              />
            </div>

            {status && (
              <div
                role="status"
                className={`flex items-start gap-3 p-4 rounded border text-sm ${
                  status.ok
                    ? 'bg-[#E40000]/10 border-[#E40000]/40 text-[#F5F7FA]'
                    : 'bg-red-500/10 border-red-400/40 text-red-200'
                }`}
              >
                {status.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-[#E40000] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                )}
                <div>
                  {status.referenceId && (
                    <p className="font-mono text-xs text-[#E40000] mb-1">
                      Reference: {status.referenceId}
                    </p>
                  )}
                  <p>{status.message}</p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-3.5 bg-[#E40000] hover:bg-[#B80000] disabled:opacity-60 text-[#F5F7FA] text-sm font-semibold rounded transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting Inquiry...' : 'Submit Fleet Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
