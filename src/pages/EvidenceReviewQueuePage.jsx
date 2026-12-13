import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, CheckCircle, Clock, Filter, FolderOpen, Search } from 'lucide-react';
import { useCase } from '../context/CaseContext';
import { ChainOfCustodyModal } from '../components/evidence/ChainOfCustodyModal';
import { Pagination } from '../components/ui/Pagination';
import { formatDateTime } from '../utils/dateTime';
export const EvidenceReviewQueuePage = () => {
    const { cases, preferences, toggleEvidenceReviewStatus } = useCase();
    const [selectedCaseFilter, setSelectedCaseFilter] = useState('ALL');
    const [selectedStatusFilter, setSelectedStatusFilter] = useState('PENDING');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [query, setQuery] = useState('');
    const [sortBy, setSortBy] = useState('NEWEST');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [custodyModalItem, setCustodyModalItem] = useState(null);
    useEffect(() => setCurrentPage(1), [selectedCaseFilter, selectedStatusFilter, categoryFilter, query, sortBy]);
    // Flatten all evidence items across cases
    const allEvidence = [];
    cases.forEach(c => {
        c.evidenceList.forEach(e => {
            allEvidence.push({
                item: e,
                caseId: c.id,
                caseTitle: c.title
            });
        });
    });
    const filteredEvidence = allEvidence.filter(entry => {
        if (selectedCaseFilter !== 'ALL' && entry.caseId !== selectedCaseFilter)
            return false;
        if (categoryFilter !== 'ALL' && entry.item.category !== categoryFilter)
            return false;
        const searchText = `${entry.item.id} ${entry.item.code} ${entry.item.title} ${entry.item.description} ${entry.caseId} ${entry.caseTitle}`.toLowerCase();
        if (query.trim() && !searchText.includes(query.trim().toLowerCase()))
            return false;
        const isPending = entry.item.reviewStatus !== 'REVIEWED';
        if (selectedStatusFilter === 'PENDING' && !isPending)
            return false;
        if (selectedStatusFilter === 'REVIEWED' && isPending)
            return false;
        return true;
    }).sort((a, b) => sortBy === 'TITLE' ? a.item.title.localeCompare(b.item.title) : sortBy === 'OLDEST' ? a.item.timestamp.localeCompare(b.item.timestamp) : b.item.timestamp.localeCompare(a.item.timestamp));
    const pageCount = Math.max(1, Math.ceil(filteredEvidence.length / pageSize));
    const pagedEvidence = filteredEvidence.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const pendingCount = allEvidence.filter(e => e.item.reviewStatus !== 'REVIEWED').length;
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1", children: [_jsx(Inbox, { className: "w-4 h-4" }), _jsx("span", { children: "FORENSIC LAB TRIAGE" })] }), _jsx("h1", { className: "text-2xl font-bold font-hud text-white tracking-wide", children: "EVIDENCE REVIEW QUEUE" }), _jsx("p", { className: "text-xs text-slate-400 font-mono", children: "Audit, verify, and clear evidence exhibits awaiting lead investigator sign-off." })] }), _jsx("div", { className: "flex items-center gap-2", children: _jsxs("div", { className: "px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold", children: [pendingCount, " EXHIBITS AWAITING REVIEW"] }) })] }), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 p-3 bg-white/[0.02] border border-white/10 rounded-xl text-xs font-mono", children: [_jsxs("div", { className: "flex items-center gap-3 flex-wrap", children: [_jsxs("label", { className: "flex items-center gap-2 text-slate-400", children: [_jsx(Search, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("input", { value: query, onChange: e => setQuery(e.target.value), placeholder: "Search evidence or case", "aria-label": "Search evidence review queue", className: "bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white placeholder:text-slate-500" })] }), _jsxs("div", { className: "flex items-center gap-1.5 text-slate-400", children: [_jsx(Filter, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "CASE:" }), _jsxs("select", { value: selectedCaseFilter, onChange: e => setSelectedCaseFilter(e.target.value), className: "bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none", children: [_jsx("option", { value: "ALL", children: "ALL INVESTIGATIONS" }), cases.map(c => (_jsxs("option", { value: c.id, children: [c.id, " - ", c.title.substring(0, 20), "..."] }, c.id)))] })] }), _jsxs("div", { className: "flex items-center gap-1.5 text-slate-400", children: [_jsx("span", { children: "QUEUE STATUS:" }), ['PENDING', 'REVIEWED', 'ALL'].map(st => (_jsx("button", { onClick: () => setSelectedStatusFilter(st), className: `px-2.5 py-1 rounded text-[10px] font-mono transition-all ${selectedStatusFilter === st
                                            ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-400/30'
                                            : 'text-slate-400 hover:text-white'}`, children: st }, st)))] }), _jsxs("label", { className: "flex items-center gap-1.5 text-slate-400", children: ["CATEGORY:", _jsxs("select", { value: categoryFilter, onChange: e => setCategoryFilter(e.target.value), className: "bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white", children: [_jsx("option", { value: "ALL", children: "ALL" }), Array.from(new Set(allEvidence.map(entry => entry.item.category))).map(category => _jsx("option", { value: category, children: category }, category))] })] }), _jsxs("label", { className: "flex items-center gap-1.5 text-slate-400", children: ["SORT:", _jsxs("select", { value: sortBy, onChange: e => setSortBy(e.target.value), className: "bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white", children: [_jsx("option", { value: "NEWEST", children: "Newest first" }), _jsx("option", { value: "OLDEST", children: "Oldest first" }), _jsx("option", { value: "TITLE", children: "Title" })] })] })] }), _jsxs("div", { className: "text-slate-400 text-xs", children: ["Showing ", filteredEvidence.length, " exhibits in queue"] })] }), _jsx("div", { className: "rounded-2xl border border-white/10 overflow-hidden bg-[#0a0f1d]", children: _jsxs("table", { className: "w-full text-left text-xs font-mono", children: [_jsx("thead", { className: "bg-white/5 border-b border-white/10 text-slate-400 text-[10px] uppercase", children: _jsxs("tr", { children: [_jsx("th", { className: "p-3", children: "Exhibit" }), _jsx("th", { className: "p-3", children: "Category" }), _jsx("th", { className: "p-3", children: "Case Dossier" }), _jsx("th", { className: "p-3", children: "Current Custodian" }), _jsx("th", { className: "p-3", children: "Collected / Timestamp" }), _jsx("th", { className: "p-3", children: "Review Status" }), _jsx("th", { className: "p-3 text-right", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-white/5", children: pagedEvidence.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 7, className: "p-8 text-center text-xs font-mono text-slate-500", children: "No exhibits matching the selected review queue filter." }) })) : (pagedEvidence.map(({ item, caseId, caseTitle }) => {
                                const isReviewed = item.reviewStatus === 'REVIEWED';
                                return (_jsxs("tr", { className: "hover:bg-white/[0.02] transition-colors", children: [_jsxs("td", { className: "p-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-bold text-cyan-400", children: item.code }), _jsx("span", { className: "text-white font-medium", children: item.title })] }), _jsx("div", { className: "text-[10px] text-slate-400 truncate max-w-xs mt-0.5", children: item.description })] }), _jsx("td", { className: "p-3", children: _jsx("span", { className: "px-2 py-0.5 rounded text-[10px] bg-white/5 border border-white/10 text-slate-300", children: item.category }) }), _jsx("td", { className: "p-3", children: _jsxs(Link, { to: `/cases/${caseId}`, className: "text-cyan-400 hover:underline flex items-center gap-1 font-bold", children: [_jsx(FolderOpen, { className: "w-3 h-3" }), _jsx("span", { children: caseId })] }) }), _jsx("td", { className: "p-3 text-slate-300", children: item.currentCustodian || 'Det. Pulkit Gupta' }), _jsxs("td", { className: "p-3 text-slate-400 text-[10px]", children: [formatDateTime(item.timestamp, preferences.dateTimeFormat), item.collectedAt ? _jsxs("span", { className: "block text-slate-500", children: ["Collected ", item.collectedAt] }) : null] }), _jsx("td", { className: "p-3", children: _jsxs("span", { className: `inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${isReviewed
                                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'}`, children: [isReviewed ? _jsx(CheckCircle, { className: "w-3 h-3" }) : _jsx(Clock, { className: "w-3 h-3" }), isReviewed ? 'REVIEWED' : 'AWAITING REVIEW'] }) }), _jsxs("td", { className: "p-3 text-right space-x-2", children: [_jsx("button", { onClick: () => toggleEvidenceReviewStatus(caseId, item.id), className: `px-2.5 py-1 rounded text-[10px] font-mono font-bold transition-all ${isReviewed
                                                        ? 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                                                        : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]'}`, children: isReviewed ? 'MARK PENDING' : 'MARK REVIEWED' }), _jsx("button", { onClick: () => setCustodyModalItem(item), className: "px-2 py-1 rounded bg-white/5 border border-white/10 text-slate-300 hover:text-white text-[10px] font-mono", title: "Chain of Custody", children: "Custody" }), _jsx(Link, { to: `/cases/${caseId}/evidence/${item.id}`, className: "px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 text-[10px] font-mono inline-block", children: "Details \u2192" })] })] }, item.id));
                            })) })] }) }), _jsx(Pagination, { currentPage: currentPage, totalPages: pageCount, onPageChange: setCurrentPage, pageSize: pageSize, pageSizeOptions: [10, 20, 50], onPageSizeChange: setPageSize, totalItems: filteredEvidence.length }), custodyModalItem && (_jsx(ChainOfCustodyModal, { evidence: custodyModalItem, isOpen: !!custodyModalItem, onClose: () => setCustodyModalItem(null) }))] }));
};
