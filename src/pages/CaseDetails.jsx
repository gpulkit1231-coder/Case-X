import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCase } from '../context/CaseContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { Modal } from '../components/common/Modal';
import { Tabs } from '../components/ui/Tabs';
import { MapPin, Calendar, User, ArrowRight, Edit, Trash2, ScanEye, FolderOpen, Clock, Users, MessageSquareQuote, FileText, Activity, AlertTriangle, RotateCcw, CheckCircle2, FlaskConical, Video } from 'lucide-react';

export const CaseDetails = () => {
    const { caseId } = useParams();
    const navigate = useNavigate();
    const caseContext = useCase() || {};
    const cases = Array.isArray(caseContext.cases) ? caseContext.cases : [];
    const { selectedCaseId, switchCase, deleteCase, resetCase, getCaseActivities } = caseContext;
    const { user } = useAuth() || {};
    const [activeTab, setActiveTab] = useState('overview');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);

    const targetCase = cases.find(c => c?.id === caseId) || cases.find(c => c?.id === selectedCaseId);

    if (!targetCase) {
        return (_jsxs("div", {
            className: "max-w-4xl mx-auto px-4 py-16 text-center font-mono",
            children: [
                _jsx(AlertTriangle, { className: "w-12 h-12 text-amber-400 mx-auto mb-3" }),
                _jsx("h2", { className: "text-lg font-bold text-white mb-2", children: "CASE FILE NOT FOUND" }),
                _jsxs("p", { className: "text-xs text-slate-400 mb-6", children: ["No investigation record exists with identifier: ", caseId] }),
                _jsx(Button, { variant: "primary", size: "sm", onClick: () => navigate('/cases'), children: "RETURN TO CASE ARCHIVE" })
            ]
        }));
    }

    const isCurrentActive = selectedCaseId === targetCase.id;
    const caseActivities = typeof getCaseActivities === 'function' ? (getCaseActivities(targetCase.id) || []) : [];

    const crimeScene = targetCase.crimeScene && typeof targetCase.crimeScene === 'object' ? targetCase.crimeScene : {};
    const hotspots = Array.isArray(crimeScene.hotspots) ? crimeScene.hotspots : [];
    const evidenceList = Array.isArray(targetCase.evidenceList) ? targetCase.evidenceList : [];
    const suspects = Array.isArray(targetCase.suspects) ? targetCase.suspects : [];
    const witnesses = Array.isArray(targetCase.witnesses) ? targetCase.witnesses : [];
    const timeline = Array.isArray(targetCase.timeline) ? targetCase.timeline : [];
    const cctvFeeds = Array.isArray(targetCase.cctvFeeds) ? targetCase.cctvFeeds : [];
    const forensics = Array.isArray(targetCase.forensics) ? targetCase.forensics : [];
    const warrantIssued = Boolean(targetCase?.warrantData?.warrantIssued);
    const progressValue = Number(targetCase.progress) || 0;

    const tabs = [
        { id: 'overview', label: 'DOSSIER OVERVIEW', icon: _jsx(FileText, { className: "w-3.5 h-3.5" }) },
        { id: 'modules', label: 'INVESTIGATION MODULES', icon: _jsx(FolderOpen, { className: "w-3.5 h-3.5" }) },
        { id: 'activity', label: 'ACTIVITY STREAM', icon: _jsx(Activity, { className: "w-3.5 h-3.5" }), badge: caseActivities.length }
    ];

    const priorityColor = {
        CRITICAL: 'rose',
        HIGH: 'amber',
        MEDIUM: 'cyan',
        LOW: 'slate'
    }[targetCase.priority] || 'slate';

    const handleDelete = async () => {
        if (typeof deleteCase !== 'function') return;
        const success = await deleteCase(targetCase.id);
        if (success) {
            setShowDeleteModal(false);
            navigate('/cases');
        }
    };

    return (_jsxs("div", {
        className: "max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-in fade-in duration-200",
        children: [
            _jsx(Modal, {
                isOpen: showDeleteModal,
                onClose: () => setShowDeleteModal(false),
                title: "CONFIRM CASE FILE DELETION",
                children: _jsxs("div", {
                    className: "space-y-4 font-mono text-xs",
                    children: [
                        _jsxs("div", {
                            className: "p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-start gap-3",
                            children: [
                                _jsx(AlertTriangle, { className: "w-5 h-5 shrink-0 text-rose-400 mt-0.5" }),
                                _jsxs("div", {
                                    children: [
                                        _jsx("p", { className: "font-bold text-white mb-1", children: "IRREVERSIBLE ACTION" }),
                                        _jsxs("p", { children: ["Deleting case ", _jsxs("strong", { children: [targetCase.title, " (", targetCase.id, ")"] }), " will permanently erase all associated evidence locker records, suspect ties, timeline sequences, and notes."] })
                                    ]
                                })
                            ]
                        }),
                        _jsxs("div", {
                            className: "flex items-center justify-end gap-3 pt-4 border-t border-white/10",
                            children: [
                                _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setShowDeleteModal(false), children: "CANCEL" }),
                                _jsx(Button, { variant: "primary", size: "sm", onClick: handleDelete, className: "bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]", children: "CONFIRM ARCHIVE / DELETE" })
                            ]
                        })
                    ]
                })
            }),
            _jsxs("div", {
                className: "rounded-2xl bg-slate-900/80 border border-white/10 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden",
                children: [
                    _jsx("div", { className: "absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" }),
                    _jsxs("div", {
                        className: "flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10",
                        children: [
                            _jsxs("div", {
                                className: "space-y-3 max-w-3xl",
                                children: [
                                    _jsxs("div", {
                                        className: "flex flex-wrap items-center gap-2",
                                        children: [
                                            _jsxs("span", { className: "font-mono text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-400/30", children: ["CASE #", targetCase.id] }),
                                            _jsxs(Badge, { variant: priorityColor, size: "sm", children: [targetCase.priority, " PRIORITY"] }),
                                            _jsx(Badge, { variant: targetCase.status === 'SOLVED' ? 'emerald' : 'cyan', size: "sm", children: targetCase.status }),
                                            isCurrentActive && (_jsxs("span", { className: "text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold flex items-center gap-1", children: [_jsx(CheckCircle2, { className: "w-3 h-3" }), " ACTIVE INVESTIGATION"] }))
                                        ]
                                    }),
                                    _jsx("h1", { className: "font-hud font-bold text-2xl sm:text-3xl text-white tracking-wide", children: targetCase.title }),
                                    _jsx("p", { className: "font-mono text-xs sm:text-sm text-slate-300 leading-relaxed", children: targetCase.shortDescription }),
                                    _jsxs("div", {
                                        className: "flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 font-mono text-xs text-slate-400",
                                        children: [
                                            _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx(MapPin, { className: "w-3.5 h-3.5 text-cyan-400" }), targetCase.location] }),
                                            _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-cyan-400" }), targetCase.incidentDate] }),
                                            _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx(User, { className: "w-3.5 h-3.5 text-cyan-400" }), targetCase.leadInvestigator] })
                                        ]
                                    })
                                ]
                            }),
                            _jsxs("div", {
                                className: "flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4 shrink-0",
                                children: [
                                    _jsxs("div", {
                                        className: "flex items-center gap-2 flex-wrap",
                                        children: [
                                            !isCurrentActive && (_jsx(Button, { variant: "primary", size: "sm", onClick: () => switchCase?.(targetCase.id), className: "text-xs shadow-[0_0_15px_rgba(6,182,212,0.3)]", children: "SET AS ACTIVE CASE" })),
                                            _jsx(Button, { variant: "secondary", size: "sm", onClick: () => navigate(`/cases/${targetCase.id}/edit`), icon: _jsx(Edit, { className: "w-3.5 h-3.5 text-slate-300" }), className: "text-xs", children: "EDIT" }),
                                            _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setShowDeleteModal(true), icon: _jsx(Trash2, { className: "w-3.5 h-3.5 text-rose-400" }), className: "text-xs text-rose-400 hover:bg-rose-500/10 border border-rose-500/20", children: "DELETE" })
                                        ]
                                    }),
                                    _jsx("div", { className: "w-full sm:w-56 text-right", children: _jsx(ProgressBar, { progress: progressValue, label: "SOLVABILITY INDEX", variant: progressValue >= 80 ? 'cyan' : 'emerald' }) })
                                ]
                            })
                        ]
                    })
                ]
            }),
            _jsx(Tabs, { tabs: tabs, activeTab: activeTab, onChange: (id) => setActiveTab(id) }),
            activeTab === 'overview' && (_jsxs("div", {
                className: "grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono",
                children: [
                    _jsxs("div", {
                        className: "lg:col-span-2 space-y-6",
                        children: [
                            _jsxs("div", {
                                className: "rounded-2xl bg-white/[0.02] border border-white/10 p-6 space-y-4",
                                children: [
                                    _jsx("h3", { className: "font-hud font-bold text-sm text-cyan-400 tracking-wider uppercase", children: "EXECUTIVE BRIEFING & CRIME SCENE CONTEXT" }),
                                    _jsx("p", { className: "text-xs text-slate-300 leading-relaxed whitespace-pre-line", children: targetCase.fullBriefing || targetCase.shortDescription || '' })
                                ]
                            }),
                            _jsxs("div", {
                                className: "rounded-2xl bg-white/[0.02] border border-white/10 p-6 space-y-4",
                                children: [
                                    _jsx("h3", { className: "font-hud font-bold text-sm text-emerald-400 tracking-wider uppercase", children: "ENVIRONMENTAL PHYSICAL PROFILE" }),
                                    _jsxs("div", {
                                        className: "grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs",
                                        children: [
                                            _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "SCENE NAME" }), _jsx("span", { className: "text-white font-bold", children: crimeScene.name || 'Not recorded' })] }),
                                            _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "FACILITY DIMENSIONS" }), _jsx("span", { className: "text-white font-bold", children: crimeScene.dimensions || 'Not recorded' })] }),
                                            _jsxs("div", { className: "sm:col-span-2", children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "ROOM CHARACTERISTICS" }), _jsx("span", { className: "text-slate-300", children: crimeScene.environmentDescription || 'Not recorded' })] })
                                        ]
                                    })
                                ]
                            })
                        ]
                    }),
                    _jsxs("div", {
                        className: "space-y-4",
                        children: [
                            _jsxs("div", {
                                className: "rounded-2xl bg-white/[0.02] border border-white/10 p-6 space-y-4",
                                children: [
                                    _jsx("h3", { className: "font-hud font-bold text-xs text-slate-300 tracking-wider uppercase", children: "INVESTIGATION REPOSITORIES" }),
                                    _jsxs("div", {
                                        className: "space-y-2 text-xs",
                                        children: [
                                            _jsxs(Link, { to: `/cases/${targetCase.id}/evidence`, className: "flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-400/30 transition-all text-slate-300 hover:text-white", children: [_jsxs("span", { className: "flex items-center gap-2", children: [_jsx(FolderOpen, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "Evidence Locker" })] }), _jsxs("span", { className: "font-bold text-cyan-400", children: [evidenceList.length, " Items"] })] }),
                                            _jsxs(Link, { to: `/cases/${targetCase.id}/suspects`, className: "flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-purple-500/10 border border-white/5 hover:border-purple-400/30 transition-all text-slate-300 hover:text-white", children: [_jsxs("span", { className: "flex items-center gap-2", children: [_jsx(Users, { className: "w-4 h-4 text-purple-400" }), _jsx("span", { children: "Suspect Matrix" })] }), _jsxs("span", { className: "font-bold text-purple-400", children: [suspects.length, " Persons"] })] }),
                                            _jsxs(Link, { to: `/cases/${targetCase.id}/witnesses`, className: "flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-amber-500/10 border border-white/5 hover:border-amber-400/30 transition-all text-slate-300 hover:text-white", children: [_jsxs("span", { className: "flex items-center gap-2", children: [_jsx(MessageSquareQuote, { className: "w-4 h-4 text-amber-400" }), _jsx("span", { children: "Witness Statements" })] }), _jsxs("span", { className: "font-bold text-amber-400", children: [witnesses.length, " Deponents"] })] }),
                                            _jsxs(Link, { to: `/cases/${targetCase.id}/timeline`, className: "flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-400/30 transition-all text-slate-300 hover:text-white", children: [_jsxs("span", { className: "flex items-center gap-2", children: [_jsx(Clock, { className: "w-4 h-4 text-emerald-400" }), _jsx("span", { children: "Reconstructed Timeline" })] }), _jsxs("span", { className: "font-bold text-emerald-400", children: [timeline.length, " Events"] })] })
                                        ]
                                    })
                                ]
                            }),
                            _jsxs("div", {
                                className: "rounded-2xl bg-white/[0.02] border border-white/10 p-5 space-y-3 text-xs",
                                children: [
                                    _jsxs("span", { className: "font-bold text-white block flex items-center gap-2", children: [_jsx(RotateCcw, { className: "w-4 h-4 text-amber-400" }), "Case Simulation Controls"] }),
                                    _jsx("p", { className: "text-[11px] text-slate-400 leading-relaxed", children: "Reset progress to initial state to re-examine crime scene hotspots, clear warrant submissions, and re-solve this case." }),
                                    showResetConfirm ? (_jsxs("div", {
                                        className: "flex items-center gap-2 pt-2",
                                        children: [
                                            _jsx(Button, {
                                                variant: "primary",
                                                size: "sm",
                                                onClick: () => {
                                                    resetCase?.(targetCase.id);
                                                    setShowResetConfirm(false);
                                                },
                                                className: "bg-amber-600 hover:bg-amber-500 text-white text-[11px]",
                                                children: "CONFIRM RESET"
                                            }),
                                            _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setShowResetConfirm(false), className: "text-[11px]", children: "CANCEL" })
                                        ]
                                    })) : (_jsx(Button, { variant: "secondary", size: "sm", onClick: () => setShowResetConfirm(true), icon: _jsx(RotateCcw, { className: "w-3.5 h-3.5 text-amber-400" }), className: "w-full text-[11px] border-white/10", children: "RESET CASE TO ZERO" }))
                                ]
                            })
                        ]
                    })
                ]
            })),
            activeTab === 'modules' && (_jsx("div", {
                className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono",
                children: [
                    {
                        title: 'CRIME SCENE EXAMINATION',
                        desc: 'Explore interactive 2D floor plans, detect trace residue with UV/IR sensors, and package physical hotspots.',
                        to: `/cases/${targetCase.id}/crime-scene`,
                        icon: _jsx(ScanEye, { className: "w-5 h-5 text-cyan-400" }),
                        count: `${hotspots.length} Hotspots`
                    },
                    {
                        title: 'EVIDENCE LOCKER',
                        desc: 'Catalog, verify, filter, and inspect physical, biological, and digital exhibits with forensic lab reports.',
                        to: `/cases/${targetCase.id}/evidence`,
                        icon: _jsx(FolderOpen, { className: "w-5 h-5 text-emerald-400" }),
                        count: `${evidenceList.length} Exhibits`
                    },
                    {
                        title: 'TIMELINE BUILDER',
                        desc: 'Chronological event sequencer with inconsistency flags and cross-correlation with CCTV logs.',
                        to: `/cases/${targetCase.id}/timeline`,
                        icon: _jsx(Clock, { className: "w-5 h-5 text-amber-400" }),
                        count: `${timeline.length} Events`
                    },
                    {
                        title: 'SUSPECT MATRIX',
                        desc: 'Dossiers, threat indices, biometric matches (DNA & fingerprints), motive breakdown, and dual comparison tool.',
                        to: `/cases/${targetCase.id}/suspects`,
                        icon: _jsx(Users, { className: "w-5 h-5 text-purple-400" }),
                        count: `${suspects.length} Suspects`
                    },
                    {
                        title: 'WITNESS INTERVIEWS',
                        desc: 'Interactive depositions, credibility ratings, dynamic interrogation engine, and timeline comparison.',
                        to: `/cases/${targetCase.id}/witnesses`,
                        icon: _jsx(MessageSquareQuote, { className: "w-5 h-5 text-rose-400" }),
                        count: `${witnesses.length} Deponents`
                    },
                    {
                        title: 'INVESTIGATION NOTES',
                        desc: 'Create, edit, and organize detective hypotheses, forensic clues, and procedural notes.',
                        to: `/cases/${targetCase.id}/notes`,
                        icon: _jsx(FileText, { className: "w-5 h-5 text-cyan-400" }),
                        count: 'Case Notes'
                    },
                    {
                        title: 'CCTV SURVEILLANCE',
                        desc: 'Real-time multi-angle optic monitoring, timestamp anomaly scrubbing, and facial recognition capture.',
                        to: `/cases/${targetCase.id}/cctv`,
                        icon: _jsx(Video, { className: "w-5 h-5 text-rose-400" }),
                        count: `${cctvFeeds.length} Feeds`
                    },
                    {
                        title: 'FORENSICS LAB',
                        desc: 'Spectroscopy, DNA sequencing, ballistics analysis, and cyber telemetry examination.',
                        to: `/cases/${targetCase.id}/forensics`,
                        icon: _jsx(FlaskConical, { className: "w-5 h-5 text-cyan-400" }),
                        count: `${forensics.length} Reports`
                    },
                    {
                        title: 'ARREST & JUDICIAL WARRANT',
                        desc: 'Review legal criteria, compile probable cause dossier, and submit warrant for magistrate execution.',
                        to: `/cases/${targetCase.id}/warrant`,
                        icon: _jsx(CheckCircle2, { className: "w-5 h-5 text-emerald-400" }),
                        count: warrantIssued ? 'WARRANT EXECUTED' : 'PENDING PROBABLE CAUSE'
                    }
                ].map(module => (_jsxs(Link, {
                    to: module.to,
                    className: "p-5 rounded-2xl bg-white/[0.02] hover:bg-cyan-500/5 border border-white/10 hover:border-cyan-400/40 transition-all flex flex-col justify-between group cursor-pointer",
                    children: [
                        _jsxs("div", {
                            className: "space-y-3",
                            children: [
                                _jsxs("div", {
                                    className: "flex items-center justify-between",
                                    children: [
                                        _jsx("div", { className: "w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-105 transition-transform", children: module.icon }),
                                        _jsx("span", { className: "text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400", children: module.count })
                                    ]
                                }),
                                _jsx("h4", { className: "font-hud font-bold text-sm text-white group-hover:text-cyan-300", children: module.title }),
                                _jsx("p", { className: "text-xs text-slate-400 leading-relaxed", children: module.desc })
                            ]
                        }),
                        _jsxs("div", {
                            className: "pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-cyan-400 font-bold group-hover:translate-x-0.5 transition-transform",
                            children: [_jsx("span", { children: "OPEN MODULE" }), _jsx(ArrowRight, { className: "w-4 h-4" })]
                        })
                    ]
                }, module.title)))
            })),
            activeTab === 'activity' && (_jsxs("div", {
                className: "rounded-2xl bg-white/[0.02] border border-white/10 p-6 font-mono text-xs",
                children: [
                    _jsxs("h3", { className: "font-hud font-bold text-sm text-white tracking-wider uppercase mb-4 flex items-center gap-2", children: [_jsx(Activity, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "CASE ACTIVITY CHRONOLOGY" })] }),
                    caseActivities.length === 0 ? (_jsx("p", { className: "text-slate-500 py-8 text-center", children: "No logged activity records for this case yet." })) : (_jsx("div", {
                        className: "divide-y divide-white/5",
                        children: caseActivities.map((act, idx) => (_jsxs("div", {
                            className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2",
                            children: [
                                _jsxs("div", {
                                    children: [
                                        _jsx("span", { className: "text-[10px] font-bold text-cyan-400 px-1.5 py-0.2 rounded bg-cyan-500/10 border border-cyan-400/20 mr-2", children: act?.actionType || 'LOG' }),
                                        _jsx("span", { className: "text-slate-200", children: act?.description || '' })
                                    ]
                                }),
                                _jsx("span", { className: "text-[11px] text-slate-500 shrink-0", children: act?.timestamp || '' })
                            ]
                        }, act?.id || idx)))
                    }))
                ]
            }))
        ]
    }));
};