import React from 'react';
import { useParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useCase } from '../context/CaseContext';
import { CaseReadinessPanel } from '../components/cases/CaseReadinessPanel';
import { EmptyState } from '../components/ui/EmptyState';

export const CaseReadinessPage = () => {
  const { caseId } = useParams();
  const { cases } = useCase();
  const caseRecord = cases.find(item => item.id === caseId);
  if (!caseRecord) return <EmptyState title="CASE NOT FOUND" description="Choose a valid case to view its readiness checks." />;
  return <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6"><header className="border-b border-white/10 pb-4"><p className="font-mono text-[10px] tracking-widest text-cyan-300">DOCUMENTATION REVIEW // {caseRecord.id}</p><h1 className="mt-1 text-2xl font-bold text-white">Case Readiness</h1><p className="mt-1 text-xs text-slate-400">A checklist derived from currently saved documentation. Missing items remain open for investigator review.</p></header><CaseReadinessPanel caseRecord={caseRecord} /><section className="rounded-xl border border-amber-400/20 bg-amber-400/[.04] p-4 text-xs leading-relaxed text-amber-100"><AlertTriangle className="mr-2 inline h-4 w-4" />A high score is not an authorization to close a case. Review source records and applicable procedures before changing case status.</section></main>;
};
