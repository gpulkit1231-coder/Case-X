import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPinned, List, Search, ShieldAlert } from 'lucide-react';
import { useCase } from '../context/CaseContext';
import { EmptyState } from '../components/ui/EmptyState';

export const InvestigationMapPage = () => {
  const { cases } = useCase();
  const [query, setQuery] = useState('');
  const [caseFilter, setCaseFilter] = useState('ALL');
  const locations = useMemo(() => cases.flatMap(caseRecord => {
    const entries = [
      { label: 'Case location', value: caseRecord.location },
      { label: 'Crime scene', value: caseRecord.crimeScene?.name || caseRecord.crimeScene?.location },
      ...(caseRecord.timeline || []).map(event => ({ label: 'Timeline event', value: event.location, detail: event.title })),
      ...(caseRecord.evidenceList || []).map(item => ({ label: 'Evidence collection', value: item.locationFound, detail: item.code || item.title })),
    ];
    return entries.filter(item => item.value?.trim()).map((item, index) => ({ ...item, caseId: caseRecord.id, caseTitle: caseRecord.title, id: `${caseRecord.id}-${item.label}-${index}` }));
  }).filter(item => (caseFilter === 'ALL' || item.caseId === caseFilter) && `${item.value} ${item.caseId} ${item.detail || ''}`.toLowerCase().includes(query.toLowerCase())), [cases, query, caseFilter]);
  return <main className="cx-page-shell"><header className="cx-page-header"><div><p className="cx-eyebrow"><MapPinned className="mr-1 inline h-3.5 w-3.5" /> LOCATION REGISTER · SOURCE-RECORDED ONLY</p><h1 className="cx-page-title">Investigation map</h1><p className="cx-page-description">Review locations recorded in case files. Coordinates and map tiles are not configured, so this page does not place records on a guessed map.</p></div><div className="flex items-center gap-2 rounded-lg border border-amber-300/15 bg-amber-300/[.035] px-3 py-2 text-[10px] text-amber-100/80"><ShieldAlert className="h-4 w-4 shrink-0 text-amber-200" />Protect sensitive location details</div></header>
    <section className="cx-panel"><div className="mb-4 flex flex-col gap-3 sm:flex-row"><label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input className="cx-input pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search saved locations or case records" /></label><select className="cx-input sm:w-72" value={caseFilter} onChange={event => setCaseFilter(event.target.value)} aria-label="Filter location register by case"><option value="ALL">All cases</option>{cases.map(item => <option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}</select></div><div className="mb-3 flex items-center gap-2 rounded-lg border border-white/[.07] bg-black/10 px-3 py-2 text-[11px] text-slate-400"><List className="h-4 w-4 text-cyan-200" />Location list fallback · no map provider configured</div>{locations.length ? <div className="grid gap-2 md:grid-cols-2">{locations.map(item => <article key={item.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/[.07] bg-white/[.015] p-3"><div className="flex min-w-0 gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-cyan-300/15 bg-cyan-300/[.04] text-cyan-200"><MapPinned className="h-4 w-4" /></span><div className="min-w-0"><p className="truncate text-xs font-medium text-slate-200">{item.value}</p><p className="mt-1 text-[10px] text-slate-500">{item.label}{item.detail ? ` · ${item.detail}` : ''}</p></div></div><Link className="shrink-0 font-mono text-[10px] text-cyan-200 hover:text-white" to={`/cases/${encodeURIComponent(item.caseId)}`}>{item.caseId}</Link></article>)}</div> : <EmptyState icon={<MapPinned className="h-7 w-7 text-slate-500" />} title="NO LOCATIONS RECORDED" description="Add a location to a case, timeline event, or evidence record to see it in this register." />}</section>
  </main>;
};
