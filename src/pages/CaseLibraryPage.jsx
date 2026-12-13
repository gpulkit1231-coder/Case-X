import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCase } from '../context/CaseContext';
import { useAuth } from '../context/AuthContext';
import { SearchBar } from '../components/common/SearchBar';
import { CaseGrid } from '../components/cases/CaseGrid';
import { CasePreviewModal } from '../components/cases/CasePreviewModal';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Pagination } from '../components/ui/Pagination';
import { BulkActionToolbar } from '../components/common/BulkActionToolbar';
import { DataExportModal } from '../components/common/DataExportModal';
import { CsvImportModal } from '../components/common/CsvImportModal';
import { BookmarkButton } from '../components/common/BookmarkButton';
import { FolderArchive, Filter, ArrowDownUp, Plus, LayoutGrid, Table as TableIcon, MapPin, Download, Upload, Archive } from 'lucide-react';
export const CaseLibraryPage = ({ navigate: propNavigate, previewCaseId, onClearPreview }) => {
    const routerNavigate = useNavigate();
    const navigate = propNavigate || routerNavigate;
    const { cases, switchCase, selectedCaseId, preferences, updatePreferences, bulkUpdateCaseStatus, bulkDeleteCases, bulkArchiveCases, restoreCase } = useCase();
    const { isAuthenticated, openAuthModal } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('ALL');
    const [selectedSort, setSelectedSort] = useState('LATEST');
    const [viewMode, setViewMode] = useState(() => preferences.defaultCaseView === 'cards' ? 'grid' : 'table');
    const [showArchived, setShowArchived] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(preferences.pageSize);
    // Bulk Selection State
    const [selectedCaseIds, setSelectedCaseIds] = useState([]);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [previewCase, setPreviewCase] = useState(() => {
        if (previewCaseId) {
            return cases.find(c => c.id === previewCaseId) || null;
        }
        return null;
    });
    const filterOptions = [
        'ALL',
        'ACTIVE',
        'UNDER INVESTIGATION',
        'COLD CASE',
        'SOLVED',
        'CRITICAL',
        'HIGH',
        'MEDIUM'
    ];
    const sortOptions = [
        { value: 'LATEST', label: 'LATEST INCIDENT' },
        { value: 'OLDEST', label: 'OLDEST INCIDENT' },
        { value: 'PRIORITY', label: 'HIGHEST PRIORITY' },
        { value: 'MOST_EVIDENCE', label: 'MOST EVIDENCE' },
        { value: 'MOST_PROGRESS', label: 'MOST PROGRESS' }
    ];
    // Dynamic search and filter
    const filteredCases = useMemo(() => {
        return cases
            .filter((c) => {
            // Archive filter
            if (showArchived && !c.isArchived)
                return false;
            if (!showArchived && c.isArchived)
                return false;
            const q = searchQuery.toLowerCase().trim();
            const matchesSearch = !q ||
                c.id.toLowerCase().includes(q) ||
                c.title.toLowerCase().includes(q) ||
                c.location.toLowerCase().includes(q) ||
                c.type.toLowerCase().includes(q) ||
                c.shortDescription.toLowerCase().includes(q);
            if (!matchesSearch)
                return false;
            if (selectedFilter === 'ALL')
                return true;
            if (c.status === selectedFilter)
                return true;
            if (c.priority === selectedFilter)
                return true;
            return false;
        })
            .sort((a, b) => {
            if (selectedSort === 'LATEST') {
                return new Date(b.incidentDate).getTime() - new Date(a.incidentDate).getTime();
            }
            if (selectedSort === 'OLDEST') {
                return new Date(a.incidentDate).getTime() - new Date(b.incidentDate).getTime();
            }
            if (selectedSort === 'PRIORITY') {
                const priorityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
                return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
            }
            if (selectedSort === 'MOST_EVIDENCE') {
                return b.evidenceList.length - a.evidenceList.length;
            }
            if (selectedSort === 'MOST_PROGRESS') {
                return b.progress - a.progress;
            }
            return 0;
        });
    }, [cases, searchQuery, selectedFilter, selectedSort, showArchived]);
    // Paginated cases
    const paginatedCases = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredCases.slice(start, start + pageSize);
    }, [filteredCases, currentPage, pageSize]);
    const totalPages = Math.ceil(filteredCases.length / pageSize) || 1;
    const handleOpenPreview = (caseData) => {
        setPreviewCase(caseData);
    };
    const handleClosePreview = () => {
        setPreviewCase(null);
        onClearPreview?.();
    };
    const handleEnterInvestigation = (caseId) => {
        if (!isAuthenticated) {
            openAuthModal(caseId, `/cases/${caseId}`);
            return;
        }
        switchCase(caseId);
        navigate(`/cases/${caseId}`);
    };
    // Bulk Selection Handlers
    const handleToggleSelectRow = (caseId) => {
        setSelectedCaseIds(prev => prev.includes(caseId) ? prev.filter(id => id !== caseId) : [...prev, caseId]);
    };
    const handleSelectAllPage = () => {
        const pageIds = paginatedCases.map(c => c.id);
        setSelectedCaseIds(pageIds);
    };
    const handleClearSelection = () => {
        setSelectedCaseIds([]);
    };
    const handleBulkStatusChange = (status) => {
        bulkUpdateCaseStatus(selectedCaseIds, status);
        setSelectedCaseIds([]);
    };
    const handleBulkArchive = () => {
        bulkArchiveCases(selectedCaseIds);
        setSelectedCaseIds([]);
    };
    const handleBulkDelete = () => {
        if (window.confirm(`Permanently delete ${selectedCaseIds.length} case dossiers?`)) {
            bulkDeleteCases(selectedCaseIds);
            setSelectedCaseIds([]);
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1", children: [_jsx(FolderArchive, { className: "w-4 h-4" }), _jsxs("span", { children: ["CENTRAL REPOSITORY \u2022 ", cases.length, " TOTAL DOSSIERS"] })] }), _jsx("h1", { className: "text-2xl font-bold font-hud text-white tracking-wide", children: "CASE ARCHIVE & INVESTIGATIONS" }), _jsx("p", { className: "text-xs text-slate-400 font-mono", children: "Browse, filter, inspect, and initiate classified digital crime investigations." })] }), _jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [_jsx(Button, { variant: "ghost", size: "sm", onClick: () => setIsExportModalOpen(true), icon: _jsx(Download, { className: "w-3.5 h-3.5" }), children: "EXPORT CSV" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setIsImportModalOpen(true), icon: _jsx(Upload, { className: "w-3.5 h-3.5" }), children: "IMPORT CSV" }), _jsx(Button, { variant: "primary", size: "sm", onClick: () => navigate('/cases/new'), icon: _jsx(Plus, { className: "w-4 h-4" }), children: "NEW CASE" })] })] }), _jsx(BulkActionToolbar, { selectedCount: selectedCaseIds.length, totalCount: paginatedCases.length, onClearSelection: handleClearSelection, onSelectAll: handleSelectAllPage, onBulkStatusChange: handleBulkStatusChange, onBulkArchive: handleBulkArchive, onBulkDelete: handleBulkDelete }), _jsxs("div", { className: "p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4", children: [_jsxs("div", { className: "flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4", children: [_jsx("div", { className: "flex-1 max-w-md", children: _jsx(SearchBar, { value: searchQuery, onChange: (val) => {
                                        setSearchQuery(val);
                                        setCurrentPage(1);
                                    }, placeholder: "Search by title, case ID, location, MO..." }) }), _jsxs("div", { className: "flex items-center gap-3 justify-between md:justify-end", children: [_jsxs("button", { onClick: () => {
                                            setShowArchived(!showArchived);
                                            setCurrentPage(1);
                                        }, className: `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border transition-all cursor-pointer ${showArchived
                                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                                            : 'bg-white/5 text-slate-400 hover:text-white border-white/10'}`, children: [_jsx(Archive, { className: "w-3.5 h-3.5" }), _jsx("span", { children: showArchived ? 'ARCHIVED DOSSIERS' : 'ACTIVE DOCKET' })] }), _jsxs("div", { className: "flex items-center bg-white/5 border border-white/10 rounded-xl p-1", children: [_jsx("button", { onClick: () => { setViewMode('grid'); updatePreferences({ defaultCaseView: 'cards' }); }, className: `p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'}`, title: "Grid View", children: _jsx(LayoutGrid, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => { setViewMode('table'); updatePreferences({ defaultCaseView: 'table' }); }, className: `p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'table' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'}`, title: "Table View", children: _jsx(TableIcon, { className: "w-4 h-4" }) })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(ArrowDownUp, { className: "w-3.5 h-3.5 text-cyan-400 shrink-0" }), _jsx("select", { value: selectedSort, onChange: (e) => setSelectedSort(e.target.value), className: "bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-cyan-200 outline-none focus:border-cyan-400 cursor-pointer", children: sortOptions.map((opt) => (_jsx("option", { value: opt.value, className: "bg-slate-900 text-white", children: opt.label }, opt.value))) })] })] })] }), _jsxs("div", { className: "flex items-center gap-2 flex-wrap pt-2 border-t border-white/10", children: [_jsxs("div", { className: "flex items-center gap-1.5 text-xs text-slate-400 mr-2 shrink-0", children: [_jsx(Filter, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "FILTER:" })] }), filterOptions.map((filter) => {
                                const isSelected = selectedFilter === filter;
                                return (_jsx("button", { onClick: () => {
                                        setSelectedFilter(filter);
                                        setCurrentPage(1);
                                    }, className: `text-[11px] px-3 py-1 rounded-full uppercase tracking-wider transition-all cursor-pointer font-medium ${isSelected
                                        ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.3)] border border-cyan-400'
                                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/10'}`, children: filter }, filter));
                            })] })] }), viewMode === 'grid' ? (_jsx(CaseGrid, { cases: paginatedCases, onViewCase: handleOpenPreview, activeCaseId: selectedCaseId })) : (
            /* Table View */
            _jsx("div", { className: "rounded-2xl bg-white/[0.02] border border-white/10 overflow-hidden overflow-x-auto", children: _jsxs("table", { className: "w-full text-left text-xs font-mono", children: [_jsx("thead", { className: "bg-white/5 border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider", children: _jsxs("tr", { children: [_jsx("th", { className: "p-4 w-10", children: _jsx("input", { type: "checkbox", checked: selectedCaseIds.length > 0 && selectedCaseIds.length === paginatedCases.length, onChange: handleSelectAllPage, className: "rounded bg-black border-white/20 text-cyan-500" }) }), _jsx("th", { className: "p-4", children: "CASE ID & TITLE" }), _jsx("th", { className: "p-4", children: "LOCATION" }), _jsx("th", { className: "p-4", children: "STATUS" }), _jsx("th", { className: "p-4", children: "PRIORITY" }), _jsx("th", { className: "p-4", children: "SOLVABILITY" }), _jsx("th", { className: "p-4 text-right", children: "ACTION" })] }) }), _jsx("tbody", { className: "divide-y divide-white/5", children: paginatedCases.map(c => {
                                const isSelected = selectedCaseIds.includes(c.id);
                                return (_jsxs("tr", { className: `transition-colors cursor-pointer ${isSelected ? 'bg-cyan-500/10' : 'hover:bg-white/5'}`, onClick: () => handleOpenPreview(c), children: [_jsx("td", { className: "p-4", onClick: e => e.stopPropagation(), children: _jsx("input", { type: "checkbox", checked: isSelected, onChange: () => handleToggleSelectRow(c.id), className: "rounded bg-black border-white/20 text-cyan-500" }) }), _jsx("td", { className: "p-4", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(BookmarkButton, { id: c.id, type: "CASE" }), _jsxs("div", { children: [_jsxs("span", { className: "text-[10px] text-cyan-400 font-bold block", children: ["[", c.id, "]"] }), _jsx("span", { className: "font-bold text-white text-xs font-hud block", children: c.title })] })] }) }), _jsx("td", { className: "p-4 text-slate-300", children: _jsxs("span", { className: "flex items-center gap-1.5 text-xs", children: [_jsx(MapPin, { className: "w-3.5 h-3.5 text-cyan-400" }), c.location] }) }), _jsx("td", { className: "p-4", children: _jsx(Badge, { variant: c.status === 'SOLVED' ? 'emerald' : 'cyan', size: "sm", children: c.status }) }), _jsx("td", { className: "p-4", children: _jsx(Badge, { variant: c.priority === 'CRITICAL' ? 'rose' : c.priority === 'HIGH' ? 'amber' : 'slate', size: "sm", children: c.priority }) }), _jsxs("td", { className: "p-4 font-bold text-cyan-400", children: [c.progress, "%"] }), _jsxs("td", { className: "p-4 text-right space-x-2", children: [c.isArchived ? (_jsx("button", { onClick: (e) => {
                                                        e.stopPropagation();
                                                        restoreCase(c.id);
                                                    }, className: "px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-bold border border-amber-400/30 text-[10px]", children: "RESTORE" })) : null, _jsx("button", { onClick: (e) => {
                                                        e.stopPropagation();
                                                        navigate(`/cases/${c.id}`);
                                                    }, className: "px-3 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-400/30 text-[11px] cursor-pointer", children: "OPEN DOSSIER" })] })] }, c.id));
                            }) })] }) })), _jsx(Pagination, { currentPage: currentPage, totalPages: totalPages, onPageChange: p => setCurrentPage(p), pageSize: pageSize, pageSizeOptions: [6, 10, 20, 50], onPageSizeChange: sz => {
                    setPageSize(sz);
                    updatePreferences({ pageSize: sz });
                    setCurrentPage(1);
                }, totalItems: filteredCases.length }), _jsx(CasePreviewModal, { isOpen: !!previewCase, onClose: handleClosePreview, caseData: previewCase, onEnterInvestigation: handleEnterInvestigation, isAuthenticated: isAuthenticated }), _jsx(DataExportModal, { isOpen: isExportModalOpen, onClose: () => setIsExportModalOpen(false) }), _jsx(CsvImportModal, { isOpen: isImportModalOpen, onClose: () => setIsImportModalOpen(false) })] }));
};
