import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { Gavel, X, Mail, CheckCircle, AlertCircle, ShieldCheck } from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { Button } from '../common/Button';
export const CaseResolutionModal = ({ caseId, caseTitle, isOpen, onClose, onResolved }) => {
    const { resolveCase } = useCase();
    const [summary, setSummary] = useState('All judicial evidentiary requirements have been met. Biometric analysis, chronology reconciliation, and suspect corroboration conclusively seal the indictment.');
    const [sendEmail, setSendEmail] = useState(true);
    const [recipientEmail, setRecipientEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState(null);
    if (!isOpen)
        return null;
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!summary.trim())
            return;
        setIsSubmitting(true);
        setFeedback(null);
        const res = await resolveCase(caseId, summary, sendEmail, recipientEmail || undefined);
        setIsSubmitting(false);
        setFeedback({
            success: res.success,
            message: res.message
        });
        if (res.success) {
            setTimeout(() => {
                onResolved?.();
                onClose();
            }, 1800);
        }
    };
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn", children: _jsxs("div", { className: "w-full max-w-lg bg-[#0a0f1d] border border-emerald-500/40 rounded-2xl shadow-2xl p-6 relative", children: [_jsx("button", { onClick: onClose, disabled: isSubmitting, className: "absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-colors", children: _jsx(X, { className: "w-5 h-5" }) }), _jsxs("div", { className: "flex items-center gap-3 mb-5", children: [_jsx("div", { className: "p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20", children: _jsx(Gavel, { className: "w-6 h-6" }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-bold font-hud text-white tracking-wide", children: "JUDICIAL CASE RESOLUTION" }), _jsxs("p", { className: "text-xs text-slate-400 font-mono", children: ["Close Docket #", caseId, " \u2022 ", caseTitle] })] })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold", children: ["JUDICIAL RESOLUTION SUMMARY ", _jsx("span", { className: "text-emerald-400", children: "*" })] }), _jsx("textarea", { rows: 4, value: summary, onChange: e => setSummary(e.target.value), placeholder: "Enter comprehensive conclusion summary justifying case closure...", required: true, className: "w-full bg-black/50 border border-white/10 focus:border-emerald-500 rounded-xl p-3 text-xs font-sans text-slate-200 placeholder-slate-600 focus:outline-none" })] }), _jsxs("div", { className: "p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-3", children: [_jsxs("label", { className: "flex items-center gap-2.5 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: sendEmail, onChange: e => setSendEmail(e.target.checked), className: "rounded bg-black border-white/20 text-emerald-500 focus:ring-0" }), _jsxs("span", { className: "text-xs font-mono text-slate-200 flex items-center gap-1.5", children: [_jsx(Mail, { className: "w-3.5 h-3.5 text-cyan-400" }), "Dispatch Formal Resolution Email (Nodemailer)"] })] }), sendEmail && (_jsxs("div", { children: [_jsx("input", { type: "email", value: recipientEmail, onChange: e => setRecipientEmail(e.target.value), placeholder: "Recipient email (defaults to official investigator inbox)", className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none" }), _jsx("p", { className: "text-[10px] font-mono text-slate-500 mt-1", children: "Sent using server-side SMTP credentials. OTP authentication remains preserved." })] }))] }), feedback && (_jsxs("div", { className: `p-3 rounded-xl border text-xs font-mono flex items-center gap-2 ${feedback.success
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'}`, children: [feedback.success ? (_jsx(CheckCircle, { className: "w-4 h-4 shrink-0" })) : (_jsx(AlertCircle, { className: "w-4 h-4 shrink-0" })), _jsx("span", { children: feedback.message })] })), _jsxs("div", { className: "flex items-center justify-end gap-3 pt-3 border-t border-white/5", children: [_jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: onClose, disabled: isSubmitting, children: "CANCEL" }), _jsx(Button, { type: "submit", variant: "primary", size: "sm", isLoading: isSubmitting, className: "bg-emerald-500 hover:bg-emerald-400 text-black border-emerald-400 font-bold", icon: _jsx(ShieldCheck, { className: "w-4 h-4" }), children: "OFFICIALLY MARK SOLVED" })] })] })] }) }));
};
