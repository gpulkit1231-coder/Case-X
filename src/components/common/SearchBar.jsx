import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Search, X } from 'lucide-react';
export const SearchBar = ({ value, onChange, placeholder = 'SEARCH CASE ID, TITLE, LOCATION...', className = '' }) => {
    return (_jsxs("div", { className: `relative flex items-center ${className}`, children: [_jsx("div", { className: "absolute left-3.5 text-cyan-400 pointer-events-none", children: _jsx(Search, { className: "w-4 h-4" }) }), _jsx("input", { type: "text", value: value, onChange: (e) => onChange(e.target.value), placeholder: placeholder, className: "w-full pl-10 pr-10 py-2.5 bg-black/40 border border-white/10 focus:border-cyan-400/80 rounded-xl text-xs sm:text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-400/30 transition-all" }), value && (_jsx("button", { onClick: () => onChange(''), className: "absolute right-3 text-slate-400 hover:text-white p-0.5 rounded cursor-pointer", children: _jsx(X, { className: "w-4 h-4" }) }))] }));
};
