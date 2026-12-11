'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { getLocalizedOrigins, ORIGIN_SLUGS, normalizeOriginSlug } from '@/lib/origins';
import { cn } from '@/lib/utils';

export interface RfqFormProps {
  dict: SiteDictionary;
  initialCountry?: string;
  initialOrigin?: string;
  initialProcess?: string;
  initialMessage?: string;
  initialLotId?: string;
  headingAs?: 'h2' | 'h3';
}

interface RfqFormState {
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  lotId: string;
  origin: string;
  process: string;
  volume: string;
  targetShipment: string;
  message: string;
  consent: boolean;
  website: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CANONICAL_ORIGINS: Record<(typeof ORIGIN_SLUGS)[number], string> = {
  sidamo: 'Sidamo',
  guji: 'Guji',
  yirgacheffe: 'Yirgacheffe',
  jimma: 'Jimma',
  limu: 'Limu',
  harrar: 'Harrar',
  kaffa: 'Kaffa',
  nekemte: 'Nekemte',
};

function resolveCanonicalOrigin(rawOrigin?: string): string {
  if (!rawOrigin) return 'Sidamo';
  const slug = normalizeOriginSlug(rawOrigin);
  if (slug) return CANONICAL_ORIGINS[slug];
  return rawOrigin;
}

export function RfqForm({
  dict,
  initialCountry = '',
  initialOrigin = '',
  initialProcess = 'Washed',
  initialMessage = '',
  initialLotId = '',
  headingAs = 'h3',
}: RfqFormProps) {
  const FormHeading = headingAs;
  const copy = dict.forms.rfq;
  const localizedOrigins = getLocalizedOrigins(dict);

  const originOptions = localizedOrigins.map((item) => ({
    value: CANONICAL_ORIGINS[item.slug as (typeof ORIGIN_SLUGS)[number]] ?? item.name,
    label: item.name,
  }));

  const processOptions = [
    { value: 'Washed', label: copy.processOptions.washed },
    { value: 'Natural', label: copy.processOptions.natural },
    { value: 'Both Washed & Natural', label: copy.processOptions.both },
    { value: 'Roasted & Ground Wholesale', label: copy.processOptions.roasted },
  ];

  const volumeOptions = [
    { value: '1 x 20ft container (about 19.2 t)', label: copy.volumeOptions.oneContainer },
    { value: '2 - 5 x 20ft containers', label: copy.volumeOptions.twoToFive },
    { value: '6+ containers / Forward program', label: copy.volumeOptions.sixPlus },
    { value: 'Sample evaluation first', label: copy.volumeOptions.sampleFirst },
  ];

  const shipmentOptions = [
    { value: 'Immediate / Spot offer', label: copy.shipmentOptions.spot },
    { value: 'Next 30 - 60 days', label: copy.shipmentOptions.next30_60 },
    { value: 'Upcoming new crop (Q1 - Q2)', label: copy.shipmentOptions.q1_q2 },
    { value: 'Forward schedule (Q3 - Q4)', label: copy.shipmentOptions.q3_q4 },
  ];

  const defaultOrigin = resolveCanonicalOrigin(initialOrigin);

  const buildInitialState = (): RfqFormState => ({
    name: '',
    company: '',
    email: '',
    phone: '',
    country: initialCountry,
    lotId: initialLotId,
    origin: defaultOrigin,
    process: initialProcess || 'Washed',
    volume: volumeOptions[0].value,
    targetShipment: shipmentOptions[1].value,
    message: initialMessage,
    consent: false,
    website: '',
  });

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<RfqFormState>(buildInitialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const updateField = <K extends keyof RfqFormState>(key: K, value: RfqFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) {
        return prev;
      }
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (submitError) {
      setSubmitError('');
    }
  };

  const validateStep = (targetStep: 1 | 2 | 3): Record<string, string> => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1) {
      if (form.name.trim().length < 2) {
        nextErrors.name = copy.errors.name;
      }
      if (form.company.trim().length < 2) {
        nextErrors.company = copy.errors.company;
      }
      if (!EMAIL_PATTERN.test(form.email.trim())) {
        nextErrors.email = copy.errors.email;
      }
      if (form.country.trim().length < 2) {
        nextErrors.country = copy.errors.country;
      }
    }

    if (targetStep === 2) {
      if (!form.origin.trim()) {
        nextErrors.origin = copy.errors.origin;
      }
      if (!form.process.trim()) {
        nextErrors.process = copy.errors.process;
      }
      if (!form.volume.trim()) {
        nextErrors.volume = copy.errors.volume;
      }
      if (!form.targetShipment.trim()) {
        nextErrors.targetShipment = copy.errors.targetShipment;
      }
    }

