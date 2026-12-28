import React, {useState} from 'react';
import {CheckCircle2, Phone, AlertCircle} from 'lucide-react';
import {BUSINESS, SERVICES} from '../data/galsonData';
import {MagneticButton} from './MotionPrimitives';

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  vehicleMake: string;
  vehicleModel: string;
  serviceRequired: string;
  preferredDate: string;
  additionalInfo: string;
}

export function AppointmentForm({defaultService = ''}: {defaultService?: string}) {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    phone: '',
    email: '',
    vehicleMake: '',
    vehicleModel: '',
    serviceRequired: defaultService || '',
    preferredDate: '',
    additionalInfo: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    referenceId?: string;
    message: string;
  } | null>(null);

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (!/^[0-9()+\-\s.]{7,24}$/.test(form.phone.trim()))
      next.phone = 'Please enter a valid phone number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'Please enter a valid email address.';
    if (!form.vehicleMake.trim()) next.vehicleMake = 'Required.';
    if (!form.vehicleModel.trim()) next.vehicleModel = 'Required.';
    if (!form.serviceRequired) next.serviceRequired = 'Please select a service.';
    if (!form.preferredDate) next.preferredDate = 'Please select a preferred date.';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setResult(null);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setResult({
          ok: false,
          message: data.message || 'Unable to submit request. Please review the form.',
        });
      } else {
        setResult({
          ok: true,
          referenceId: data.referenceId,
          message: data.message,
        });
        setForm({
          fullName: '',
          phone: '',
          email: '',
          vehicleMake: '',
          vehicleModel: '',
          serviceRequired: '',
          preferredDate: '',
          additionalInfo: '',
        });
      }
    } catch {
      setResult({
        ok: false,
        message: `Connection unavailable. Please call ${BUSINESS.phoneDisplay} directly to book your appointment.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full bg-[#0D0D0F] border ${
      errors[field] ? 'border-red-400/80' : 'border-[#C4CBD1]/16 focus:border-[#E40000]'
    } rounded px-4 py-3 text-sm text-[#F5F7FA] placeholder:text-[#858D96]/70 outline-none transition-colors`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="appt-name" className="block text-xs font-medium text-[#C4CBD1] mb-2">
            Full Name *
          </label>
          <input
            id="appt-name"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({...form, fullName: e.target.value})}
            placeholder="Your full name"
            className={inputClass('fullName')}
          />
          {errors.fullName && <p className="mt-1.5 text-xs text-red-400">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="appt-phone" className="block text-xs font-medium text-[#C4CBD1] mb-2">
            Phone *
          </label>
          <input
            id="appt-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({...form, phone: e.target.value})}
            placeholder="281-555-0199"
            className={inputClass('phone')}
          />
          {errors.phone && <p className="mt-1.5 text-xs text-red-400">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="appt-email" className="block text-xs font-medium text-[#C4CBD1] mb-2">
            Email *
          </label>
          <input
            id="appt-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({...form, email: e.target.value})}
            placeholder="you@example.com"
            className={inputClass('email')}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="appt-date" className="block text-xs font-medium text-[#C4CBD1] mb-2">
            Preferred Date *
          </label>
          <input
            id="appt-date"
            type="date"
            value={form.preferredDate}
            onChange={(e) => setForm({...form, preferredDate: e.target.value})}
            className={inputClass('preferredDate')}
          />
          {errors.preferredDate && (
            <p className="mt-1.5 text-xs text-red-400">{errors.preferredDate}</p>
          )}
        </div>

        <div>
          <label htmlFor="appt-make" className="block text-xs font-medium text-[#C4CBD1] mb-2">
            Vehicle Make *
          </label>
          <input
            id="appt-make"
            type="text"
            value={form.vehicleMake}
            onChange={(e) => setForm({...form, vehicleMake: e.target.value})}
            placeholder="e.g. Ford, Toyota, BMW"
            className={inputClass('vehicleMake')}
          />
          {errors.vehicleMake && (
            <p className="mt-1.5 text-xs text-red-400">{errors.vehicleMake}</p>
          )}
        </div>

        <div>
          <label htmlFor="appt-model" className="block text-xs font-medium text-[#C4CBD1] mb-2">
            Vehicle Model *
          </label>
          <input
            id="appt-model"
            type="text"
            value={form.vehicleModel}
            onChange={(e) => setForm({...form, vehicleModel: e.target.value})}
            placeholder="e.g. F-150, Camry, 540i"
            className={inputClass('vehicleModel')}
          />
          {errors.vehicleModel && (
            <p className="mt-1.5 text-xs text-red-400">{errors.vehicleModel}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="appt-service" className="block text-xs font-medium text-[#C4CBD1] mb-2">
          Service Required *
        </label>
        <select
          id="appt-service"
          value={form.serviceRequired}
          onChange={(e) => setForm({...form, serviceRequired: e.target.value})}
          className={inputClass('serviceRequired')}
        >
          <option value="">Select a service...</option>
          {SERVICES.map((s) => (
            <option key={s.slug} value={s.title}>
              {s.title}
            </option>
          ))}
        </select>
        {errors.serviceRequired && (
          <p className="mt-1.5 text-xs text-red-400">{errors.serviceRequired}</p>
        )}
      </div>

      <div>
        <label htmlFor="appt-notes" className="block text-xs font-medium text-[#C4CBD1] mb-2">
          Additional Information
        </label>
        <textarea
          id="appt-notes"
          rows={4}
          value={form.additionalInfo}
          onChange={(e) => setForm({...form, additionalInfo: e.target.value})}
          placeholder="Symptoms, warning lights, insurance claim details, or shuttle request..."
          className={inputClass('additionalInfo')}
        />
      </div>

      {result && (
        <div
          role="status"
          className={`flex items-start gap-3 p-4 rounded border text-sm leading-relaxed ${
            result.ok
              ? 'bg-[#E40000]/10 border-[#E40000]/40 text-[#F5F7FA]'
              : 'bg-red-500/10 border-red-400/40 text-red-200'
          }`}
        >
          {result.ok ? (
            <CheckCircle2 className="w-5 h-5 text-[#E40000] shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            {result.referenceId && (
              <p className="font-mono text-xs text-[#E40000]">Reference: {result.referenceId}</p>
            )}
            <p>{result.message}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <MagneticButton
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center px-7 py-3.5 bg-[#E40000] hover:bg-[#B80000] disabled:opacity-60 text-[#F5F7FA] text-sm font-semibold rounded transition-colors cursor-pointer"
        >
          {submitting ? 'Submitting Request...' : 'Request Appointment'}
        </MagneticButton>
        <a
          href={BUSINESS.phoneHref}
          className="inline-flex items-center gap-2 text-xs text-[#858D96] hover:text-[#F5F7FA] transition-colors tabular-nums"
        >
          <Phone className="w-3.5 h-3.5" />
          Prefer to call? {BUSINESS.phoneDisplay}
        </a>
      </div>
    </form>
  );
}
