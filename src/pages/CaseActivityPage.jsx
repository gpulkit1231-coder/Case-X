import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Activity, ArrowUpRight } from 'lucide-react';
import { useCase } from '../context/CaseContext';
import { EmptyState } from '../components/ui/EmptyState';

export const CaseActivityPage = () => {
  const { caseId } = useParams();
  const { cases, getCaseActivities } = useCase();
  const caseRecord = cases.find(item => item.id === caseId);
  const items = getCaseActivities(caseId);
  if (!caseRecord) return <main className="cx-page-shell"><EmptyState icon={<Activity className="h-8 w-8 text-slate-500" />} title="CASE NOT FOUND" description="The requested case is not available in the current shared case file." /></main>;
  return <main className="cx-page-shell"><header className="cx-page-header"><div><p className="cx-eyebrow">CASE HISTORY · {caseRecord.id}</p><h1 className="cx-page-title">Activity stream</h1><p className="cx-page-description">Saved changes and investigation actions recorded for this case.</p></div><Link className="cx-secondary-button" to={`/cases/${encodeURIComponent(caseRecord.id)}`}>OPEN CASE <ArrowUpRight className="h-3.5 w-3.5" /></Link></header><section className="cx-panel">{items.length ? <ol className="divide-y divide-white/[.07]">{items.map(item => <li key={item.id} className="flex flex-col gap-2 py-3 first:pt-0 sm:flex-row sm:items-start sm:justify-between"><div className="flex min-w-0 gap-3"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-cyan-300/15 bg-cyan-300/[.04] text-cyan-200"><Activity className="h-4 w-4" /></span><div><p className="text-xs leading-relaxed text-slate-200">{item.description || item.actionType}</p><p className="mt-1 font-mono text-[9px] tracking-wide text-slate-500">{item.actionType}{item.relatedRecordId ? ` · ${item.relatedRecordId}` : ''}</p></div></div><time className="shrink-0 text-[10px] text-slate-500">{item.timestamp || item.createdAt || 'Date not recorded'}</time></li>)}</ol> : <EmptyState icon={<Activity className="h-8 w-8 text-slate-500" />} title="NO ACTIVITY RECORDED" description="New changes to this case will appear here when recorded." />}</section></main>;
};
