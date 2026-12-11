'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  Check,
  Clock,
  Download,
  ExternalLink,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import {
  escapeCsvCell,
  isSafeHttpUrl,
  type LeadRecord,
  type LeadStatus,
  type LotRecord,
  type LotStatusDb,
} from './types';
import { STANDARD_LOT_MOQ } from '@/lib/lots-shared';
import { cn } from '@/lib/utils';

interface AdminDashboardProps {
  supabase: SupabaseClient;
  userEmail: string;
  onSignOut: () => Promise<void>;
}

const LEAD_STATUS_OPTIONS: LeadStatus[] = ['new', 'replied', 'quoted', 'won', 'lost'];
const LEAD_SOURCE_OPTIONS = ['all', 'website', 'agent'] as const;
const LEAD_TYPE_OPTIONS = ['all', 'rfq', 'sample', 'appointment', 'chat'] as const;
const LOT_STATUS_OPTIONS: Array<{ value: LotStatusDb; label: string }> = [
  { value: 'available', label: 'Available' },
  { value: 'limited', label: 'Limited' },
  { value: 'sold_out', label: 'Sold out' },
];

interface LotEditorState {
  mode: 'create' | 'edit';
  id: string;
  origin: string;
  process: string;
  grade: string;
  crop_year: string;
  cup_score: string;
  moq: string;
  status: LotStatusDb;
  published: boolean;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '-';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '-';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminDashboard({ supabase, userEmail, onSignOut }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'leads' | 'lots'>('leads');
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [lots, setLots] = useState<LotRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [referenceTime, setReferenceTime] = useState<number>(() => Date.now());
  const [bannerError, setBannerError] = useState('');

  // Lead filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Lead detail drawer states
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [drawerStatus, setDrawerStatus] = useState<string>('new');
  const [drawerNotes, setDrawerNotes] = useState<string>('');
  const [isSavingLead, setIsSavingLead] = useState(false);
  const [leadSaveNotice, setLeadSaveNotice] = useState('');

  // Lot editor drawer states
  const [lotEditor, setLotEditor] = useState<LotEditorState | null>(null);
  const [isSavingLot, setIsSavingLot] = useState(false);
  const [lotError, setLotError] = useState('');
  const [togglingLotId, setTogglingLotId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setBannerError('');
    const [leadsResult, lotsResult] = await Promise.all([
      supabase.from('leads').select('*').order('created_at', { ascending: false }),
      supabase.from('lots').select('*').order('updated_at', { ascending: false }),
    ]);

    if (leadsResult.error || lotsResult.error) {
      setBannerError('Unable to load records from the database.');
      setIsLoading(false);
      setIsRefreshing(false);
      return;
    }

    setLeads((leadsResult.data as LeadRecord[]) ?? []);
    setLots((lotsResult.data as LotRecord[]) ?? []);
    setReferenceTime(Date.now());
    setIsLoading(false);
    setIsRefreshing(false);
  }, [supabase]);

  useEffect(() => {
    let active = true;
    (async () => {
      const [leadsResult, lotsResult] = await Promise.all([
        supabase.from('leads').select('*').order('created_at', { ascending: false }),
        supabase.from('lots').select('*').order('updated_at', { ascending: false }),
      ]);
      if (!active) return;
      if (leadsResult.error || lotsResult.error) {
        setBannerError('Unable to load records from the database.');
      } else {
        setLeads((leadsResult.data as LeadRecord[]) ?? []);
        setLots((lotsResult.data as LotRecord[]) ?? []);
        setReferenceTime(Date.now());
      }
      setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [supabase]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
  };

  const triggerPublicRevalidate = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) return;
      await fetch('/api/admin/revalidate', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
    } catch {
      // Public ISR will naturally refresh within revalidate window
    }
  }, [supabase]);

  const counters = useMemo(() => {
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    let newCount = 0;
    let weekCount = 0;
    let websiteCount = 0;
    let agentCount = 0;

    for (const lead of leads) {
      if ((lead.status ?? '').toLowerCase() === 'new') newCount += 1;
      const ts = new Date(lead.created_at).getTime();
      if (!Number.isNaN(ts) && referenceTime - ts <= weekMs) weekCount += 1;
      if (lead.source === 'website') websiteCount += 1;
      if (lead.source === 'agent') agentCount += 1;
    }

    const publishedLots = lots.filter((l) => l.published).length;

    return {
      newCount,
      weekCount,
      websiteCount,
      agentCount,
      totalLeads: leads.length,
      publishedLots,
      totalLots: lots.length,
    };
  }, [leads, lots, referenceTime]);

