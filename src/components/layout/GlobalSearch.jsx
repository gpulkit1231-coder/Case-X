import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, FolderOpen, Package, Users, MessageSquareQuote, Clock, FileText, FlaskConical, CheckSquare, Network, ArrowRight } from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { useDebounce } from '../../hooks/useDebounce';
export const GlobalSearch = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const { cases, notes, tasks, selectCase } = useCase();
    const [rawQuery, setRawQuery] = useState('');
    const debouncedQuery = useDebounce(rawQuery, 250);
    const inputRef = useRef(null);
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 50);
        }
        else {
            setRawQuery('');
        }
    }, [isOpen]);
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (isOpen)
                    onClose();
            }
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);
    if (!isOpen)
        return null;
    const query = debouncedQuery.trim().toLowerCase();
    // Search across Cases
    const matchedCases = query
        ? cases.filter(c => c.title.toLowerCase().includes(query) ||
            c.id.toLowerCase().includes(query) ||
            c.shortDescription.toLowerCase().includes(query) ||
            c.location.toLowerCase().includes(query))
        : [];
    // Search across Evidence
    const matchedEvidence = [];
    if (query) {
        cases.forEach(c => {
            c.evidenceList.forEach(ev => {
                if (ev.title.toLowerCase().includes(query) ||
                    ev.id.toLowerCase().includes(query) ||
                    ev.code.toLowerCase().includes(query) ||
                    ev.description.toLowerCase().includes(query) ||
                    ev.category.toLowerCase().includes(query)) {
                    matchedEvidence.push({ caseId: c.id, caseTitle: c.title, item: ev });
                }
            });
        });
    }
    // Search across Suspects
    const matchedSuspects = [];
    if (query) {
        cases.forEach(c => {
            c.suspects.forEach(s => {
                if (s.name.toLowerCase().includes(query) ||
                    s.id.toLowerCase().includes(query) ||
                    s.occupation.toLowerCase().includes(query) ||
                    s.motive.toLowerCase().includes(query) ||
                    (s.alias && s.alias.toLowerCase().includes(query))) {
                    matchedSuspects.push({ caseId: c.id, caseTitle: c.title, suspect: s });
                }
            });
        });
    }
    // Search across Witnesses
    const matchedWitnesses = [];
    if (query) {
        cases.forEach(c => {
            c.witnesses.forEach(w => {
                if (w.name.toLowerCase().includes(query) ||
                    w.id.toLowerCase().includes(query) ||
                    w.statement.toLowerCase().includes(query) ||
                    w.occupation.toLowerCase().includes(query) ||
                    (w.interviewHistory || []).some(entry => entry.question.toLowerCase().includes(query) || entry.response.toLowerCase().includes(query))) {
                    matchedWitnesses.push({ caseId: c.id, caseTitle: c.title, witness: w });
                }
            });
        });
    }
    // Search across Timeline Events
    const matchedTimeline = [];
    if (query) {
        cases.forEach(c => {
            c.timeline.forEach(t => {
                if (t.title.toLowerCase().includes(query) ||
                    t.description.toLowerCase().includes(query) ||
                    t.time.toLowerCase().includes(query)) {
                    matchedTimeline.push({ caseId: c.id, caseTitle: c.title, event: t });
                }
            });
        });
    }
    // Search across Investigation Notes
    const matchedNotes = query
        ? notes.filter(n => n.title.toLowerCase().includes(query) ||
            n.content.toLowerCase().includes(query) ||
            n.category.toLowerCase().includes(query))
        : [];
    const matchedTasks = query ? tasks.filter(task => [task.id, task.title, task.description, task.assignedTo || '', task.caseId].some(value => value.toLowerCase().includes(query))) : [];
    const matchedReports = query ? cases.flatMap(c => c.forensics
        .filter(report => [report.id, report.title, report.findings, report.conclusion || '', report.examiner].some(value => value.toLowerCase().includes(query)))
        .map(report => ({ caseId: c.id, caseTitle: c.title, report }))) : [];
    const matchedBoard = query ? cases.flatMap(c => c.boardNodes
        .filter(node => [node.id, node.title, node.subtitle || '', node.summary || ''].some(value => value.toLowerCase().includes(query)))
        .map(node => ({ caseId: c.id, caseTitle: c.title, node }))) : [];
    const totalResults = matchedCases.length +
        matchedEvidence.length +
        matchedSuspects.length +
        matchedWitnesses.length +
        matchedTimeline.length +
        matchedNotes.length +
        matchedTasks.length +
        matchedReports.length +
        matchedBoard.length;
    const handleSelectCase = (caseId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}`);
        onClose();
    };
    const handleSelectEvidence = (caseId, evId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}/evidence/${evId}`);
        onClose();
    };
    const handleSelectSuspect = (caseId, suspId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}/suspects/${suspId}`);
        onClose();
    };
    const handleSelectTimeline = (caseId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}/timeline`);
        onClose();
    };
    const handleSelectWitness = (caseId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}/witnesses`);
        onClose();
    };
    const handleSelectNote = (caseId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}/notes`);
        onClose();
    };
    const handleSelectTask = (caseId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}/tasks`);
        onClose();
    };
    const handleSelectReport = (caseId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}/forensics`);
        onClose();
    };
    const handleSelectBoard = (caseId) => {
        selectCase(caseId);
        navigate(`/cases/${caseId}/detective-board`);
        onClose();
    };
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150", children: _jsxs("div", { className: "w-full max-w-2xl rounded-2xl bg-[#090d16] border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.2)] overflow-hidden flex flex-col max-h-[80vh]", children: [_jsxs("div", { className: "p-4 border-b border-white/10 flex items-center gap-3 bg-white/[0.02]", children: [_jsx(Search, { className: "w-5 h-5 text-cyan-400 shrink-0" }), _jsx("input", { ref: inputRef, type: "text", value: rawQuery, onChange: e => setRawQuery(e.target.value), placeholder: "Search cases, evidence, suspects, witnesses, tasks, reports, notes...", className: "w-full bg-transparent text-white font-mono text-sm placeholder:text-slate-500 outline-none" }), rawQuery && (_jsx("button", { onClick: () => setRawQuery(''), className: "p-1 text-slate-400 hover:text-white transition-colors", children: _jsx(X, { className: "w-4 h-4" }) })), _jsx("span", { className: "hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-400", children: "ESC" })] }), _jsx("div", { className: "flex-1 overflow-y-auto p-4 space-y-6", children: !query ? (_jsxs("div", { className: "py-12 text-center text-slate-500 font-mono text-xs", children: [_jsx(Search, { className: "w-8 h-8 text-slate-600 mx-auto mb-2" }), _jsx("p", { children: "Type a keyword, evidence ID, suspect name, or clue to search..." }), _jsx("div", { className: "mt-3 flex flex-wrap justify-center gap-2", children: ['blackout', 'laser', 'neurotoxin', 'fingerprint', 'diamond', 'vault'].map(term => (_jsxs("button", { onClick: () => setRawQuery(term), className: "text-[10px] px-2 py-1 rounded bg-white/5 border border-white/10 text-cyan-300 hover:bg-white/10 transition-colors", children: ["#", term] }, term))) })] })) : totalResults === 0 ? (_jsxs("div", { className: "py-12 text-center font-mono text-xs text-slate-400", children: [_jsx("p", { className: "text-white font-bold mb-1", children: "NO MATCHING INTELLIGENCE FOUND" }), _jsxs("p", { className: "text-[11px] text-slate-500", children: ["Zero records found matching \"", query, "\". Try checking spelling or using broader search terms."] })] })) : (_jsxs(_Fragment, { children: [matchedCases.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(FolderOpen, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["INVESTIGATION CASES (", matchedCases.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedCases.map(c => (_jsxs("button", { onClick: () => handleSelectCase(c.id), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-400/30 transition-all flex items-center justify-between group", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-[10px] font-mono text-cyan-400 font-bold", children: ["[", c.id, "]"] }), _jsx("span", { className: "text-xs font-bold font-hud text-white group-hover:text-cyan-300", children: c.title })] }), _jsx("p", { className: "text-[11px] font-mono text-slate-400 line-clamp-1 mt-0.5", children: c.shortDescription })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" })] }, c.id))) })] })), matchedEvidence.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(Package, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["EVIDENCE LOCKER (", matchedEvidence.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedEvidence.slice(0, 6).map(({ caseId, caseTitle, item }) => (_jsxs("button", { onClick: () => handleSelectEvidence(caseId, item.id), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-400/30 transition-all flex items-center justify-between group", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-[10px] font-mono text-emerald-400 font-bold", children: ["[", item.code, "]"] }), _jsx("span", { className: "text-xs font-bold text-white group-hover:text-emerald-300", children: item.title }), _jsx("span", { className: "text-[9px] font-mono px-1.5 rounded bg-white/10 text-slate-400", children: item.category })] }), _jsx("p", { className: "text-[11px] font-mono text-slate-400 line-clamp-1 mt-0.5", children: item.description }), _jsxs("span", { className: "text-[9px] font-mono text-slate-500", children: ["Case: ", caseTitle] })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" })] }, item.id))) })] })), matchedSuspects.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(Users, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["SUSPECT DOSSIERS (", matchedSuspects.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedSuspects.slice(0, 6).map(({ caseId, caseTitle, suspect }) => (_jsxs("button", { onClick: () => handleSelectSuspect(caseId, suspect.id), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-purple-500/10 border border-white/5 hover:border-purple-400/30 transition-all flex items-center justify-between group", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-xs font-bold text-white group-hover:text-purple-300", children: suspect.name }), _jsxs("span", { className: "text-[10px] font-mono text-slate-400", children: ["(", suspect.occupation, ")"] }), _jsxs("span", { className: "text-[9px] font-mono px-1.5 rounded bg-rose-500/20 text-rose-300", children: [suspect.riskLevel, " RISK"] })] }), _jsxs("p", { className: "text-[11px] font-mono text-slate-400 line-clamp-1 mt-0.5", children: ["Motive: ", suspect.motive] }), _jsxs("span", { className: "text-[9px] font-mono text-slate-500", children: ["Case: ", caseTitle] })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" })] }, suspect.id))) })] })), matchedWitnesses.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(MessageSquareQuote, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["WITNESS TESTIMONIES (", matchedWitnesses.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedWitnesses.slice(0, 4).map(({ caseId, caseTitle, witness }) => (_jsxs("button", { onClick: () => handleSelectWitness(caseId), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-amber-500/10 border border-white/5 hover:border-amber-400/30 transition-all flex items-center justify-between group", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-xs font-bold text-white group-hover:text-amber-300", children: witness.name }), _jsxs("span", { className: "text-[10px] font-mono text-slate-400", children: ["(", witness.relationship, ")"] })] }), _jsxs("p", { className: "text-[11px] font-mono text-slate-400 line-clamp-1 mt-0.5", children: ["\"", witness.statement, "\""] }), _jsxs("span", { className: "text-[9px] font-mono text-slate-500", children: ["Case: ", caseTitle] })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" })] }, witness.id))) })] })), matchedNotes.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(FileText, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["INVESTIGATION NOTES (", matchedNotes.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedNotes.map(n => (_jsxs("button", { onClick: () => handleSelectNote(n.caseId), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-400/30 transition-all flex items-center justify-between group", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-xs font-bold text-white group-hover:text-cyan-300", children: n.title }), _jsx("span", { className: "text-[9px] font-mono px-1.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20", children: n.category })] }), _jsx("p", { className: "text-[11px] font-mono text-slate-400 line-clamp-1 mt-0.5", children: n.content })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" })] }, n.id))) })] })), matchedTasks.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(CheckSquare, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["INVESTIGATION TASKS (", matchedTasks.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedTasks.slice(0, 8).map(task => {
                                            const taskCase = cases.find(c => c.id === task.caseId);
                                            return _jsxs("button", { onClick: () => handleSelectTask(task.caseId), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-amber-500/10 border border-white/5 flex items-center justify-between", children: [_jsxs("span", { children: [_jsx("span", { className: "block text-xs font-bold text-white", children: task.title }), _jsxs("span", { className: "text-[10px] text-slate-400", children: [task.caseId, " \u00B7 ", taskCase?.title || 'Case unavailable', " \u00B7 ", task.status] })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-amber-400" })] }, task.id);
                                        }) })] })), matchedReports.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(FlaskConical, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["FORENSIC REPORTS (", matchedReports.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedReports.slice(0, 8).map(({ caseId, caseTitle, report }) => _jsxs("button", { onClick: () => handleSelectReport(caseId), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-emerald-500/10 border border-white/5 flex items-center justify-between", children: [_jsxs("span", { children: [_jsx("span", { className: "block text-xs font-bold text-white", children: report.title }), _jsxs("span", { className: "text-[10px] text-slate-400", children: [caseId, " \u00B7 ", caseTitle, " \u00B7 ", report.status] })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-emerald-400" })] }, report.id)) })] })), matchedTimeline.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(Clock, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["TIMELINE EVENTS (", matchedTimeline.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedTimeline.slice(0, 8).map(({ caseId, caseTitle, event }) => _jsxs("button", { onClick: () => handleSelectTimeline(caseId), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-purple-500/10 border border-white/5 flex items-center justify-between", children: [_jsxs("span", { children: [_jsx("span", { className: "block text-xs font-bold text-white", children: event.title }), _jsxs("span", { className: "text-[10px] text-slate-400", children: [caseId, " \u00B7 ", caseTitle, " \u00B7 ", event.time] })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-purple-400" })] }, event.id)) })] })), matchedBoard.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2", children: [_jsx(Network, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["DETECTIVE BLACKBOARD (", matchedBoard.length, ")"] })] }), _jsx("div", { className: "space-y-1.5", children: matchedBoard.slice(0, 8).map(({ caseId, caseTitle, node }) => _jsxs("button", { onClick: () => handleSelectBoard(caseId), className: "w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/10 border border-white/5 flex items-center justify-between", children: [_jsxs("span", { children: [_jsx("span", { className: "block text-xs font-bold text-white", children: node.title }), _jsxs("span", { className: "text-[10px] text-slate-400", children: [caseId, " \u00B7 ", caseTitle, " \u00B7 ", node.summary || node.subtitle || node.type] })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-cyan-400" })] }, node.id)) })] }))] })) }), _jsxs("div", { className: "p-3 border-t border-white/10 bg-black/40 flex items-center justify-between text-[11px] font-mono text-slate-500 px-4", children: [_jsx("span", { children: "Navigate with mouse or keyboard" }), _jsx("span", { children: "CaseX Global Omnisearch v2.4" })] })] }) }));
};
