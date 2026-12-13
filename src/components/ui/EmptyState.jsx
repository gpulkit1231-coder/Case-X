import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { FolderSearch, Plus } from 'lucide-react';
import { Button } from '../common/Button';
export const EmptyState = ({ icon, title, description, actionLabel, onAction, className = '' }) => {
    return (_jsxs("div", { className: `rounded-2xl bg-white/[0.02] border border-dashed border-white/10 p-8 sm:p-12 flex flex-col items-center justify-center text-center ${className}`, children: [_jsx("div", { className: "w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 mb-4", children: icon || _jsx(FolderSearch, { className: "w-6 h-6 text-slate-400" }) }), _jsx("h3", { className: "font-hud font-bold text-sm text-white tracking-wider uppercase mb-1", children: title }), _jsx("p", { className: "font-mono text-xs text-slate-400 max-w-sm mb-6 leading-relaxed", children: description }), actionLabel && onAction && (_jsx(Button, { variant: "secondary", size: "sm", onClick: onAction, icon: _jsx(Plus, { className: "w-3.5 h-3.5 text-cyan-400" }), className: "border-white/10 hover:border-cyan-500/40 text-xs", children: actionLabel }))] }));
};
