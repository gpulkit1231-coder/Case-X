import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
export const Tabs = ({ tabs, activeTab, onChange, className = '' }) => {
    return (_jsx("div", { className: `flex items-center gap-1 border-b border-white/10 overflow-x-auto no-scrollbar ${className}`, children: tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (_jsxs("button", { onClick: () => onChange(tab.id), className: `flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-semibold tracking-wider transition-all border-b-2 cursor-pointer whitespace-nowrap -mb-[2px] ${isActive
                    ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'}`, children: [tab.icon && _jsx("span", { className: isActive ? 'text-cyan-400' : 'text-slate-400', children: tab.icon }), _jsx("span", { children: tab.label }), tab.badge !== undefined && (_jsx("span", { className: `text-[10px] px-1.5 py-0.2 rounded-full font-bold ${isActive ? 'bg-cyan-400/20 text-cyan-300' : 'bg-white/10 text-slate-400'}`, children: tab.badge }))] }, tab.id));
        }) }));
};
