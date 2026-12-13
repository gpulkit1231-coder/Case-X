import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCase } from '../../context/CaseContext';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { ShieldAlert, ChevronDown, User, LogOut, FolderOpen, Settings as SettingsIcon, Menu, X, Lock, Layers } from 'lucide-react';
export const Header = ({ currentRoute, navigate, onOpenCaseSelector, isSidebarOpen, toggleSidebar }) => {
    const { user, isAuthenticated, signOut, openAuthModal } = useAuth();
    const { selectedCase } = useCase();
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const profileRef = useRef(null);
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    const handleSignOut = () => {
        signOut();
        setProfileMenuOpen(false);
        navigate('/');
    };
    return (_jsx("header", { className: "sticky top-0 z-40 w-full bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/10", children: _jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [isAuthenticated && (_jsx("button", { onClick: toggleSidebar, className: "lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 border border-white/10 cursor-pointer", children: isSidebarOpen ? _jsx(X, { className: "w-5 h-5" }) : _jsx(Menu, { className: "w-5 h-5" }) })), _jsxs("div", { onClick: () => navigate(isAuthenticated ? '/dashboard' : '/'), className: "flex items-center gap-2.5 cursor-pointer group", children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.2)] group-hover:scale-105 transition-transform", children: _jsx(ShieldAlert, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsxs("span", { className: "font-hud font-bold text-lg text-white tracking-widest uppercase", children: ["CASE", _jsx("span", { className: "text-cyan-400", children: "X" })] }), _jsx("span", { className: "hidden sm:inline-block text-[9px] font-mono px-1.5 py-0.2 bg-cyan-500/10 text-cyan-400 border border-cyan-400/30 rounded", children: "v2.4" })] }), _jsx("span", { className: "hidden md:block text-[9px] font-mono text-slate-400 tracking-wider", children: "DIGITAL CRIME SCENE PLATFORM" })] })] })] }), _jsx("div", { className: "hidden md:flex items-center gap-3", children: isAuthenticated && selectedCase ? (_jsxs("button", { onClick: onOpenCaseSelector, className: "flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-cyan-400/50 text-left transition-all hover:shadow-[0_0_15px_rgba(6,182,212,0.15)] cursor-pointer max-w-md group", children: [_jsx("div", { className: "w-2 h-2 rounded-full bg-cyan-400 animate-pulse" }), _jsx("div", { className: "min-w-0", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsxs("span", { className: "text-[10px] font-mono text-cyan-400 font-bold uppercase", children: ["[", selectedCase.id, "]"] }), _jsx("span", { className: "text-xs font-bold font-hud text-white truncate max-w-[180px] lg:max-w-[240px]", children: selectedCase.title })] }) }), _jsx(ChevronDown, { className: "w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300 ml-1 shrink-0" })] })) : (_jsxs("div", { className: "flex items-center gap-4 text-[10px] font-mono text-slate-400", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" }), _jsx("span", { children: "SYSTEM: ONLINE" })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-cyan-400" }), _jsx("span", { children: "DATABASE: READY" })] })] })) }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("button", { onClick: () => {
                                if (!isAuthenticated) {
                                    openAuthModal(undefined, '/cases', 'signin');
                                }
                                else {
                                    navigate('/cases');
                                }
                            }, className: `hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${currentRoute === '/cases'
                                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40'
                                : 'text-slate-300 hover:text-white hover:bg-white/10 border border-white/10'}`, children: [_jsx(FolderOpen, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "EXPLORE CASES" })] }), !isAuthenticated ? (_jsx(Button, { variant: "primary", size: "sm", onClick: () => openAuthModal(undefined, '/dashboard', 'signin'), icon: _jsx(Lock, { className: "w-3.5 h-3.5" }), className: "shadow-[0_0_15px_rgba(6,182,212,0.3)]", children: "SIGN IN" })) : (
                        /* Authenticated Profile Dropdown */
                        _jsxs("div", { className: "relative", ref: profileRef, children: [_jsxs("button", { onClick: () => setProfileMenuOpen(!profileMenuOpen), className: "flex items-center gap-2.5 p-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/40 transition-all cursor-pointer", children: [_jsx("div", { className: "w-8 h-8 rounded-lg overflow-hidden border border-cyan-500/40 relative", children: user?.avatar ? (_jsx("img", { src: user.avatar, alt: user.name, referrerPolicy: "no-referrer", className: "w-full h-full object-cover" })) : (_jsx("div", { className: "w-full h-full bg-cyan-950 flex items-center justify-center text-cyan-400 font-bold font-mono text-xs", children: user?.name?.charAt(0) || 'D' })) }), _jsxs("div", { className: "hidden sm:block text-left pr-1", children: [_jsx("div", { className: "text-xs font-bold text-white font-mono leading-none flex items-center gap-1", children: user?.name }), _jsx("div", { className: "text-[10px] font-mono text-cyan-400/80 mt-0.5", children: user?.badgeNumber || 'DET-7091' })] }), _jsx(ChevronDown, { className: "w-3.5 h-3.5 text-slate-400" })] }), profileMenuOpen && (_jsxs("div", { className: "absolute right-0 mt-2 w-64 rounded-xl bg-[#0a0a0a] border border-white/10 shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl", children: [_jsxs("div", { className: "px-4 py-2.5 border-b border-white/10", children: [_jsx("p", { className: "text-xs font-bold text-white font-mono", children: user?.name }), _jsx("p", { className: "text-[10px] font-mono text-slate-400 truncate", children: user?.email }), _jsxs("div", { className: "flex items-center gap-2 mt-2", children: [_jsx(Badge, { variant: "cyan", size: "sm", children: user?.badgeNumber }), _jsx(Badge, { variant: "slate", size: "sm", children: "LEVEL 5" })] })] }), _jsxs("div", { className: "py-1", children: [_jsxs("button", { onClick: () => {
                                                        navigate('/profile');
                                                        setProfileMenuOpen(false);
                                                    }, className: "w-full px-4 py-2 text-xs font-mono text-slate-300 hover:text-cyan-300 hover:bg-white/5 flex items-center gap-2.5 text-left transition-colors cursor-pointer", children: [_jsx(User, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "MY PROFILE" })] }), _jsxs("button", { onClick: () => {
                                                        navigate('/my-investigations');
                                                        setProfileMenuOpen(false);
                                                    }, className: "w-full px-4 py-2 text-xs font-mono text-slate-300 hover:text-cyan-300 hover:bg-white/5 flex items-center gap-2.5 text-left transition-colors cursor-pointer", children: [_jsx(FolderOpen, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "MY INVESTIGATIONS" })] }), _jsxs("button", { onClick: () => {
                                                        navigate('/cases');
                                                        setProfileMenuOpen(false);
                                                    }, className: "w-full px-4 py-2 text-xs font-mono text-slate-300 hover:text-cyan-300 hover:bg-white/5 flex items-center gap-2.5 text-left transition-colors cursor-pointer", children: [_jsx(Layers, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "CASE ARCHIVE" })] }), _jsxs("button", { onClick: () => {
                                                        navigate('/settings');
                                                        setProfileMenuOpen(false);
                                                    }, className: "w-full px-4 py-2 text-xs font-mono text-slate-300 hover:text-cyan-300 hover:bg-white/5 flex items-center gap-2.5 text-left transition-colors cursor-pointer", children: [_jsx(SettingsIcon, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "SETTINGS" })] })] }), _jsx("div", { className: "border-t border-white/10 pt-1 mt-1", children: _jsxs("button", { onClick: handleSignOut, className: "w-full px-4 py-2 text-xs font-mono text-rose-400 hover:bg-rose-950/40 flex items-center gap-2.5 text-left transition-colors cursor-pointer", children: [_jsx(LogOut, { className: "w-4 h-4" }), _jsx("span", { children: "SIGN OUT" })] }) })] }))] }))] })] }) }));
};
