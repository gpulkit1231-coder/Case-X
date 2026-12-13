import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldAlert } from 'lucide-react';
export const Modal = ({ isOpen, onClose, title, subtitle, children, maxWidth = '2xl', showCloseButton = true }) => {
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape')
                onClose();
        };
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            document.body.style.overflow = 'unset';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);
    const maxWidthClasses = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        '2xl': 'max-w-2xl',
        '3xl': 'max-w-3xl',
        '4xl': 'max-w-4xl',
        '5xl': 'max-w-5xl'
    };
    return (_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 }, onClick: onClose, className: "fixed inset-0 bg-black/80 backdrop-blur-md" }), _jsxs(motion.div, { initial: { opacity: 0, scale: 0.95, y: 15 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.95, y: 15 }, transition: { duration: 0.2, ease: 'easeOut' }, className: `relative w-full ${maxWidthClasses[maxWidth]} my-8 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden z-10`, children: [_jsx("div", { className: "h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80" }), _jsxs("div", { className: "flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400", children: _jsx(ShieldAlert, { className: "w-4 h-4" }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-base font-bold text-white font-mono uppercase tracking-wide", children: title }), subtitle && (_jsx("p", { className: "text-xs text-cyan-400/70 font-mono tracking-tight", children: subtitle }))] })] }), showCloseButton && (_jsx("button", { onClick: onClose, className: "p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors border border-transparent hover:border-white/10 cursor-pointer", children: _jsx(X, { className: "w-5 h-5" }) }))] }), _jsx("div", { className: "p-6 max-h-[80vh] overflow-y-auto", children: children })] })] })) }));
};