  const filteredLeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
      if (sourceFilter !== 'all' && lead.source !== sourceFilter) return false;
      if (typeFilter !== 'all' && lead.type !== typeFilter) return false;
      if (!q) return true;

      const haystack = [
        lead.name,
        lead.company,
        lead.email,
        lead.country,
        lead.lot_id,
        lead.external_ref,
        lead.phone,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [leads, searchTerm, statusFilter, sourceFilter, typeFilter]);

  const openLeadDrawer = (lead: LeadRecord) => {
    setSelectedLead(lead);
    setDrawerStatus(lead.status || 'new');
    setDrawerNotes(lead.notes || '');
    setLeadSaveNotice('');
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;

    setIsSavingLead(true);
    setLeadSaveNotice('');

    const { error } = await supabase
      .from('leads')
      .update({
        status: drawerStatus,
        notes: drawerNotes,
      })
      .eq('id', selectedLead.id);

    setIsSavingLead(false);

    if (error) {
      setLeadSaveNotice('Unable to save changes. Please retry.');
      return;
    }

    const updatedLead: LeadRecord = {
      ...selectedLead,
      status: drawerStatus,
      notes: drawerNotes,
    };
    setSelectedLead(updatedLead);
    setLeads((prev) => prev.map((item) => (item.id === updatedLead.id ? updatedLead : item)));
    setLeadSaveNotice('Changes saved.');
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Created At',
      'Source',
      'Type',
      'Status',
      'Name',
      'Company',
      'Email',
      'Phone',
      'Country',
      'Lot ID',
      'External Ref',
      'Notes',
      'Details',
    ];

    const rows = filteredLeads.map((lead) => [
      escapeCsvCell(lead.id),
      escapeCsvCell(lead.created_at),
      escapeCsvCell(lead.source),
      escapeCsvCell(lead.type),
      escapeCsvCell(lead.status),
      escapeCsvCell(lead.name),
      escapeCsvCell(lead.company),
      escapeCsvCell(lead.email),
      escapeCsvCell(lead.phone),
      escapeCsvCell(lead.country),
      escapeCsvCell(lead.lot_id),
      escapeCsvCell(lead.external_ref),
      escapeCsvCell(lead.notes),
      escapeCsvCell(lead.details ? JSON.stringify(lead.details) : ''),
    ]);

