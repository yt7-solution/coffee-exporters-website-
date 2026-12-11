'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Clock, XCircle } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import {
  FALLBACK_LOTS,
  type GreenCoffeeLot,
  type LotProcess,
  STANDARD_LOT_MOQ,
} from '@/lib/lots-shared';
import { getLocalizedOriginLabel } from '@/lib/origins';
import { type Locale, localizePath } from '@/lib/site.config';
import { cn } from '@/lib/utils';

interface CurrentLotsSectionProps {
  locale: Locale;
  dict: SiteDictionary;
  lots?: GreenCoffeeLot[];
}

export function CurrentLotsSection({
  locale,
  dict,
  lots = FALLBACK_LOTS,
}: CurrentLotsSectionProps) {
  const [selectedOrigin, setSelectedOrigin] = useState<string>('all');
  const [selectedProcess, setSelectedProcess] = useState<'all' | LotProcess>('all');

  const copy = dict.home.currentLots;

  const processFilters: Array<{ value: 'all' | LotProcess; label: string }> = [
    { value: 'all', label: copy.processAll },
    { value: 'Washed', label: copy.processWashed },
    { value: 'Natural', label: copy.processNatural },
  ];

  const uniqueOrigins = useMemo(() => {
    const seen = new Map<string, string>();
    for (const lot of lots) {
      if (!seen.has(lot.origin)) {
        seen.set(lot.origin, lot.originSlug);
      }
    }
    return Array.from(seen.entries()).map(([origin, originSlug]) => ({
      value: origin,
      label: getLocalizedOriginLabel(origin, originSlug, dict),
    }));
  }, [lots, dict]);

  const filteredLots = useMemo(() => {
    return lots.filter((lot) => {
      const matchesOrigin = selectedOrigin === 'all' || lot.origin === selectedOrigin;
      const matchesProcess = selectedProcess === 'all' || lot.process === selectedProcess;
      return matchesOrigin && matchesProcess;
    });
  }, [lots, selectedOrigin, selectedProcess]);

  const hasActiveFilter = selectedOrigin !== 'all' || selectedProcess !== 'all';

  const getProcessDisplay = (process: LotProcess): string => {
    if (process === 'Washed') return copy.processLabels.Washed;
    if (process === 'Natural') return copy.processLabels.Natural;
    return process;
  };

  const getStatusDisplay = (status: GreenCoffeeLot['status']): string => {
    return copy.statusLabels[status];
  };

  const getMoqDisplay = (moq: string): string => {
    return moq === STANDARD_LOT_MOQ ? copy.moqDefault : moq;
  };

  return (
    <section
      id="lots"
      aria-labelledby="lots-heading"
      className="scroll-mt-20 bg-cream py-16 text-espresso sm:py-24"
    >
      {/* Reusable SVG symbol sprite for lot coffee bag tiles */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <symbol id="lot-bag-base" viewBox="0 0 36 36">
          <g
            fill="none"
            stroke="#D4A24C"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M 10.5 8.5 L 12 5.5 H 24 L 25.5 8.5" />
            <path d="M 9.5 8.5 H 26.5" />
            <path d="M 10 8.5 L 8.5 27.5 A 2.4 2.4 0 0 0 10.9 30 H 25.1 A 2.4 2.4 0 0 0 27.5 27.5 L 26 8.5" />
            <rect x="13" y="13" width="10" height="7" rx="1.5" />
          </g>
        </symbol>

        <symbol id="lot-badge-washed" viewBox="0 0 36 36">
          <circle cx="26.5" cy="25" r="5.5" fill="#1F130E" />
          <path
            d="M 26.5 20.8 C 26.5 20.8 23.6 24.2 23.6 26.1 A 2.9 2.9 0 0 0 29.4 26.1 C 29.4 24.2 26.5 20.8 26.5 20.8 Z"
            fill="none"
            stroke="#D4A24C"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </symbol>

        <symbol id="lot-badge-natural" viewBox="0 0 36 36">
          <circle cx="26.5" cy="25" r="5.5" fill="#1F130E" />
          <g
            fill="none"
            stroke="#D4A24C"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="26.5" cy="25" r="2.1" />
            <path d="M 26.5 20.6 V 21.6 M 26.5 28.4 V 29.4 M 22.1 25 H 23.1 M 29.9 25 H 30.9 M 23.4 21.9 L 24.1 22.6 M 28.9 27.4 L 29.6 28.1 M 29.6 21.9 L 28.9 22.6 M 24.1 27.4 L 23.4 28.1" />
          </g>
        </symbol>
      </svg>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
              {copy.eyebrow}
            </p>
            <h2
              id="lots-heading"
              className="mt-2 text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] text-espresso"
            >
              {copy.heading}
            </h2>
            <p className="mt-2 text-sm text-espresso/75">{copy.sampleNotice}</p>
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="lot-origin-filter"
                className="text-xs font-bold tracking-[0.06em] text-espresso/75 uppercase"
              >
                {copy.originLabel}
              </label>
              <select
                id="lot-origin-filter"
                value={selectedOrigin}
                onChange={(e) => setSelectedOrigin(e.target.value)}
                className="min-h-[44px] rounded-[4px] border border-espresso/25 bg-cream px-3.5 py-2 text-sm font-bold text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <option value="all">{copy.allOriginsOption}</option>
                {uniqueOrigins.map((originOption) => (
                  <option key={originOption.value} value={originOption.value}>
                    {originOption.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold tracking-[0.06em] text-espresso/75 uppercase">
                {copy.processLabel}
              </span>
              <div
                role="group"
                aria-label={copy.filterGroupAria}
                className="inline-flex rounded-[4px] border border-espresso/25 p-1"
              >
                {processFilters.map((option) => {
                  const isActive = selectedProcess === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSelectedProcess(option.value)}
                      aria-pressed={isActive}
                      className={cn(
                        'min-h-[36px] rounded-[3px] px-3 py-1.5 text-sm font-bold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso',
                        isActive
                          ? 'bg-espresso text-cream'
                          : 'text-espresso/80 hover:text-espresso'
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedOrigin('all');
                  setSelectedProcess('all');
                }}
                className="min-h-[44px] rounded-[4px] px-3 py-2 text-sm font-bold text-espresso underline decoration-gold decoration-2 underline-offset-4 transition-colors duration-150 hover:text-espresso/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                {copy.resetFilters}
              </button>
            )}
          </div>
        </div>

        {filteredLots.length === 0 ? (
          <div className="mt-10 rounded-[4px] border border-espresso/20 p-8 text-center">
            <p className="text-base font-bold text-espresso">{copy.emptyState}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedOrigin('all');
                setSelectedProcess('all');
              }}
              className="mt-4 inline-flex min-h-[52px] items-center justify-center rounded-[4px] bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            >
              {copy.showAllLots}
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="mt-8 hidden overflow-x-auto rounded-[4px] border border-espresso/20 md:block">
              <table className="w-full border-collapse text-start text-sm">
                <thead className="bg-espresso text-cream">
                  <tr>
                    <th scope="col" className="px-4 py-4 text-start font-bold">
                      {copy.columns.origin}
                    </th>
                    <th scope="col" className="px-4 py-4 text-start font-bold">
                      {copy.columns.process}
                    </th>
                    <th scope="col" className="px-4 py-4 text-start font-bold">
                      {copy.columns.grade}
                    </th>
                    <th scope="col" className="px-4 py-4 text-start font-bold">
                      {copy.columns.cropYear}
                    </th>
                    <th scope="col" className="px-4 py-4 text-start font-bold">
                      {copy.columns.cupScore}
                    </th>
                    <th scope="col" className="px-4 py-4 text-start font-bold">
                      {copy.columns.moq}
                    </th>
                    <th scope="col" className="px-4 py-4 text-start font-bold">
                      {copy.columns.status}
                    </th>
                    <th scope="col" className="px-4 py-4 text-end font-bold">
                      {copy.columns.actions}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/15 bg-cream">
                  {filteredLots.map((lot) => {
                    const originLabel = getLocalizedOriginLabel(lot.origin, lot.originSlug, dict);
                    const badgeHref =
                      lot.process === 'Washed'
                        ? '#lot-badge-washed'
                        : lot.process === 'Natural'
                          ? '#lot-badge-natural'
                          : null;

                    return (
                      <tr
                        key={lot.id}
                        className="group/lot transition-colors duration-150 hover:bg-espresso/[0.03]"
                      >
                        <td className="px-4 py-4 font-bold text-espresso">
                          <div className="flex items-center gap-3.5">
                            <span
                              aria-hidden="true"
                              className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center"
                            >
                              <span
                                className="pointer-events-none absolute -inset-2 rounded-[16px] opacity-0 transition-[transform,opacity] duration-200 group-hover/lot:-translate-y-0.5 group-hover/lot:opacity-100"
                                style={{
                                  background:
                                    'radial-gradient(circle, rgba(212, 162, 76, 0.5) 0%, rgba(212, 162, 76, 0) 72%)',
                                }}
                              />
                              <span className="relative flex h-12 w-12 items-center justify-center rounded-[12px] bg-espresso transition-transform duration-200 group-hover/lot:-translate-y-0.5">
                                <svg
                                  viewBox="0 0 36 36"
                                  className="h-9 w-9"
                                  aria-hidden="true"
                                >
                                  <use href="#lot-bag-base" />
                                  {badgeHref && <use href={badgeHref} />}
                                </svg>
                              </span>
                            </span>
                            <Link
                              href={localizePath(locale, `/origins/${lot.originSlug}`)}
                              className="underline decoration-gold/70 decoration-2 underline-offset-4 hover:decoration-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                            >
                              {originLabel}
                            </Link>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-espresso/90">
                          {getProcessDisplay(lot.process)}
                        </td>
                        <td className="px-4 py-4 text-espresso/90">{lot.grade}</td>
                        <td className="px-4 py-4 text-espresso/90 tabular-nums">{lot.cropYear}</td>
                        <td className="px-4 py-4 font-semibold text-espresso tabular-nums">
                          {lot.cupScore}
                        </td>
                        <td className="max-w-[230px] px-4 py-4 text-xs leading-snug text-espresso/85 tabular-nums">
                          {getMoqDisplay(lot.moq)}
                        </td>
                        <td className="px-4 py-4 font-bold text-espresso whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            {lot.status === 'available' ? (
                              <Check className="h-4 w-4 text-espresso" aria-hidden="true" />
                            ) : lot.status === 'limited' ? (
                              <Clock className="h-4 w-4 text-espresso/75" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-4 w-4 text-espresso/60" aria-hidden="true" />
                            )}
                            <span>{getStatusDisplay(lot.status)}</span>
                          </span>
                        </td>
                        <td className="px-4 py-4 text-end">
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            <Link
                              href={localizePath(locale, `/sample-request?lot=${lot.id}`)}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-espresso/30 px-3.5 py-2 text-sm font-bold text-espresso whitespace-nowrap transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                            >
                              {copy.requestSample}
                            </Link>
                            <Link
                              href={localizePath(locale, `/request-quote?lot=${lot.id}`)}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-gold px-3.5 py-2 text-sm font-bold text-espresso whitespace-nowrap transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                            >
                              {copy.getQuote}
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <ul className="mt-8 grid gap-4 md:hidden">
              {filteredLots.map((lot) => {
                const originLabel = getLocalizedOriginLabel(lot.origin, lot.originSlug, dict);
                const badgeHref =
                  lot.process === 'Washed'
                    ? '#lot-badge-washed'
                    : lot.process === 'Natural'
                      ? '#lot-badge-natural'
                      : null;

                return (
                  <li
                    key={lot.id}
                    className="rounded-[4px] border border-espresso/20 bg-cream p-5"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-espresso/15 pb-3">
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-espresso"
                        >
                          <svg
                            viewBox="0 0 36 36"
                            className="h-8 w-8"
                            aria-hidden="true"
                          >
                            <use href="#lot-bag-base" />
                            {badgeHref && <use href={badgeHref} />}
                          </svg>
                        </span>
                        <div>
                          <Link
                            href={localizePath(locale, `/origins/${lot.originSlug}`)}
                            className="font-display text-2xl text-espresso underline decoration-gold decoration-2 underline-offset-4"
                          >
                            {originLabel}
                          </Link>
                          <p className="mt-1 text-sm font-semibold text-espresso/80">
                            {getProcessDisplay(lot.process)} · {lot.grade}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-espresso">
                        {lot.status === 'available' ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : lot.status === 'limited' ? (
                          <Clock className="h-4 w-4 text-espresso/75" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-4 w-4 text-espresso/60" aria-hidden="true" />
                        )}
                        <span>{getStatusDisplay(lot.status)}</span>
                      </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                      <div>
                        <dt className="text-xs font-bold text-espresso/65 uppercase">
                          {copy.columns.cropYear}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-espresso tabular-nums">
                          {lot.cropYear}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-bold text-espresso/65 uppercase">
                          {copy.columns.cupScore}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-espresso tabular-nums">
                          {lot.cupScore}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-xs font-bold text-espresso/65 uppercase">
                          {copy.columns.moq}
                        </dt>
                        <dd className="mt-0.5 text-espresso/85 tabular-nums">
                          {getMoqDisplay(lot.moq)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <Link
                        href={localizePath(locale, `/sample-request?lot=${lot.id}`)}
                        className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 border-espresso px-3 py-2 text-center text-sm font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                      >
                        {copy.requestSample}
                      </Link>
                      <Link
                        href={localizePath(locale, `/request-quote?lot=${lot.id}`)}
                        className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] bg-gold px-3 py-2 text-center text-sm font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                      >
                        {copy.getQuote}
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
