import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
export const Button = ({ children, variant = 'primary', size = 'md', icon, iconPosition = 'left', loading = false, className = '', disabled, ...props }) => {
    const baseStyles = 'relative inline-flex items-center justify-center font-mono font-medium tracking-wide uppercase transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080d15] disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-lg active:scale-[0.99] cursor-pointer';
    const sizeStyles = {
        sm: 'text-xs px-3 py-1.5 gap-1.5',
        md: 'text-xs px-4 py-2 gap-2',
        lg: 'text-sm px-6 py-3 gap-2.5'
    };
    const variantStyles = {
        primary: 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold border border-cyan-300/80 shadow-sm hover:shadow-md focus:ring-cyan-500',
        secondary: 'bg-white/[.035] hover:bg-white/[.07] text-slate-200 border border-white/10 hover:border-white/20 focus:ring-cyan-500',
        danger: 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.2)] focus:ring-rose-500',
        outline: 'bg-transparent hover:bg-cyan-500/[.07] text-cyan-200 border border-cyan-500/25 hover:border-cyan-400/45 focus:ring-cyan-500',
        ghost: 'bg-transparent hover:bg-white/5 text-slate-300 hover:text-white border border-transparent focus:ring-slate-500',
        glass: 'bg-white/5 hover:bg-white/10 text-slate-100 border border-white/10 backdrop-blur-md hover:border-cyan-500/40 shadow-lg'
    };
    return (_jsxs("button", { className: `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`, disabled: disabled || loading, ...props, children: [loading && (_jsxs("svg", { className: "animate-spin -ml-1 mr-2 h-4 w-4 text-current", fill: "none", viewBox: "0 0 24 24", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" })] })), !loading && icon && iconPosition === 'left' && _jsx("span", { className: "shrink-0", children: icon }), _jsx("span", { children: children }), !loading && icon && iconPosition === 'right' && _jsx("span", { className: "shrink-0", children: icon })] }));
};
