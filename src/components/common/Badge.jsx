import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
export const Badge = ({ children, variant = 'cyan', size = 'md', className = '', dot = false }) => {
    const variantStyles = {
        cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-400/20 shadow-[0_0_12px_rgba(6,182,212,0.12)]',
        red: 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.12)]',
        amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.12)]',
        emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.12)]',
        purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-[0_0_12px_rgba(168,85,247,0.12)]',
        blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.12)]',
        slate: 'bg-white/5 text-slate-300 border-white/10'
    };
    const dotColors = {
        cyan: 'bg-cyan-400',
        red: 'bg-rose-400',
        amber: 'bg-amber-400',
        emerald: 'bg-emerald-400',
        purple: 'bg-purple-400',
        blue: 'bg-blue-400',
        slate: 'bg-slate-400'
    };
    const sizeStyles = {
        sm: 'text-[10px] px-2 py-0.5 tracking-wider',
        md: 'text-xs px-2.5 py-1 tracking-wider',
        lg: 'text-sm px-3.5 py-1.5'
    };
    return (_jsxs("span", { className: `inline-flex items-center gap-1.5 font-mono uppercase font-semibold border rounded-full backdrop-blur-md transition-all whitespace-nowrap ${variantStyles[variant]} ${sizeStyles[size]} ${className}`, children: [dot && (_jsx("span", { className: `w-1.5 h-1.5 rounded-full animate-pulse ${dotColors[variant]}` })), children] }));
};
