'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, PackageCheck } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { FALLBACK_LOTS, type GreenCoffeeLot } from '@/lib/lots-shared';
import { getLocalizedOriginLabel, getLocalizedOrigins } from '@/lib/origins';

export interface SampleRequestFormProps {
  dict: SiteDictionary;
  initialLot?: string;
  initialOrigin?: string;
  lots?: GreenCoffeeLot[];
}

interface SampleFormState {
  lot: string;
  lotId: string;
  quantity: string;
  courier: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  address: string;
  notes: string;
  consent: boolean;
  website: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatLocalizedLotOptionLabel(lot: GreenCoffeeLot, dict: SiteDictionary): string {
  const originName = getLocalizedOriginLabel(lot.origin, lot.originSlug, dict);
  const processName =
    lot.process === 'Washed'
      ? dict.home.currentLots.processLabels.Washed
      : lot.process === 'Natural'
        ? dict.home.currentLots.processLabels.Natural
        : lot.process;
  return `${lot.id} — ${originName} ${processName} (${lot.grade})`;
}

export function SampleRequestForm({
  dict,
  initialLot = '',
  initialOrigin = '',
  lots = FALLBACK_LOTS,
}: SampleRequestFormProps) {
  const copy = dict.forms.sample;
  const localizedOrigins = getLocalizedOrigins(dict);

  const resolveInitialSelection = (): { label: string; lotId: string } => {
    if (initialLot) {
      const matchedLot = lots.find(
        (item) => item.id.toLowerCase() === initialLot.trim().toLowerCase()
      );
      if (matchedLot) {
        return {
          label: formatLocalizedLotOptionLabel(matchedLot, dict),
          lotId: matchedLot.id,
        };
      }
      return { label: initialLot.trim(), lotId: initialLot.trim() };
    }

    if (initialOrigin) {
      const normalized = initialOrigin.trim().toLowerCase();
      const matchedByOriginLot = lots.find(
        (item) => item.originSlug === normalized || item.origin.toLowerCase() === normalized
      );
      if (matchedByOriginLot) {
        return {
          label: formatLocalizedLotOptionLabel(matchedByOriginLot, dict),
          lotId: matchedByOriginLot.id,
        };
      }
      const matchedOrigin = localizedOrigins.find(
        (item) => item.slug === normalized || item.name.toLowerCase() === normalized
      );
      if (matchedOrigin) {
        return {
          label: `${matchedOrigin.name} — ${copy.freshOfferSuffix} (${matchedOrigin.process})`,
          lotId: '',
        };
      }
    }

    const firstLot = lots[0];
    if (firstLot) {
      return {
        label: formatLocalizedLotOptionLabel(firstLot, dict),
        lotId: firstLot.id,
      };
    }

    const firstOriginName = localizedOrigins[0]?.name ?? 'Sidamo';
    return { label: `${firstOriginName} — ${copy.freshOfferSuffix}`, lotId: '' };
  };

  const initialSelection = resolveInitialSelection();

  const lotChoiceEntries = useMemo(() => {
    const lotEntries = lots.map((item) => ({
      label: formatLocalizedLotOptionLabel(item, dict),
      lotId: item.id,
    }));
    const originEntries = getLocalizedOrigins(dict)
      .filter((origin) => !lots.some((lot) => lot.originSlug === origin.slug))
      .map((origin) => ({
        label: `${origin.name} — ${dict.forms.sample.freshOfferSuffix} (${origin.process})`,
        lotId: '',
      }));

    return [
      ...lotEntries,
      ...originEntries,
      { label: dict.forms.sample.multipleLotsLabel, lotId: '' },
    ];
  }, [lots, dict]);

  const hasCustomDefault =
    initialSelection.label &&
    !lotChoiceEntries.some((entry) => entry.label === initialSelection.label);

  const buildInitialState = (): SampleFormState => ({
    lot: initialSelection.label,
    lotId: initialSelection.lotId,
    quantity: '300g',
    courier: copy.couriers[0] ?? 'DHL Express',
    name: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    address: '',
    notes: '',
    consent: false,
    website: '',
  });

  const [form, setForm] = useState<SampleFormState>(buildInitialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const updateField = <K extends keyof SampleFormState>(key: K, value: SampleFormState[K]) => {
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

  const handleLotChange = (selectedLabel: string) => {
    const match = lotChoiceEntries.find((entry) => entry.label === selectedLabel);
    setForm((prev) => ({
      ...prev,
      lot: selectedLabel,
      lotId: match
        ? match.lotId
        : selectedLabel === initialSelection.label
          ? initialSelection.lotId
          : '',
    }));
    if (errors.lot) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.lot;
        return next;
      });
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const validate = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};
    if (form.lot.trim().length < 2) {
      nextErrors.lot = copy.errors.lot;
    }
    if (!['250g', '300g', '500g', '1kg'].includes(form.quantity)) {
      nextErrors.quantity = copy.errors.quantity;
    }
    if (!form.courier.trim()) {
      nextErrors.courier = copy.errors.courier;
    }
    if (form.name.trim().length < 2) {
      nextErrors.name = copy.errors.name;
    }
    if (form.company.trim().length < 2) {
      nextErrors.company = copy.errors.company;
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = copy.errors.email;
    }
    if (form.address.trim().length < 8) {
      nextErrors.address = copy.errors.address;
    }
    if (!form.consent) {
      nextErrors.consent = copy.errors.consent;
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await fetch('/api/sample', {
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
            const mappedKey = key === 'lot_id' ? 'lotId' : key;
            normalizedFields[mappedKey] = msg;
          }
          setErrors((prev) => ({ ...prev, ...normalizedFields }));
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
  };

  return (
    <div className="rounded-[4px] border border-espresso/20 bg-cream p-6 sm:p-8">
      {submitted ? (
        <div role="status" className="space-y-5 py-4">
          <div className="inline-flex items-center gap-2.5 text-espresso">
            <CheckCircle2 className="h-7 w-7 text-espresso" aria-hidden="true" />
            <h2 className="text-3xl text-espresso">{copy.submittedHeading}</h2>
          </div>
          <p className="text-base leading-relaxed text-espresso/85">
            {copy.submittedPrefix} <strong className="text-espresso">{form.name}</strong>.{' '}
            <strong className="text-espresso tabular-nums">{form.quantity}</strong>{' '}
            {copy.submittedMiddle} <strong className="text-espresso">{form.lot}</strong>{' '}
            {copy.submittedVia} <strong className="text-espresso">{form.courier}</strong>{' '}
            {copy.submittedSuffix}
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
            <div className="flex items-center gap-2.5">
              <PackageCheck className="h-5 w-5 text-espresso" aria-hidden="true" />
              <h2 className="text-2xl text-espresso">{copy.heading}</h2>
            </div>
            <p className="mt-2 text-sm text-espresso/75">{copy.subtitle}</p>
          </div>

          <div hidden style={{ display: 'none' }} aria-hidden="true">
            <label htmlFor="smp-website">Website</label>
            <input
              id="smp-website"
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

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="smp-lot" className="block text-sm font-bold text-espresso">
                {copy.lotLabel}
              </label>
              <select
                id="smp-lot"
                name="lot"
                value={form.lot}
                onChange={(e) => handleLotChange(e.target.value)}
                aria-invalid={Boolean(errors.lot)}
                className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                {hasCustomDefault && (
                  <option value={initialSelection.label}>{initialSelection.label}</option>
                )}
                {lotChoiceEntries.map((entry) => (
                  <option key={entry.label} value={entry.label}>
                    {entry.label}
                  </option>
                ))}
              </select>
              {errors.lot && (
                <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                  {errors.lot}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="smp-quantity" className="block text-sm font-bold text-espresso">
                {copy.quantityLabel}
              </label>
              <select
                id="smp-quantity"
                name="quantity"
                value={form.quantity}
                onChange={(e) => updateField('quantity', e.target.value)}
                aria-invalid={Boolean(errors.quantity)}
                className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                {copy.quantities.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.quantity && (
                <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                  {errors.quantity}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="smp-courier" className="block text-sm font-bold text-espresso">
                {copy.courierLabel}
              </label>
              <select
                id="smp-courier"
                name="courier"
                value={form.courier}
                onChange={(e) => updateField('courier', e.target.value)}
                aria-invalid={Boolean(errors.courier)}
                className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                {copy.couriers.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.courier && (
                <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                  {errors.courier}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="smp-name" className="block text-sm font-bold text-espresso">
                {copy.nameLabel}
              </label>
              <input
                id="smp-name"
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
              <label htmlFor="smp-company" className="block text-sm font-bold text-espresso">
                {copy.companyLabel}
              </label>
              <input
                id="smp-company"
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
              <label htmlFor="smp-email" className="block text-sm font-bold text-espresso">
                {copy.emailLabel}
              </label>
              <input
                id="smp-email"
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
              <label htmlFor="smp-phone" className="block text-sm font-bold text-espresso">
                {copy.phoneLabel}
              </label>
              <input
                id="smp-phone"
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
              <label htmlFor="smp-country" className="block text-sm font-bold text-espresso">
                {copy.countryLabel}
              </label>
              <input
                id="smp-country"
                name="country"
                type="text"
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

            <div className="sm:col-span-2">
              <label htmlFor="smp-address" className="block text-sm font-bold text-espresso">
                {copy.addressLabel}
              </label>
              <textarea
                id="smp-address"
                name="address"
                rows={3}
                required
                autoComplete="street-address"
                placeholder={copy.addressPlaceholder}
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                aria-invalid={Boolean(errors.address)}
                className="mt-1.5 w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso placeholder:text-espresso/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              />
              {errors.address && (
                <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                  {errors.address}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="smp-notes" className="block text-sm font-bold text-espresso">
                {copy.notesLabel}
              </label>
              <input
                id="smp-notes"
                name="notes"
                type="text"
                placeholder={copy.notesPlaceholder}
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                aria-invalid={Boolean(errors.notes)}
                className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso placeholder:text-espresso/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              />
              {errors.notes && (
                <p role="alert" className="mt-1.5 text-xs font-bold text-espresso underline decoration-gold decoration-2">
                  {errors.notes}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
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

          {submitError && (
            <p
              role="alert"
              className="mt-5 rounded-[4px] border border-espresso bg-espresso/5 px-4 py-3 text-sm font-bold text-espresso"
            >
              {submitError}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-espresso/15 pt-6">
            <span className="text-xs font-semibold text-espresso/70">
              {dict.common.requiredNotice}
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            >
              <span>{isSubmitting ? copy.submittingBtn : copy.submitBtn}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
