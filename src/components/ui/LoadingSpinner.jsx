import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Loader2 } from 'lucide-react';
export const LoadingSpinner = ({ label = 'DECRYPTING RECORD STREAM...', size = 'md', className = '' }) => {
    const sizeMap = {
        sm: 'w-4 h-4',
        md: 'w-6 h-6',
        lg: 'w-10 h-10'
    };
    return (_jsxs("div", { className: `flex flex-col items-center justify-center py-8 gap-3 text-cyan-400 ${className}`, children: [_jsx(Loader2, { className: `${sizeMap[size]} animate-spin text-cyan-400` }), label && (_jsx("span", { className: "font-mono text-xs tracking-widest text-slate-400 animate-pulse uppercase", children: label }))] }));
};
