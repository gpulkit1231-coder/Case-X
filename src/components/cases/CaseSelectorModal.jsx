import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCase } from '../../context/CaseContext';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { ProgressBar } from '../common/ProgressBar';
import { CheckCircle, ArrowRight } from 'lucide-react';
export const CaseSelectorModal = ({ isOpen, onClose }) => {
    const { cases, selectedCaseId, switchCase } = useCase();
    const location = useLocation();
    const navigate = useNavigate();
    const handleSelect = (id) => {
        switchCase(id);
        const segments = location.pathname.split('/').filter(Boolean);
        if (segments[0] === 'cases' && segments[1] && !['new', 'compare'].includes(segments[1])) {
            segments[1] = id;
            navigate(`/${segments.join('/')}${location.search}${location.hash}`, { replace: true });
        }
        onClose();
    };
    return (_jsx(Modal, { isOpen: isOpen, onClose: onClose, title: "SWITCH ACTIVE INVESTIGATION", subtitle: "SELECT A CASE FILE TO LOAD INTO FORENSIC WORKSTATION", maxWidth: "3xl", children: _jsxs("div", { className: "space-y-3", children: [_jsx("p", { className: "text-xs font-mono text-slate-400", children: "Switching active investigations dynamically updates all crime scenes, evidence lockers, suspect matrices, and timeline data." }), _jsx("div", { className: "space-y-2.5 max-h-[60vh] overflow-y-auto pr-1", children: cases.map((c) => {
                        const isSelected = c.id === selectedCaseId;
                        return (_jsxs("div", { onClick: () => handleSelect(c.id), className: `p-4 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${isSelected
                                ? 'bg-cyan-500/10 border-cyan-400/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                                : 'bg-white/5 border-white/10 hover:border-cyan-500/40 hover:bg-white/[0.08]'}`, children: [_jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center gap-2 mb-1.5", children: [_jsxs("span", { className: "text-xs font-mono text-cyan-400 font-bold", children: ["#", c.id] }), _jsx(Badge, { variant: c.priority === 'CRITICAL' ? 'red' : 'amber', size: "sm", children: c.priority }), _jsx(Badge, { variant: "slate", size: "sm", children: c.type })] }), _jsx("h4", { className: "text-base font-bold font-hud text-white truncate", children: c.title }), _jsxs("p", { className: "text-xs font-mono text-slate-400 truncate mt-0.5", children: [c.location, " \u2022 ", c.incidentDate] })] }), _jsxs("div", { className: "flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-white/10", children: [_jsx("div", { className: "w-28 text-right shrink-0", children: _jsx(ProgressBar, { value: c.progress, size: "sm", showPercent: true }) }), isSelected ? (_jsxs("div", { className: "flex items-center gap-1 text-xs font-mono text-cyan-400 font-bold px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-400/30 shrink-0", children: [_jsx(CheckCircle, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "ACTIVE" })] })) : (_jsxs("button", { className: "flex items-center gap-1 text-xs font-mono text-slate-300 hover:text-cyan-300 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 transition-colors shrink-0", children: [_jsx("span", { children: "LOAD" }), _jsx(ArrowRight, { className: "w-3.5 h-3.5" })] }))] })] }, c.id));
                    }) })] }) }));
};
