import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { CaseCard } from './CaseCard';
import { motion } from 'motion/react';
import { SearchX } from 'lucide-react';
export const CaseGrid = ({ cases, onViewCase, activeCaseId }) => {
    if (cases.length === 0) {
        return (_jsxs("div", { className: "flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-[#090d16]/60 border border-slate-800/80 my-6", children: [_jsx("div", { className: "w-12 h-12 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 mb-3", children: _jsx(SearchX, { className: "w-6 h-6" }) }), _jsx("h4", { className: "text-base font-bold text-white font-mono uppercase tracking-wider", children: "NO CASES FOUND" }), _jsx("p", { className: "text-xs font-mono text-slate-400 mt-1 max-w-sm", children: "No classified investigations match the active search query or filter parameters." })] }));
    }
    return (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: cases.map((caseItem, idx) => (_jsx(motion.div, { initial: { opacity: 0, y: 15 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, delay: idx * 0.05 }, children: _jsx(CaseCard, { caseData: caseItem, onViewCase: onViewCase, isActive: caseItem.id === activeCaseId }) }, caseItem.id))) }));
};
