import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, ChevronDown, ExternalLink, MessageCircle, Plus, Send, ShieldCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCase } from '../../context/CaseContext';

const starters = ['How do I create a case?', 'Show my active investigations.', 'How do I review evidence?', 'Explain chain of custody.', 'What tasks are overdue?', 'How do I generate a report?'];
const timestamp = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const FloatingAssistant = () => {
  const navigate = useNavigate();
  const { selectedCase, tasks, cases } = useCase();
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const scrollRef = useRef(null);
  const context = useMemo(() => {
    if (!selectedCase) return null;
    const evidence = selectedCase.evidenceList || [];
    const suspects = selectedCase.suspects || [];
    const witnesses = selectedCase.witnesses || [];
    const timeline = selectedCase.timeline || [];
    const caseTasks = tasks.filter(task => task.caseId === selectedCase.id);
    return {
      evidence, suspects, witnesses, timeline, caseTasks,
      pendingEvidence: evidence.filter(item => !['REVIEWED', 'VERIFIED'].includes(String(item.reviewStatus || '').toUpperCase())),
      openTasks: caseTasks.filter(item => !['COMPLETED', 'CANCELLED'].includes(String(item.status || '').toUpperCase())),
      unverifiedWitnesses: witnesses.filter(person => String(person.verificationStatus || '').toUpperCase() !== 'VERIFIED'),
      missingCustody: evidence.filter(item => !(item.custodyHistory?.length || item.chainOfCustody?.length)),
    };
  }, [selectedCase, tasks]);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, typing, isOpen]);

  const answerFor = question => {
    const q = question.toLowerCase();
    if (/create (a )?case|new case/.test(q)) return { text: 'Open the case archive and choose Create Case. The shared case form validates the required details before saving the new record.', link: '/cases/new', label: 'Create a case' };
    if (/active investigations|show.*active cases/.test(q)) {
      const active = cases.filter(item => ['ACTIVE', 'UNDER INVESTIGATION'].includes(String(item.status || '').toUpperCase()));
      return { text: `${active.length} active or under-investigation case(s) are currently recorded${active.length ? `: ${active.slice(0, 4).map(item => `${item.id} — ${item.title}`).join('; ')}` : ''}.`, link: '/cases', label: 'Open case archive' };
    }
    if (/verify evidence|review evidence|evidence.*review/.test(q)) return { text: 'Open Evidence Review to mark the documentation review status. That action records review completion only; it does not authenticate an exhibit or create a laboratory result.', link: '/evidence/review', label: 'Open evidence review' };
    if (/chain of custody|custody/.test(q)) return { text: 'Chain of custody should contain source-backed transfer details, including who released and received the item and when. CaseX displays saved entries and does not fill missing transfers by inference.', link: selectedCase ? `/cases/${selectedCase.id}/evidence` : '/evidence', label: 'Review custody records' };
    if (/overdue/.test(q)) {
      const overdue = tasks.filter(task => task.status !== 'COMPLETED' && task.dueDate && Date.parse(task.dueDate) < Date.now());
      return { text: `${overdue.length} open task(s) have a due date earlier than today${overdue.length ? `: ${overdue.slice(0, 4).map(task => task.title).join('; ')}` : ''}.`, link: '/tasks', label: 'Open task board' };
    }
    if (/generate.*report|case report|print.*report/.test(q)) return { text: 'Open the selected case report to review sections generated from saved case records, then use the print dialog to save as PDF. Review the draft before distribution.', link: selectedCase ? `/cases/${selectedCase.id}/report` : '/reports', label: 'Open case report' };
    if (!context || !selectedCase) return { text: 'Choose a case in the top bar to get an overview from its saved records.', link: '/cases', label: 'Open cases' };
    if (/what (should|can) i do next|next step|recommend|suggest/.test(q)) {
      const next = context.pendingEvidence.length ? { text: 'Review the pending evidence entries and compare them with their source documents.', link: `/cases/${selectedCase.id}/evidence`, label: 'Review evidence' }
        : context.openTasks.length ? { text: `Continue the next open task: ${context.openTasks[0].title}.`, link: `/cases/${selectedCase.id}/tasks`, label: 'Open task board' }
          : context.unverifiedWitnesses.length ? { text: `${context.unverifiedWitnesses.length} witness profile(s) still need verification. Check the recorded statement and interview history.`, link: `/cases/${selectedCase.id}/witnesses`, label: 'Review witnesses' }
            : { text: 'Review the readiness checklist and report for this case. The checklist does not change case status automatically.', link: `/cases/${selectedCase.id}/readiness`, label: 'Review readiness' };
      return next;
    }
    if (/review|pending|evidence|exhibit/.test(q)) {
      const names = context.pendingEvidence.slice(0, 3).map(item => item.code || item.title).filter(Boolean);
      return { text: `${context.pendingEvidence.length} of ${context.evidence.length} evidence items are awaiting review${names.length ? ` (${names.join(', ')})` : ''}. Check each record’s source, collection details, and custody history.`, link: `/cases/${selectedCase.id}/evidence`, label: 'Open evidence locker' };
    }
    if (/timeline|event|sequence/.test(q)) {
      const recent = context.timeline.slice(-3).map(event => event.title).filter(Boolean);
      return { text: `${context.timeline.length} timeline entries are recorded for ${selectedCase.caseNumber || selectedCase.id}${recent.length ? `. Recent entries: ${recent.join('; ')}` : ''}. Confirm dates and times against the original sources.`, link: `/cases/${selectedCase.id}/timeline`, label: 'Open timeline' };
    }
    if (/suspect|person of interest/.test(q)) return { text: `${context.suspects.length} person profile(s) are associated with this case. A recorded status is not a finding of guilt.`, link: `/cases/${selectedCase.id}/suspects`, label: 'Open suspect profiles' };
    if (/witness|interview|statement/.test(q)) return { text: `${context.witnesses.length} witness profile(s) and ${context.unverifiedWitnesses.length} unverified witness record(s) are linked to this case.`, link: `/cases/${selectedCase.id}/witnesses`, label: 'Open witness records' };
    if (/task|progress|deadline/.test(q)) {
      const completed = context.caseTasks.filter(task => task.status === 'COMPLETED').length;
      return { text: `${selectedCase.progress || 0}% recorded case progress. ${completed} of ${context.caseTasks.length} tasks are complete; ${context.openTasks.length} remain open.`, link: `/cases/${selectedCase.id}/tasks`, label: 'Open tasks' };
    }
    if (/custody|transfer/.test(q)) return { text: `${context.missingCustody.length} of ${context.evidence.length} evidence items have no linked custody entry. Check the source log and add documented transfers; do not infer missing events.`, link: `/cases/${selectedCase.id}/evidence`, label: 'Review custody records' };
    if (/hash|sha.?256|forensic lab/.test(q)) return { text: 'The Forensics Lab can calculate actual SHA-256 digests locally in this browser and compare two selected files. Matching digests mean the compared file contents match; they do not prove the full chain of custody.', link: `/cases/${selectedCase.id}/forensics`, label: 'Open Forensics Lab' };
    if (/report|print|pdf/.test(q)) return { text: 'The case report is assembled from the selected case records and can be reviewed and printed using the browser print dialog. Missing information is not filled in automatically.', link: `/cases/${selectedCase.id}/report`, label: 'Open case report' };
    if (/board|blackboard|clue/.test(q)) return { text: 'The detective board displays case-linked records and fictional starter prompts. Add links only when a relationship is supported by a recorded source.', link: `/cases/${selectedCase.id}/detective-board`, label: 'Open detective board' };
    if (/cctv|camera|footage|video/.test(q)) return { text: 'The CCTV page lists camera metadata and supports browser-playable footage when a valid source URL is provided. Seed camera records are labelled as fictional demo data; they are not live surveillance.', link: `/cases/${selectedCase.id}/cctv`, label: 'Open CCTV page' };
    if (/note|hypothesis/.test(q)) return { text: 'Investigation notes are case-linked. Keep observations, hypotheses, and verified facts clearly separated and cite the source record.', link: `/cases/${selectedCase.id}/notes`, label: 'Open investigation notes' };
    if (/validation|error|invalid|required|form/.test(q)) return { text: 'Correct the field shown with an inline error, keep the rest of your entered data, then submit again. CaseX checks required values, IDs, dates, and file limits before saving.', link: `/cases/${selectedCase.id}`, label: 'Open selected case' };
    if (/help|module|how do|faq/.test(q)) return { text: 'CaseX includes a case archive, evidence locker, suspects, witnesses, tasks, timeline, notes, CCTV, Forensics Lab, detective board, reports, calendar, and rule-based insights. Use the related links in the navigation or ask about one module by name.', link: '/help', label: 'Open Help Center' };
    if (/architecture|viva|system health/.test(q)) return { text: 'CaseX uses protected routes, shared Context state, browser persistence, and the existing Email OTP session. The relationship map shows the live database key structure.', link: '/database-design/relationships', label: 'Open relationship mapping' };
    return { text: `${selectedCase.title}: ${selectedCase.shortDescription || selectedCase.description || 'No summary is recorded.'} The saved file contains ${context.evidence.length} evidence items, ${context.suspects.length} person profiles, ${context.witnesses.length} witnesses, ${context.timeline.length} timeline entries, and ${context.openTasks.length} open tasks. Sample entries may be fictional.`, link: `/cases/${selectedCase.id}`, label: 'Open case file' };
  };

  const sendMessage = value => {
    const question = String(value || draft).trim();
    if (!question || typing) return;
    setMessages(current => [...current, { id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-u`, role: 'user', text: question, time: timestamp() }]);
    setDraft(''); setTyping(true);
    const answer = answerFor(question);
    window.setTimeout(() => {
      setMessages(current => [...current, { id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-a`, role: 'assistant', ...answer, time: timestamp() }]);
      setTyping(false);
    }, 300);
  };

  return <div className="fixed bottom-4 right-4 z-[80] sm:bottom-5 sm:right-5">
    <section className={`fixed bottom-20 right-2 top-3 z-[81] flex w-[min(25rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#080d17] shadow-[0_20px_70px_rgba(0,0,0,.7)] transition duration-300 sm:bottom-20 sm:right-5 sm:top-auto sm:h-[min(72vh,38rem)] ${isOpen ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-[110%] opacity-0'}`} aria-label="CASEX Assistant" aria-hidden={!isOpen} inert={!isOpen}>
      <header className="flex items-center justify-between border-b border-white/10 bg-cyan-950/20 px-4 py-3"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300"><Bot className="h-5 w-5" /></span><div><p className="text-sm font-bold text-white">CASEX Assistant</p><p className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> LOCAL CASE GUIDE</p></div></div><div className="flex gap-1"><button type="button" onClick={() => setMessages([])} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Clear conversation"><Plus className="h-4 w-4" /></button><button type="button" onClick={() => setIsOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Minimize assistant"><ChevronDown className="h-4 w-4" /></button><button type="button" onClick={() => setIsOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Close assistant"><X className="h-4 w-4" /></button></div></header>
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3 sm:p-4" aria-live="polite">
        <div className="flex gap-2 rounded-xl border border-white/10 bg-white/[.03] p-3 text-xs leading-relaxed text-slate-300"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" /><span>Answers use the selected case’s current records and local rules. Demo records are fictional. This assistant does not call an external AI service, make findings, or reveal private authentication data.</span></div>
        {!messages.length && <div className="space-y-2 pt-2"><div className="rounded-xl border border-cyan-400/15 bg-cyan-400/[.04] p-3 text-xs leading-relaxed text-slate-200">Welcome. I can explain CaseX modules, summarize this case, find open review items, and link you to a related view.</div><p className="text-xs text-slate-400">{selectedCase ? `Current case: ${selectedCase.caseNumber || selectedCase.id}` : 'Select a case to begin.'}</p>{starters.map(item => <button key={item} type="button" onClick={() => sendMessage(item)} className="block w-full rounded-lg border border-cyan-400/15 bg-cyan-400/[.04] px-3 py-2 text-left text-xs text-cyan-100 hover:border-cyan-300/40">{item}</button>)}</div>}
        {messages.map(message => <div key={message.id} className={`max-w-[94%] rounded-xl px-3 py-2.5 text-xs leading-relaxed ${message.role === 'user' ? 'ml-auto bg-cyan-500/15 text-cyan-50' : 'border border-white/10 bg-white/[.04] text-slate-200'}`}><p>{message.text}</p><p className="mt-1 text-right text-[9px] text-slate-500">{message.time}</p>{message.link && <button type="button" onClick={() => { navigate(message.link); setIsOpen(false); }} className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300 hover:text-white">{message.label || 'Open related view'} <ExternalLink className="h-3 w-3" /></button>}</div>)}
        {typing && <div className="w-fit rounded-xl border border-white/10 bg-white/[.04] px-3 py-2 text-xs text-slate-400">Preparing a local answer<span className="animate-pulse"> …</span></div>}
      </div>
      <form onSubmit={event => { event.preventDefault(); sendMessage(); }} className="flex items-center gap-2 border-t border-white/10 p-3"><input value={draft} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} onChange={event => setDraft(event.target.value)} placeholder="Ask about this case…" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50" aria-label="Message CASEX Assistant" /><button type="submit" disabled={!draft.trim() || typing} className="rounded-xl bg-cyan-400 p-2.5 text-slate-950 hover:bg-cyan-300 disabled:opacity-40" aria-label="Send message"><Send className="h-4 w-4" /></button></form>
    </section>
    <button type="button" onClick={() => setIsOpen(value => !value)} className="cx-assistant-launch relative ml-auto flex items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-300 px-4 py-3 text-xs font-semibold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-cyan-200" aria-label={isOpen ? 'Minimize CASEX Assistant' : 'Open CASEX Assistant'} title="Open CASEX Assistant" aria-expanded={isOpen}><MessageCircle className="h-4 w-4" /> CASEX ASSISTANT</button>
  </div>;
};
