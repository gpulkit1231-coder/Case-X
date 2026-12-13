import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Button } from '../common/Button';
import { Loader2 } from 'lucide-react';
export const FormActions = ({ submitLabel = 'SAVE RECORD', cancelLabel = 'CANCEL', onCancel, isSubmitting = false, disabled = false, className = '' }) => {
    return (_jsxs("div", { className: `flex items-center justify-end gap-3 pt-4 border-t border-white/10 ${className}`, children: [onCancel && (_jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: onCancel, disabled: isSubmitting, children: cancelLabel })), _jsx(Button, { type: "submit", variant: "primary", size: "sm", disabled: disabled || isSubmitting, icon: isSubmitting ? _jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin" }) : undefined, className: "shadow-[0_0_15px_rgba(6,182,212,0.3)]", children: isSubmitting ? 'PROCESSING...' : submitLabel })] }));
};
