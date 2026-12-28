import React, {useState} from 'react';
import {AlertCircle, ArrowUpRight, CheckCircle2, Mail, MapPin, Phone} from 'lucide-react';
import {BUSINESS} from '../data/galsonData';
import {AppointmentForm} from '../components/AppointmentForm';

export function ContactPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    topic: 'General Inquiry',
    message: '',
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
      const res = await fetch('/api/contact', {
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
        setForm({fullName: '', email: '', phone: '', topic: 'General Inquiry', message: ''});
      }
    } catch {
      setStatus({
        ok: false,
        message: `Unable to send message. Call ${BUSINESS.phoneDisplay} directly.`,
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
          <p className="text-xs font-medium text-[#858D96]">Cypress, Texas Facility</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
            Contact Galson Auto &amp; Body.
          </h1>
          <p className="text-base text-[#C4CBD1]/85 leading-relaxed">
            Reach our mechanical or collision team directly by phone, visit us off Cypress North
            Houston Rd, or send a quick message below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Contact info & hours */}
          <div className="lg:col-span-5 space-y-8">
            <div className="surface-card rounded-xl p-7 space-y-5">
              <div className="flex items-start gap-4">
                <span className="mirror-icon-box w-11 h-11 shrink-0">
                  <MapPin className="w-5 h-5 text-[#E8F1FF]" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#F5F7FA]">Address</h2>
                  <p className="text-sm text-[#858D96] mt-0.5">{BUSINESS.fullAddress}</p>
                  <a
                    href={BUSINESS.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-[#E40000] hover:underline"
                  >
                    Open in Google Maps
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-[#C4CBD1]/10">
                <span className="mirror-icon-box w-11 h-11 shrink-0">
                  <Phone className="w-5 h-5 text-[#E8F1FF]" />
                </span>
                <div className="tabular-nums">
                  <h2 className="text-sm font-semibold text-[#F5F7FA]">Phone &amp; 24/7 Towing</h2>
                  <a
                    href={BUSINESS.phoneHref}
                    className="block text-sm text-[#C4CBD1] hover:text-[#F5F7FA] mt-0.5"
                  >
                    {BUSINESS.phoneDisplay}
                  </a>
                  <p className="text-xs text-[#858D96] mt-0.5">
                    Alternate: {BUSINESS.altPhoneDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-[#C4CBD1]/10">
                <span className="mirror-icon-box w-11 h-11 shrink-0">
                  <Mail className="w-5 h-5 text-[#E8F1FF]" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#F5F7FA]">Email</h2>
                  <a
                    href={BUSINESS.emailHref}
                    className="block text-sm text-[#C4CBD1] hover:text-[#F5F7FA] mt-0.5"
                  >
                    {BUSINESS.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="surface-card rounded-lg p-7 space-y-4">
              <h2 className="text-base font-semibold text-[#F5F7FA]">Business Hours</h2>
              <div className="divide-y divide-[#C4CBD1]/10 text-xs tabular-nums">
                {BUSINESS.hours.map((row) => (
                  <div key={row.day} className="py-3 space-y-1">
                    <div className="font-semibold text-[#F5F7FA]">{row.day}</div>
                    <div className="flex justify-between text-[#858D96]">
                      <span>Auto Shop</span>
                      <span className="text-[#C4CBD1]">{row.auto}</span>
                    </div>
                    <div className="flex justify-between text-[#858D96]">
                      <span>Body Shop</span>
                      <span className="text-[#C4CBD1]">{row.body}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Message Form */}
          <div className="lg:col-span-7 space-y-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="surface-card rounded-lg p-6 sm:p-8 space-y-5"
            >
              <h2 className="text-xl font-semibold text-[#F5F7FA]">Send a Message</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                    Full Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({...form, fullName: e.target.value})}
                    className={inputClass('fullName')}
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-red-400">{errors.fullName}</p>}
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                    Email *
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    className={inputClass('email')}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                    Phone
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({...form, phone: e.target.value})}
                    className={inputClass('phone')}
                  />
                </div>
                <div>
                  <label htmlFor="c-topic" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                    Topic
                  </label>
                  <select
                    id="c-topic"
                    value={form.topic}
                    onChange={(e) => setForm({...form, topic: e.target.value})}
                    className={inputClass('topic')}
                  >
                    <option>General Inquiry</option>
                    <option>Mechanical Repair Quote</option>
                    <option>Collision / Insurance Estimate</option>
                    <option>Fleet Program</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="c-msg" className="block text-xs font-medium text-[#C4CBD1] mb-2">
                  Message *
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({...form, message: e.target.value})}
                  className={inputClass('message')}
                />
                {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message}</p>}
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
                className="px-7 py-3.5 bg-[#E40000] hover:bg-[#B80000] disabled:opacity-60 text-[#F5F7FA] text-sm font-semibold rounded cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>

            {/* Google Maps Embed */}
            <div className="aspect-[16/9] w-full rounded-lg overflow-hidden border border-[#C4CBD1]/12 bg-[#16161A]">
              <iframe
                title="Galson Auto & Body location map in Cypress, Texas"
                src={BUSINESS.mapsEmbedUrl}
                className="w-full h-full border-0 grayscale contrast-110 invert-[0.9] hue-rotate-180"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookingPage({defaultService = ''}: {defaultService?: string}) {
  return (
    <div className="pt-24 sm:pt-28 pb-16 sm:pb-24 bg-[#0D0D0F] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-5 sm:space-y-6">
            <p className="text-xs font-medium text-[#858D96]">Schedule Visit</p>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA] leading-[1.06]">
              Book an appointment.
            </h1>
            <p className="text-base text-[#858D96] leading-relaxed">
              Reserve mechanical service, engine diagnostics, collision estimate, or fleet
              maintenance at our Cypress facility.
            </p>
            <div className="pt-5 border-t border-[#C4CBD1]/12 space-y-2.5 text-sm text-[#C4CBD1]/85">
              {BUSINESS.conveniences.map((c) => (
                <p key={c}>{c}</p>
              ))}
            </div>
            <div className="pt-4 text-sm text-[#858D96] tabular-nums space-y-1">
              <p className="text-[#F5F7FA] font-medium">{BUSINESS.fullAddress}</p>
              <a href={BUSINESS.phoneHref} className="hover:text-[#E40000] transition-colors">
                {BUSINESS.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 surface-card rounded-lg p-6 sm:p-8">
            <AppointmentForm defaultService={defaultService} />
          </div>
        </div>
      </div>
    </div>
  );
}
