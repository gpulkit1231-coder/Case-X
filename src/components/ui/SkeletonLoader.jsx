import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
export const SkeletonLoader = ({ count = 3, type = 'card', className = '' }) => {
    const items = Array.from({ length: count }, (_, i) => i);
    if (type === 'row') {
        return (_jsx("div", { className: `space-y-3 ${className}`, children: items.map(i => (_jsxs("div", { className: "h-12 w-full rounded-xl bg-white/5 border border-white/5 animate-pulse flex items-center px-4 gap-4", children: [_jsx("div", { className: "w-8 h-8 rounded-lg bg-white/10" }), _jsxs("div", { className: "flex-1 space-y-1.5", children: [_jsx("div", { className: "h-3 w-1/3 bg-white/10 rounded" }), _jsx("div", { className: "h-2 w-1/2 bg-white/5 rounded" })] }), _jsx("div", { className: "w-16 h-4 bg-white/10 rounded" })] }, i))) }));
    }
    if (type === 'stat') {
        return (_jsx("div", { className: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`, children: items.map(i => (_jsxs("div", { className: "h-28 rounded-2xl bg-white/5 border border-white/5 p-4 flex flex-col justify-between animate-pulse", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("div", { className: "h-3 w-20 bg-white/10 rounded" }), _jsx("div", { className: "w-7 h-7 rounded-lg bg-white/10" })] }), _jsx("div", { className: "h-7 w-24 bg-white/15 rounded" }), _jsx("div", { className: "h-2 w-32 bg-white/10 rounded" })] }, i))) }));
    }
    return (_jsx("div", { className: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`, children: items.map(i => (_jsxs("div", { className: "rounded-2xl bg-white/5 border border-white/5 p-5 space-y-4 animate-pulse", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("div", { className: "h-4 w-28 bg-white/15 rounded" }), _jsx("div", { className: "h-5 w-16 bg-white/10 rounded-full" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "h-3 w-full bg-white/10 rounded" }), _jsx("div", { className: "h-3 w-4/5 bg-white/10 rounded" }), _jsx("div", { className: "h-3 w-2/3 bg-white/10 rounded" })] }), _jsxs("div", { className: "pt-2 border-t border-white/5 flex items-center justify-between", children: [_jsx("div", { className: "h-3 w-20 bg-white/10 rounded" }), _jsx("div", { className: "h-3 w-16 bg-white/10 rounded" })] })] }, i))) }));
};
