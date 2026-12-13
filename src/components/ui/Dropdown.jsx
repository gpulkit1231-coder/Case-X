import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
export const Dropdown = ({ options, value, onChange, placeholder = 'Select option...', label, className = '' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const selectedOption = options.find(o => o.value === value);
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === 'Escape')
                setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);
    return (_jsxs("div", { className: `relative ${className}`, ref: containerRef, children: [label && (_jsx("label", { className: "block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-medium", children: label })), _jsxs("button", { type: "button", onClick: () => setIsOpen(!isOpen), className: "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/40 text-left text-xs font-mono transition-all cursor-pointer focus:outline-none focus:border-cyan-400", children: [_jsxs("div", { className: "flex items-center gap-2 truncate", children: [selectedOption?.icon, _jsx("span", { className: selectedOption ? 'text-white' : 'text-slate-500', children: selectedOption?.label || placeholder })] }), _jsx(ChevronDown, { className: `w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-cyan-400' : ''}` })] }), isOpen && (_jsx("div", { className: "absolute left-0 right-0 mt-1.5 z-50 rounded-xl bg-[#0b0f17] border border-white/15 shadow-2xl py-1 max-h-60 overflow-y-auto backdrop-blur-xl animate-in fade-in zoom-in-95 duration-100", children: options.map(option => (_jsxs("button", { type: "button", onClick: () => {
                        onChange(option.value);
                        setIsOpen(false);
                    }, className: `w-full flex items-center justify-between px-3 py-2 text-xs font-mono text-left cursor-pointer transition-colors ${option.value === value
                        ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'}`, children: [_jsxs("div", { className: "flex items-center gap-2 truncate", children: [option.icon, _jsx("span", { className: "truncate", children: option.label })] }), option.badge && (_jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-400", children: option.badge }))] }, option.value))) }))] }));
};
