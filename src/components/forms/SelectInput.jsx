import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { ChevronDown } from 'lucide-react';
export const SelectInput = ({ options, error, className = '', ...props }) => {
    return (_jsxs("div", { className: "relative", children: [_jsx("select", { className: `w-full bg-slate-900/90 text-white font-mono text-xs rounded-xl px-3 py-2.5 transition-all border appearance-none pr-9 ${error
                    ? 'border-rose-500/80 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
                    : 'border-white/10 hover:border-white/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30'} outline-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${className}`, ...props, children: options.map(opt => (_jsx("option", { value: opt.value, className: "bg-slate-900 text-white py-1", children: opt.label }, opt.value))) }), _jsx("div", { className: "absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none", children: _jsx(ChevronDown, { className: "w-4 h-4" }) })] }));
};
