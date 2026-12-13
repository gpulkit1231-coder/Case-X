import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, FileSearch, ShieldAlert } from 'lucide-react';
import { useCase } from '../context/CaseContext';
import { detectEvidenceConflicts } from '../utils/caseAnalysis';
import { EmptyState } from '../components/ui/EmptyState';

export const EvidenceConflictsPage = () => {
  const { cases, selectedCase } = useCase();
  const [priority, setPriority] = useState('ALL');
  const allWarnings = useMemo(() => detectEvidenceConflicts(cases), [cases]);
  const current = selectedCase ? allWarnings.filter(item => item.caseId === selectedCase.id) : allWarnings;
  const visible = current.filter(item => priority === 'ALL' || item.priority === priority);
  const count = value => current.filter(item => item.priority === value).length;
  return <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
    <header className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-mono text-[10px] tracking-widest text-amber-300">DOCUMENTATION QUALITY REVIEW</p><h1 className="mt-1 text-2xl font-bold text-white">Evidence Conflict Detector</h1><p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">Rule-based checks flag missing or inconsistent documentation. A warning is not proof of tampering, fraud, or wrongdoing.</p></div><select value={priority} onChange={event => setPriority(event.target.value)} className="rounded-lg border border-white/10 bg-[#0a0f1d] px-3 py-2 text-xs text-white" aria-label="Filter warnings by priority"><option value="ALL">All priority levels</option><option value="HIGH">High priority</option><option value="MEDIUM">Medium priority</option><option value="LOW">Low priority</option></select></header>
    <div className="grid grid-cols-3 gap-3">{[['HIGH', count('HIGH'), 'border-rose-400/15 text-rose-300'], ['MEDIUM', count('MEDIUM'), 'border-amber-400/15 text-amber-300'], ['LOW', count('LOW'), 'border-cyan-400/15 text-cyan-300']].map(([label, value, color]) => <div key={label} className={`rounded-xl border ${color.split(' ')[0]} bg-[#0a0f1d] p-4`}><p className={`text-[10px] font-mono tracking-widest ${color.split(' ')[1]}`}>{label} WARNINGS</p><strong className="mt-1 block text-2xl text-white">{value}</strong></div>)}</div>
    {visible.length ? <div className="space-y-3">{visible.map(item => <article key={item.id} className="rounded-xl border border-white/10 bg-[#0a0f1d] p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="flex gap-3"><AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${item.priority === 'HIGH' ? 'text-rose-300' : item.priority === 'MEDIUM' ? 'text-amber-300' : 'text-cyan-300'}`} /><div><p className="text-sm font-semibold text-white">{item.title}</p><p className="mt-1 text-xs leading-relaxed text-slate-300">{item.reason}</p><p className="mt-2 text-xs text-slate-400"><strong className="text-cyan-200">Suggested action:</strong> {item.action}</p></div></div><Link to={`/cases/${item.caseId}/evidence/${item.evidenceId}`} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-mono text-cyan-200 hover:border-cyan-400/30"><FileSearch className="h-3.5 w-3.5" /> {item.caseId} · OPEN</Link></div><p className="mt-3 text-[9px] font-mono tracking-widest text-slate-500">{item.priority} · DOCUMENTATION REVIEW ONLY</p></article>)}</div> : <EmptyState icon={<ShieldAlert className="h-8 w-8 text-emerald-300" />} title="NO WARNINGS IN THIS FILTER" description="No evidence documentation warnings match the selected case and priority." />}
  </main>;
};
