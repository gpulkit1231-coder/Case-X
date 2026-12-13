import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { AlertCircle } from 'lucide-react';
export const FormField = ({ label, htmlFor, required = false, error, hint, children, className = '' }) => {
    return (_jsxs("div", { className: `space-y-1.5 ${className}`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("label", { htmlFor: htmlFor, className: "block font-mono text-[11px] font-semibold text-slate-300 uppercase tracking-wider", children: [label, " ", required && _jsx("span", { className: "text-cyan-400", children: "*" })] }), hint && _jsx("span", { className: "text-[10px] font-mono text-slate-500", children: hint })] }), children, error && (_jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-mono text-rose-400 mt-1", children: [_jsx(AlertCircle, { className: "w-3.5 h-3.5 shrink-0" }), _jsx("span", { children: error })] }))] }));
};
