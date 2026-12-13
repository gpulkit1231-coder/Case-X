import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCase } from '../context/CaseContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ProgressBar } from '../components/common/ProgressBar';
import { Dna, Fingerprint, AlertOctagon, Search, ArrowRightLeft, Crown, Eye, Plus, Trash2, Edit, Download, RotateCcw, LayoutGrid, Table as TableIcon, Info } from 'lucide-react';
export const SuspectMatrixPage = () => {
    const navigate = useNavigate();
    const { cases, selectedCase, addSuspect, updateSuspect, deleteSuspect, updateSuspectAlibiStatus, updateSuspectNotes, updateSuspectStatus, setPrimeSuspect, showToast } = useCase();
    // Search, Filter, Sort, Scope, Pagination States
    const [searchQuery, setSearchQuery] = useState('');
    const [caseScope, setCaseScope] = useState('CURRENT');
    const [classificationFilter, setClassificationFilter] = useState('ALL');
    const [alibiFilter, setAlibiFilter] = useState('ALL');
    const [riskFilter, setRiskFilter] = useState('ALL');
    const [evidenceFilter, setEvidenceFilter] = useState('ALL');
    const [sortBy, setSortBy] = useState('RISK_DESC');
    const [viewMode, setViewMode] = useState('CARDS');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(6);
    // Selected Suspect & Modals
    const [selectedSuspect, setSelectedSuspect] = useState(null);
    const [isComparing, setIsComparing] = useState(false);
    const [compareIdA, setCompareIdA] = useState('');
    const [compareIdB, setCompareIdB] = useState('');
    // Add/Edit Suspect Modal state
    const [showAddEditModal, setShowAddEditModal] = useState(false);
    const [editingSuspect, setEditingSuspect] = useState(null);
    const [suspectFormData, setSuspectFormData] = useState({
        name: '',
        alias: '',
        age: 35,
        occupation: '',
        motive: '',
        alibi: '',
        alibiStatus: 'QUESTIONABLE',
        riskScore: 50,
        riskLevel: 'MEDIUM',
        fingerprintMatch: 0,
        dnaMatch: 0,
        cyberFootprint: '',
        evidenceLinks: [],
        status: 'SUSPECT',
        notes: '',
        caseId: selectedCase?.id || ''
    });
    // Delete Dialog state
    const [suspectToDelete, setSuspectToDelete] = useState(null);
    // Note text inside quick view
    const [noteText, setNoteText] = useState('');
    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, caseScope, classificationFilter, alibiFilter, riskFilter, evidenceFilter, sortBy]);
    if (!selectedCase) {
        return (_jsx("div", { className: "max-w-7xl mx-auto px-4 py-16 text-center font-mono text-cyan-400", children: "NO ACTIVE CASE LOADED" }));
    }
    // Pool of suspects based on caseScope
    const pool = useMemo(() => {
        if (caseScope === 'ALL') {
            return cases.flatMap(c => c.suspects.map(s => ({ ...s, _caseId: c.id, _caseTitle: c.title })));
        }
        return selectedCase.suspects.map(s => ({ ...s, _caseId: selectedCase.id, _caseTitle: selectedCase.title }));
    }, [cases, selectedCase, caseScope]);
    // Filtered Suspects
    const filteredSuspects = useMemo(() => {
        return pool.filter(s => {
            const q = searchQuery.toLowerCase().trim();
            const matchesSearch = !q ||
                s.name.toLowerCase().includes(q) ||
                s.occupation.toLowerCase().includes(q) ||
                (s.alias && s.alias.toLowerCase().includes(q)) ||
                (s.motive && s.motive.toLowerCase().includes(q)) ||
                s.id.toLowerCase().includes(q);
            if (!matchesSearch)
                return false;
            if (classificationFilter !== 'ALL' && s.status !== classificationFilter) {
                return false;
            }
            if (alibiFilter !== 'ALL' && s.alibiStatus !== alibiFilter) {
                return false;
            }
            if (riskFilter !== 'ALL') {
                const rLevel = s.riskLevel || 'MEDIUM';
                if (rLevel !== riskFilter)
                    return false;
            }
            const linked = s.linkedEvidence || s.evidenceLinks || [];
            if (evidenceFilter === 'LINKED' && linked.length === 0)
                return false;
            if (evidenceFilter === 'UNLINKED' && linked.length > 0)
                return false;
            return true;
        }).sort((a, b) => {
            const threatA = a.threatScore ?? a.riskScore ?? 50;
            const threatB = b.threatScore ?? b.riskScore ?? 50;
            const linkedA = (a.linkedEvidence || a.evidenceLinks || []).length;
            const linkedB = (b.linkedEvidence || b.evidenceLinks || []).length;
            if (sortBy === 'NAME_ASC')
                return a.name.localeCompare(b.name);
            if (sortBy === 'RISK_DESC')
                return threatB - threatA;
            if (sortBy === 'RISK_ASC')
                return threatA - threatB;
            if (sortBy === 'STATUS')
                return a.status.localeCompare(b.status);
            if (sortBy === 'EVIDENCE_COUNT')
                return linkedB - linkedA;
            return 0;
        });
    }, [pool, searchQuery, classificationFilter, alibiFilter, riskFilter, evidenceFilter, sortBy]);
    // Pagination calculation
    const totalItems = filteredSuspects.length;
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    const paginatedSuspects = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredSuspects.slice(start, start + pageSize);
    }, [filteredSuspects, currentPage, pageSize]);
    // Open Add Suspect Modal
    const handleOpenAdd = () => {
        setEditingSuspect(null);
        setSuspectFormData({
            name: '',
            alias: '',
            age: 35,
            occupation: '',
            motive: '',
            alibi: '',
            alibiStatus: 'QUESTIONABLE',
            riskScore: 50,
            riskLevel: 'MEDIUM',
            fingerprintMatch: 0,
            dnaMatch: 0,
            cyberFootprint: '',
            evidenceLinks: [],
            status: 'SUSPECT',
            notes: '',
            caseId: selectedCase.id
        });
        setShowAddEditModal(true);
    };
    // Open Edit Suspect Modal
    const handleOpenEdit = (s) => {
        setEditingSuspect(s);
        setSuspectFormData({
            name: s.name,
            alias: s.alias || '',
            age: s.age || 30,
            occupation: s.occupation || '',
            motive: s.motive || '',
            alibi: s.alibi || '',
            alibiStatus: s.alibiStatus || 'QUESTIONABLE',
            riskScore: s.threatScore ?? s.riskScore ?? 50,
            riskLevel: s.riskLevel || 'MEDIUM',
            fingerprintMatch: s.fingerprintMatchRate ?? s.fingerprintMatch ?? 0,
            dnaMatch: s.dnaMatchRate ?? s.dnaMatch ?? 0,
            cyberFootprint: s.cyberFootprint || '',
            evidenceLinks: s.linkedEvidence || s.evidenceLinks || [],
            status: s.status || 'SUSPECT',
            notes: s.notes || s.interrogationNotes || '',
            caseId: s._caseId || selectedCase.id
        });
        setShowAddEditModal(true);
    };
    // Submit Add / Edit Form
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!suspectFormData.name.trim() || !suspectFormData.occupation.trim()) {
            showToast('Name and Occupation are mandatory fields.', 'warning');
            return;
        }
        if (suspectFormData.age <= 0 || suspectFormData.age > 120) {
            showToast('Please enter a valid age between 1 and 120.', 'warning');
            return;
        }
        const targetCaseId = suspectFormData.caseId || selectedCase.id;
        if (editingSuspect) {
            // Update existing
            const saved = await updateSuspect(targetCaseId, {
                ...editingSuspect,
                name: suspectFormData.name.trim(),
                alias: suspectFormData.alias.trim() || undefined,
                age: Number(suspectFormData.age),
                occupation: suspectFormData.occupation.trim(),
                motive: suspectFormData.motive.trim(),
                alibi: suspectFormData.alibi.trim(),
                alibiStatus: suspectFormData.alibiStatus,
                riskScore: Number(suspectFormData.riskScore),
                threatScore: Number(suspectFormData.riskScore),
                riskLevel: suspectFormData.riskLevel,
                fingerprintMatch: Number(suspectFormData.fingerprintMatch),
                fingerprintMatchRate: Number(suspectFormData.fingerprintMatch),
                dnaMatch: Number(suspectFormData.dnaMatch),
                dnaMatchRate: Number(suspectFormData.dnaMatch),
                cyberFootprint: suspectFormData.cyberFootprint.trim(),
                evidenceLinks: suspectFormData.evidenceLinks,
                linkedEvidence: suspectFormData.evidenceLinks,
                status: suspectFormData.status,
                notes: suspectFormData.notes.trim(),
                interrogationNotes: suspectFormData.notes.trim()
            });
            if (!saved) return;
        }
        else {
            // Create new
            const created = await addSuspect(targetCaseId, {
                name: suspectFormData.name.trim(),
                alias: suspectFormData.alias.trim() || undefined,
                age: Number(suspectFormData.age),
                occupation: suspectFormData.occupation.trim(),
                avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 99999999)}?w=400&auto=format&fit=crop&q=80`,
                motive: suspectFormData.motive.trim() || 'Pending investigative hypothesis.',
                alibi: suspectFormData.alibi.trim() || 'No sworn alibi statement on record.',
                alibiStatus: suspectFormData.alibiStatus,
                riskScore: Number(suspectFormData.riskScore),
                threatScore: Number(suspectFormData.riskScore),
                riskLevel: suspectFormData.riskLevel,
                fingerprintMatch: Number(suspectFormData.fingerprintMatch),
                fingerprintMatchRate: Number(suspectFormData.fingerprintMatch),
                dnaMatch: Number(suspectFormData.dnaMatch),
                dnaMatchRate: Number(suspectFormData.dnaMatch),
                cyberFootprint: suspectFormData.cyberFootprint.trim() || 'No anomalous digital footprint recorded.',
                evidenceLinks: suspectFormData.evidenceLinks,
                linkedEvidence: suspectFormData.evidenceLinks,
                status: suspectFormData.status,
                notes: suspectFormData.notes.trim() || 'Fictional demo record.',
                interrogationNotes: suspectFormData.notes.trim() || 'Fictional demo record.'
            });
            if (!created) return;
        }
        setShowAddEditModal(false);
    };
    // Confirm delete handler
    const handleConfirmDelete = async () => {
        if (suspectToDelete) {
            const deleted = await deleteSuspect(suspectToDelete.caseId, suspectToDelete.id);
            if (!deleted) return;
            setSuspectToDelete(null);
        }
    };
    // Export CSV Handler
    const handleExportCsv = () => {
        const headers = ['ID', 'Case ID', 'Name', 'Alias', 'Age', 'Occupation', 'Classification', 'Alibi Status', 'Risk Level', 'Risk Score', 'Fingerprint Match %', 'DNA Match %', 'Linked Evidence IDs', 'Investigative Motive Hypothesis'];
        const rows = filteredSuspects.map(s => [
            `"${s.id}"`,
            `"${s._caseId}"`,
            `"${s.name.replace(/"/g, '""')}"`,
            `"${(s.alias || '').replace(/"/g, '""')}"`,
            s.age,
            `"${s.occupation.replace(/"/g, '""')}"`,
            `"${s.status}"`,
            `"${s.alibiStatus}"`,
            `"${s.riskLevel}"`,
            s.threatScore ?? s.riskScore ?? 50,
            s.fingerprintMatchRate ?? s.fingerprintMatch ?? 0,
            s.dnaMatchRate ?? s.dnaMatch ?? 0,
            `"${(s.linkedEvidence || s.evidenceLinks || []).join('; ')}"`,
            `"${s.motive.replace(/"/g, '""')}"`
        ]);
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `CaseX_Suspect_Matrix_${selectedCase.id}_${Date.now()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        showToast('Suspect Matrix exported to CSV.', 'success');
    };
    // Clear all filters
    const handleClearFilters = () => {
        setSearchQuery('');
        setClassificationFilter('ALL');
        setAlibiFilter('ALL');
        setRiskFilter('ALL');
        setEvidenceFilter('ALL');
        setSortBy('RISK_DESC');
    };
    const getThreat = (s) => s.threatScore ?? s.riskScore ?? 50;
    const getFp = (s) => s.fingerprintMatchRate ?? s.fingerprintMatch ?? 0;
    const getDna = (s) => s.dnaMatchRate ?? s.dnaMatch ?? 0;
    const getLinked = (s) => s.linkedEvidence || s.evidenceLinks || [];
    const suspectA = pool.find(s => s.id === compareIdA) || pool[0];
    const suspectB = pool.find(s => s.id === compareIdB) || pool[1] || pool[0];
    return (_jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 font-mono animate-in fade-in duration-200", children: [_jsxs("div", { className: "p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs flex items-center justify-between gap-3 text-slate-300", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Info, { className: "w-4 h-4 text-cyan-400 shrink-0" }), _jsxs("span", { children: [_jsx("strong", { children: "Educational Simulation Sandbox:" }), " All suspect dossiers, biometric match scores, and investigative hypotheses are fictional educational demonstration records and do not represent actual persons or determinations of guilt."] })] }), _jsx("span", { className: "text-[10px] uppercase font-bold text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded shrink-0 hidden md:inline", children: "ST1/ST2 SEC-4" })] }), _jsxs("div", { className: "flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-cyan-500/20", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsx("span", { className: "w-2 h-2 rounded-full bg-amber-400 animate-pulse" }), _jsxs("span", { className: "text-xs text-cyan-400 uppercase tracking-widest font-bold", children: ["PERSONS OF INTEREST MATRIX // CASE #", selectedCase.id] })] }), _jsx("h1", { className: "text-2xl sm:text-3xl font-bold font-hud text-white tracking-wide", children: "SUSPECT MATRIX & BIOMETRIC CORRELATION" }), _jsx("p", { className: "text-xs text-slate-400 mt-0.5", children: "Cross-examine alibis, analyze DNA/fingerprint likelihood scores, and correlate exhibits with persons of interest." })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx(Button, { variant: "primary", size: "sm", onClick: handleOpenAdd, icon: _jsx(Plus, { className: "w-3.5 h-3.5" }), className: "text-xs", children: "ADD SUSPECT" }), _jsx(Button, { variant: isComparing ? 'primary' : 'secondary', size: "sm", onClick: () => {
                                    setIsComparing(!isComparing);
                                    if (!compareIdA && pool[0])
                                        setCompareIdA(pool[0].id);
                                    if (!compareIdB && pool[1])
                                        setCompareIdB(pool[1].id);
                                }, icon: _jsx(ArrowRightLeft, { className: "w-3.5 h-3.5" }), className: "text-xs", children: isComparing ? 'MATRIX VIEW' : 'COMPARE' }), _jsx(Button, { variant: "secondary", size: "sm", onClick: handleExportCsv, icon: _jsx(Download, { className: "w-3.5 h-3.5 text-cyan-400" }), className: "text-xs", children: "EXPORT CSV" }), _jsxs("div", { className: "px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs", children: [_jsx("span", { className: "text-slate-400", children: "TOTAL:" }), ' ', _jsx("span", { className: "text-white font-bold", children: pool.length })] })] })] }), isComparing && suspectA && suspectB && (_jsxs("div", { className: "p-6 rounded-2xl bg-[#090d16]/95 border-2 border-cyan-500/40 shadow-[0_0_35px_rgba(6,182,212,0.15)] space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-slate-800 pb-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(ArrowRightLeft, { className: "w-5 h-5 text-cyan-400" }), _jsx("h2", { className: "text-base font-bold font-hud text-white", children: "DUAL SUSPECT BIOMETRIC & MOTIVE COMPARISON" })] }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setIsComparing(false), children: "CLOSE COMPARISON" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6 text-xs", children: [_jsxs("div", { className: "p-4 rounded-xl bg-slate-950/80 border border-cyan-500/30 space-y-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-slate-400 text-[10px] uppercase font-bold", children: "SELECT SUBJECT A:" }), _jsx("select", { value: compareIdA, onChange: (e) => setCompareIdA(e.target.value), className: "flex-1 p-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-cyan-300 focus:outline-none", children: pool.map((s) => (_jsxs("option", { value: s.id, children: [s.name, " (", s.occupation, ")"] }, s.id))) })] }), _jsxs("div", { className: "flex items-center gap-3 pt-2", children: [_jsx("img", { src: suspectA.avatar, alt: suspectA.name, className: "w-14 h-14 rounded-xl object-cover border border-cyan-400" }), _jsxs("div", { children: [_jsx("h3", { className: "text-sm font-bold font-hud text-white", children: suspectA.name }), _jsxs("p", { className: "text-[11px] text-slate-400", children: [suspectA.occupation, " \u2022 Age ", suspectA.age] }), _jsxs("div", { className: "flex items-center gap-1.5 mt-1", children: [_jsxs(Badge, { variant: suspectA.riskLevel === 'CRITICAL' ? 'rose' : suspectA.riskLevel === 'HIGH' ? 'amber' : 'cyan', size: "sm", children: [suspectA.riskLevel, " RISK (", getThreat(suspectA), "/100)"] }), _jsx(Badge, { variant: "slate", size: "sm", children: suspectA.status })] })] })] }), _jsxs("div", { className: "space-y-2 pt-2 border-t border-slate-800 text-[11px]", children: [_jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block uppercase font-bold text-[9px]", children: "ALIBI STATUS" }), _jsxs("span", { className: `font-bold ${suspectA.alibiStatus === 'DISPROVEN' ? 'text-rose-400' : suspectA.alibiStatus === 'VERIFIED' ? 'text-emerald-400' : 'text-amber-400'}`, children: [suspectA.alibiStatus, ": \"", suspectA.alibi, "\""] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block uppercase font-bold text-[9px]", children: "BIOMETRIC MATCHES" }), _jsxs("span", { className: "text-slate-200", children: ["Fingerprint: ", getFp(suspectA), "% \u2022 DNA: ", getDna(suspectA), "%"] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block uppercase font-bold text-[9px]", children: "INVESTIGATIVE MOTIVE HYPOTHESIS" }), _jsx("span", { className: "text-slate-300", children: suspectA.motive })] }), _jsxs("div", { children: [_jsxs("span", { className: "text-slate-500 block uppercase font-bold text-[9px]", children: ["LINKED EXHIBITS (", getLinked(suspectA).length, ")"] }), _jsx("span", { className: "text-cyan-400", children: getLinked(suspectA).join(', ') || 'None tied directly' })] })] })] }), _jsxs("div", { className: "p-4 rounded-xl bg-slate-950/80 border border-purple-500/30 space-y-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-slate-400 text-[10px] uppercase font-bold", children: "SELECT SUBJECT B:" }), _jsx("select", { value: compareIdB, onChange: (e) => setCompareIdB(e.target.value), className: "flex-1 p-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-purple-300 focus:outline-none", children: pool.map((s) => (_jsxs("option", { value: s.id, children: [s.name, " (", s.occupation, ")"] }, s.id))) })] }), _jsxs("div", { className: "flex items-center gap-3 pt-2", children: [_jsx("img", { src: suspectB.avatar, alt: suspectB.name, className: "w-14 h-14 rounded-xl object-cover border border-purple-400" }), _jsxs("div", { children: [_jsx("h3", { className: "text-sm font-bold font-hud text-white", children: suspectB.name }), _jsxs("p", { className: "text-[11px] text-slate-400", children: [suspectB.occupation, " \u2022 Age ", suspectB.age] }), _jsxs("div", { className: "flex items-center gap-1.5 mt-1", children: [_jsxs(Badge, { variant: suspectB.riskLevel === 'CRITICAL' ? 'rose' : suspectB.riskLevel === 'HIGH' ? 'amber' : 'purple', size: "sm", children: [suspectB.riskLevel, " RISK (", getThreat(suspectB), "/100)"] }), _jsx(Badge, { variant: "slate", size: "sm", children: suspectB.status })] })] })] }), _jsxs("div", { className: "space-y-2 pt-2 border-t border-slate-800 text-[11px]", children: [_jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block uppercase font-bold text-[9px]", children: "ALIBI STATUS" }), _jsxs("span", { className: `font-bold ${suspectB.alibiStatus === 'DISPROVEN' ? 'text-rose-400' : suspectB.alibiStatus === 'VERIFIED' ? 'text-emerald-400' : 'text-amber-400'}`, children: [suspectB.alibiStatus, ": \"", suspectB.alibi, "\""] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block uppercase font-bold text-[9px]", children: "BIOMETRIC MATCHES" }), _jsxs("span", { className: "text-slate-200", children: ["Fingerprint: ", getFp(suspectB), "% \u2022 DNA: ", getDna(suspectB), "%"] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block uppercase font-bold text-[9px]", children: "INVESTIGATIVE MOTIVE HYPOTHESIS" }), _jsx("span", { className: "text-slate-300", children: suspectB.motive })] }), _jsxs("div", { children: [_jsxs("span", { className: "text-slate-500 block uppercase font-bold text-[9px]", children: ["LINKED EXHIBITS (", getLinked(suspectB).length, ")"] }), _jsx("span", { className: "text-purple-400", children: getLinked(suspectB).join(', ') || 'None tied directly' })] })] })] })] })] })), _jsxs("div", { className: "p-4 rounded-2xl bg-[#090d16] border border-white/10 space-y-3", children: [_jsxs("div", { className: "flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" }), _jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search by name, alias, occupation, motive, ID...", className: "w-full pl-9 pr-4 py-2 text-xs bg-black/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [_jsxs("div", { className: "flex items-center bg-black/60 p-1 rounded-xl border border-white/10 text-xs", children: [_jsxs("button", { onClick: () => setCaseScope('CURRENT'), className: `px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${caseScope === 'CURRENT'
                                                    ? 'bg-cyan-500 text-slate-950 font-bold'
                                                    : 'text-slate-400 hover:text-white'}`, children: ["CURRENT CASE (#", selectedCase.id, ")"] }), _jsxs("button", { onClick: () => setCaseScope('ALL'), className: `px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${caseScope === 'ALL'
                                                    ? 'bg-cyan-500 text-slate-950 font-bold'
                                                    : 'text-slate-400 hover:text-white'}`, children: ["ALL CASES (", cases.length, ")"] })] }), _jsxs("div", { className: "flex items-center bg-black/60 p-1 rounded-xl border border-white/10 text-xs", children: [_jsx("button", { onClick: () => setViewMode('CARDS'), className: `p-1.5 rounded-lg cursor-pointer ${viewMode === 'CARDS' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'}`, title: "Card Grid", children: _jsx(LayoutGrid, { className: "w-3.5 h-3.5" }) }), _jsx("button", { onClick: () => setViewMode('TABLE'), className: `p-1.5 rounded-lg cursor-pointer ${viewMode === 'TABLE' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'}`, title: "Data Table", children: _jsx(TableIcon, { className: "w-3.5 h-3.5" }) })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Classification" }), _jsxs("select", { value: classificationFilter, onChange: (e) => setClassificationFilter(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "ALL", children: "All Statuses" }), _jsx("option", { value: "PRIME SUSPECT", children: "Prime Suspect" }), _jsx("option", { value: "SUSPECT", children: "Suspect" }), _jsx("option", { value: "PERSON OF INTEREST", children: "Person of Interest" }), _jsx("option", { value: "CLEAR", children: "Clear" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Alibi Status" }), _jsxs("select", { value: alibiFilter, onChange: (e) => setAlibiFilter(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "ALL", children: "All Alibis" }), _jsx("option", { value: "DISPROVEN", children: "Disproven" }), _jsx("option", { value: "QUESTIONABLE", children: "Questionable" }), _jsx("option", { value: "VERIFIED", children: "Verified" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Risk Rating" }), _jsxs("select", { value: riskFilter, onChange: (e) => setRiskFilter(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "ALL", children: "All Risk Levels" }), _jsx("option", { value: "CRITICAL", children: "Critical" }), _jsx("option", { value: "HIGH", children: "High" }), _jsx("option", { value: "MEDIUM", children: "Medium" }), _jsx("option", { value: "LOW", children: "Low" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Evidence Links" }), _jsxs("select", { value: evidenceFilter, onChange: (e) => setEvidenceFilter(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "ALL", children: "All Evidence" }), _jsx("option", { value: "LINKED", children: "Linked to Exhibit" }), _jsx("option", { value: "UNLINKED", children: "No Exhibits Tied" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Sort Order" }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "RISK_DESC", children: "Risk Score (High-Low)" }), _jsx("option", { value: "RISK_ASC", children: "Risk Score (Low-High)" }), _jsx("option", { value: "NAME_ASC", children: "Name (A-Z)" }), _jsx("option", { value: "STATUS", children: "Workflow Status" }), _jsx("option", { value: "EVIDENCE_COUNT", children: "Exhibits Count" })] })] }), _jsxs("div", { className: "flex items-end gap-2", children: [_jsxs("div", { className: "flex-1", children: [_jsx("label", { className: "text-[10px] text-slate-500 block uppercase mb-1", children: "Page Size" }), _jsxs("select", { value: pageSize, onChange: (e) => setPageSize(Number(e.target.value)), className: "w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none", children: [_jsx("option", { value: 6, children: "6 per page" }), _jsx("option", { value: 12, children: "12 per page" }), _jsx("option", { value: 24, children: "24 per page" })] })] }), _jsx("button", { onClick: handleClearFilters, className: "p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer", title: "Reset Filters", children: _jsx(RotateCcw, { className: "w-4 h-4" }) })] })] }), _jsxs("div", { className: "flex items-center justify-between text-xs pt-1 border-t border-white/5", children: [_jsxs("span", { className: "text-[11px] text-slate-400", children: ["Showing ", _jsx("strong", { className: "text-white", children: filteredSuspects.length }), " of", ' ', _jsx("strong", { className: "text-cyan-400", children: pool.length }), " suspects"] }), (searchQuery || classificationFilter !== 'ALL' || alibiFilter !== 'ALL' || riskFilter !== 'ALL' || evidenceFilter !== 'ALL') && (_jsx("button", { onClick: handleClearFilters, className: "text-[10px] text-cyan-400 hover:underline cursor-pointer", children: "Clear Active Filters" }))] })] }), filteredSuspects.length === 0 ? (_jsxs("div", { className: "p-12 text-center rounded-2xl bg-slate-900/40 border border-white/10 space-y-3", children: [_jsx(AlertOctagon, { className: "w-10 h-10 text-amber-400 mx-auto" }), _jsx("h3", { className: "font-hud font-bold text-white text-base", children: "NO MATCHING PERSONS OF INTEREST" }), _jsx("p", { className: "text-xs text-slate-400 max-w-md mx-auto", children: "No suspect dossier in this scope matches your active search and filter parameters." }), _jsx(Button, { variant: "secondary", size: "sm", onClick: handleClearFilters, children: "RESET FILTERS" })] })) : viewMode === 'CARDS' ? (
            /* Card Grid View */
            _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: paginatedSuspects.map((s) => {
                    const threat = getThreat(s);
                    const isPrime = s.status === 'PRIME SUSPECT';
                    const fp = getFp(s);
                    const dna = getDna(s);
                    const linked = getLinked(s);
                    return (_jsxs("div", { className: `p-5 rounded-2xl bg-[#090d16]/90 border transition-all duration-200 flex flex-col justify-between group ${isPrime
                            ? 'border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.15)]'
                            : 'border-white/10 hover:border-cyan-500/40'}`, children: [_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("div", { className: "relative", children: [_jsx("img", { src: s.avatar, alt: s.name, className: "w-14 h-14 rounded-xl object-cover border border-white/10" }), isPrime && (_jsx("div", { className: "absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 ring-2 ring-black flex items-center justify-center", children: _jsx(Crown, { className: "w-2 h-2 text-white" }) }))] }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsxs("span", { className: "text-[9px] font-mono text-slate-500 uppercase", children: ["#", s.id] }), _jsx("span", { className: "text-[9px] px-1.5 py-0.2 rounded font-bold bg-white/5 text-cyan-300", children: s._caseId })] }), _jsx("h3", { className: "font-hud font-bold text-base text-white group-hover:text-cyan-300 transition-colors", children: s.name }), _jsxs("p", { className: "text-[11px] text-slate-400", children: [s.occupation, " \u2022 Age ", s.age] })] })] }), _jsx(Badge, { variant: s.riskLevel === 'CRITICAL'
                                                    ? 'rose'
                                                    : s.riskLevel === 'HIGH'
                                                        ? 'amber'
                                                        : 'cyan', size: "sm", children: s.riskLevel })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-1.5 text-[10px]", children: [_jsx("span", { className: `px-2 py-0.5 rounded font-bold ${isPrime
                                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                                    : s.status === 'CLEAR'
                                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                                        : 'bg-white/5 text-slate-300 border border-white/10'}`, children: s.status }), _jsxs("span", { className: `px-2 py-0.5 rounded font-bold ${s.alibiStatus === 'DISPROVEN'
                                                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                                                    : s.alibiStatus === 'VERIFIED'
                                                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/20'}`, children: ["ALIBI: ", s.alibiStatus] }), _jsxs("span", { className: "px-2 py-0.5 rounded font-bold bg-purple-500/15 text-purple-300 border border-purple-500/20", children: [linked.length, " EXHIBITS"] })] }), _jsx("div", { className: "p-2.5 rounded-xl bg-black/40 border border-white/5", children: _jsx(ProgressBar, { value: threat, label: "WORKFLOW RISK INDEX", size: "sm", variant: threat > 75 ? 'rose' : threat > 50 ? 'amber' : 'cyan' }) }), _jsxs("div", { className: "grid grid-cols-2 gap-2 text-xs", children: [_jsxs("div", { className: "p-2 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between", children: [_jsxs("span", { className: "text-[10px] text-slate-400 flex items-center gap-1", children: [_jsx(Fingerprint, { className: "w-3 h-3 text-cyan-400" }), " Print:"] }), _jsxs("span", { className: "font-bold text-white text-xs", children: [fp, "%"] })] }), _jsxs("div", { className: "p-2 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between", children: [_jsxs("span", { className: "text-[10px] text-slate-400 flex items-center gap-1", children: [_jsx(Dna, { className: "w-3 h-3 text-purple-400" }), " DNA:"] }), _jsxs("span", { className: "font-bold text-white text-xs", children: [dna, "%"] })] })] }), _jsxs("div", { className: "p-2.5 rounded-xl bg-white/[0.01] border border-white/5 text-[11px] text-slate-300 line-clamp-2", children: [_jsx("span", { className: "text-[9px] text-slate-500 uppercase font-bold block", children: "INVESTIGATIVE HYPOTHESIS:" }), s.motive] })] }), _jsxs("div", { className: "mt-4 pt-3 border-t border-white/5 flex items-center justify-between gap-2", children: [_jsx(Button, { variant: "primary", size: "sm", onClick: () => navigate(`/cases/${s._caseId || selectedCase.id}/suspects/${s.id}`), icon: _jsx(Eye, { className: "w-3 h-3" }), className: "flex-1 text-[11px]", children: "DOSSIER" }), _jsx(Button, { variant: "secondary", size: "sm", onClick: () => handleOpenEdit(s), icon: _jsx(Edit, { className: "w-3 h-3" }), className: "text-[11px]", children: "EDIT" }), _jsx("button", { onClick: () => setSuspectToDelete({ id: s.id, name: s.name, caseId: s._caseId || selectedCase.id }), className: "p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer", title: "Delete Suspect", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] })] }, s.id));
                }) })) : (
            /* Data Table View */
            _jsx("div", { className: "rounded-2xl bg-[#090d16] border border-white/10 overflow-hidden overflow-x-auto text-xs", children: _jsxs("table", { className: "w-full text-left font-mono", children: [_jsx("thead", { className: "bg-white/5 border-b border-white/10 text-[10px] uppercase text-slate-400", children: _jsxs("tr", { children: [_jsx("th", { className: "p-3", children: "Suspect" }), _jsx("th", { className: "p-3", children: "Case ID" }), _jsx("th", { className: "p-3", children: "Classification" }), _jsx("th", { className: "p-3", children: "Alibi State" }), _jsx("th", { className: "p-3", children: "Risk Rating" }), _jsx("th", { className: "p-3", children: "Biometrics" }), _jsx("th", { className: "p-3", children: "Linked Exhibits" }), _jsx("th", { className: "p-3 text-right", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-white/5", children: paginatedSuspects.map((s) => (_jsxs("tr", { className: "hover:bg-white/[0.02] transition-colors", children: [_jsx("td", { className: "p-3", children: _jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("img", { src: s.avatar, alt: s.name, className: "w-8 h-8 rounded-lg object-cover border border-white/10 shrink-0" }), _jsxs("div", { children: [_jsx("span", { className: "font-bold text-white block text-xs", children: s.name }), _jsx("span", { className: "text-[10px] text-slate-400", children: s.occupation })] })] }) }), _jsx("td", { className: "p-3 text-cyan-300 text-[11px]", children: s._caseId }), _jsx("td", { className: "p-3", children: _jsx(Badge, { variant: s.status === 'PRIME SUSPECT' ? 'rose' : 'slate', size: "sm", children: s.status }) }), _jsx("td", { className: "p-3", children: _jsx("span", { className: `text-[10px] font-bold ${s.alibiStatus === 'DISPROVEN'
                                                ? 'text-rose-400'
                                                : s.alibiStatus === 'VERIFIED'
                                                    ? 'text-emerald-400'
                                                    : 'text-amber-400'}`, children: s.alibiStatus }) }), _jsxs("td", { className: "p-3", children: [_jsxs("span", { className: "font-bold text-white", children: [getThreat(s), "/100"] }), _jsx("span", { className: "text-[10px] text-slate-500 block uppercase", children: s.riskLevel })] }), _jsxs("td", { className: "p-3 text-[11px] text-slate-300", children: ["FP: ", getFp(s), "% \u2022 DNA: ", getDna(s), "%"] }), _jsxs("td", { className: "p-3 text-cyan-400 font-bold", children: [getLinked(s).length, " Exhibits"] }), _jsx("td", { className: "p-3 text-right", children: _jsxs("div", { className: "flex items-center justify-end gap-1.5", children: [_jsx(Button, { variant: "secondary", size: "sm", onClick: () => navigate(`/cases/${s._caseId || selectedCase.id}/suspects/${s.id}`), className: "text-[10px] py-1 px-2", children: "VIEW" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => handleOpenEdit(s), className: "text-[10px] py-1 px-2 text-slate-300", children: "EDIT" }), _jsx("button", { onClick: () => setSuspectToDelete({ id: s.id, name: s.name, caseId: s._caseId || selectedCase.id }), className: "p-1.5 rounded bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] }) })] }, s.id))) })] }) })), totalPages > 1 && (_jsxs("div", { className: "flex items-center justify-between pt-2 text-xs", children: [_jsxs("span", { className: "text-slate-400", children: ["Page ", _jsx("strong", { className: "text-white", children: currentPage }), " of ", _jsx("strong", { className: "text-white", children: totalPages })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Button, { variant: "secondary", size: "sm", disabled: currentPage <= 1, onClick: () => setCurrentPage(prev => Math.max(1, prev - 1)), className: "text-xs", children: "PREVIOUS" }), Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (_jsx("button", { onClick: () => setCurrentPage(p), className: `w-7 h-7 rounded-lg text-xs font-bold transition-colors cursor-pointer ${currentPage === p
                                    ? 'bg-cyan-500 text-slate-950'
                                    : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'}`, children: p }, p))), _jsx(Button, { variant: "secondary", size: "sm", disabled: currentPage >= totalPages, onClick: () => setCurrentPage(prev => Math.min(totalPages, prev + 1)), className: "text-xs", children: "NEXT" })] })] })), _jsx(Modal, { isOpen: showAddEditModal, onClose: () => setShowAddEditModal(false), title: editingSuspect ? `EDIT SUSPECT DOSSIER // #${editingSuspect.id}` : 'ENROLL NEW PERSON OF INTEREST', subtitle: "Record background intelligence, alibi claims, and biometric correlations", maxWidth: "2xl", children: _jsxs("form", { onSubmit: handleFormSubmit, className: "space-y-4 font-mono text-xs", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Target Case *" }), _jsx("select", { value: suspectFormData.caseId, onChange: (e) => setSuspectFormData({ ...suspectFormData, caseId: e.target.value }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400", children: cases.map(c => (_jsxs("option", { value: c.id, children: ["#", c.id, " - ", c.title] }, c.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Full Legal Name *" }), _jsx("input", { type: "text", required: true, value: suspectFormData.name, onChange: (e) => setSuspectFormData({ ...suspectFormData, name: e.target.value }), placeholder: "e.g. Elena Rostova", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Alias / Street Moniker" }), _jsx("input", { type: "text", value: suspectFormData.alias, onChange: (e) => setSuspectFormData({ ...suspectFormData, alias: e.target.value }), placeholder: "e.g. The Curator", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Age *" }), _jsx("input", { type: "number", required: true, min: 18, max: 100, value: suspectFormData.age, onChange: (e) => setSuspectFormData({ ...suspectFormData, age: Number(e.target.value) }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Occupation / Role *" }), _jsx("input", { type: "text", required: true, value: suspectFormData.occupation, onChange: (e) => setSuspectFormData({ ...suspectFormData, occupation: e.target.value }), placeholder: "e.g. Chief Gemologist", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Case Classification" }), _jsxs("select", { value: suspectFormData.status, onChange: (e) => setSuspectFormData({ ...suspectFormData, status: e.target.value }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "SUSPECT", children: "SUSPECT" }), _jsx("option", { value: "PERSON OF INTEREST", children: "PERSON OF INTEREST" }), _jsx("option", { value: "CLEAR", children: "CLEAR" }), _jsx("option", { value: "PRIME SUSPECT", children: "PRIME SUSPECT" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Alibi Evaluation" }), _jsxs("select", { value: suspectFormData.alibiStatus, onChange: (e) => setSuspectFormData({ ...suspectFormData, alibiStatus: e.target.value }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "QUESTIONABLE", children: "QUESTIONABLE" }), _jsx("option", { value: "DISPROVEN", children: "DISPROVEN" }), _jsx("option", { value: "VERIFIED", children: "VERIFIED" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Risk Rating" }), _jsxs("select", { value: suspectFormData.riskLevel, onChange: (e) => setSuspectFormData({ ...suspectFormData, riskLevel: e.target.value }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "LOW", children: "LOW" }), _jsx("option", { value: "MEDIUM", children: "MEDIUM" }), _jsx("option", { value: "HIGH", children: "HIGH" }), _jsx("option", { value: "CRITICAL", children: "CRITICAL" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Asserted Alibi Statement *" }), _jsx("textarea", { required: true, rows: 2, value: suspectFormData.alibi, onChange: (e) => setSuspectFormData({ ...suspectFormData, alibi: e.target.value }), placeholder: "Record subject's exact claimed whereabouts during incident timeframe...", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Investigative Motive Hypothesis *" }), _jsx("textarea", { required: true, rows: 2, value: suspectFormData.motive, onChange: (e) => setSuspectFormData({ ...suspectFormData, motive: e.target.value }), placeholder: "Record detective theory regarding financial, professional, or personal motive...", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Digital Cyber Footprint" }), _jsx("input", { type: "text", value: suspectFormData.cyberFootprint, onChange: (e) => setSuspectFormData({ ...suspectFormData, cyberFootprint: e.target.value }), placeholder: "e.g. Burner device telemetry pinged local cell mast at 02:22 EST.", className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { className: "grid grid-cols-3 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Risk Score (0-100)" }), _jsx("input", { type: "number", min: 0, max: 100, value: suspectFormData.riskScore, onChange: (e) => setSuspectFormData({ ...suspectFormData, riskScore: Number(e.target.value) }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "Fingerprint Match %" }), _jsx("input", { type: "number", min: 0, max: 100, value: suspectFormData.fingerprintMatch, onChange: (e) => setSuspectFormData({ ...suspectFormData, fingerprintMatch: Number(e.target.value) }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[10px] text-slate-400 block uppercase mb-1", children: "DNA Likelihood %" }), _jsx("input", { type: "number", min: 0, max: 100, value: suspectFormData.dnaMatch, onChange: (e) => setSuspectFormData({ ...suspectFormData, dnaMatch: Number(e.target.value) }), className: "w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none" })] })] }), _jsxs("div", { className: "flex items-center justify-end gap-2 pt-3 border-t border-white/10", children: [_jsx(Button, { variant: "ghost", size: "sm", type: "button", onClick: () => setShowAddEditModal(false), children: "CANCEL" }), _jsx(Button, { variant: "primary", size: "sm", type: "submit", children: editingSuspect ? 'SAVE CHANGES' : 'CREATE SUSPECT DOSSIER' })] })] }) }), _jsx(ConfirmDialog, { isOpen: Boolean(suspectToDelete), title: "CONFIRM SUSPECT DOSSIER EXPUNGEMENT", message: `Are you sure you want to delete suspect "${suspectToDelete?.name}"? This will unlink their biometric associations and remove any warrant priority flags.`, confirmLabel: "EXPUNGE DOSSIER", variant: "danger", onConfirm: handleConfirmDelete, onCancel: () => setSuspectToDelete(null) })] }));
};
