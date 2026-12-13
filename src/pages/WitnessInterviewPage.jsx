import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useCase } from '../context/CaseContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ProgressBar } from '../components/common/ProgressBar';
import { MessageSquareQuote, CheckCircle, AlertTriangle, Send, FileText, Sparkles, Clock, Search, Plus, Trash2, Edit, Download, RotateCcw, LayoutGrid, Table as TableIcon, Info, Calendar } from 'lucide-react';
export const WitnessInterviewPage = () => {
    const { cases, selectedCase, addWitness, updateWitness, deleteWitness, verifyWitness, flagWitness, addWitnessNote, interviews, addInterview, deleteInterview, showToast } = useCase();
    // Search, Filter, Sort, Scope, Pagination States
    const [searchQuery, setSearchQuery] = useState('');
    const [caseScope, setCaseScope] = useState('CURRENT');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [interviewFilter, setInterviewFilter] = useState('ALL');
    const [sortBy, setSortBy] = useState('CREDIBILITY_DESC');
    const [viewMode, setViewMode] = useState('CARDS');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(6);
    // Selected Witness for Detail / Interview Session Modal
    const [selectedWitness, setSelectedWitness] = useState(null);
    const [activeModalTab, setActiveModalTab] = useState('dossier');
    const [compareWitness, setCompareWitness] = useState(null);
    // Add / Edit Witness Modal state
    const [showAddEditModal, setShowAddEditModal] = useState(false);
    const [editingWitness, setEditingWitness] = useState(null);
    const [witnessFormData, setWitnessFormData] = useState({
        name: '',
        occupation: '',
        relationship: '',
        statement: '',
        verificationStatus: 'UNVERIFIED',
        credibility: 80,
        keyClues: '',
        notes: '',
        caseId: selectedCase?.id || ''
    });
    // Delete Dialog state
    const [witnessToDelete, setWitnessToDelete] = useState(null);
    // Interactive Deposition Logger state
    const [showAddInterviewForm, setShowAddInterviewForm] = useState(false);
    const [interviewInterviewer, setInterviewInterviewer] = useState('Det. Pulkit Gupta');
    const [interviewLocation, setInterviewLocation] = useState('12th Precinct Interrogation Room A');
    const [interviewNotes, setInterviewNotes] = useState('');
    const [interviewKeyFindings, setInterviewKeyFindings] = useState('');
    // Simulated Q&A Practice Sandbox state
    const [interrogationInput, setInterrogationInput] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [isTyping, setIsTyping] = useState(false);
    const timerRef = useRef(null);
    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);
    // Reset pagination when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, caseScope, statusFilter, interviewFilter, sortBy]);
    if (!selectedCase) {
        return _jsx("div", { className: "p-8 text-center font-mono text-cyan-400", children: "NO CASE SELECTED" });
    }
    // Pool of witnesses based on scope
    const pool = useMemo(() => {
        if (caseScope === 'ALL') {
            return cases.flatMap(c => (c.witnesses || []).map(w => ({ ...w, _caseId: c.id, _caseTitle: c.title })));
        }
        return (selectedCase.witnesses || []).map(w => ({ ...w, _caseId: selectedCase.id, _caseTitle: selectedCase.title }));
    }, [cases, selectedCase, caseScope]);
    // Filtered witnesses
    const filteredWitnesses = useMemo(() => {
        return pool.filter(w => {
            const q = searchQuery.toLowerCase().trim();
            const matchesSearch = !q ||
                w.name.toLowerCase().includes(q) ||
                w.occupation.toLowerCase().includes(q) ||
                w.relationship.toLowerCase().includes(q) ||
                w.statement.toLowerCase().includes(q) ||
                w.id.toLowerCase().includes(q);
            if (!matchesSearch)
                return false;
            if (statusFilter !== 'ALL' && w.verificationStatus !== statusFilter) {
                return false;
            }
            const hasHistory = (w.interviewHistory && w.interviewHistory.length > 0) || interviews.some(i => i.witnessId === w.id);
            if (interviewFilter === 'HAS_INTERVIEW' && !hasHistory)
                return false;
            if (interviewFilter === 'NO_INTERVIEW' && hasHistory)
                return false;
            return true;
        }).sort((a, b) => {
            const credA = a.credibilityScore ?? a.credibility ?? 70;
            const credB = b.credibilityScore ?? b.credibility ?? 70;
            if (sortBy === 'NAME_ASC')
                return a.name.localeCompare(b.name);
            if (sortBy === 'CREDIBILITY_DESC')
                return credB - credA;
            if (sortBy === 'CREDIBILITY_ASC')
                return credA - credB;
            if (sortBy === 'STATUS')
                return a.verificationStatus.localeCompare(b.verificationStatus);
            return 0;
        });
    }, [pool, searchQuery, statusFilter, interviewFilter, sortBy, interviews]);
    // Pagination calculation
    const totalItems = filteredWitnesses.length;
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    const paginatedWitnesses = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredWitnesses.slice(start, start + pageSize);
    }, [filteredWitnesses, currentPage, pageSize]);
    // Open Add Modal
    const handleOpenAdd = () => {
        setEditingWitness(null);
        setWitnessFormData({
            name: '',
            occupation: '',
            relationship: '',
            statement: '',
            verificationStatus: 'UNVERIFIED',
            credibility: 80,
            keyClues: '',
            notes: '',
            caseId: selectedCase.id
        });
        setShowAddEditModal(true);
    };
    // Open Edit Modal
    const handleOpenEdit = (w) => {
        setEditingWitness(w);
        setWitnessFormData({
            name: w.name,
            occupation: w.occupation,
            relationship: w.relationship,
            statement: w.statement,
            verificationStatus: w.verificationStatus,
            credibility: w.credibilityScore ?? w.credibility ?? 80,
            keyClues: (w.keyClues || []).join(', '),
            notes: w.notes || '',
            caseId: w._caseId || selectedCase.id
        });
        setShowAddEditModal(true);
    };
    // Submit Add / Edit Form
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!witnessFormData.name.trim() || !witnessFormData.statement.trim()) {
            showToast('Name and Sworn Statement are required fields.', 'warning');
            return;
        }
        const cluesList = witnessFormData.keyClues
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);
        const targetCaseId = witnessFormData.caseId || selectedCase.id;
        if (editingWitness) {
            const saved = await updateWitness(targetCaseId, {
                ...editingWitness,
                name: witnessFormData.name.trim(),
                occupation: witnessFormData.occupation.trim(),
                relationship: witnessFormData.relationship.trim(),
                statement: witnessFormData.statement.trim(),
                verificationStatus: witnessFormData.verificationStatus,
                credibility: Number(witnessFormData.credibility),
                credibilityScore: Number(witnessFormData.credibility),
                keyClues: cluesList,
                notes: witnessFormData.notes.trim()
            });
            if (!saved) return;
        }
        else {
            const created = await addWitness(targetCaseId, {
                name: witnessFormData.name.trim(),
                occupation: witnessFormData.occupation.trim(),
                relationship: witnessFormData.relationship.trim(),
                avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 99999999)}?w=400&auto=format&fit=crop&q=80`,
                statement: witnessFormData.statement.trim(),
                verificationStatus: witnessFormData.verificationStatus,
                credibility: Number(witnessFormData.credibility),
                credibilityScore: Number(witnessFormData.credibility),
                keyClues: cluesList,
                notes: witnessFormData.notes.trim() || 'Fictional demo record.',
                interviewHistory: []
            });
            if (!created) return;
        }
        setShowAddEditModal(false);
    };
    // Confirm delete
    const handleConfirmDelete = async () => {
        if (witnessToDelete) {
            const deleted = await deleteWitness(witnessToDelete.caseId, witnessToDelete.id);
            if (!deleted) return;
            setWitnessToDelete(null);
        }
    };
    // Export CSV
    const handleExportCsv = () => {
        const headers = ['ID', 'Case ID', 'Name', 'Occupation', 'Relationship', 'Verification Status', 'Credibility Index', 'Official Sworn Statement', 'Key Clues'];
        const rows = filteredWitnesses.map(w => [
            `"${w.id}"`,
            `"${w._caseId}"`,
            `"${w.name.replace(/"/g, '""')}"`,
            `"${w.occupation.replace(/"/g, '""')}"`,
            `"${w.relationship.replace(/"/g, '""')}"`,
            `"${w.verificationStatus}"`,
            w.credibilityScore ?? w.credibility ?? 70,
            `"${w.statement.replace(/"/g, '""')}"`,
            `"${(w.keyClues || []).join('; ')}"`
        ]);
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `CaseX_Witness_Directory_${selectedCase.id}_${Date.now()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        showToast('Witness Directory exported to CSV.', 'success');
    };
    // Open detailed session modal
    const handleOpenInterviewSession = (w) => {
        setSelectedWitness(w);
        setActiveModalTab('dossier');
        setShowAddInterviewForm(false);
        setChatHistory([
            {
                sender: 'witness',
                text: `Official Recorded Statement on File: "${w.statement}"`,
                time: 'Logged at Scene'
            }
        ]);
    };
    // Simulated Q&A handler
    const handleSendSimulatedMessage = (e) => {
        e.preventDefault();
        if (!interrogationInput.trim() || !selectedWitness)
            return;
        const question = interrogationInput.trim();
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setChatHistory((prev) => [...prev, { sender: 'investigator', text: question, time: now }]);
        setInterrogationInput('');
        setIsTyping(true);
        if (timerRef.current)
            clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            let response = '';
            const qLower = question.toLowerCase();
            if (qLower.includes('time') || qLower.includes('when') || qLower.includes('clock') || qLower.includes('hour')) {
                response = `As I told officers, my watch read right around the incident hour when I noticed the irregular sound and sudden power drop.`;
            }
            else if (qLower.includes('who') || qLower.includes('suspect') || qLower.includes('saw') || qLower.includes('see')) {
                response = `I observed a purposeful silhouette wearing dark utility gear moving swiftly along the perimeter. They avoided direct camera angles.`;
            }
            else if (qLower.includes('door') || qLower.includes('safe') || qLower.includes('vault') || qLower.includes('key')) {
                response = `That sector has electronic badge restrictions. Entry required active insider access or specialized electronic spoofing equipment.`;
            }
            else if (qLower.includes('alibi') || qLower.includes('you')) {
                response = `I have cooperated with every forensic inquiry, Detective. My station logs and badge swipes confirm my location.`;
            }
            else {
                response = `I have reported every detail I can recall clearly. Please cross-reference my statement with physical access telemetry.`;
            }
            setChatHistory((prev) => [...prev, { sender: 'witness', text: response, time: now }]);
            setIsTyping(false);
            addWitnessNote(selectedWitness.id, `Simulated Q&A: ${question}`);
        }, 600);
    };
    // Add real interview record into CaseContext
    const handleSaveInterviewRecord = (e) => {
        e.preventDefault();
        if (!selectedWitness || !interviewNotes.trim())
            return;
        const targetCaseId = selectedWitness._caseId || selectedCase.id;
        const findingsList = interviewKeyFindings
            .split(',')
            .map(f => f.trim())
            .filter(Boolean);
        addInterview({
            caseId: targetCaseId,
            witnessId: selectedWitness.id,
            witnessName: selectedWitness.name,
            interviewerName: interviewInterviewer.trim() || 'Det. Pulkit Gupta',
            interviewDate: new Date().toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
            location: interviewLocation.trim() || 'Police Station',
            notes: interviewNotes.trim(),
            keyFindings: findingsList.length > 0 ? findingsList : ['Standard witness deposition recorded without contradiction.']
        });
        setInterviewNotes('');
        setInterviewKeyFindings('');
        setShowAddInterviewForm(false);
        showToast('Interview session logged to case record.', 'success');
    };
    const handleVerify = (wId) => {
        verifyWitness(wId);
        showToast('Witness testimony verified and marked in case record.', 'success');
        if (selectedWitness && selectedWitness.id === wId) {
            setSelectedWitness(prev => (prev ? { ...prev, verificationStatus: 'VERIFIED' } : null));
        }
    };
    const handleFlag = (wId) => {
        flagWitness(wId);
        showToast('Witness statement flagged for potential contradiction.', 'warning');
        if (selectedWitness && selectedWitness.id === wId) {
            setSelectedWitness(prev => (prev ? { ...prev, verificationStatus: 'FLAGGED' } : null));
        }
    };
    const handleClearFilters = () => {
        setSearchQuery('');
        setStatusFilter('ALL');
        setInterviewFilter('ALL');
        setSortBy('CREDIBILITY_DESC');
    };
    // Interviews associated with selected witness
    const witnessInterviews = useMemo(() => {
        if (!selectedWitness)
            return [];
        return interviews.filter(i => i.witnessId === selectedWitness.id);
    }, [selectedWitness, interviews]);
    return (_jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 font-mono animate-in fade-in duration-200", children: [_jsxs("div", { className: "p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/20 text-xs flex items-center justify-between gap-3 text-slate-300", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Info, { className: "w-4 h-4 text-purple-400 shrink-0" }), _jsxs("span", { children: [_jsx("strong", { children: "Educational Simulation Sandbox:" }), " Eyewitness statements and credibility indicators are fictional demonstration records. Credibility indexes are subjective investigator assessments and must be independently corroborated."] })] }), _jsx("span", { className: "text-[10px] uppercase font-bold text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded shrink-0 hidden md:inline", children: "ST1/ST2 SEC-5" })] }), _jsxs("div", { className: "flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-cyan-500/20", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsx("span", { className: "w-2 h-2 rounded-full bg-purple-400 animate-pulse" }), _jsxs("span", { className: "text-xs text-cyan-400 uppercase tracking-widest font-bold", children: ["WITNESS DIRECTORY & DEPOSITION LOG // CASE #", selectedCase.id] })] }), _jsx("h1", { className: "text-2xl sm:text-3xl font-bold font-hud text-white tracking-wide", children: "WITNESS INTERVIEWS & CROSS-EXAMINATION" }), _jsx("p", { className: "text-xs text-slate-400 mt-0.5", children: "Audit recorded sworn statements, log interview transcripts, and cross-reference testimony with authenticated incident timelines." })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx(Button, { variant: "primary", size: "sm", onClick: handleOpenAdd, icon: _jsx(Plus, { className: "w-3.5 h-3.5" }), className: "text-xs", children: "ADD WITNESS" }), _jsx(Button, { variant: "secondary", size: "sm", onClick: handleExportCsv, icon: _jsx(Download, { className: "w-3.5 h-3.5 text-cyan-400" }), className: "text-xs", children: "EXPORT CSV" }), _jsxs("div", { className: "px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs", children: [_jsx("span", { className: "text-slate-400", children: "TOTAL:" }), ' ', _jsx("span", { className: "text-white font-bold", children: pool.length })] })] })] }), _jsxs("div", { className: "p-4 rounded-2xl bg-[#090d16] border border-white/10 space-y-3", children: [_jsxs("div", { className: "flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" }), _jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search by witness name, occupation, statement excerpt, ID...", className: "w-full pl-9 pr-4 py-2 text-xs bg-black/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [_jsxs("div", { className: "flex items-center bg-black/60 p-1 rounded-xl border border-white/10 text-xs", children: [_jsxs("button", { onClick: () => setCaseScope('CURRENT'), className: `px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${caseScope === 'CURRENT'
                                                    ? 'bg-purple-500 text-slate-950 font-bold'
                                                    : 'text-slate-400 hover:text-white'}`, children: ["CURRENT CASE (#", selectedCase.id, ")"] }), _jsxs("button", { onClick: () => setCaseScope('ALL'), className: `px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${caseScope === 'ALL'
                                                    ? 'bg-purple-500 text-slate-950 font-bold'
                                                    : 'text-slate-400 hover:text-white'}`, children: ["ALL CASES (", cases.length, ")"] })] }), _jsxs("div", { className: "flex items-center bg-black/60 p-1 rounded-xl border border-white/10 text-xs", children: [_jsx("button", { onClick: () => setViewMode('CARDS'), className: `p-1.5 rounded-lg cursor-pointer ${viewMode === 'CARDS' ? 'bg-purple-500/20 text-purple-300' : 'text-slate-400 hover:text-white'}`, title: "Card Grid", children: _jsx(LayoutGrid, { className: "w-3.5 h-3.5" }) }), _jsx("button", { onClick: () => setViewMode('TABLE'), className: `p-1.5 rounded-lg cursor-pointer ${viewMode === 'TABLE' ? 'bg-purple-500/20 text-purple-300' : 'text-slate-400 hover:text-white'}`, title: "Data Table", children: _jsx(TableIcon, { className: "w-3.5 h-3.5" }) })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Verification Status" }), _jsxs("select", { value: statusFilter, onChange: (e) => setStatusFilter(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "ALL", children: "All Statuses" }), _jsx("option", { value: "VERIFIED", children: "Verified Only" }), _jsx("option", { value: "UNVERIFIED", children: "Unverified Only" }), _jsx("option", { value: "FLAGGED", children: "Flagged Contradictions" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Interview Log" }), _jsxs("select", { value: interviewFilter, onChange: (e) => setInterviewFilter(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "ALL", children: "All Records" }), _jsx("option", { value: "HAS_INTERVIEW", children: "Has Logged Sessions" }), _jsx("option", { value: "NO_INTERVIEW", children: "Awaiting Formal Interview" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Sort Order" }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "CREDIBILITY_DESC", children: "Credibility (High-Low)" }), _jsx("option", { value: "CREDIBILITY_ASC", children: "Credibility (Low-High)" }), _jsx("option", { value: "NAME_ASC", children: "Name (A-Z)" }), _jsx("option", { value: "STATUS", children: "Verification State" })] })] }), _jsxs("div", { className: "flex items-end gap-2", children: [_jsxs("div", { className: "flex-1", children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Page Size" }), _jsxs("select", { value: pageSize, onChange: (e) => setPageSize(Number(e.target.value)), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none", children: [_jsx("option", { value: 6, children: "6 per page" }), _jsx("option", { value: 12, children: "12 per page" }), _jsx("option", { value: 24, children: "24 per page" })] })] }), _jsx("button", { onClick: handleClearFilters, className: "p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer", title: "Reset Filters", children: _jsx(RotateCcw, { className: "w-4 h-4" }) })] })] }), _jsxs("div", { className: "flex items-center justify-between text-xs pt-1 border-t border-white/5", children: [_jsxs("span", { className: "text-[11px] text-slate-400", children: ["Showing ", _jsx("strong", { className: "text-white", children: filteredWitnesses.length }), " of", ' ', _jsx("strong", { className: "text-purple-400", children: pool.length }), " recorded deponents"] }), (searchQuery || statusFilter !== 'ALL' || interviewFilter !== 'ALL') && (_jsx("button", { onClick: handleClearFilters, className: "text-[10px] text-purple-400 hover:underline cursor-pointer", children: "Clear Active Filters" }))] })] }), filteredWitnesses.length === 0 ? (_jsxs("div", { className: "p-12 text-center rounded-2xl bg-slate-900/40 border border-white/10 space-y-3", children: [_jsx(AlertTriangle, { className: "w-10 h-10 text-amber-400 mx-auto" }), _jsx("h3", { className: "font-hud font-bold text-white text-base", children: "NO MATCHING WITNESS RECORDS" }), _jsx("p", { className: "text-xs text-slate-400 max-w-md mx-auto", children: "No eyewitness statement in this scope matches your active search and filter parameters." }), _jsx(Button, { variant: "secondary", size: "sm", onClick: handleClearFilters, children: "RESET FILTERS" })] })) : viewMode === 'CARDS' ? (
            /* Card Grid View */
            _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: paginatedWitnesses.map((w) => {
                    const cred = w.credibilityScore ?? w.credibility ?? 70;
                    const statusVariant = {
                        VERIFIED: 'emerald',
                        UNVERIFIED: 'cyan',
                        FLAGGED: 'rose'
                    }[w.verificationStatus];
                    return (_jsxs("div", { className: "p-5 rounded-2xl bg-[#090d16]/90 border border-white/10 hover:border-purple-500/50 transition-all duration-200 flex flex-col justify-between group", children: [_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-12 h-12 rounded-xl bg-purple-950/80 border border-purple-500/40 flex items-center justify-center text-purple-300 font-bold font-mono text-sm shrink-0", children: w.avatar ? (_jsx("img", { src: w.avatar, alt: w.name, className: "w-full h-full rounded-xl object-cover" })) : (w.name.charAt(0)) }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsxs("span", { className: "text-[9px] font-mono text-slate-500 uppercase", children: ["#", w.id] }), _jsx("span", { className: "text-[9px] px-1.5 py-0.2 rounded font-bold bg-white/5 text-purple-300", children: w._caseId })] }), _jsx("h3", { className: "font-hud font-bold text-base text-white group-hover:text-purple-300 transition-colors", children: w.name }), _jsx("p", { className: "text-[11px] text-slate-400 uppercase", children: w.occupation })] })] }), _jsx(Badge, { variant: statusVariant, size: "sm", dot: true, children: w.verificationStatus })] }), _jsxs("div", { className: "space-y-2.5", children: [_jsxs("div", { className: "text-xs text-slate-400", children: [_jsx("span", { className: "text-slate-500 uppercase font-bold text-[9px] block", children: "CASE RELATION:" }), _jsx("span", { className: "text-slate-200 text-[11px]", children: w.relationship })] }), _jsx("div", { className: "p-2.5 rounded-xl bg-black/40 border border-white/5", children: _jsx(ProgressBar, { value: cred, label: "SUBJECTIVE CREDIBILITY APPRAISAL", size: "sm", variant: cred > 75 ? 'emerald' : cred > 50 ? 'cyan' : 'amber' }) })] }), _jsxs("div", { className: "p-3 rounded-xl bg-white/[0.01] border border-white/5 text-[11px] text-slate-300 italic leading-relaxed line-clamp-3", children: ["\"", w.statement, "\""] }), w.keyClues && w.keyClues.length > 0 && (_jsx("div", { className: "flex flex-wrap gap-1", children: w.keyClues.map((clue, idx) => (_jsx("span", { className: "text-[9px] px-2 py-0.5 rounded bg-white/5 text-cyan-300 border border-white/10", children: clue }, idx))) }))] }), _jsxs("div", { className: "mt-4 pt-3 border-t border-white/5 space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsx(Button, { variant: "primary", size: "sm", onClick: () => handleOpenInterviewSession(w), icon: _jsx(MessageSquareQuote, { className: "w-3.5 h-3.5" }), className: "flex-1 text-[11px]", children: "DEPOSITION & SESSIONS" }), _jsx("button", { onClick: () => handleVerify(w.id), className: "p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer", title: "Verify Testimony", children: _jsx(CheckCircle, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => handleFlag(w.id), className: "p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer", title: "Flag Contradiction", children: _jsx(AlertTriangle, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => handleOpenEdit(w), className: "p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer", title: "Edit Deponent", children: _jsx(Edit, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => setWitnessToDelete({ id: w.id, name: w.name, caseId: w._caseId || selectedCase.id }), className: "p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer", title: "Delete Record", children: _jsx(Trash2, { className: "w-4 h-4" }) })] }), _jsx(Button, { variant: "secondary", size: "sm", onClick: () => setCompareWitness(w), icon: _jsx(Clock, { className: "w-3.5 h-3.5 text-cyan-400" }), className: "w-full text-[10px]", children: "COMPARE WITH TIMELINE" })] })] }, w.id));
                }) })) : (
            /* Data Table View */
            _jsx("div", { className: "rounded-2xl bg-[#090d16] border border-white/10 overflow-hidden overflow-x-auto text-xs", children: _jsxs("table", { className: "w-full text-left font-mono", children: [_jsx("thead", { className: "bg-white/5 border-b border-white/10 text-[10px] uppercase text-slate-400", children: _jsxs("tr", { children: [_jsx("th", { className: "p-3", children: "Witness Name" }), _jsx("th", { className: "p-3", children: "Case ID" }), _jsx("th", { className: "p-3", children: "Role / Relation" }), _jsx("th", { className: "p-3", children: "Status" }), _jsx("th", { className: "p-3", children: "Credibility" }), _jsx("th", { className: "p-3", children: "Statement Summary" }), _jsx("th", { className: "p-3 text-right", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-white/5", children: paginatedWitnesses.map((w) => (_jsxs("tr", { className: "hover:bg-white/[0.02] transition-colors", children: [_jsxs("td", { className: "p-3", children: [_jsx("span", { className: "font-bold text-white block text-xs", children: w.name }), _jsx("span", { className: "text-[10px] text-slate-400", children: w.occupation })] }), _jsx("td", { className: "p-3 text-purple-300 text-[11px]", children: w._caseId }), _jsx("td", { className: "p-3 text-slate-300 text-[11px]", children: w.relationship }), _jsx("td", { className: "p-3", children: _jsx(Badge, { variant: w.verificationStatus === 'VERIFIED' ? 'emerald' : w.verificationStatus === 'FLAGGED' ? 'rose' : 'cyan', size: "sm", children: w.verificationStatus }) }), _jsx("td", { className: "p-3", children: _jsxs("span", { className: "font-bold text-white", children: [w.credibilityScore ?? w.credibility ?? 70, "%"] }) }), _jsxs("td", { className: "p-3 text-slate-300 text-[11px] max-w-xs truncate italic", children: ["\"", w.statement, "\""] }), _jsx("td", { className: "p-3 text-right", children: _jsxs("div", { className: "flex items-center justify-end gap-1.5", children: [_jsx(Button, { variant: "secondary", size: "sm", onClick: () => handleOpenInterviewSession(w), className: "text-[10px] py-1 px-2", children: "SESSIONS" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => handleOpenEdit(w), className: "text-[10px] py-1 px-2 text-slate-300", children: "EDIT" }), _jsx("button", { onClick: () => setWitnessToDelete({ id: w.id, name: w.name, caseId: w._caseId || selectedCase.id }), className: "p-1.5 rounded bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] }) })] }, w.id))) })] }) })), totalPages > 1 && (_jsxs("div", { className: "flex items-center justify-between pt-2 text-xs", children: [_jsxs("span", { className: "text-slate-400", children: ["Page ", _jsx("strong", { className: "text-white", children: currentPage }), " of ", _jsx("strong", { className: "text-white", children: totalPages })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Button, { variant: "secondary", size: "sm", disabled: currentPage <= 1, onClick: () => setCurrentPage(prev => Math.max(1, prev - 1)), className: "text-xs", children: "PREVIOUS" }), Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (_jsx("button", { onClick: () => setCurrentPage(p), className: `w-7 h-7 rounded-lg text-xs font-bold transition-colors cursor-pointer ${currentPage === p
                                    ? 'bg-purple-500 text-slate-950'
                                    : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'}`, children: p }, p))), _jsx(Button, { variant: "secondary", size: "sm", disabled: currentPage >= totalPages, onClick: () => setCurrentPage(prev => Math.min(totalPages, prev + 1)), className: "text-xs", children: "NEXT" })] })] })), _jsx(Modal, { isOpen: showAddEditModal, onClose: () => setShowAddEditModal(false), title: editingWitness ? `EDIT WITNESS DEPOSITION // #${editingWitness.id}` : 'ENROLL NEW EYEWITNESS', subtitle: "Catalog sworn statements, role relations, and credibility indicators", maxWidth: "2xl", children: _jsxs("form", { onSubmit: handleFormSubmit, className: "space-y-4 font-mono text-xs", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Target Case *" }), _jsx("select", { value: witnessFormData.caseId, onChange: (e) => setWitnessFormData({ ...witnessFormData, caseId: e.target.value }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400", children: cases.map(c => (_jsxs("option", { value: c.id, children: ["#", c.id, " - ", c.title] }, c.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Full Legal Name *" }), _jsx("input", { type: "text", required: true, value: witnessFormData.name, onChange: (e) => setWitnessFormData({ ...witnessFormData, name: e.target.value }), placeholder: "e.g. Evelyn St. Claire", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Occupation / Title *" }), _jsx("input", { type: "text", required: true, value: witnessFormData.occupation, onChange: (e) => setWitnessFormData({ ...witnessFormData, occupation: e.target.value }), placeholder: "e.g. Head Concierge", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Relation to Incident *" }), _jsx("input", { type: "text", required: true, value: witnessFormData.relationship, onChange: (e) => setWitnessFormData({ ...witnessFormData, relationship: e.target.value }), placeholder: "e.g. Monitored elevator lobby", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Verification Status" }), _jsxs("select", { value: witnessFormData.verificationStatus, onChange: (e) => setWitnessFormData({ ...witnessFormData, verificationStatus: e.target.value }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "UNVERIFIED", children: "UNVERIFIED" }), _jsx("option", { value: "VERIFIED", children: "VERIFIED" }), _jsx("option", { value: "FLAGGED", children: "FLAGGED CONTRADICTION" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Official Recorded Sworn Statement *" }), _jsx("textarea", { required: true, rows: 3, value: witnessFormData.statement, onChange: (e) => setWitnessFormData({ ...witnessFormData, statement: e.target.value }), placeholder: "Record exact sworn testimony captured during police or detective intake...", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Subjective Credibility Index (0-100)" }), _jsx("input", { type: "number", min: 0, max: 100, value: witnessFormData.credibility, onChange: (e) => setWitnessFormData({ ...witnessFormData, credibility: Number(e.target.value) }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none" }), _jsx("span", { className: "text-[9px] text-slate-500 mt-0.5 block", children: "Subjective evaluation index for educational tracking." })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Key Clues (Comma Separated)" }), _jsx("input", { type: "text", value: witnessFormData.keyClues, onChange: (e) => setWitnessFormData({ ...witnessFormData, keyClues: e.target.value }), placeholder: "e.g. Heard high pitch hum, Saw elevator bypass", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Detective Field Notes" }), _jsx("textarea", { rows: 2, value: witnessFormData.notes, onChange: (e) => setWitnessFormData({ ...witnessFormData, notes: e.target.value }), placeholder: "Observations regarding demeanor, corroborating security camera logs, or inconsistencies...", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none" })] }), _jsxs("div", { className: "flex items-center justify-end gap-2 pt-3 border-t border-white/10", children: [_jsx(Button, { variant: "ghost", size: "sm", type: "button", onClick: () => setShowAddEditModal(false), children: "CANCEL" }), _jsx(Button, { variant: "primary", size: "sm", type: "submit", children: editingWitness ? 'SAVE CHANGES' : 'CREATE WITNESS RECORD' })] })] }) }), _jsx(ConfirmDialog, { isOpen: Boolean(witnessToDelete), title: "CONFIRM WITNESS RECORD REMOVAL", message: `Are you sure you want to delete witness record "${witnessToDelete?.name}"? Any linked interrogation sessions will also be unlinked.`, confirmLabel: "DELETE WITNESS", variant: "danger", onConfirm: handleConfirmDelete, onCancel: () => setWitnessToDelete(null) }), _jsx(Modal, { isOpen: Boolean(selectedWitness), onClose: () => setSelectedWitness(null), title: selectedWitness ? `DEPOSITION DOSSIER // ${selectedWitness.name.toUpperCase()}` : 'WITNESS SESSION', subtitle: selectedWitness ? `Role: ${selectedWitness.occupation} • Case #${selectedWitness._caseId}` : '', maxWidth: "3xl", children: selectedWitness && (_jsxs("div", { className: "space-y-4 font-mono text-xs", children: [_jsxs("div", { className: "flex border-b border-white/10 pb-2 gap-2 text-xs", children: [_jsxs("button", { onClick: () => setActiveModalTab('dossier'), className: `px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${activeModalTab === 'dossier'
                                        ? 'bg-purple-500 text-slate-950 font-bold'
                                        : 'text-slate-400 hover:text-white bg-white/5'}`, children: [_jsx(FileText, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["OFFICIAL DEPOSITION & SESSIONS (", witnessInterviews.length, ")"] })] }), _jsxs("button", { onClick: () => setActiveModalTab('simulator'), className: `px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${activeModalTab === 'simulator'
                                        ? 'bg-cyan-500 text-slate-950 font-bold'
                                        : 'text-slate-400 hover:text-white bg-white/5'}`, children: [_jsx(Sparkles, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "SIMULATED PRACTICE SANDBOX" })] }), _jsxs("button", { onClick: () => {
                                        setCompareWitness(selectedWitness);
                                        setSelectedWitness(null);
                                    }, className: "px-3 py-1.5 rounded-lg text-slate-400 hover:text-white bg-white/5 transition-colors cursor-pointer flex items-center gap-1.5", children: [_jsx(Clock, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "TIMELINE CORRELATION" })] })] }), activeModalTab === 'dossier' && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "p-4 rounded-xl bg-slate-950 border border-white/10 space-y-2.5", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-[10px] text-purple-400 font-bold uppercase tracking-wider", children: "OFFICIAL SWORN STATEMENT (ON FILE)" }), _jsx(Badge, { variant: selectedWitness.verificationStatus === 'VERIFIED' ? 'emerald' : selectedWitness.verificationStatus === 'FLAGGED' ? 'rose' : 'cyan', size: "sm", children: selectedWitness.verificationStatus })] }), _jsxs("p", { className: "text-slate-200 text-xs italic leading-relaxed bg-black/40 p-3 rounded-lg border border-white/5", children: ["\"", selectedWitness.statement, "\""] }), _jsxs("div", { className: "flex items-center justify-between text-[11px] text-slate-400 pt-1", children: [_jsxs("span", { children: ["Deponent: ", _jsx("strong", { className: "text-white", children: selectedWitness.name })] }), _jsxs("span", { children: ["Credibility Index: ", _jsxs("strong", { className: "text-cyan-400", children: [selectedWitness.credibilityScore ?? selectedWitness.credibility ?? 70, "%"] }), " (Subjective)"] })] }), _jsxs("div", { className: "flex items-center gap-2 pt-2 border-t border-white/5", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => handleVerify(selectedWitness.id), icon: _jsx(CheckCircle, { className: "w-3.5 h-3.5 text-emerald-400" }), className: "text-[10px]", children: "MARK VERIFIED" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => handleFlag(selectedWitness.id), icon: _jsx(AlertTriangle, { className: "w-3.5 h-3.5 text-rose-400" }), className: "text-[10px] text-rose-400 hover:bg-rose-500/10", children: "FLAG CONTRADICTION" })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h4", { className: "text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2", children: [_jsx(Clock, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsxs("span", { children: ["PERSISTED INTERVIEW TRANSCRIPTS & NOTES (", witnessInterviews.length, ")"] })] }), !showAddInterviewForm && (_jsx(Button, { variant: "secondary", size: "sm", onClick: () => setShowAddInterviewForm(true), icon: _jsx(Plus, { className: "w-3.5 h-3.5" }), className: "text-[10px]", children: "LOG INTERVIEW SESSION" }))] }), showAddInterviewForm && (_jsxs("form", { onSubmit: handleSaveInterviewRecord, className: "p-4 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-3", children: [_jsx("div", { className: "text-xs font-bold font-hud text-purple-300", children: "RECORD FORMAL INTERVIEW DEPOSITION" }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Interviewer Name *" }), _jsx("input", { type: "text", required: true, value: interviewInterviewer, onChange: (e) => setInterviewInterviewer(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Interview Location *" }), _jsx("input", { type: "text", required: true, value: interviewLocation, onChange: (e) => setInterviewLocation(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Interview Notes & Questions Raised *" }), _jsx("textarea", { required: true, rows: 3, value: interviewNotes, onChange: (e) => setInterviewNotes(e.target.value), placeholder: "Record key interrogation dialogue, behavioral cues, and deponent reactions...", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Key Findings (Comma Separated)" }), _jsx("input", { type: "text", value: interviewKeyFindings, onChange: (e) => setInterviewKeyFindings(e.target.value), placeholder: "e.g. Confirmed seeing red vehicle, Denies hearing acoustic alarm", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white" })] }), _jsxs("div", { className: "flex items-center justify-end gap-2 pt-2", children: [_jsx(Button, { variant: "ghost", size: "sm", type: "button", onClick: () => setShowAddInterviewForm(false), children: "CANCEL" }), _jsx(Button, { variant: "primary", size: "sm", type: "submit", children: "SAVE DEPOSITION SESSION" })] })] })), witnessInterviews.length === 0 ? (_jsx("p", { className: "p-4 rounded-xl bg-white/[0.01] border border-white/5 text-center text-slate-500 text-xs", children: "No formal interview sessions logged yet for this deponent. Click \"Log Interview Session\" to register a formal deposition." })) : (_jsx("div", { className: "space-y-3", children: witnessInterviews.map((item) => (_jsxs("div", { className: "p-3.5 rounded-xl bg-slate-950 border border-white/10 space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between text-xs", children: [_jsxs("span", { className: "font-bold text-white flex items-center gap-1.5", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-purple-400" }), _jsx("span", { children: item.interviewDate })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-[10px] text-slate-500", children: ["By: ", item.interviewerName] }), _jsx("button", { onClick: () => deleteInterview(item.id), className: "text-slate-500 hover:text-rose-400 transition-colors p-1", title: "Delete Session", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] })] }), _jsx("p", { className: "text-slate-300 text-xs leading-relaxed", children: item.notes }), item.keyFindings && item.keyFindings.length > 0 && (_jsx("div", { className: "flex flex-wrap gap-1 pt-1", children: item.keyFindings.map((f, i) => (_jsxs("span", { className: "text-[9px] px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20", children: ["\u2713 ", f] }, i))) }))] }, item.id))) }))] })] })), activeModalTab === 'simulator' && (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/30 text-[11px] text-cyan-200 flex items-center justify-between", children: [_jsxs("span", { children: [_jsx("strong", { children: "Practice Simulation Sandbox:" }), " This conversational tool simulates cross-examination and does NOT replace the sworn statement on record."] }), _jsx("span", { className: "text-[9px] uppercase px-1.5 py-0.2 rounded bg-cyan-500/20 font-bold", children: "PRACTICE INTERACTION" })] }), _jsxs("div", { className: "h-64 overflow-y-auto space-y-2.5 p-3.5 rounded-xl bg-slate-950 border border-slate-800", children: [chatHistory.map((msg, i) => (_jsxs("div", { className: `flex flex-col ${msg.sender === 'investigator' ? 'items-end' : 'items-start'}`, children: [_jsxs("div", { className: "flex items-center gap-1.5 mb-1 text-[10px] text-slate-400", children: [_jsx("span", { className: "font-bold", children: msg.sender === 'investigator' ? 'INVESTIGATOR' : selectedWitness.name }), _jsxs("span", { children: ["\u2022 ", msg.time] })] }), _jsx("div", { className: `max-w-md p-3 rounded-xl text-xs leading-relaxed ${msg.sender === 'investigator'
                                                        ? 'bg-cyan-600 text-slate-950 font-semibold rounded-tr-none'
                                                        : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none'}`, children: msg.text })] }, i))), isTyping && (_jsxs("div", { className: "flex items-center gap-1.5 text-slate-400 italic text-[11px]", children: [_jsx("span", { className: "inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" }), _jsx("span", { className: "inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce delay-100" }), _jsx("span", { className: "inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce delay-200" }), _jsxs("span", { children: [selectedWitness.name, " is formulating statement..."] })] }))] }), _jsxs("form", { onSubmit: handleSendSimulatedMessage, className: "flex gap-2", children: [_jsx("input", { type: "text", value: interrogationInput, onChange: (e) => setInterrogationInput(e.target.value), placeholder: "Ask specific questions about timestamps, suspects seen, or sound cues...", className: "flex-1 p-2.5 bg-black/60 border border-slate-700 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-cyan-400" }), _jsx(Button, { type: "submit", variant: "primary", size: "sm", icon: _jsx(Send, { className: "w-3.5 h-3.5" }), children: "SUBMIT" })] })] })), _jsx("div", { className: "flex items-center justify-end pt-3 border-t border-white/10", children: _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setSelectedWitness(null), children: "CLOSE DOSSIER" }) })] })) }), _jsx(Modal, { isOpen: Boolean(compareWitness), onClose: () => setCompareWitness(null), title: compareWitness ? `TIMELINE CORRELATION // ${compareWitness.name.toUpperCase()}` : 'COMPARE WITH TIMELINE', subtitle: "Cross-reference witness statements with authenticated event timestamps", maxWidth: "3xl", children: compareWitness && (_jsxs("div", { className: "space-y-5 font-mono text-xs", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { className: "p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-[10px] text-cyan-400 font-bold uppercase", children: "SWORN TESTIMONY STATEMENT" }), _jsx(Badge, { variant: compareWitness.verificationStatus === 'VERIFIED'
                                                        ? 'emerald'
                                                        : compareWitness.verificationStatus === 'FLAGGED'
                                                            ? 'rose'
                                                            : 'amber', size: "sm", children: compareWitness.verificationStatus })] }), _jsxs("div", { className: "p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 italic leading-relaxed", children: ["\"", compareWitness.statement, "\""] }), _jsxs("div", { className: "space-y-1 text-[11px] text-slate-400", children: [_jsxs("div", { children: ["Deponent: ", _jsx("span", { className: "text-white font-bold", children: compareWitness.name })] }), _jsxs("div", { children: ["Role: ", _jsx("span", { className: "text-slate-300", children: compareWitness.occupation })] }), _jsxs("div", { children: ["Credibility Score: ", _jsxs("span", { className: "text-cyan-400 font-bold", children: [compareWitness.credibilityScore ?? compareWitness.credibility ?? 75, "%"] })] })] }), _jsx("div", { className: "pt-2 border-t border-slate-800", children: compareWitness.verificationStatus === 'FLAGGED' || ((compareWitness.credibilityScore ?? compareWitness.credibility ?? 70) < 65) ? (_jsxs("div", { className: "p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-2", children: [_jsx(AlertTriangle, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), _jsxs("div", { children: [_jsx("span", { className: "font-bold block text-[11px]", children: "TIMELINE CONTRADICTION DETECTED:" }), _jsx("span", { className: "text-[10px] leading-snug block", children: "Witness observation time window diverges from corroborated electromagnetic grid blackout duration recorded on case timeline." })] })] })) : (_jsxs("div", { className: "p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-start gap-2", children: [_jsx(CheckCircle, { className: "w-4 h-4 text-emerald-400 shrink-0 mt-0.5" }), _jsxs("div", { children: [_jsx("span", { className: "font-bold block text-[11px]", children: "CORROBORATED BY SEQUENCE:" }), _jsx("span", { className: "text-[10px] leading-snug block", children: "Deposition observations temporally align with the reconstructed chronology telemetry." })] })] })) })] }), _jsxs("div", { className: "p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3", children: [_jsxs("span", { className: "text-[10px] text-cyan-400 font-bold uppercase block", children: ["RECONSTRUCTED CHRONOLOGY (", selectedCase.timeline.length, " EVENTS)"] }), _jsx("div", { className: "max-h-72 overflow-y-auto space-y-2 pr-1", children: selectedCase.timeline.map(t => (_jsxs("div", { className: "p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]", children: [_jsxs("div", { className: "flex items-center justify-between text-cyan-400 font-bold mb-0.5", children: [_jsx("span", { children: t.time }), _jsx("span", { className: "text-[9px] px-1.5 py-0.2 rounded bg-white/10 text-slate-400 uppercase", children: t.source })] }), _jsx("p", { className: "font-bold text-white text-[11px]", children: t.title }), _jsx("p", { className: "text-slate-400 text-[10px] mt-0.5 leading-snug", children: t.description })] }, t.id))) })] })] }), _jsxs("div", { className: "flex items-center justify-between pt-3 border-t border-slate-800", children: [_jsx("span", { className: "text-[11px] text-slate-500", children: "Evaluation-II Timeline Cross-Examination Engine" }), _jsx(Button, { variant: "secondary", size: "sm", onClick: () => setCompareWitness(null), children: "CLOSE COMPARISON" })] })] })) })] }));
};
