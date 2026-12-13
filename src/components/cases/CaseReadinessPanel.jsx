import React from 'react';
import { AlertTriangle, CheckCircle2, ClipboardCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCase } from '../../context/CaseContext';
import { deriveCaseReadiness } from '../../utils/caseAnalysis';

export const CaseReadinessPanel = ({ caseRecord }) => {
  const { tasks, getCaseNotes, getCaseInterviews } = useCase();
  if (!caseRecord) return null;
  const readiness = deriveCaseReadiness(caseRecord, tasks, getCaseNotes(caseRecord.id), getCaseInterviews(caseRecord.id));
  return (
    <section className="rounded-2xl border border-cyan-400/15 bg-[#0a0f1d] p-5 sm:p-6" aria-label="Case readiness score">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-4 border-cyan-400/25 bg-cyan-400/5 text-xl font-bold text-cyan-200" style={{ background: `conic-gradient(#22d3ee ${readiness.score * 3.6}deg, rgba(255,255,255,.06) 0deg)` }}><span className="grid h-12 w-12 place-items-center rounded-full bg-[#0a0f1d]">{readiness.score}%</span></div>
          <div><p className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-cyan-300"><ClipboardCheck className="h-4 w-4" /> Case readiness</p><h2 className="mt-1 text-lg font-bold text-white">{readiness.completed.length} of {readiness.total} documentation checks complete</h2><p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">Calculated from the current saved case records. This score is a review aid and never changes case status or declares a case ready automatically.</p></div>
        </div>
        <Link to={`/cases/${caseRecord.id}/report`} className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-white/10 px-3 py-2 text-xs text-cyan-200 hover:border-cyan-400/40">Review case report <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {readiness.completed.slice(0, 6).map(label => <p key={label} className="flex items-center gap-2 rounded-lg bg-emerald-500/[.04] px-3 py-2 text-xs text-emerald-200"><CheckCircle2 className="h-3.5 w-3.5 shrink-0" />{label}</p>)}
        {readiness.missing.slice(0, 6).map(label => <p key={label} className="flex items-center gap-2 rounded-lg bg-amber-500/[.04] px-3 py-2 text-xs text-amber-100"><AlertTriangle className="h-3.5 w-3.5 shrink-0" />{label}</p>)}
      </div>
      {readiness.missing.length > 0 && <p className="mt-4 text-[11px] text-slate-500">Suggested next step: {readiness.missing[0].replace(/^./, letter => letter.toLowerCase())}. Confirm details against source records before recording them.</p>}
    </section>
  );
};