    if (targetStep === 3) {
      if (form.message.trim().length > 2000) {
        nextErrors.message = copy.errors.message;
      }
      if (!form.consent) {
        nextErrors.consent = copy.errors.consent;
      }
    }

    return nextErrors;
  };

  const handleNextStep = () => {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((prev) => (prev === 1 ? 2 : 3));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const step1Errors = validateStep(1);
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      setStep(1);
      return;
    }

    const step2Errors = validateStep(2);
    if (Object.keys(step2Errors).length > 0) {
      setErrors(step2Errors);
      setStep(2);
      return;
    }

    const step3Errors = validateStep(3);
    if (Object.keys(step3Errors).length > 0) {
      setErrors(step3Errors);
      setStep(3);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await fetch('/api/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        code?: string;
        message?: string;
        fields?: Record<string, string>;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        if (data.fields && Object.keys(data.fields).length > 0) {
          const normalizedFields: Record<string, string> = {};
          for (const [key, msg] of Object.entries(data.fields)) {
            const mappedKey =
              key === 'target_shipment'
                ? 'targetShipment'
                : key === 'lot_id'
                  ? 'lotId'
                  : key;
            normalizedFields[mappedKey] = msg;
          }
          setErrors((prev) => ({ ...prev, ...normalizedFields }));

          const step1Fields = ['name', 'company', 'email', 'phone', 'country'];
          const step2Fields = ['origin', 'process', 'volume', 'targetShipment', 'lotId'];
          const firstField = Object.keys(normalizedFields)[0];
          if (firstField && step1Fields.includes(firstField)) {
            setStep(1);
          } else if (firstField && step2Fields.includes(firstField)) {
            setStep(2);
          } else {
            setStep(3);
          }

          setSubmitError(data.message || Object.values(normalizedFields)[0] || '');
          return;
        }

        if (response.status === 429 || data.code === 'rate_limited') {
          setSubmitError('Please try again in a minute');
          return;
        }

        if (data.code === 'not_configured') {
          setSubmitError('The server is not configured yet');
          return;
        }

        setSubmitError(data.message || data.error || copy.errors.submitFailed);
        return;
      }

      setSubmitted(true);
    } catch {
      setSubmitError(copy.errors.networkError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(buildInitialState());
    setErrors({});
    setSubmitError('');
    setSubmitted(false);
    setStep(1);
  };

  const displayOrigin =
    originOptions.find((item) => item.value === form.origin)?.label ??
    (form.origin === 'Mixed / Multiple Origins' ? copy.mixedOriginOption : form.origin);
  const displayProcess =
    processOptions.find((item) => item.value === form.process)?.label ?? form.process;
  const displayVolume =
    volumeOptions.find((item) => item.value === form.volume)?.label ?? form.volume;

  return (
    <div className="rounded-[4px] border border-espresso/20 bg-cream p-6 sm:p-8">
      {submitted ? (
        <div role="status" className="space-y-5 py-4">
          <div className="inline-flex items-center gap-2.5 text-espresso">
            <CheckCircle2 className="h-7 w-7 text-espresso" aria-hidden="true" />
            <FormHeading className="text-3xl text-espresso">{copy.submittedHeading}</FormHeading>
          </div>
          <p className="text-base leading-relaxed text-espresso/85">
            {copy.submittedPrefix} <strong className="text-espresso">{form.name}</strong>.{' '}
            {copy.submittedMiddle} <strong className="text-espresso">{displayOrigin}</strong> (
            {displayProcess}, {displayVolume}) {copy.submittedSuffix}
          </p>
          <div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            >
              {copy.submitAnotherBtn}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-8 border-b border-espresso/15 pb-5">
            <div className="flex items-center justify-between gap-4">
              <FormHeading className="text-2xl text-espresso">{copy.heading}</FormHeading>
              <span className="text-sm font-bold text-espresso/75 tabular-nums">
                {copy.stepPrefix} {step} {copy.stepOf}
              </span>
            </div>
            <ol className="mt-4 grid grid-cols-3 gap-2 text-xs font-bold tracking-[0.04em]">
              {copy.steps.map((label, idx) => {
                const num = idx + 1;
                return (
                  <li
                    key={num}
                    className={cn(
                      'border-b-2 pb-2',
                      step === num
                        ? 'border-gold text-espresso'
                        : step > num
                          ? 'border-espresso text-espresso'
                          : 'border-espresso/15 text-espresso/50'
                    )}
                  >
                    {label}
                  </li>
                );
              })}
            </ol>
          </div>

          <div hidden style={{ display: 'none' }} aria-hidden="true">
            <label htmlFor="rfq-website">Website</label>
            <input
              id="rfq-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="new-password"
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              value={form.website}
              onChange={(e) => updateField('website', e.target.value)}
            />
          </div>

          {step === 1 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="rfq-name" className="block text-sm font-bold text-espresso">
                  {copy.nameLabel}
                </label>
                <input
                  id="rfq-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                />
                {errors.name && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rfq-company" className="block text-sm font-bold text-espresso">
                  {copy.companyLabel}
                </label>
                <input
                  id="rfq-company"
                  name="company"
                  type="text"
                  required
                  autoComplete="organization"
                  value={form.company}
                  onChange={(e) => updateField('company', e.target.value)}
                  aria-invalid={Boolean(errors.company)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                />
                {errors.company && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.company}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rfq-email" className="block text-sm font-bold text-espresso">
                  {copy.emailLabel}
                </label>
                <input
                  id="rfq-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                />
                {errors.email && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rfq-phone" className="block text-sm font-bold text-espresso">
                  {copy.phoneLabel}
                </label>
                <input
                  id="rfq-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                />
                {errors.phone && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="rfq-country" className="block text-sm font-bold text-espresso">
                  {copy.countryLabel}
                </label>
                <input
                  id="rfq-country"
                  name="country"
                  type="text"
                  required
                  autoComplete="country-name"
                  value={form.country}
                  onChange={(e) => updateField('country', e.target.value)}
                  aria-invalid={Boolean(errors.country)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                />
                {errors.country && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.country}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="rfq-origin" className="block text-sm font-bold text-espresso">
                  {copy.originLabel}
                </label>
                <select
                  id="rfq-origin"
                  name="origin"
                  value={form.origin}
                  onChange={(e) => updateField('origin', e.target.value)}
                  aria-invalid={Boolean(errors.origin)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                >
                  {originOptions.map((origin) => (
                    <option key={origin.value} value={origin.value}>
                      {origin.label}
                    </option>
                  ))}
                  <option value="Mixed / Multiple Origins">{copy.mixedOriginOption}</option>
                </select>
                {errors.origin && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.origin}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rfq-process" className="block text-sm font-bold text-espresso">
                  {copy.processLabel}
                </label>
                <select
                  id="rfq-process"
                  name="process"
                  value={form.process}
                  onChange={(e) => updateField('process', e.target.value)}
                  aria-invalid={Boolean(errors.process)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                >
                  {processOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.process && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.process}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rfq-volume" className="block text-sm font-bold text-espresso">
                  {copy.volumeLabel}
                </label>
                <select
                  id="rfq-volume"
                  name="volume"
                  value={form.volume}
                  onChange={(e) => updateField('volume', e.target.value)}
                  aria-invalid={Boolean(errors.volume)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                >
                  {volumeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.volume && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.volume}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rfq-shipment" className="block text-sm font-bold text-espresso">
                  {copy.shipmentLabel}
                </label>
                <select
                  id="rfq-shipment"
                  name="targetShipment"
                  value={form.targetShipment}
                  onChange={(e) => updateField('targetShipment', e.target.value)}
                  aria-invalid={Boolean(errors.targetShipment)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                >
                  {shipmentOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.targetShipment && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.targetShipment}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="rfq-message" className="block text-sm font-bold text-espresso">
                  {copy.messageLabel}
                </label>
                <textarea
                  id="rfq-message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => updateField('message', e.target.value)}
                  placeholder={copy.messagePlaceholder}
                  aria-invalid={Boolean(errors.message)}
                  className="mt-1.5 w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso placeholder:text-espresso/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                />
                {errors.message && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.message}
                  </p>
                )}
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    name="consent"
                    checked={form.consent}
                    onChange={(e) => updateField('consent', e.target.checked)}
                    aria-invalid={Boolean(errors.consent)}
                    className="mt-1 h-5 w-5 shrink-0 accent-espresso"
                  />
                  <span className="text-sm leading-relaxed text-espresso/85">
                    {copy.consentLabel}
                  </span>
                </label>
                {errors.consent && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                    {errors.consent}
                  </p>
                )}
              </div>
            </div>
          )}

          {submitError && (
            <p
              role="alert"
              className="mt-5 rounded-[4px] border border-espresso bg-espresso/5 px-4 py-3 text-sm font-bold text-espresso"
            >
              {submitError}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-espresso/15 pt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-espresso px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                <span>{copy.backBtn}</span>
              </button>
            ) : (
              <span className="text-xs font-semibold text-espresso/70">
                {dict.common.requiredNotice}
              </span>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <span>{copy.continueBtn}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <span>{isSubmitting ? copy.submittingBtn : copy.submitBtn}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
