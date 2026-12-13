import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useCase } from '../context/CaseContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { FolderOpen, ArrowRight, MapPin, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
export const MyInvestigationsPage = ({ navigate: propNavigate }) => {
    const routerNavigate = useNavigate();
    const navigate = propNavigate || routerNavigate;
    const { cases, switchCase, selectedCaseId } = useCase();
    const handleResume = (caseId) => {
        switchCase(caseId);
        navigate('/dashboard');
    };
    return (_jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 font-sans", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/10", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsx("span", { className: "w-2 h-2 rounded-full bg-cyan-400" }), _jsx("span", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold", children: "ACTIVE CASELOAD // INVESTIGATOR TRACKER" })] }), _jsx("h1", { className: "text-2xl sm:text-3xl font-bold font-hud text-white", children: "MY INVESTIGATIONS" }), _jsx("p", { className: "text-xs font-mono text-slate-400 mt-0.5", children: "Classified criminal investigations assigned to your active biometric badge." })] }), _jsx(Button, { variant: "secondary", size: "sm", onClick: () => navigate('/cases'), icon: _jsx(FolderOpen, { className: "w-4 h-4" }), children: "BROWSE ALL ARCHIVED CASES" })] }), _jsx("div", { className: "space-y-4 font-mono", children: cases.map((c) => {
                    const isActive = c.id === selectedCaseId;
                    const collectedCount = c.evidenceList.filter((e) => e.status === 'COLLECTED').length;
                    return (_jsxs("div", { className: `p-6 rounded-2xl border transition-all duration-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 ${isActive
                            ? 'bg-cyan-500/10 border-cyan-400/50 shadow-[0_0_30px_rgba(6,182,212,0.15)]'
                            : 'bg-white/5 border-white/10 hover:border-cyan-500/40 hover:bg-white/[0.08]'}`, children: [_jsxs("div", { className: "flex-1 space-y-2", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsxs("span", { className: "text-xs font-bold text-cyan-400", children: ["#", c.id] }), _jsx(Badge, { variant: c.priority === 'CRITICAL' ? 'red' : 'amber', size: "sm", children: c.priority }), _jsx(Badge, { variant: "cyan", size: "sm", children: c.status }), isActive && (_jsx("span", { className: "text-[10px] px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-bold", children: "CURRENTLY LOADED" }))] }), _jsx("h3", { className: "text-xl font-bold font-hud text-white", children: c.title }), _jsxs("div", { className: "flex flex-wrap items-center gap-4 text-xs text-slate-400", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(MapPin, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: c.location })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: c.incidentDate })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(FolderOpen, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsxs("span", { children: [collectedCount, "/", c.evidenceList.length, " Evidence Collected"] })] })] })] }), _jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/10", children: [_jsx("div", { className: "w-full sm:w-44 text-right", children: _jsx(ProgressBar, { value: c.progress, label: "SOLVABILITY", size: "sm", variant: c.progress > 70 ? 'emerald' : 'cyan' }) }), _jsx(Button, { variant: isActive ? 'primary' : 'secondary', size: "md", onClick: () => handleResume(c.id), icon: _jsx(ArrowRight, { className: "w-4 h-4" }), iconPosition: "right", className: "shadow-lg", children: isActive ? 'RESUME INVESTIGATION' : 'LOAD & RESUME' })] })] }, c.id));
                }) })] }));
};
