import React from 'react';
import { Check } from 'lucide-react';

export const InvestigationProgressJourney = ({ caseRecord, tasks = [], interviews = [] }) => {
  if (!caseRecord) return null;
  const evidence = caseRecord.evidenceList || [];
  const stages = [
    ['Case registered', Boolean(caseRecord.createdAt || caseRecord.id)],
    ['Crime scene documented', Boolean(caseRecord.crimeScene?.name || caseRecord.crimeScene?.description)],
    ['Evidence collected', evidence.some(item => item.status === 'COLLECTED')],
    ['Evidence analyzed', evidence.some(item => item.status === 'INSPECTED' || item.analysisResults?.verified) || (caseRecord.forensics || []).some(item => item.status === 'COMPLETED')],
    ['Interviews documented', interviews.some(item => item.caseId === caseRecord.id) || (caseRecord.witnesses || []).some(item => item.interviewHistory?.length)],
    ['Investigation review', evidence.length > 0 && evidence.every(item => ['REVIEWED', 'VERIFIED'].includes(String(item.reviewStatus || '').toUpperCase()))],
    ['Report prepared', Boolean(caseRecord.report?.preparedAt || caseRecord.reportPreparedAt)],
  ];
  return <section className="cx-panel" aria-label="Investigation stage tracker"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="cx-eyebrow">RECORD-BASED MILESTONES</p><h2 className="mt-1 text-base font-semibold text-slate-100">Investigation journey</h2></div><p className="text-[10px] text-slate-500">Stages only complete from recorded case data</p></div><ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">{stages.map(([label, complete], index) => <li key={label} className={`relative rounded-xl border p-3 ${complete ? 'border-emerald-300/15 bg-emerald-300/[.035]' : 'border-white/[.07] bg-white/[.015]'}`}><div className="flex items-center gap-2"><span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] font-semibold ${complete ? 'border-emerald-300/35 bg-emerald-300/10 text-emerald-200' : 'border-white/10 text-slate-500'}`}>{complete ? <Check className="h-3.5 w-3.5" /> : String(index + 1).padStart(2, '0')}</span><span className={`text-[11px] leading-snug ${complete ? 'text-emerald-100' : 'text-slate-400'}`}>{label}</span></div></li>)}</ol></section>;
};
