import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCase } from '../../context/CaseContext';
import { AlertTriangle, RefreshCw } from 'lucide-react';
export const ProtectedRoute = ({ children, requireDatabase = true }) => {
    const { isAuthenticated, isSessionLoading, openAuthModal } = useAuth();
    const { databaseSyncStatus } = useCase();
    const location = useLocation();
    useEffect(() => {
        if (!isAuthenticated) {
            openAuthModal(undefined, location.pathname, 'signin');
        }
    }, [isAuthenticated, location.pathname, openAuthModal]);
    if (isSessionLoading) {
        return _jsx("div", { className: "min-h-[50vh] grid place-items-center text-xs font-mono text-cyan-300", children: "VERIFYING CASEX SESSION…" });
    }
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: "/", state: { from: location }, replace: true });
    }
    if (requireDatabase && ['idle', 'syncing'].includes(databaseSyncStatus)) {
        return _jsx("div", { role: "status", className: "min-h-[50vh] grid place-items-center text-xs font-mono text-cyan-300", children: "CONNECTING TO CASEX MYSQL DATABASE…" });
    }
    if (requireDatabase && ['offline', 'not-configured'].includes(databaseSyncStatus)) {
        return _jsx("main", { className: "mx-auto max-w-2xl px-4 py-16", children: _jsx("section", { className: "rounded-2xl border border-rose-300/20 bg-[#0a0f1d] p-6", children: _jsxs("div", { children: [_jsxs("h1", { className: "flex items-center gap-2 text-lg font-semibold text-rose-100", children: [_jsx(AlertTriangle, { className: "h-5 w-5" }), "Live MySQL data unavailable"] }), _jsx("p", { className: "mt-3 text-xs leading-relaxed text-slate-300", children: "CaseX has stopped displaying local fallback records as live investigation data. Check the MySQL service and server credentials, then refresh this page. Your Email OTP session remains active." }), _jsx("button", { type: "button", onClick: () => window.location.reload(), className: "mt-5 inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 px-3 py-2 text-xs text-cyan-100 hover:bg-cyan-300/10", children: [_jsx(RefreshCw, { className: "h-3.5 w-3.5" }), "Retry database connection"] })] }) }) });
    }
    return _jsx(_Fragment, { children: children });
};