    const csvContent = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join(
      '\r\n'
    );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `buna-ridge-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const openCreateLot = () => {
    setLotError('');
    setLotEditor({
      mode: 'create',
      id: '',
      origin: 'Yirgacheffe',
      process: 'Washed',
      grade: 'Grade 1',
      crop_year: '2025/26',
      cup_score: '87.0',
      moq: STANDARD_LOT_MOQ,
      status: 'available',
      published: true,
    });
  };

  const openEditLot = (lot: LotRecord) => {
    setLotError('');
    setLotEditor({
      mode: 'edit',
      id: lot.id,
      origin: lot.origin,
      process: lot.process,
      grade: lot.grade,
      crop_year: lot.crop_year,
      cup_score: lot.cup_score !== null && lot.cup_score !== undefined ? String(lot.cup_score) : '',
      moq: lot.moq || STANDARD_LOT_MOQ,
      status: (lot.status as LotStatusDb) || 'available',
      published: Boolean(lot.published),
    });
  };

  const handleSaveLot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lotEditor) return;

    const cleanId = lotEditor.id.trim();
    const cleanOrigin = lotEditor.origin.trim();
    const cleanProcess = lotEditor.process.trim();
    const cleanGrade = lotEditor.grade.trim();
    const cleanCropYear = lotEditor.crop_year.trim();

    if (!cleanId || !cleanOrigin || !cleanProcess || !cleanGrade || !cleanCropYear) {
      setLotError('Lot ID, origin, process, grade, and crop year are required.');
      return;
    }

    setIsSavingLot(true);
    setLotError('');
    const nowIso = new Date().toISOString();

    const payload = {
      id: cleanId,
      origin: cleanOrigin,
      process: cleanProcess,
      grade: cleanGrade,
      crop_year: cleanCropYear,
      cup_score: lotEditor.cup_score.trim() || null,
      moq: lotEditor.moq.trim() || STANDARD_LOT_MOQ,
      status: lotEditor.status,
      published: lotEditor.published,
      updated_at: nowIso,
    };

    const result =
      lotEditor.mode === 'create'
        ? await supabase.from('lots').insert(payload).select().single()
        : await supabase.from('lots').update(payload).eq('id', cleanId).select().single();

    setIsSavingLot(false);

    if (result.error) {
      setLotError(
        lotEditor.mode === 'create'
          ? 'Could not create lot. Ensure the Lot ID is unique.'
          : 'Could not update lot.'
      );
      return;
    }

    const saved = (result.data as LotRecord) ?? (payload as LotRecord);
    setLots((prev) => {
      if (lotEditor.mode === 'create') {
        return [saved, ...prev];
      }
      return prev.map((item) => (item.id === saved.id ? saved : item));
    });
    setLotEditor(null);
    await triggerPublicRevalidate();
  };

  const handleTogglePublish = async (lot: LotRecord) => {
    setTogglingLotId(lot.id);
    const nextPublished = !lot.published;
    const nowIso = new Date().toISOString();

    const { error } = await supabase
      .from('lots')
      .update({
        published: nextPublished,
        updated_at: nowIso,
      })
      .eq('id', lot.id);

    setTogglingLotId(null);

    if (error) {
      setBannerError('Unable to update lot visibility.');
      return;
    }

    setLots((prev) =>
      prev.map((item) =>
        item.id === lot.id ? { ...item, published: nextPublished, updated_at: nowIso } : item
      )
    );
    await triggerPublicRevalidate();
  };

  const conversationUrl =
    selectedLead?.details &&
    typeof selectedLead.details === 'object' &&
    isSafeHttpUrl(selectedLead.details.conversation_url)
      ? selectedLead.details.conversation_url
      : null;

  return (
    <div className="min-h-[100svh] bg-cream text-espresso">
      {/* Top Bar */}
      <header className="border-b border-espresso/20 bg-espresso text-cream">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
              Buna Ridge Operations
            </p>
            <h1 className="mt-1 text-2xl text-cream sm:text-3xl">Export Desk Admin</h1>
            <p className="mt-1 text-xs text-cream/75">{userEmail}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-cream/40 px-4 py-2.5 text-base font-bold text-cream transition-colors duration-150 hover:border-gold hover:text-gold disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <RefreshCw
                className={cn('h-4 w-4', isRefreshing && 'animate-spin')}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-5 py-2.5 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {bannerError && (
          <div
            role="alert"
            className="mb-6 rounded-[4px] border-2 border-espresso bg-gold/25 px-4 py-3 text-sm font-bold text-espresso"
          >
            {bannerError}
          </div>
        )}

        {/* Counters */}
        <section aria-label="Dashboard counters" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[4px] border border-espresso/20 bg-cream p-5">
            <p className="text-xs font-bold tracking-[0.1em] text-espresso/70 uppercase">
              New Leads
            </p>
            <p className="mt-2 font-display text-4xl text-espresso tabular-nums">
              {counters.newCount}
            </p>
            <p className="mt-1 text-xs text-espresso/70 tabular-nums">
              Out of {counters.totalLeads} total inquiries
            </p>
          </div>

          <div className="rounded-[4px] border border-espresso/20 bg-cream p-5">
            <p className="text-xs font-bold tracking-[0.1em] text-espresso/70 uppercase">
              This Week
            </p>
            <p className="mt-2 font-display text-4xl text-espresso tabular-nums">
              {counters.weekCount}
            </p>
            <p className="mt-1 text-xs text-espresso/70">Last 7 days</p>
          </div>

          <div className="rounded-[4px] border border-espresso/20 bg-cream p-5">
            <p className="text-xs font-bold tracking-[0.1em] text-espresso/70 uppercase">
              By Source
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs font-semibold text-espresso/70">Website</dt>
                <dd className="font-display text-3xl text-espresso tabular-nums">
                  {counters.websiteCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-espresso/70">Agent</dt>
                <dd className="font-display text-3xl text-espresso tabular-nums">
                  {counters.agentCount}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-[4px] border border-espresso/20 bg-cream p-5">
            <p className="text-xs font-bold tracking-[0.1em] text-espresso/70 uppercase">
              Published Lots
            </p>
            <p className="mt-2 font-display text-4xl text-espresso tabular-nums">
              {counters.publishedLots}
              <span className="text-xl text-espresso/55"> / {counters.totalLots}</span>
            </p>
            <p className="mt-1 text-xs text-espresso/70">Visible on public offer sheet</p>
          </div>
        </section>

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="mt-8 flex flex-wrap gap-3 border-b border-espresso/20 pb-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'leads'}
            onClick={() => setActiveTab('leads')}
            className={cn(
              'inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 px-6 py-3 text-base font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso',
              activeTab === 'leads'
                ? 'border-espresso bg-espresso text-cream'
                : 'border-espresso/30 bg-cream text-espresso hover:border-espresso'
            )}
          >
            Leads ({leads.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lots'}
            onClick={() => setActiveTab('lots')}
            className={cn(
              'inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 px-6 py-3 text-base font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso',
              activeTab === 'lots'
                ? 'border-espresso bg-espresso text-cream'
                : 'border-espresso/30 bg-cream text-espresso hover:border-espresso'
            )}
          >
            Lots Inventory ({lots.length})
          </button>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-base font-semibold text-espresso/75">
            Loading export desk records...
          </div>
        ) : activeTab === 'leads' ? (
          <section aria-label="Leads management" className="mt-6">
            {/* Leads Controls */}
            <div className="grid gap-4 rounded-[4px] border border-espresso/20 bg-cream p-5 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-4">
                <label
                  htmlFor="admin-lead-search"
                  className="block text-xs font-bold tracking-[0.06em] text-espresso/75 uppercase"
                >
                  Search leads
                </label>
                <div className="relative mt-1.5">
                  <Search
                    className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-espresso/55"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-lead-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Name, company, email, country, lot..."
                    className="min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream pe-3.5 ps-10 text-base text-espresso placeholder:text-espresso/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                  />
                </div>
              </div>

              <div className="sm:grid sm:grid-cols-3 sm:gap-3 lg:col-span-6">
                <div>
                  <label
                    htmlFor="admin-filter-status"
                    className="block text-xs font-bold tracking-[0.06em] text-espresso/75 uppercase"
                  >
                    Status
                  </label>
                  <select
                    id="admin-filter-status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3 py-2 text-base font-semibold text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                  >
                    <option value="all">All statuses</option>
                    {LEAD_STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 sm:mt-0">
                  <label
                    htmlFor="admin-filter-source"
                    className="block text-xs font-bold tracking-[0.06em] text-espresso/75 uppercase"
                  >
                    Source
                  </label>
                  <select
                    id="admin-filter-source"
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3 py-2 text-base font-semibold text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                  >
                    {LEAD_SOURCE_OPTIONS.map((source) => (
                      <option key={source} value={source}>
                        {source === 'all' ? 'All sources' : source}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 sm:mt-0">
                  <label
                    htmlFor="admin-filter-type"
                    className="block text-xs font-bold tracking-[0.06em] text-espresso/75 uppercase"
                  >
                    Type
                  </label>
                  <select
                    id="admin-filter-type"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3 py-2 text-base font-semibold text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                  >
                    {LEAD_TYPE_OPTIONS.map((typeOption) => (
                      <option key={typeOption} value={typeOption}>
                        {typeOption === 'all' ? 'All types' : typeOption.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="lg:col-span-2 lg:flex lg:justify-end">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredLeads.length === 0}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-4 py-2.5 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Desktop Leads Table */}
            {filteredLeads.length === 0 ? (
              <div className="mt-6 rounded-[4px] border border-espresso/20 p-10 text-center text-base font-semibold text-espresso/75">
                No leads match the current search or filters.
              </div>
            ) : (
              <>
                <div className="mt-6 hidden overflow-x-auto rounded-[4px] border border-espresso/20 md:block">
                  <table className="w-full border-collapse text-start text-sm">
                    <thead className="bg-espresso text-cream">
                      <tr>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Date
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Buyer / Company
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Source &amp; Type
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Country / Lot
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Status
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-end font-bold">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-espresso/15 bg-cream">
                      {filteredLeads.map((lead) => (
                        <tr
                          key={lead.id}
                          className="transition-colors duration-150 hover:bg-espresso/[0.04]"
                        >
                          <td className="px-4 py-3.5 whitespace-nowrap text-espresso/80 tabular-nums">
                            {formatDate(lead.created_at)}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-espresso">{lead.name || '-'}</p>
                            <p className="text-xs text-espresso/75">{lead.company || lead.email || '-'}</p>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="font-bold text-espresso uppercase">{lead.type}</span>
                            <span className="block text-xs text-espresso/70">{lead.source}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="text-espresso">{lead.country || '-'}</p>
                            {lead.lot_id && (
                              <p className="text-xs font-bold text-espresso/75 tabular-nums">
                                {lead.lot_id}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="inline-block rounded-[3px] border border-espresso/30 px-2.5 py-1 text-xs font-bold text-espresso uppercase">
                              {lead.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-end">
                            <button
                              type="button"
                              onClick={() => openLeadDrawer(lead)}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border-2 border-espresso px-4 py-2 text-sm font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Lead Cards */}
                <ul className="mt-6 grid gap-4 md:hidden">
                  {filteredLeads.map((lead) => (
                    <li
                      key={lead.id}
                      className="rounded-[4px] border border-espresso/20 bg-cream p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-xl text-espresso">{lead.name || '-'}</p>
                          <p className="text-sm font-semibold text-espresso/80">
                            {lead.company || lead.email || '-'}
                          </p>
                        </div>
                        <span className="rounded-[3px] border border-espresso/30 px-2.5 py-1 text-xs font-bold text-espresso uppercase">
                          {lead.status}
                        </span>
                      </div>

                      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <dt className="font-bold text-espresso/60 uppercase">Type / Source</dt>
                          <dd className="mt-0.5 font-semibold text-espresso uppercase">
                            {lead.type} · {lead.source}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-bold text-espresso/60 uppercase">Date</dt>
                          <dd className="mt-0.5 text-espresso tabular-nums">
                            {formatDate(lead.created_at)}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-bold text-espresso/60 uppercase">Country</dt>
                          <dd className="mt-0.5 text-espresso">{lead.country || '-'}</dd>
                        </div>
                        <div>
                          <dt className="font-bold text-espresso/60 uppercase">Lot ID</dt>
                          <dd className="mt-0.5 font-semibold text-espresso tabular-nums">
                            {lead.lot_id || '-'}
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={() => openLeadDrawer(lead)}
                        className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center rounded-[4px] border-2 border-gold bg-gold px-4 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90"
                      >
                        Open Lead Details
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        ) : (
          <section aria-label="Lots inventory management" className="mt-6">
            <div className="flex flex-col gap-4 rounded-[4px] border border-espresso/20 bg-cream p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl text-espresso">Export Lots Catalog</h2>
                <p className="mt-1 text-sm text-espresso/75">
                  Published lots appear on the public offer table and sample form.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateLot}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
                <span>Add new lot</span>
              </button>
            </div>

            {lots.length === 0 ? (
              <div className="mt-6 rounded-[4px] border border-espresso/20 p-10 text-center text-base font-semibold text-espresso/75">
                No lots recorded in the database yet.
              </div>
            ) : (
              <>
                <div className="mt-6 hidden overflow-x-auto rounded-[4px] border border-espresso/20 md:block">
                  <table className="w-full border-collapse text-start text-sm">
                    <thead className="bg-espresso text-cream">
                      <tr>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Lot ID
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Origin &amp; Process
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Grade / Crop
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Cup Score
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Status
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-start font-bold">
                          Visibility
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-end font-bold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-espresso/15 bg-cream">
                      {lots.map((lot) => (
                        <tr key={lot.id} className="hover:bg-espresso/[0.03]">
                          <td className="px-4 py-4 font-bold text-espresso tabular-nums">
                            {lot.id}
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-bold text-espresso">{lot.origin}</p>
                            <p className="text-xs text-espresso/75">{lot.process}</p>
                          </td>
                          <td className="px-4 py-4 tabular-nums">
                            <p className="text-espresso">{lot.grade}</p>
                            <p className="text-xs text-espresso/75">{lot.crop_year}</p>
                          </td>
                          <td className="px-4 py-4 font-semibold text-espresso tabular-nums">
                            {lot.cup_score ?? '-'}
                          </td>
                          <td className="px-4 py-4 font-bold text-espresso whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5">
                              {lot.status === 'available' ? (
                                <Check className="h-4 w-4" aria-hidden="true" />
                              ) : lot.status === 'limited' ? (
                                <Clock className="h-4 w-4 text-espresso/75" aria-hidden="true" />
                              ) : (
                                <XCircle className="h-4 w-4 text-espresso/60" aria-hidden="true" />
                              )}
                              <span className="capitalize">{lot.status.replace('_', ' ')}</span>
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span
                              className={cn(
                                'inline-block rounded-[3px] border px-2.5 py-1 text-xs font-bold uppercase',
                                lot.published
                                  ? 'border-espresso bg-espresso text-cream'
                                  : 'border-espresso/30 text-espresso/70'
                              )}
                            >
                              {lot.published ? 'Published' : 'Hidden'}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-end">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditLot(lot)}
                                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border-2 border-espresso px-3.5 py-2 text-sm font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                disabled={togglingLotId === lot.id}
                                onClick={() => handleTogglePublish(lot)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border-2 border-gold bg-gold px-3.5 py-2 text-sm font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 disabled:opacity-60"
                              >
                                {togglingLotId === lot.id
                                  ? 'Saving...'
                                  : lot.published
                                    ? 'Unpublish'
                                    : 'Publish'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Lots Cards */}
                <ul className="mt-6 grid gap-4 md:hidden">
                  {lots.map((lot) => (
                    <li
                      key={lot.id}
                      className="rounded-[4px] border border-espresso/20 bg-cream p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-espresso/65 tabular-nums">
                            {lot.id}
                          </p>
                          <p className="font-display text-2xl text-espresso">{lot.origin}</p>
                          <p className="text-sm font-semibold text-espresso/80">
                            {lot.process} · {lot.grade}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'rounded-[3px] border px-2.5 py-1 text-xs font-bold uppercase',
                            lot.published
                              ? 'border-espresso bg-espresso text-cream'
                              : 'border-espresso/30 text-espresso/70'
                          )}
                        >
                          {lot.published ? 'Published' : 'Hidden'}
                        </span>
                      </div>

                      <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <dt className="font-bold text-espresso/60 uppercase">Crop</dt>
                          <dd className="mt-0.5 font-semibold tabular-nums">{lot.crop_year}</dd>
                        </div>
                        <div>
                          <dt className="font-bold text-espresso/60 uppercase">Cup</dt>
                          <dd className="mt-0.5 font-semibold tabular-nums">
                            {lot.cup_score ?? '-'}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-bold text-espresso/60 uppercase">Status</dt>
                          <dd className="mt-0.5 font-semibold capitalize">
                            {lot.status.replace('_', ' ')}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => openEditLot(lot)}
                          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-espresso px-3 py-2 text-base font-bold text-espresso"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={togglingLotId === lot.id}
                          onClick={() => handleTogglePublish(lot)}
                          className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 border-gold bg-gold px-3 py-2 text-base font-bold text-espresso disabled:opacity-60"
                        >
                          {lot.published ? 'Unpublish' : 'Publish'}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
      </main>

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-espresso/70"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLead(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-drawer-title"
            className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-cream p-6 text-espresso shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-espresso/15 pb-5">
              <div>
                <p className="text-xs font-bold tracking-[0.12em] text-espresso/70 uppercase">
                  {selectedLead.type} · {selectedLead.source}
                </p>
                <h2 id="lead-drawer-title" className="mt-1 text-2xl text-espresso sm:text-3xl">
                  {selectedLead.name || 'Lead Record'}
                </h2>
                <p className="mt-1 text-sm text-espresso/75 tabular-nums">
                  {formatDateTime(selectedLead.created_at)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close lead details"
                onClick={() => setSelectedLead(null)}
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[4px] border border-espresso/30 text-espresso hover:bg-espresso hover:text-cream"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              {conversationUrl && (
                <a
                  href={conversationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[4px] border-2 border-espresso bg-espresso px-5 py-3 text-base font-bold text-cream transition-colors duration-150 hover:bg-espresso/90"
                >
                  <span>Open agent conversation</span>
                  <ExternalLink className="h-4 w-4 text-gold" aria-hidden="true" />
                </a>
              )}

              <dl className="grid grid-cols-1 gap-4 rounded-[4px] border border-espresso/15 p-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-bold text-espresso/60 uppercase">Company</dt>
                  <dd className="mt-1 font-semibold text-espresso">{selectedLead.company || '-'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-espresso/60 uppercase">Country</dt>
                  <dd className="mt-1 font-semibold text-espresso">{selectedLead.country || '-'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-espresso/60 uppercase">Email</dt>
                  <dd className="mt-1 break-all font-semibold">
                    {selectedLead.email ? (
                      <a
                        href={`mailto:${selectedLead.email}`}
                        className="underline decoration-gold decoration-2 underline-offset-4"
                      >
                        {selectedLead.email}
                      </a>
                    ) : (
                      '-'
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-espresso/60 uppercase">Phone</dt>
                  <dd className="mt-1 font-semibold tabular-nums">
                    {selectedLead.phone ? (
                      <a
                        href={`tel:${selectedLead.phone}`}
                        className="underline decoration-gold decoration-2 underline-offset-4"
                      >
                        {selectedLead.phone}
                      </a>
                    ) : (
                      '-'
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-espresso/60 uppercase">Lot ID</dt>
                  <dd className="mt-1 font-bold text-espresso tabular-nums">
                    {selectedLead.lot_id || '-'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-espresso/60 uppercase">External Ref</dt>
                  <dd className="mt-1 font-semibold text-espresso tabular-nums">
                    {selectedLead.external_ref || '-'}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-bold text-espresso/60 uppercase">Record ID</dt>
                  <dd className="mt-1 break-all font-mono text-xs text-espresso/75">
                    {selectedLead.id}
                  </dd>
                </div>
              </dl>

              {selectedLead.details && Object.keys(selectedLead.details).length > 0 && (
                <div>
                  <h3 className="text-lg text-espresso">Submission Details</h3>
                  <dl className="mt-3 divide-y divide-espresso/15 rounded-[4px] border border-espresso/15 px-4 text-sm">
                    {Object.entries(selectedLead.details).map(([key, value]) => (
                      <div key={key} className="py-3">
                        <dt className="text-xs font-bold tracking-[0.06em] text-espresso/65 uppercase">
                          {key.replace(/_/g, ' ')}
                        </dt>
                        <dd className="mt-1 break-words text-espresso">
                          {value === null || value === undefined
                            ? '-'
                            : typeof value === 'object'
                              ? JSON.stringify(value)
                              : String(value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <form onSubmit={handleSaveLead} className="space-y-4 border-t border-espresso/15 pt-5">
                <div>
                  <label
                    htmlFor="drawer-lead-status"
                    className="block text-sm font-bold text-espresso"
                  >
                    Lead status
                  </label>
                  <select
                    id="drawer-lead-status"
                    value={drawerStatus}
                    onChange={(e) => setDrawerStatus(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2 text-base font-bold text-espresso uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                  >
                    {LEAD_STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="drawer-lead-notes"
                    className="block text-sm font-bold text-espresso"
                  >
                    Internal desk notes
                  </label>
                  <textarea
                    id="drawer-lead-notes"
                    rows={4}
                    value={drawerNotes}
                    onChange={(e) => setDrawerNotes(e.target.value)}
                    placeholder="Sample dispatch date, quoted price, follow-up notes..."
                    className="mt-1.5 w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso placeholder:text-espresso/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                  />
                </div>

                {leadSaveNotice && (
                  <p role="status" className="text-sm font-bold text-espresso">
                    {leadSaveNotice}
                  </p>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSavingLead}
                    className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 disabled:opacity-60"
                  >
                    {isSavingLead ? 'Saving...' : 'Save changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedLead(null)}
                    className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 border-espresso px-5 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Lot Create / Edit Drawer */}
      {lotEditor && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-espresso/70"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLotEditor(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lot-editor-title"
            className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-cream p-6 text-espresso shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-espresso/15 pb-5">
              <div>
                <p className="text-xs font-bold tracking-[0.12em] text-espresso/70 uppercase">
                  {lotEditor.mode === 'create' ? 'New Lot Entry' : 'Edit Export Lot'}
                </p>
                <h2 id="lot-editor-title" className="mt-1 text-2xl text-espresso sm:text-3xl">
                  {lotEditor.mode === 'create' ? 'Add green coffee lot' : lotEditor.id}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close lot editor"
                onClick={() => setLotEditor(null)}
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[4px] border border-espresso/30 text-espresso hover:bg-espresso hover:text-cream"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveLot} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="lot-id" className="block text-sm font-bold text-espresso">
                    Lot ID *
                  </label>
                  <input
                    id="lot-id"
                    type="text"
                    required
                    disabled={lotEditor.mode === 'edit'}
                    value={lotEditor.id}
                    onChange={(e) =>
                      setLotEditor((prev) => (prev ? { ...prev, id: e.target.value } : null))
                    }
                    placeholder="e.g. BR-26-YIR02"
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base font-bold text-espresso disabled:opacity-65"
                  />
                </div>

                <div>
                  <label htmlFor="lot-origin" className="block text-sm font-bold text-espresso">
                    Origin *
                  </label>
                  <input
                    id="lot-origin"
                    type="text"
                    required
                    value={lotEditor.origin}
                    onChange={(e) =>
                      setLotEditor((prev) => (prev ? { ...prev, origin: e.target.value } : null))
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso"
                  />
                </div>

                <div>
                  <label htmlFor="lot-process" className="block text-sm font-bold text-espresso">
                    Process *
                  </label>
                  <input
                    id="lot-process"
                    type="text"
                    required
                    value={lotEditor.process}
                    onChange={(e) =>
                      setLotEditor((prev) => (prev ? { ...prev, process: e.target.value } : null))
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso"
                  />
                </div>

                <div>
                  <label htmlFor="lot-grade" className="block text-sm font-bold text-espresso">
                    Grade *
                  </label>
                  <input
                    id="lot-grade"
                    type="text"
                    required
                    value={lotEditor.grade}
                    onChange={(e) =>
                      setLotEditor((prev) => (prev ? { ...prev, grade: e.target.value } : null))
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso"
                  />
                </div>

                <div>
                  <label htmlFor="lot-crop-year" className="block text-sm font-bold text-espresso">
                    Crop year *
                  </label>
                  <input
                    id="lot-crop-year"
                    type="text"
                    required
                    value={lotEditor.crop_year}
                    onChange={(e) =>
                      setLotEditor((prev) =>
                        prev ? { ...prev, crop_year: e.target.value } : null
                      )
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="lot-cup-score" className="block text-sm font-bold text-espresso">
                    Cup score
                  </label>
                  <input
                    id="lot-cup-score"
                    type="text"
                    value={lotEditor.cup_score}
                    onChange={(e) =>
                      setLotEditor((prev) =>
                        prev ? { ...prev, cup_score: e.target.value } : null
                      )
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="lot-status" className="block text-sm font-bold text-espresso">
                    Availability status *
                  </label>
                  <select
                    id="lot-status"
                    value={lotEditor.status}
                    onChange={(e) =>
                      setLotEditor((prev) =>
                        prev ? { ...prev, status: e.target.value as LotStatusDb } : null
                      )
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base font-semibold text-espresso"
                  >
                    {LOT_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="lot-moq" className="block text-sm font-bold text-espresso">
                    Minimum order quantity (MOQ)
                  </label>
                  <input
                    id="lot-moq"
                    type="text"
                    value={lotEditor.moq}
                    onChange={(e) =>
                      setLotEditor((prev) => (prev ? { ...prev, moq: e.target.value } : null))
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-3 pt-1">
                    <input
                      type="checkbox"
                      checked={lotEditor.published}
                      onChange={(e) =>
                        setLotEditor((prev) =>
                          prev ? { ...prev, published: e.target.checked } : null
                        )
                      }
                      className="h-5 w-5 accent-espresso"
                    />
                    <span className="text-sm font-bold text-espresso">
                      Published on public website
                    </span>
                  </label>
                </div>
              </div>

              {lotError && (
                <p role="alert" className="text-sm font-bold text-espresso underline decoration-gold decoration-2">
                  {lotError}
                </p>
              )}

              <div className="flex flex-wrap gap-3 border-t border-espresso/15 pt-5">
                <button
                  type="submit"
                  disabled={isSavingLot}
                  className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 disabled:opacity-60"
                >
                  {isSavingLot
                    ? 'Saving lot...'
                    : lotEditor.mode === 'create'
                      ? 'Create lot'
                      : 'Save changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setLotEditor(null)}
                  className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] border-2 border-espresso px-5 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
