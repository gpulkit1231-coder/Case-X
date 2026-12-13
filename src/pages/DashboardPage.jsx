import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCase } from '../context/CaseContext';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { Button } from '../components/common/Button';
import { ScanEye, FolderOpen, Clock, Users, MessageSquareQuote, Video, FlaskConical, Cpu, Gavel, ShieldAlert, MapPin, Calendar, ArrowRight, CheckCircle2, AlertTriangle, RotateCcw, Plus, FileText, Activity, Layers, Globe, Star, CheckSquare, Square, Server, Eye, Send, ShieldCheck, Flame, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { formatDateTime } from '../utils/dateTime';

export const DashboardPage = ({ navigate: propNavigate, onOpenCaseSelector }) => {
    const routerNavigate = useNavigate();
    const navigate = propNavigate || routerNavigate;
    const caseContext = useCase() || {};
    const {
        selectedCase,
        cases: rawCases = [],
        recentCases: rawRecentCases = [],
        activities: rawActivities = [],
        preferences: rawPreferences = {},
        switchCase,
        resetCase,
        getCaseActivities,
        tasks: rawTasks = [],
        updateTaskStatus,
        notes: rawNotes = [],
        addNote,
        deleteNote,
        notifications = [],
        markNotificationRead,
        favoriteCaseIds: rawFavoriteCaseIds = [],
        toggleFavoriteCase,
        recentlyViewed,
        showToast
    } = caseContext;
    const { user } = useAuth() || {};
    const [confirmReset, setConfirmReset] = useState(false);

    // Quick Note state
    const [quickNoteTitle, setQuickNoteTitle] = useState('');
    const [quickNoteContent, setQuickNoteContent] = useState('');
    const [quickNoteCategory, setQuickNoteCategory] = useState('CLUE');

    // Real API & Server Health Status
    const [apiHealth, setApiHealth] = useState({
        online: false,
        emailConfigured: false,
        loading: true
    });

    useEffect(() => {
        let isMounted = true;
        const checkHealth = async () => {
            try {
                const [healthRes, emailRes] = await Promise.all([
                    fetch('/api/health').catch(() => null),
                    fetch('/api/auth/email-config-status').catch(() => null)
                ]);
                const healthData = healthRes && healthRes.ok ? await healthRes.json() : null;
                const emailData = emailRes && emailRes.ok ? await emailRes.json() : null;
                if (isMounted) {
                    setApiHealth({
                        online: !!healthData && healthData.status === 'ok',
                        uptime: healthData?.uptime,
                        emailConfigured: !!emailData?.configured,
                        emailUser: emailData?.user || null,
                        loading: false
                    });
                }
            }
            catch (err) {
                if (isMounted) {
                    setApiHealth(prev => ({ ...prev, online: false, loading: false }));
                }
            }
        };
        checkHealth();
        const interval = setInterval(checkHealth, 30000);
        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, []);

    if (!selectedCase) {
        return (_jsxs("div", {
            className: "max-w-7xl mx-auto px-4 py-16 text-center font-mono",
            children: [
                _jsx("h2", { className: "text-xl text-cyan-400 font-bold mb-3", children: "NO ACTIVE CASE LOADED" }),
                _jsx("p", { className: "text-xs text-slate-400 mb-6", children: "Select or register an investigation case to initiate the Command Center." }),
                _jsx(Button, { variant: "primary", onClick: () => navigate('/cases'), children: "Browse Case Library" })
            ]
        }));
    }

    const cases = Array.isArray(rawCases) ? rawCases : [];
    const recentCases = Array.isArray(rawRecentCases) ? rawRecentCases : [];
    const activities = Array.isArray(rawActivities) ? rawActivities : [];
    const tasks = Array.isArray(rawTasks) ? rawTasks : [];
    const notes = Array.isArray(rawNotes) ? rawNotes : [];
    const favoriteCaseIds = Array.isArray(rawFavoriteCaseIds) ? rawFavoriteCaseIds : [];
    const showWidgets = {
        recentlyViewed: true,
        recentActivity: true,
        upcomingEvents: true,
        recentEvidence: true,
        priorityAlerts: true,
        ...(rawPreferences?.showWidgets || {})
    };
    const dateTimeFormat = rawPreferences?.dateTimeFormat;

    const safeEvidenceList = Array.isArray(selectedCase.evidenceList) ? selectedCase.evidenceList : [];
    const safeHotspots = Array.isArray(selectedCase.crimeScene?.hotspots) ? selectedCase.crimeScene.hotspots : [];
    const safeSuspects = Array.isArray(selectedCase.suspects) ? selectedCase.suspects : [];
    const safeWitnesses = Array.isArray(selectedCase.witnesses) ? selectedCase.witnesses : [];
    const safeTimeline = Array.isArray(selectedCase.timeline) ? selectedCase.timeline : [];
    const safeForensics = Array.isArray(selectedCase.forensics) ? selectedCase.forensics : [];
    const safeCctvFeeds = Array.isArray(selectedCase.cctvFeeds) ? selectedCase.cctvFeeds : [];
    const safeBoardConnections = Array.isArray(selectedCase.boardConnections) ? selectedCase.boardConnections : [];
    const safeBoardNodes = Array.isArray(selectedCase.boardNodes) ? selectedCase.boardNodes : [];
    const safeTags = Array.isArray(selectedCase.tags) ? selectedCase.tags : [];
    const warrantIssued = Boolean(selectedCase?.warrantData?.warrantIssued);

    // Derive all data-driven statistics directly from real application state
    const totalCasesCount = cases.length;
    const activeCasesCount = cases.filter(c => c?.status === 'ACTIVE').length;
    const underReviewCasesCount = cases.filter(c => c?.status === 'UNDER INVESTIGATION').length;
    const solvedCasesCount = cases.filter(c => c?.status === 'SOLVED').length;
    const pendingCasesCount = cases.filter(c => c?.status === 'COLD CASE' || c?.status === 'RESTRICTED').length;
    const allEvidence = cases.flatMap(c => (Array.isArray(c?.evidenceList) ? c.evidenceList : []));
    const totalEvidenceCount = allEvidence.length;
    const collectedEvidenceCount = safeEvidenceList.filter(e => e?.status === 'COLLECTED').length;
    const verifiedEvidenceCount = safeEvidenceList.filter(e => e?.analysisResults?.verified).length;
    const awaitingReviewCount = allEvidence.filter(e => e?.reviewStatus !== 'REVIEWED').length;
    const totalSuspectsCount = cases.reduce((acc, c) => acc + (Array.isArray(c?.suspects) ? c.suspects.length : 0), 0);
    const totalWitnessesCount = cases.reduce((acc, c) => acc + (Array.isArray(c?.witnesses) ? c.witnesses.length : 0), 0);
    const pendingTasksCount = tasks.filter(t => t?.status !== 'COMPLETED').length;
    const progressPercent = Number(selectedCase.progress) || 0;
    const inspectedHotspotsCount = safeHotspots.filter(h => h?.inspected).length;
    const verifiedWitnessesCount = safeWitnesses.filter(w => w?.verificationStatus === 'VERIFIED').length;
    const caseActivities = typeof getCaseActivities === 'function' ? (getCaseActivities(selectedCase.id) || []) : [];
    const caseTasks = tasks.filter(t => t?.caseId === selectedCase.id || !t?.caseId);
    const caseNotes = notes.filter(n => n?.caseId === selectedCase.id);
    const casePendingEvidence = safeEvidenceList.filter(item => item?.reviewStatus !== 'REVIEWED').length;
    const caseOpenTasks = caseTasks.filter(task => task?.status !== 'COMPLETED').length;
    const caseActiveLeads = safeSuspects.filter(suspect => suspect?.status !== 'CLEAR').length;
    const caseWitnessFollowUps = safeWitnesses.filter(witness => witness?.verificationStatus !== 'VERIFIED').length;
    const caseFlaggedEvents = safeTimeline.filter(event => event?.flaggedInconsistency || event?.flagged).length;
    const casePendingForensics = safeForensics.filter(report => report?.status !== 'COMPLETED').length;
    const caseNetworkSources = safeCctvFeeds.filter(feed => Boolean(feed?.streamUrl)).length;
    const caseBoardLinks = safeBoardConnections.length;
    const favoriteCases = cases.filter(c => favoriteCaseIds.includes(c?.id));

    // Current formatted date
    const todayFormatted = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    // Priority alerts calculation
    const criticalCases = cases.filter(c => c?.priority === 'CRITICAL' && c?.status !== 'SOLVED');
    const overdueTasks = tasks.filter(t => t?.status !== 'COMPLETED' && t?.dueDate && new Date(t.dueDate) < new Date());
    const pendingExhibits = allEvidence.filter(e => e?.reviewStatus !== 'REVIEWED' && e?.status === 'COLLECTED');
    const recentGlobalActivity = activities.filter(activity => cases.some(item => item?.id === activity?.caseId)).slice(0, 4);
    const upcomingInterviews = cases.flatMap(item => (Array.isArray(item?.witnesses) ? item.witnesses : [])
        .filter(witness => witness?.nextInterviewDate && Date.parse(witness.nextInterviewDate) >= Date.now())
        .map(witness => ({ caseId: item.id, caseTitle: item.title, witness })))
        .sort((a, b) => Date.parse(a.witness.nextInterviewDate || '') - Date.parse(b.witness.nextInterviewDate || '')).slice(0, 4);
    const recentTimelineEvents = cases.flatMap(item => (Array.isArray(item?.timeline) ? item.timeline : []).map(event => ({ caseId: item.id, caseTitle: item.title, event })))
        .sort((a, b) => `${b.event?.date || ''} ${b.event?.time || ''}`.localeCompare(`${a.event?.date || ''} ${a.event?.time || ''}`)).slice(0, 4);

    const handleSaveQuickNote = async (e) => {
        e.preventDefault();
        if (!quickNoteContent.trim() || typeof addNote !== 'function')
            return;
        const saved = await addNote({
            caseId: selectedCase.id,
            title: quickNoteTitle.trim() || `Clue Observation #${Date.now().toString().slice(-4)}`,
            content: quickNoteContent.trim(),
            category: quickNoteCategory,
            author: user?.name || 'Investigator'
        });
        if (!saved) return;
        setQuickNoteTitle('');
        setQuickNoteContent('');
    };

    const handleToggleTask = async (task) => {
        if (typeof updateTaskStatus !== 'function') return;
        const nextStatus = task?.status === 'COMPLETED' ? 'TODO' : 'COMPLETED';
        await updateTaskStatus(task.id, nextStatus);
    };

    const modules = [
        {
            id: `/cases/${selectedCase.id}/crime-scene`,
            title: 'CRIME SCENE',
            subtitle: `${inspectedHotspotsCount}/${safeHotspots.length} HOTSPOTS LOGGED`,
            description: 'Explore 2D coordinates with Normal, UV, and IR forensic spectrums.',
            icon: _jsx(ScanEye, { className: "w-5 h-5 text-cyan-400" })
        },
        {
            id: `/cases/${selectedCase.id}/evidence`,
            title: 'EVIDENCE LOCKER',
            subtitle: `${collectedEvidenceCount}/${safeEvidenceList.length} COLLECTED`,
            description: 'Physical, biological, trace, and digital chain-of-custody archive.',
            icon: _jsx(FolderOpen, { className: "w-5 h-5 text-emerald-400" })
        },
        {
            id: `/cases/${selectedCase.id}/timeline`,
            title: 'TIMELINE BUILDER',
            subtitle: `${safeTimeline.length} CHRONO EVENTS`,
            description: 'Sequence incident timestamps and evaluate timeline coherence score.',
            icon: _jsx(Clock, { className: "w-5 h-5 text-amber-400" })
        },
        {
            id: `/cases/${selectedCase.id}/suspects`,
            title: 'SUSPECT MATRIX',
            subtitle: `${safeSuspects.length} PERSONS OF INTEREST`,
            description: 'Compare alibis, DNA/fingerprint matches, and algorithmic risk ratings.',
            icon: _jsx(Users, { className: "w-5 h-5 text-purple-400" })
        },
        {
            id: `/cases/${selectedCase.id}/witnesses`,
            title: 'WITNESS INTERVIEWS',
            subtitle: `${verifiedWitnessesCount}/${safeWitnesses.length} STATEMENTS VERIFIED`,
            description: 'Conduct simulated cross-examinations and test credibility indexes.',
            icon: _jsx(MessageSquareQuote, { className: "w-5 h-5 text-rose-400" })
        },
        {
            id: `/cases/${selectedCase.id}/notes`,
            title: 'INVESTIGATION NOTES',
            subtitle: `${caseNotes.length} RECORDED NOTES`,
            description: 'Log detective theories, link evidence exhibits, and catalog case notes.',
            icon: _jsx(FileText, { className: "w-5 h-5 text-cyan-400" })
        },
        {
            id: `/cases/${selectedCase.id}/cctv`,
            title: 'CCTV SURVEILLANCE',
            subtitle: `${safeCctvFeeds.length} OPTICAL CHANNELS`,
            description: 'Scrub timecoded footage, analyze frame anomalies, and capture visual proof.',
            icon: _jsx(Video, { className: "w-5 h-5 text-rose-400" })
        },
        {
            id: `/cases/${selectedCase.id}/forensics`,
            title: 'FORENSICS LAB',
            subtitle: `${safeForensics.length} SCIENTIFIC REPORTS`,
            description: 'Mass spectrometry, toxicology assays, and DNA sequencing findings.',
            icon: _jsx(FlaskConical, { className: "w-5 h-5 text-cyan-400" })
        },
        {
            id: `/cases/${selectedCase.id}/warrant`,
            title: 'FINAL ARREST WARRANT',
            subtitle: warrantIssued ? 'WARRANT EXECUTED' : 'AWAITING FILING',
            description: 'Present judicial probable cause dossier to conclude investigation.',
            icon: _jsx(Gavel, { className: "w-5 h-5 text-amber-400" })
        }
    ];

    return (_jsxs("div", {
        className: "max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-200",
        children: [
            _jsxs("div", {
                className: "flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-white/10 font-mono",
                children: [
                    _jsxs("div", {
                        children: [
                            _jsxs("div", {
                                className: "flex items-center gap-2 mb-1",
                                children: [
                                    _jsx("span", { className: "w-2 h-2 rounded-full bg-cyan-400 animate-ping" }),
                                    _jsxs("span", { className: "text-[10px] text-cyan-400 font-bold uppercase tracking-widest", children: ["CASEX COMMAND CENTER // ", todayFormatted.toUpperCase()] })
                                ]
                            }),
                            _jsxs("h2", { className: "font-hud font-bold text-2xl sm:text-3xl text-white tracking-wide", children: ["WELCOME, ", user?.name ? user.name.toUpperCase() : 'LEAD INVESTIGATOR', "."] }),
                            _jsxs("p", { className: "text-xs text-slate-400 mt-0.5", children: ["Digital Forensics & Incident Dossier \u2022 Active Case #", selectedCase.id] })
                        ]
                    }),
                    _jsxs("div", {
                        className: "hidden",
                        children: [
                            _jsx(Button, { variant: "primary", size: "sm", onClick: () => navigate('/cases/new'), icon: _jsx(Plus, { className: "w-3.5 h-3.5" }), className: "text-xs", children: "CREATE CASE" }),
                            _jsx(Button, { variant: "secondary", size: "sm", onClick: () => navigate(`/cases/${selectedCase.id}/evidence/new`), icon: _jsx(FolderOpen, { className: "w-3.5 h-3.5 text-emerald-400" }), className: "text-xs", children: "ADD EVIDENCE" }),
                            _jsx(Button, { variant: "secondary", size: "sm", onClick: () => navigate(`/tasks`), icon: _jsx(CheckSquare, { className: "w-3.5 h-3.5 text-purple-400" }), className: "text-xs", children: "CREATE TASK" }),
                            _jsx(Button, { variant: "secondary", size: "sm", onClick: () => navigate('/cases'), icon: _jsx(Layers, { className: "w-3.5 h-3.5 text-cyan-400" }), className: "text-xs", children: "VIEW CASES" }),
                            _jsx(Button, { variant: "ghost", size: "sm", onClick: () => navigate('/intelligence'), icon: _jsx(Globe, { className: "w-3.5 h-3.5 text-amber-400" }), className: "text-xs border border-white/10", children: "EXTERNAL INTEL" })
                        ]
                    })
                ]
            }),
            _jsxs("div", {
                className: "p-6 rounded-2xl bg-slate-900/80 border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.8)] relative overflow-hidden backdrop-blur-xl",
                children: [
                    _jsx("div", { className: "absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" }),
                    _jsxs("div", {
                        className: "flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10",
                        children: [
                            _jsxs("div", {
                                className: "space-y-3 max-w-3xl",
                                children: [
                                    _jsxs("div", {
                                        className: "flex flex-wrap items-center gap-2.5",
                                        children: [
                                            _jsxs("span", { className: "text-xs font-mono font-bold text-cyan-400 tracking-wider bg-cyan-500/10 px-2.5 py-0.5 rounded border border-cyan-400/30", children: ["CASE #", selectedCase.id] }),
                                            _jsxs(Badge, { variant: selectedCase.priority === 'CRITICAL' ? 'rose' : 'amber', size: "sm", children: ["PRIORITY: ", selectedCase.priority] }),
                                            _jsx(Badge, { variant: "cyan", size: "sm", dot: true, children: selectedCase.status }),
                                            _jsx(Badge, { variant: "slate", size: "sm", children: selectedCase.type })
                                        ]
                                    }),
                                    _jsx("h1", { className: "text-2xl sm:text-3xl font-bold font-hud text-white tracking-wide", children: selectedCase.title }),
                                    _jsx("p", { className: "font-mono text-xs text-slate-300 leading-relaxed", children: selectedCase.shortDescription }),
                                    _jsxs("div", {
                                        className: "flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-1",
                                        children: [
                                            _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(MapPin, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: selectedCase.location })] }),
                                            _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: selectedCase.incidentDate })] }),
                                            _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(ShieldAlert, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsxs("span", { children: ["LEAD: ", selectedCase.leadInvestigator] })] })
                                        ]
                                    })
                                ]
                            }),
                            _jsxs("div", {
                                className: "flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0",
                                children: [
                                    _jsxs("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                            _jsx(Button, { variant: "secondary", size: "sm", onClick: () => navigate(`/cases/${selectedCase.id}/workspace`), icon: _jsx(Cpu, { className: "w-3.5 h-3.5 text-cyan-400" }), className: "text-xs", children: "WORKSPACE" }),
                                            onOpenCaseSelector && (_jsx(Button, { variant: "secondary", size: "sm", onClick: onOpenCaseSelector, className: "text-xs", children: "SWITCH CASE" })),
                                            confirmReset ? (_jsxs("div", {
                                                className: "flex items-center gap-1.5 bg-slate-900 border border-rose-500/50 p-1 rounded-lg",
                                                children: [
                                                    _jsx(Button, {
                                                        variant: "primary",
                                                        size: "sm",
                                                        onClick: () => {
                                                            resetCase?.(selectedCase.id);
                                                            setConfirmReset(false);
                                                        },
                                                        className: "text-[10px] py-1 px-2 bg-rose-600 hover:bg-rose-500 text-white",
                                                        children: "RESET NOW"
                                                    }),
                                                    _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setConfirmReset(false), className: "text-[10px] py-1 px-2 text-slate-400", children: "CANCEL" })
                                                ]
                                            })) : (_jsx(Button, { variant: "ghost", size: "sm", onClick: () => setConfirmReset(true), icon: _jsx(RotateCcw, { className: "w-3.5 h-3.5 text-cyan-400" }), className: "text-xs border border-white/10 hover:border-cyan-500/40 text-slate-300", children: "RESET" }))
                                        ]
                                    }),
                                    _jsx("div", { className: "w-full sm:w-56 text-right", children: _jsx(ProgressBar, { value: progressPercent, label: "CASE TASK PROGRESS", size: "md", variant: progressPercent > 70 ? 'emerald' : 'cyan' }) })
                                ]
                            })
                        ]
                    })
                ]
            }),
            _jsxs("section", {
                className: "grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4 font-mono",
                children: [
                    _jsxs("article", {
                        className: "p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#0b1726] to-[#090d16] border border-cyan-500/20 space-y-3",
                        children: [
                            _jsxs("div", {
                                className: "flex flex-wrap items-center gap-2",
                                children: [
                                    _jsx("span", { className: "text-[10px] tracking-widest uppercase font-bold text-cyan-300", children: "Case file briefing" }),
                                    safeTags.includes('SAMPLE-DATA') || safeTags.includes('FICTIONAL') ? _jsx(Badge, { variant: "purple", size: "sm", children: "FICTIONAL DEMO RECORD" }) : null
                                ]
                            }),
                            _jsx("h2", { className: "text-lg font-bold font-hud text-white", children: selectedCase.title }),
                            _jsx("p", { className: "text-xs text-slate-300 leading-relaxed", children: selectedCase.fullBriefing || selectedCase.shortDescription }),
                            _jsx("p", { className: "text-[11px] text-slate-400 leading-relaxed", children: "This briefing summarizes the selected shared case file. Confirm source documents and independently verify recorded statements before relying on any detail." })
                        ]
                    }),
                    _jsxs("article", {
                        className: "p-5 rounded-2xl bg-[#0a0f1d] border border-white/10 space-y-3",
                        children: [
                            _jsx("h3", { className: "text-[10px] tracking-widest uppercase font-bold text-amber-300", children: "Current investigation focus" }),
                            _jsxs("p", { className: "text-xs text-slate-300 leading-relaxed", children: [casePendingEvidence ? `${casePendingEvidence} evidence item(s) in this case still need review.` : 'No evidence review is currently pending for this case.', " ", caseOpenTasks ? `${caseOpenTasks} investigation task(s) remain open.` : 'No open case tasks are recorded.'] }),
                            _jsxs("p", { className: "text-xs text-slate-400 leading-relaxed", children: [verifiedWitnessesCount, " of ", safeWitnesses.length, " witness record(s) are marked verified; the case timeline currently contains ", safeTimeline.length, " event(s). These are record statuses and counts, not conclusions about responsibility."] }),
                            _jsx("p", { className: "text-[11px] text-cyan-200 leading-relaxed", children: "Suggested workflow: review pending exhibits, document witness follow-up, and add task progress only as investigation work is completed." })
                        ]
                    })
                ]
            }),
            _jsxs("div", {
                className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 font-mono",
                children: [
                    _jsx(StatCard, { label: "TOTAL CASES", value: totalCasesCount, subValue: `${solvedCasesCount} Solved • ${underReviewCasesCount} Under review • ${pendingCasesCount} Cold / restricted`, icon: _jsx(Layers, { className: "w-4 h-4" }), variant: "cyan" }),
                    _jsx(StatCard, { label: "ACTIVE CASES", value: activeCasesCount, subValue: "Active Operations", icon: _jsx(ShieldAlert, { className: "w-4 h-4" }), variant: "amber" }),
                    _jsx(StatCard, { label: "TOTAL EVIDENCE", value: totalEvidenceCount, subValue: `${collectedEvidenceCount} in Custody`, icon: _jsx(FolderOpen, { className: "w-4 h-4" }), variant: "cyan" }),
                    _jsx(StatCard, { label: "AWAITING REVIEW", value: awaitingReviewCount, subValue: "Evidence Triage Queue", icon: _jsx(FlaskConical, { className: "w-4 h-4" }), variant: "rose" }),
                    _jsx(StatCard, { label: "PERSONS OF INTEREST", value: `${totalSuspectsCount} / ${totalWitnessesCount}`, subValue: "Suspects / Witnesses", icon: _jsx(Users, { className: "w-4 h-4" }), variant: "purple" }),
                    _jsx(StatCard, { label: "PENDING TASKS", value: pendingTasksCount, subValue: "Action Items Open", icon: _jsx(CheckSquare, { className: "w-4 h-4" }), variant: pendingTasksCount > 5 ? 'amber' : 'emerald' })
                ]
            }),
            _jsxs("section", {
                className: "space-y-3",
                children: [
                    _jsxs("div", {
                        className: "flex items-end justify-between gap-3",
                        children: [
                            _jsxs("div", {
                                children: [
                                    _jsx("h3", { className: "text-xs font-bold text-cyan-300 uppercase tracking-widest", children: "Selected Case Points" }),
                                    _jsxs("p", { className: "mt-1 text-[10px] font-mono text-slate-500", children: ["Live counts from ", selectedCase.id, "; open a section to review its linked records."] })
                                ]
                            }),
                            _jsx("span", { className: "text-[9px] font-mono text-slate-500", children: "UPDATED FROM SHARED CASE DATA" })
                        ]
                    }),
                    _jsxs("div", {
                        className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 font-mono",
                        children: [
                            _jsxs(Link, { to: `/cases/${selectedCase.id}/suspects`, className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-amber-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-amber-300", children: "Suspect leads" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [caseActiveLeads, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: ["/ ", safeSuspects.length] })] }), _jsx("span", { className: "block mt-1 text-[10px] text-slate-500", children: "Records not marked clear; not a finding of guilt." })] }),
                            _jsxs(Link, { to: `/cases/${selectedCase.id}/witnesses`, className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-purple-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-purple-300", children: "Witness follow-up" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [caseWitnessFollowUps, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: "unverified" })] }), _jsxs("span", { className: "block mt-1 text-[10px] text-slate-500", children: [safeWitnesses.length, " witness record(s) on this case."] })] }),
                            _jsxs(Link, { to: `/cases/${selectedCase.id}/evidence`, className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-cyan-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-cyan-300", children: "Evidence review" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [casePendingEvidence, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: "pending" })] }), _jsxs("span", { className: "block mt-1 text-[10px] text-slate-500", children: ["Of ", safeEvidenceList.length, " linked exhibits."] })] }),
                            _jsxs(Link, { to: `/cases/${selectedCase.id}/timeline`, className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-rose-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-rose-300", children: "Timeline checks" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [caseFlaggedEvents, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: "flagged" })] }), _jsxs("span", { className: "block mt-1 text-[10px] text-slate-500", children: [safeTimeline.length, " recorded events."] })] }),
                            _jsxs(Link, { to: `/cases/${selectedCase.id}/forensics`, className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-emerald-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-emerald-300", children: "Forensics reports" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [safeForensics.length, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: "total" })] }), _jsxs("span", { className: "block mt-1 text-[10px] text-slate-500", children: [casePendingForensics, " report(s) not marked complete."] })] }),
                            _jsxs(Link, { to: `/cases/${selectedCase.id}/cctv`, className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-cyan-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-cyan-300", children: "Camera sources" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [caseNetworkSources, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: "connected" })] }), _jsx("span", { className: "block mt-1 text-[10px] text-slate-500", children: "Browser-playable network sources saved to this case." })] }),
                            _jsxs(Link, { to: `/cases/${selectedCase.id}/detective-board`, className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-rose-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-rose-300", children: "Board connections" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [caseBoardLinks, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: "threads" })] }), _jsxs("span", { className: "block mt-1 text-[10px] text-slate-500", children: ["Among ", safeBoardNodes.length, " linked board leads."] })] }),
                            _jsxs(Link, { to: `/cases/${selectedCase.id}/notes`, className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-indigo-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-indigo-300", children: "Investigation notes" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [caseNotes.length, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: "saved" })] }), _jsx("span", { className: "block mt-1 text-[10px] text-slate-500", children: "Shared notes linked to this case file." })] }),
                            _jsxs(Link, { to: "/tasks", className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-amber-400/40 transition-colors", children: [_jsx("span", { className: "block text-[10px] uppercase text-amber-300", children: "Open case tasks" }), _jsxs("strong", { className: "block mt-1 text-xl text-white", children: [caseOpenTasks, " ", _jsxs("span", { className: "text-xs font-normal text-slate-500", children: "open" })] }), _jsx("span", { className: "block mt-1 text-[10px] text-slate-500", children: "Progress reflects completed checklist and task items." })] })
                        ]
                    })
                ]
            }),
            _jsxs("div", {
                className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 font-mono",
                children: [
                    _jsxs("section", { className: `${showWidgets.recentlyViewed ? '' : 'hidden'} p-4 rounded-2xl bg-[#0a0f1d] border border-white/10 space-y-3`, children: [_jsx("h3", { className: "text-xs font-bold text-cyan-300 uppercase tracking-wider", children: "Recent cases" }), recentCases.length ? recentCases.slice(0, 4).map(item => _jsxs(Link, { to: `/cases/${item.id}`, onClick: () => switchCase?.(item.id), className: "block rounded-lg border border-white/5 p-2 hover:border-cyan-400/40", children: [_jsxs("span", { className: "block text-[10px] text-cyan-400", children: [item.id, " \u00B7 ", item.status] }), _jsx("span", { className: "text-xs text-white", children: item.title })] }, item.id)) : _jsx("p", { className: "text-xs text-slate-500", children: "No recently viewed cases." })] }),
                    _jsxs("section", { className: `${showWidgets.recentActivity ? '' : 'hidden'} p-4 rounded-2xl bg-[#0a0f1d] border border-white/10 space-y-3`, children: [_jsx("h3", { className: "text-xs font-bold text-emerald-300 uppercase tracking-wider", children: "Recent investigation activity" }), recentGlobalActivity.length ? recentGlobalActivity.map(activity => _jsxs("div", { className: "border-b border-white/5 pb-2", children: [_jsx("p", { className: "text-xs text-slate-200", children: activity.description }), _jsxs("span", { className: "text-[10px] text-slate-500", children: [activity.caseId, " \u00B7 ", activity.timestamp] })] }, activity.id)) : _jsx("p", { className: "text-xs text-slate-500", children: "No activity recorded yet." })] }),
                    _jsxs("section", { className: `${showWidgets.upcomingEvents ? '' : 'hidden'} p-4 rounded-2xl bg-[#0a0f1d] border border-white/10 space-y-3`, children: [_jsx("h3", { className: "text-xs font-bold text-amber-300 uppercase tracking-wider", children: "Upcoming witness interviews" }), upcomingInterviews.length ? upcomingInterviews.map(({ caseId, caseTitle, witness }) => _jsxs(Link, { to: `/cases/${caseId}/witnesses`, className: "block border-b border-white/5 pb-2", children: [_jsx("span", { className: "block text-xs text-white", children: witness.name }), _jsxs("span", { className: "text-[10px] text-slate-400", children: [caseTitle, " \u00B7 ", formatDateTime(witness.nextInterviewDate, dateTimeFormat)] })] }, `${caseId}-${witness.id}`)) : _jsx("p", { className: "text-xs text-slate-500", children: "No upcoming interviews scheduled." })] }),
                    _jsxs("section", { className: `${showWidgets.upcomingEvents ? '' : 'hidden'} p-4 rounded-2xl bg-[#0a0f1d] border border-white/10 space-y-3`, children: [_jsx("h3", { className: "text-xs font-bold text-purple-300 uppercase tracking-wider", children: "Recent timeline events" }), recentTimelineEvents.length ? recentTimelineEvents.map(({ caseId, caseTitle, event }) => _jsxs(Link, { to: `/cases/${caseId}/timeline`, className: "block border-b border-white/5 pb-2", children: [_jsx("span", { className: "block text-xs text-white", children: event.title }), _jsxs("span", { className: "text-[10px] text-slate-400", children: [caseTitle, " \u00B7 ", event.date || event.time] })] }, `${caseId}-${event.id}`)) : _jsx("p", { className: "text-xs text-slate-500", children: "No timeline events recorded." })] }),
                    _jsxs("section", { className: `${showWidgets.recentEvidence ? '' : 'hidden'} p-4 rounded-2xl bg-[#0a0f1d] border border-white/10 space-y-3`, children: [_jsx("h3", { className: "text-xs font-bold text-emerald-300 uppercase tracking-wider", children: "Recent evidence" }), allEvidence.length ? [...allEvidence].sort((a, b) => String(b?.timestamp || '').localeCompare(String(a?.timestamp || ''))).slice(0, 4).map(item => _jsxs(Link, { to: `/cases/${cases.find(c => Array.isArray(c?.evidenceList) && c.evidenceList.some(e => e?.id === item?.id))?.id || selectedCase.id}/evidence/${item.id}`, className: "block border-b border-white/5 pb-2", children: [_jsx("span", { className: "block text-xs text-white", children: item.title }), _jsxs("span", { className: "text-[10px] text-slate-400", children: [item.code, " \u00B7 ", item.reviewStatus === 'REVIEWED' ? 'Reviewed' : 'Pending review'] })] }, item.id)) : _jsx("p", { className: "text-xs text-slate-500", children: "No evidence records." })] })
                ]
            }),
            showWidgets.priorityAlerts && (criticalCases.length > 0 || overdueTasks.length > 0 || pendingExhibits.length > 0) && (_jsxs("div", {
                className: "p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono",
                children: [
                    _jsxs("div", {
                        className: "flex items-start gap-3",
                        children: [
                            _jsx(Flame, { className: "w-5 h-5 text-rose-400 shrink-0 mt-0.5" }),
                            _jsxs("div", {
                                children: [
                                    _jsx("strong", { className: "text-rose-200 block uppercase tracking-wider", children: "Priority Alerts Active" }),
                                    _jsxs("p", { className: "text-slate-300 mt-0.5", children: [criticalCases.length, " critical case(s) \u00B7 ", overdueTasks.length, " overdue task(s) \u00B7 ", pendingExhibits.length, " pending exhibit(s)"] })
                                ]
                            })
                        ]
                    }),
                    _jsx(Link, { to: "/evidence/review", className: "text-cyan-300 hover:underline shrink-0", children: "Review Queue \u2192" })
                ]
            }))
        ]
    }));
};