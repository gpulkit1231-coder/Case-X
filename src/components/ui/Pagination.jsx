import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export const Pagination = ({ currentPage, totalPages, onPageChange, pageSize, onPageSizeChange, pageSizeOptions = [6, 12, 24], totalItems, className = '' }) => {
    if (totalPages <= 1 && (!pageSize || !onPageSizeChange)) {
        return null;
    }
    // Generate page numbers window
    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++)
                pages.push(i);
        }
        else {
            pages.push(1);
            if (currentPage > 3)
                pages.push('...');
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);
            for (let i = start; i <= end; i++) {
                if (!pages.includes(i))
                    pages.push(i);
            }
            if (currentPage < totalPages - 2)
                pages.push('...');
            if (!pages.includes(totalPages))
                pages.push(totalPages);
        }
        return pages;
    };
    return (_jsxs("div", { className: `flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-4 rounded-xl bg-white/[0.02] border border-white/5 font-mono text-xs ${className}`, children: [_jsx("div", { className: "text-slate-400 text-[11px]", children: totalItems !== undefined ? (_jsxs("span", { children: ["SHOWING PAGE ", _jsx("span", { className: "text-white font-bold", children: currentPage }), " OF", ' ', _jsx("span", { className: "text-white font-bold", children: Math.max(1, totalPages) }), " (", totalItems, " TOTAL ENTRIES)"] })) : (_jsxs("span", { children: ["PAGE ", _jsx("span", { className: "text-white font-bold", children: currentPage }), " OF", ' ', _jsx("span", { className: "text-white font-bold", children: Math.max(1, totalPages) })] })) }), _jsxs("div", { className: "flex items-center gap-4", children: [pageSize && onPageSizeChange && (_jsxs("div", { className: "flex items-center gap-1.5 text-slate-400 text-[11px]", children: [_jsx("span", { children: "ROWS:" }), _jsx("select", { value: pageSize, onChange: e => onPageSizeChange(Number(e.target.value)), className: "bg-slate-900 border border-white/10 rounded px-2 py-1 text-white text-[11px] focus:outline-none focus:border-cyan-400 cursor-pointer", children: pageSizeOptions.map(sz => (_jsx("option", { value: sz, children: sz }, sz))) })] })), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { onClick: () => onPageChange(currentPage - 1), disabled: currentPage <= 1, className: "p-1.5 rounded-lg border border-white/10 hover:border-cyan-400/40 text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer", "aria-label": "Previous Page", children: _jsx(ChevronLeft, { className: "w-4 h-4" }) }), getPageNumbers().map((page, idx) => (_jsx(React.Fragment, { children: typeof page === 'string' ? (_jsx("span", { className: "px-2 py-1 text-slate-500", children: "..." })) : (_jsx("button", { onClick: () => onPageChange(page), className: `min-w-7 h-7 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${currentPage === page
                                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(6,182,212,0.2)]'
                                        : 'border border-transparent text-slate-400 hover:text-white hover:bg-white/5'}`, children: page })) }, idx))), _jsx("button", { onClick: () => onPageChange(currentPage + 1), disabled: currentPage >= totalPages, className: "p-1.5 rounded-lg border border-white/10 hover:border-cyan-400/40 text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer", "aria-label": "Next Page", children: _jsx(ChevronRight, { className: "w-4 h-4" }) })] })] })] }));
};
