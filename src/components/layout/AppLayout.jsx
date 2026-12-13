import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { Toast } from '../common/Toast';
import { UndoToast } from '../common/UndoToast';
import { CommandMenu } from '../common/CommandMenu';
import { AuthModal } from '../auth/AuthModal';
import { CaseSelectorModal } from '../cases/CaseSelectorModal';
import { FloatingAssistant } from '../chatbot/FloatingAssistant';
import { CaseRouteNavigation } from './CaseRouteNavigation';
import { useAuth } from '../../context/AuthContext';
import { useCase } from '../../context/CaseContext';
export const AppLayout = () => {
    const location = useLocation();
    const { isAuthenticated } = useAuth();
    const { toastMessage, toastType, hideToast, preferences, cases, selectedCase, selectedCaseId, selectCase, databaseSyncStatus } = useCase();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
    const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] = useState(false);
    const [isCaseSelectorOpen, setIsCaseSelectorOpen] = useState(false);
    const [isCommandMenuOpen, setIsCommandMenuOpen] = useState(false);
    const toggleSidebar = () => {
        if (window.matchMedia('(min-width: 1024px)').matches) {
            if (!isDesktopSidebarOpen) {
                setIsDesktopSidebarOpen(true);
                setIsDesktopSidebarCollapsed(false);
            } else {
                setIsDesktopSidebarCollapsed(value => !value);
            }
        } else
            setIsSidebarOpen(open => !open);
    };
    const closeSidebar = () => { setIsSidebarOpen(false); setIsDesktopSidebarOpen(false); setIsDesktopSidebarCollapsed(false); };
    useEffect(() => {
        const closeDrawerOnEscape = (event) => {
            if (event.key === 'Escape') {
                setIsSidebarOpen(false);
                setIsDesktopSidebarOpen(false);
                setIsDesktopSidebarCollapsed(false);
            }
        };
        window.addEventListener('keydown', closeDrawerOnEscape);
        return () => window.removeEventListener('keydown', closeDrawerOnEscape);
    }, []);
    useEffect(() => {
        document.documentElement.classList.toggle('scanlines-disabled', !preferences.scanlinesEnabled);
        document.documentElement.classList.toggle('compact-density', preferences.density === 'compact');
    }, [preferences.scanlinesEnabled, preferences.density]);
    useEffect(() => {
        const segments = location.pathname.split('/').filter(Boolean);
        if (segments[0] !== 'cases' || !segments[1] || ['new', 'compare'].includes(segments[1]))
            return;
        const caseId = decodeURIComponent(segments[1]);
        if (caseId !== selectedCaseId && cases.some(item => item.id === caseId))
            selectCase(caseId);
    }, [location.pathname, cases, selectCase]);
    // Global Ctrl+K / Cmd+K listener
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsCommandMenuOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);
    // If on public landing page '/', layout doesn't need the persistent investigation sidebar
    const isLandingPage = location.pathname === '/';
    const dataMode = databaseSyncStatus === 'operational'
        ? ['MYSQL SYNC ACTIVE', 'Supported case, evidence, task, and note records are synchronized with the configured database.', 'border-emerald-300/20 bg-emerald-300/[.04] text-emerald-100']
        : databaseSyncStatus === 'syncing'
            ? ['SAVING TO MYSQL', 'Changes are being synchronized; browser cache remains available.', 'border-cyan-300/20 bg-cyan-300/[.04] text-cyan-100']
            : databaseSyncStatus === 'offline'
                ? ['DATABASE OFFLINE · LOCAL CACHE', 'Showing browser-cached records; MySQL synchronization is pending.', 'border-amber-300/20 bg-amber-300/[.04] text-amber-100']
                : databaseSyncStatus === 'not-configured'
                    ? ['LOCAL MODE · NOT SAVED TO MYSQL', 'Records currently shown are browser-local because MySQL is not configured.', 'border-amber-300/20 bg-amber-300/[.04] text-amber-100']
                    : ['DATABASE CHECK PENDING', 'Browser cache is available while the authenticated database check runs.', 'border-white/10 bg-white/[.025] text-slate-300'];
    return (_jsxs("div", { className: "cx-app min-h-screen flex flex-col text-slate-200 selection:bg-cyan-400 selection:text-slate-950", children: [_jsx(Toast, { message: toastMessage, type: toastType, onClose: hideToast }), _jsx(UndoToast, {}), _jsx(CommandMenu, { isOpen: isCommandMenuOpen, onClose: () => setIsCommandMenuOpen(false) }), _jsx(AuthModal, {}), _jsx(CaseSelectorModal, { isOpen: isCaseSelectorOpen, onClose: () => setIsCaseSelectorOpen(false) }), _jsx(TopBar, { onToggleSidebar: toggleSidebar, onCloseSidebar: closeSidebar, isSidebarOpen: isSidebarOpen || (window.innerWidth >= 1024 && isDesktopSidebarOpen), onOpenCaseSelector: () => setIsCaseSelectorOpen(true) }), isAuthenticated && !isLandingPage && _jsx("div", { role: "status", className: `border-b px-4 py-1.5 text-center font-mono text-[9px] tracking-wide sm:text-[10px] ${dataMode[2]}`, children: _jsxs("span", { children: [_jsx("strong", { children: dataMode[0] }), " · ", dataMode[1]] }) }), isAuthenticated && selectedCase && _jsx("div", { className: "cx-mobile-case-switch md:hidden", children: _jsxs("button", { type: "button", onClick: () => setIsCaseSelectorOpen(true), className: "flex w-full items-center gap-2 text-left", "aria-label": `Switch case; current case ${selectedCase.id}`, children: [_jsx("span", { className: "cx-case-dot" }), _jsxs("span", { className: "min-w-0 flex-1 truncate text-[10px] font-mono text-cyan-100", children: [selectedCase.id, " · ", selectedCase.title] }), _jsx("span", { className: "text-[9px] font-mono text-slate-500", children: "SWITCH" })] }) }), isAuthenticated && !isLandingPage && _jsx(CaseRouteNavigation, {}), _jsxs("div", { className: "flex-1 flex w-full relative", children: [!isLandingPage && (_jsx(Sidebar, { isOpen: isSidebarOpen, isDesktopOpen: isDesktopSidebarOpen, isDesktopCollapsed: isDesktopSidebarCollapsed, onClose: () => setIsSidebarOpen(false) })), _jsx("main", { className: "cx-main flex-1 min-w-0 pb-12 overflow-x-hidden", children: _jsx(Outlet, {}) })] }), !isLandingPage && _jsx(Footer, {}), isAuthenticated && _jsx(FloatingAssistant, {})] }));
};
