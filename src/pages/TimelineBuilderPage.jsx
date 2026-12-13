import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { useCase } from '../context/CaseContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ProgressBar } from '../components/common/ProgressBar';
import { Clock, ArrowUp, ArrowDown, Flag, Plus, Trash2, CheckCircle2, AlertTriangle, MapPin, User, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
export const TimelineBuilderPage = () => {
    const { selectedCase, reorderTimeline, toggleFlagTimelineEvent, addTimelineEvent, deleteTimelineEvent, showToast } = useCase();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [time, setTime] = useState('');
    const [title, setTitle] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const [actor, setActor] = useState('');
    const [evidenceCode, setEvidenceCode] = useState('');
    const [verificationResult, setVerificationResult] = useState(null);
    if (!selectedCase) {
        return _jsx("div", { className: "p-8 text-center font-mono text-cyan-400", children: "NO CASE SELECTED" });
    }
    const { timeline } = selectedCase;
    const handleMoveUp = (index) => {
        if (index > 0)
            reorderTimeline(index, index - 1);
    };
    const handleMoveDown = (index) => {
        if (index < timeline.length - 1)
            reorderTimeline(index, index + 1);
    };
    const handleCreateEvent = (e) => {
        e.preventDefault();
        if (!time || !title)
            return;
        addTimelineEvent({
            time,
            title,
            location: location || 'Crime Scene Perimeter',
            description,
            actor: actor || 'Unknown Subject',
            evidenceCode: evidenceCode || undefined,
            confidence: 90
        });
        setIsAddModalOpen(false);
        setTime('');
        setTitle('');
        setLocation('');
        setDescription('');
        setActor('');
        setEvidenceCode('');
    };
    const handleVerifyTimeline = () => {
        const flaggedCount = timeline.filter((e) => e.flaggedInconsistency).length;
        const total = timeline.length;
        const score = Math.max(20, Math.round(((total - flaggedCount) / (total || 1)) * 100));
        let msg = '';
        if (flaggedCount === 0) {
            msg = 'All sequenced timeline events conform to physical and biometric timestamps without chronological contradiction.';
        }
        else {
            msg = `Detected ${flaggedCount} temporal contradiction(s) requiring investigative cross-examination.`;
        }
        setVerificationResult({
            score,
            message: msg,
            inconsistencies: flaggedCount
        });
        showToast(`Timeline Verification Complete: Coherence Rating ${score}%`);
    };
    return (_jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-cyan-500/20", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsx("span", { className: "w-2 h-2 rounded-full bg-emerald-400" }), _jsxs("span", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold", children: ["TEMPORAL CHRONOLOGY // #", selectedCase.id] })] }), _jsx("h1", { className: "text-2xl sm:text-3xl font-bold font-hud text-white", children: "TIMELINE BUILDER & RECONSTRUCTION" }), _jsx("p", { className: "text-xs font-mono text-slate-400 mt-0.5", children: "Sequence timestamps, identify alibi discrepancies, and test causal event logic." })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: handleVerifyTimeline, icon: _jsx(ShieldCheck, { className: "w-4 h-4 text-cyan-400" }), children: "VERIFY TIMELINE" }), _jsx(Button, { variant: "primary", size: "sm", onClick: () => setIsAddModalOpen(true), icon: _jsx(Plus, { className: "w-4 h-4" }), children: "LOG EVENT" })] })] }), verificationResult && (_jsxs("div", { className: "p-4 rounded-xl bg-slate-950/90 border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.15)] flex flex-col md:flex-row items-center justify-between gap-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: `p-2.5 rounded-xl border ${verificationResult.inconsistencies === 0
                                    ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300'
                                    : 'bg-amber-950/80 border-amber-400 text-amber-300'}`, children: verificationResult.inconsistencies === 0 ? (_jsx(CheckCircle2, { className: "w-6 h-6" })) : (_jsx(AlertTriangle, { className: "w-6 h-6" })) }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-xs font-mono font-bold text-white uppercase", children: "TIMELINE COHERENCE:" }), _jsxs("span", { className: "text-sm font-hud font-bold text-cyan-400", children: [verificationResult.score, "%"] })] }), _jsx("p", { className: "text-xs font-mono text-slate-300 mt-0.5", children: verificationResult.message })] })] }), _jsx("div", { className: "w-full md:w-48 shrink-0", children: _jsx(ProgressBar, { value: verificationResult.score, size: "sm", variant: verificationResult.score > 80 ? 'emerald' : 'amber' }) })] })), _jsx("div", { className: "relative pl-6 sm:pl-10 space-y-6 before:absolute before:left-3 sm:before:left-5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-cyan-500 before:via-slate-700 before:to-slate-900", children: _jsx(AnimatePresence, { children: timeline.map((item, index) => {
                        const isFirst = index === 0;
                        const isLast = index === timeline.length - 1;
                        return (_jsxs(motion.div, { initial: { opacity: 0, x: -10 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -10 }, transition: { duration: 0.2 }, className: "relative group", children: [_jsx("div", { className: `absolute -left-6 sm:-left-10 top-4 -translate-x-1/2 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform group-hover:scale-110 ${item.flaggedInconsistency
                                        ? 'bg-rose-950 border-rose-500 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.6)]'
                                        : 'bg-slate-950 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]'}`, children: _jsx(Clock, { className: "w-3.5 h-3.5" }) }), _jsxs("div", { className: `p-5 rounded-xl border transition-all duration-200 ${item.flaggedInconsistency
                                        ? 'bg-rose-950/20 border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.15)]'
                                        : 'bg-[#090d16]/90 border-slate-800/90 hover:border-cyan-500/40'}`, children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3", children: [_jsxs("div", { className: "flex items-center gap-2.5 flex-wrap", children: [_jsx("span", { className: "text-xs font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded border border-cyan-500/30", children: item.time }), _jsx("h3", { className: "text-base font-bold font-hud text-white", children: item.title }), item.flaggedInconsistency && (_jsx(Badge, { variant: "red", size: "sm", children: "CONTRADICTION FLAGGED" }))] }), _jsxs("div", { className: "flex items-center gap-1.5 self-end sm:self-auto", children: [_jsx("button", { onClick: () => handleMoveUp(index), disabled: isFirst, className: "p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer", title: "Move Earlier", children: _jsx(ArrowUp, { className: "w-3.5 h-3.5" }) }), _jsx("button", { onClick: () => handleMoveDown(index), disabled: isLast, className: "p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer", title: "Move Later", children: _jsx(ArrowDown, { className: "w-3.5 h-3.5" }) }), _jsx("button", { onClick: () => toggleFlagTimelineEvent(item.id), className: `p-1.5 rounded-lg border transition-colors cursor-pointer ${item.flaggedInconsistency
                                                                ? 'bg-rose-950 border-rose-500 text-rose-300'
                                                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400'}`, title: "Flag / Unflag Inconsistency", children: _jsx(Flag, { className: "w-3.5 h-3.5" }) }), _jsx("button", { onClick: () => deleteTimelineEvent(item.id), className: "p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer", title: "Delete Event", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 mb-2", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(MapPin, { className: "w-3.5 h-3.5 text-cyan-400/80" }), _jsx("span", { children: item.location })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(User, { className: "w-3.5 h-3.5 text-amber-400/80" }), _jsxs("span", { children: ["ACTOR: ", item.actor] })] }), item.evidenceCode && (_jsxs("span", { className: "text-[10px] font-mono text-cyan-300 px-2 py-0.5 rounded bg-slate-950 border border-slate-800", children: ["LINKED EVD: ", item.evidenceCode] }))] }), _jsx("p", { className: "text-xs sm:text-sm font-mono text-slate-300 leading-relaxed", children: item.description })] })] }, item.id));
                    }) }) }), _jsx(Modal, { isOpen: isAddModalOpen, onClose: () => setIsAddModalOpen(false), title: "LOG TIMELINE EVENT", subtitle: "ENTER VERIFIED OR SUSPECTED INCIDENT CHRONOLOGY", maxWidth: "lg", children: _jsxs("form", { onSubmit: handleCreateEvent, className: "space-y-4 font-mono text-xs text-left", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-cyan-400 uppercase block mb-1", children: "Time (e.g. 23:45 EST)" }), _jsx("input", { type: "text", value: time, onChange: (e) => setTime(e.target.value), placeholder: "23:45 EST", className: "w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-400", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "text-cyan-400 uppercase block mb-1", children: "Actor / Individual" }), _jsx("input", { type: "text", value: actor, onChange: (e) => setActor(e.target.value), placeholder: "Marcus Vance / Unknown", className: "w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-400" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-cyan-400 uppercase block mb-1", children: "Event Title" }), _jsx("input", { type: "text", value: title, onChange: (e) => setTitle(e.target.value), placeholder: "Vault Thermal Sensor Trip", className: "w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-400", required: true })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-cyan-400 uppercase block mb-1", children: "Location" }), _jsx("input", { type: "text", value: location, onChange: (e) => setLocation(e.target.value), placeholder: "Penthouse Sub-Vault", className: "w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-cyan-400 uppercase block mb-1", children: "Linked Evidence Code" }), _jsx("input", { type: "text", value: evidenceCode, onChange: (e) => setEvidenceCode(e.target.value), placeholder: "EVD-001", className: "w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-400" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-cyan-400 uppercase block mb-1", children: "Incident Summary" }), _jsx("textarea", { value: description, onChange: (e) => setDescription(e.target.value), placeholder: "Describe physical movement or forensic timestamp verification...", rows: 3, className: "w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-400", required: true })] }), _jsxs("div", { className: "flex items-center justify-end gap-3 pt-3 border-t border-slate-800", children: [_jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => setIsAddModalOpen(false), children: "CANCEL" }), _jsx(Button, { type: "submit", variant: "primary", size: "sm", children: "SAVE TO TIMELINE" })] })] }) })] }));
};
