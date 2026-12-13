import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Badge } from '../common/Badge';
import { ProgressBar } from '../common/ProgressBar';
import { MapPin, Calendar, FolderOpen, Users, Eye, ShieldAlert } from 'lucide-react';
export const CaseCard = ({ caseData, onViewCase, isActive = false }) => {
    const priorityVariant = {
        CRITICAL: 'red',
        HIGH: 'amber',
        MEDIUM: 'cyan',
        LOW: 'slate'
    }[caseData.priority];
    const statusVariant = {
        ACTIVE: 'cyan',
        'UNDER INVESTIGATION': 'purple',
        'COLD CASE': 'amber',
        SOLVED: 'emerald',
        RESTRICTED: 'red'
    }[caseData.status];
    return (_jsxs("div", { className: `group relative flex flex-col justify-between rounded-2xl bg-white/5 border transition-all duration-300 backdrop-blur-md overflow-hidden hover:translate-y-[-2px] ${isActive
            ? 'border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.25)]'
            : 'border-white/10 hover:border-cyan-500/40 hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]'}`, children: [_jsx("div", { className: `h-0.5 w-full ${caseData.priority === 'CRITICAL'
                    ? 'bg-rose-500/80'
                    : caseData.priority === 'HIGH'
                        ? 'bg-amber-500/80'
                        : 'bg-cyan-500/80'}` }), _jsxs("div", { className: "p-5 flex-1 flex flex-col", children: [_jsxs("div", { className: "flex items-center justify-between gap-2 mb-3", children: [_jsxs("span", { className: "text-xs font-mono text-cyan-400 font-bold tracking-widest uppercase", children: ["CASE #", caseData.id] }), _jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsx(Badge, { variant: priorityVariant, size: "sm", children: caseData.priority }), _jsx(Badge, { variant: statusVariant, size: "sm", dot: caseData.status === 'ACTIVE', children: caseData.status })] })] }), _jsxs("div", { className: "mb-3", children: [_jsx("h3", { className: "text-lg font-bold text-white font-hud tracking-wide group-hover:text-cyan-300 transition-colors line-clamp-1", children: caseData.title }), _jsx("p", { className: "text-[11px] font-mono text-cyan-400/80 uppercase tracking-wider mt-0.5", children: caseData.type })] }), _jsxs("div", { className: "space-y-1.5 mb-4 text-xs font-mono text-slate-400", children: [_jsxs("div", { className: "flex items-center gap-2 line-clamp-1", children: [_jsx(MapPin, { className: "w-3.5 h-3.5 text-cyan-400/70 shrink-0" }), _jsx("span", { className: "truncate", children: caseData.location })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-cyan-400/70 shrink-0" }), _jsx("span", { children: caseData.incidentDate })] })] }), _jsx("p", { className: "text-xs text-slate-300/90 leading-relaxed line-clamp-2 mb-5", children: caseData.shortDescription }), _jsxs("div", { className: "grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-black/40 border border-white/5 mb-5 text-center", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center justify-center gap-1 text-[10px] font-mono text-slate-400", children: [_jsx(FolderOpen, { className: "w-3 h-3 text-cyan-400" }), _jsx("span", { children: "EVD" })] }), _jsx("span", { className: "text-sm font-bold font-hud text-white", children: caseData.evidenceCount })] }), _jsxs("div", { className: "border-x border-white/5", children: [_jsxs("div", { className: "flex items-center justify-center gap-1 text-[10px] font-mono text-slate-400", children: [_jsx(Users, { className: "w-3 h-3 text-amber-400" }), _jsx("span", { children: "SUSP" })] }), _jsx("span", { className: "text-sm font-bold font-hud text-white", children: caseData.suspectCount })] }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center justify-center gap-1 text-[10px] font-mono text-slate-400", children: [_jsx(Eye, { className: "w-3 h-3 text-purple-400" }), _jsx("span", { children: "WIT" })] }), _jsx("span", { className: "text-sm font-bold font-hud text-white", children: caseData.witnessCount })] })] }), _jsx("div", { className: "mt-auto", children: _jsx(ProgressBar, { value: caseData.progress, label: "INVESTIGATION PROGRESS", size: "sm", variant: caseData.progress > 70 ? 'emerald' : caseData.progress > 40 ? 'cyan' : 'amber' }) })] }), _jsxs("div", { className: "px-5 py-3.5 bg-black/30 border-t border-white/5 flex items-center justify-between", children: [_jsxs("span", { className: "text-[10px] font-mono text-slate-500", children: ["LEAD: ", caseData.leadInvestigator.split('(')[0]] }), _jsxs("button", { onClick: () => onViewCase(caseData), className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 font-mono font-bold text-xs uppercase tracking-wider border border-cyan-400/30 hover:border-cyan-400 transition-all duration-200 cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.1)]", children: [_jsx(ShieldAlert, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "VIEW CASE" })] })] })] }));
};
