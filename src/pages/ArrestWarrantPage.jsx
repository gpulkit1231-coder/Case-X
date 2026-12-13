import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { useCase } from '../context/CaseContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Gavel, ShieldCheck, CheckCircle2, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
export const ArrestWarrantPage = () => {
    const { selectedCase, issueArrestWarrant, resetCase, showToast } = useCase();
    const { user } = useAuth();
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [selectedSuspectId, setSelectedSuspectId] = useState(() => {
        return selectedCase?.warrantData.primeSuspectId || selectedCase?.suspects[0]?.id || '';
    });
    const [probableCause, setProbableCause] = useState(() => {
        return (selectedCase?.warrantData.probableCauseSummary ||
            'Physical evidence recovered at the crime scene directly matches the suspect’s DNA and biometric markers. Alibi verification revealed substantial chronological contradictions.');
    });
    if (!selectedCase) {
        return _jsx("div", { className: "p-8 text-center font-mono text-cyan-400", children: "NO CASE SELECTED" });
    }
    const { warrantData, suspects, evidenceList, timeline } = selectedCase;
    const collectedEvidenceCount = evidenceList.filter((e) => e.status === 'COLLECTED').length;
    const isEvidenceCriteriaMet = collectedEvidenceCount >= 2;
    const isTimelineCriteriaMet = timeline.length >= 3;
    const isSuspectCriteriaMet = Boolean(selectedSuspectId);
    const canIssue = isEvidenceCriteriaMet &&
        isTimelineCriteriaMet &&
        isSuspectCriteriaMet &&
        !warrantData.warrantIssued;
    const handleIssueWarrant = () => {
        if (!canIssue)
            return;
        issueArrestWarrant(selectedSuspectId, probableCause);
        // Launch celebratory confetti
        confetti({
            particleCount: 120,
            spread: 70,
            origin: { y: 0.6 }
        });
        showToast('FEDERAL ARREST WARRANT ISSUED // CASE MARKED SOLVED');
    };
    const primeSuspect = suspects.find((s) => s.id === (warrantData.primeSuspectId || selectedSuspectId));
    return (_jsxs("div", { className: "max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-cyan-500/20", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsx("span", { className: "w-2 h-2 rounded-full bg-amber-400" }), _jsxs("span", { className: "text-xs font-mono text-amber-400 uppercase tracking-widest font-bold", children: ["JUDICIAL FILING & PROBABLE CAUSE // #", selectedCase.id] })] }), _jsx("h1", { className: "text-2xl sm:text-3xl font-bold font-hud text-white", children: "ARREST WARRANT & CASE CONCLUSION" }), _jsx("p", { className: "text-xs font-mono text-slate-400 mt-0.5", children: "Compile affidavits, verify evidence thresholds, and execute formal judicial warrant." })] }), _jsx(Badge, { variant: warrantData.warrantIssued ? 'emerald' : 'amber', size: "md", dot: true, children: warrantData.warrantIssued ? 'WARRANT EXECUTED • SOLVED' : 'AWAITING JUDICIAL FILING' })] }), warrantData.warrantIssued ? (_jsxs("div", { className: "p-8 rounded-2xl bg-[#090d16] border-2 border-emerald-500/60 shadow-[0_0_50px_rgba(16,185,129,0.25)] relative overflow-hidden font-mono space-y-6", children: [_jsx("div", { className: "absolute right-6 top-6 opacity-10 pointer-events-none", children: _jsx(ShieldCheck, { className: "w-48 h-48 text-emerald-400" }) }), _jsxs("div", { className: "flex items-center justify-between border-b border-emerald-500/30 pb-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "p-3 rounded-xl bg-emerald-950/80 border border-emerald-400 text-emerald-300", children: _jsx(Gavel, { className: "w-6 h-6" }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-bold font-hud text-white", children: "JUDICIAL WARRANT FOR ARREST" }), _jsxs("span", { className: "text-xs text-emerald-400", children: ["WARRANT REF: #", warrantData.warrantNumber, " \u2022 FILED ", warrantData.issuedDate] })] })] }), _jsx("span", { className: "px-3 py-1 rounded bg-emerald-950 border border-emerald-400 text-emerald-300 text-xs font-bold", children: "AUTHORIZED" })] }), _jsxs("div", { className: "p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-4", children: [primeSuspect && (_jsx("img", { src: primeSuspect.avatar, alt: primeSuspect.name, referrerPolicy: "no-referrer", className: "w-16 h-16 rounded-xl object-cover border-2 border-emerald-400" })), _jsxs("div", { children: [_jsx("span", { className: "text-[10px] text-slate-400 uppercase block", children: "SUBJECT OF WARRANT:" }), _jsx("h4", { className: "text-xl font-bold font-hud text-white", children: primeSuspect?.name }), _jsxs("p", { className: "text-xs text-cyan-400", children: [primeSuspect?.occupation, " \u2022 Threat Index: ", primeSuspect?.threatScore, "/100"] })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("span", { className: "text-xs text-emerald-400 font-bold uppercase block", children: "SWORN PROBABLE CAUSE AFFIDAVIT:" }), _jsxs("p", { className: "text-xs sm:text-sm text-slate-200 p-4 rounded-xl bg-slate-950 border border-slate-800 leading-relaxed", children: ["\"", warrantData.probableCauseSummary, "\""] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800 text-xs", children: [_jsxs("div", { className: "p-3 rounded-lg bg-slate-950/60 border border-slate-800", children: [_jsx("span", { className: "text-slate-500 uppercase block text-[10px]", children: "AFFIANT INVESTIGATOR:" }), _jsx("span", { className: "text-white font-bold", children: user?.name || selectedCase.leadInvestigator }), _jsxs("span", { className: "text-cyan-400 block text-[10px]", children: ["Badge #", user?.badgeNumber || 'DET-7091'] })] }), _jsxs("div", { className: "p-3 rounded-lg bg-slate-950/60 border border-slate-800", children: [_jsx("span", { className: "text-slate-500 uppercase block text-[10px]", children: "PRESIDING MAGISTRATE:" }), _jsx("span", { className: "text-emerald-400 font-bold", children: warrantData.judgeName }), _jsx("span", { className: "text-slate-400 block text-[10px]", children: "High Forensic Judiciary Court" })] })] }), _jsxs("div", { className: "pt-4 border-t border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800", children: [_jsxs("div", { children: [_jsxs("span", { className: "text-white font-bold block flex items-center gap-2", children: [_jsx(RotateCcw, { className: "w-4 h-4 text-cyan-400" }), "Replay / Reset This Case"] }), _jsx("span", { className: "text-slate-400 text-[11px]", children: "Clear warrant status, reset evidence collection, and start this investigation fresh from zero." })] }), showResetConfirm ? (_jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [_jsx(Button, { variant: "primary", size: "sm", onClick: () => {
                                            resetCase(selectedCase.id);
                                            setShowResetConfirm(false);
                                        }, className: "bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]", children: "CONFIRM RESET" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setShowResetConfirm(false), children: "CANCEL" })] })) : (_jsx(Button, { variant: "secondary", size: "sm", onClick: () => setShowResetConfirm(true), icon: _jsx(RotateCcw, { className: "w-3.5 h-3.5 text-cyan-400" }), className: "shrink-0", children: "RESET CASE PROGRESS" }))] })] })) : (
            /* Warrant Drafting & Criteria Checklist */
            _jsxs("div", { className: "space-y-6 font-mono text-xs", children: [_jsxs("div", { className: "p-5 rounded-xl bg-[#090d16] border border-slate-800 space-y-3", children: [_jsx("h3", { className: "text-xs font-bold text-cyan-400 uppercase tracking-wider", children: "MANDATORY PROSECUTORIAL CRITERIA:" }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [_jsxs("div", { className: `p-3 rounded-lg border flex items-center gap-2.5 ${isEvidenceCriteriaMet
                                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                                            : 'bg-slate-950 border-slate-800 text-slate-400'}`, children: [_jsx(CheckCircle2, { className: "w-4 h-4 shrink-0" }), _jsxs("span", { children: ["Min 2 Secured Evidence (", collectedEvidenceCount, " Collected)"] })] }), _jsxs("div", { className: `p-3 rounded-lg border flex items-center gap-2.5 ${isTimelineCriteriaMet
                                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                                            : 'bg-slate-950 border-slate-800 text-slate-400'}`, children: [_jsx(CheckCircle2, { className: "w-4 h-4 shrink-0" }), _jsxs("span", { children: ["Timeline Chronology (", timeline.length, " Events)"] })] }), _jsxs("div", { className: `p-3 rounded-lg border flex items-center gap-2.5 ${isSuspectCriteriaMet
                                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                                            : 'bg-slate-950 border-slate-800 text-slate-400'}`, children: [_jsx(CheckCircle2, { className: "w-4 h-4 shrink-0" }), _jsx("span", { children: "Prime Suspect Designated" })] })] })] }), _jsxs("div", { className: "p-6 rounded-2xl bg-[#090d16] border border-cyan-500/30 space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "text-cyan-400 uppercase font-bold block mb-1", children: "DESIGNATE PRIME PERPETRATOR:" }), _jsx("select", { value: selectedSuspectId, onChange: (e) => setSelectedSuspectId(e.target.value), className: "w-full p-3 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:border-cyan-400 cursor-pointer", children: suspects.map((s) => (_jsxs("option", { value: s.id, children: [s.name, " (", s.occupation, ") \u2014 Risk: ", s.riskLevel, " \u2022 DNA: ", s.dnaMatchRate, "%"] }, s.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "text-cyan-400 uppercase font-bold block mb-1", children: "PROBABLE CAUSE JUDICIAL AFFIDAVIT:" }), _jsx("textarea", { value: probableCause, onChange: (e) => setProbableCause(e.target.value), rows: 4, className: "w-full p-3 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:border-cyan-400" })] }), _jsx("div", { className: "pt-4 border-t border-slate-800 flex justify-end", children: _jsx(Button, { variant: "primary", size: "lg", onClick: handleIssueWarrant, disabled: !canIssue, icon: _jsx(Gavel, { className: "w-5 h-5" }), className: "shadow-[0_0_25px_rgba(6,182,212,0.4)]", children: "EXECUTE FORMAL ARREST WARRANT" }) })] })] }))] }));
};
