import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCase } from '../context/CaseContext';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { FormField } from '../components/forms/FormField';
import { TextInput } from '../components/forms/TextInput';
import { TextArea } from '../components/forms/TextArea';
import { SelectInput } from '../components/forms/SelectInput';
import { FormActions } from '../components/forms/FormActions';
import { EmptyState } from '../components/ui/EmptyState';
import { FileText, Plus, Search, Edit, Trash2, Calendar, AlertTriangle, FolderOpen, Users } from 'lucide-react';
export const Notes = () => {
    const { caseId } = useParams();
    const navigate = useNavigate();
    const { cases, selectedCaseId, notes, addNote, updateNote, deleteNote } = useCase();
    const targetCaseId = caseId || selectedCaseId || 'NY-2026-0884';
    const currentCase = cases.find(c => c.id === targetCaseId);
    // Filters & Search
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [sortBy, setSortBy] = useState('newest');
    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [noteToDelete, setNoteToDelete] = useState(null);
    // Form Fields
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('HYPOTHESIS');
    const [selectedEvidenceId, setSelectedEvidenceId] = useState('');
    const [selectedSuspectId, setSelectedSuspectId] = useState('');
    const [errors, setErrors] = useState({});
    const caseNotes = notes.filter(n => n.caseId === targetCaseId);
    // Filtered and Sorted Notes
    const filteredNotes = caseNotes
        .filter(n => {
        const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = categoryFilter === 'ALL' || n.category === categoryFilter;
        return matchesSearch && matchesCategory;
    })
        .sort((a, b) => {
        if (sortBy === 'newest')
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sortBy === 'oldest')
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return a.title.localeCompare(b.title);
    });
    const openCreateModal = () => {
        setEditingNote(null);
        setTitle('');
        setContent('');
        setCategory('HYPOTHESIS');
        setSelectedEvidenceId('');
        setSelectedSuspectId('');
        setErrors({});
        setIsModalOpen(true);
    };
    const openEditModal = (note) => {
        setEditingNote(note);
        setTitle(note.title);
        setContent(note.content);
        setCategory(note.category);
        setSelectedEvidenceId(note.associatedEvidenceIds?.[0] || '');
        setSelectedSuspectId(note.associatedSuspectIds?.[0] || '');
        setErrors({});
        setIsModalOpen(true);
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = {};
        if (!title.trim())
            errs.title = 'Title is required.';
        if (!content.trim())
            errs.content = 'Content is required.';
        if (content.trim().length < 10)
            errs.content = 'Note content must be at least 10 characters.';
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }
        const associatedEvidenceIds = selectedEvidenceId ? [selectedEvidenceId] : [];
        const associatedSuspectIds = selectedSuspectId ? [selectedSuspectId] : [];
        if (editingNote) {
            const saved = await updateNote({
                ...editingNote,
                title: title.trim(),
                content: content.trim(),
                category,
                associatedEvidenceIds,
                associatedSuspectIds
            });
            if (!saved) return;
        }
        else {
            const created = await addNote({
                caseId: targetCaseId,
                title: title.trim(),
                content: content.trim(),
                category,
                associatedEvidenceIds,
                associatedSuspectIds
            });
            if (!created) return;
        }
        setIsModalOpen(false);
    };
    const confirmDelete = async () => {
        if (noteToDelete) {
            if (!await deleteNote(noteToDelete.id)) return;
            setNoteToDelete(null);
        }
    };
    const categoryBadgeColor = {
        HYPOTHESIS: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
        FORENSICS: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
        WITNESS_LEAD: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        PROCEDURAL: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        GENERAL: 'bg-slate-500/15 text-slate-300 border-slate-500/30'
    };
    return (_jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 font-mono animate-in fade-in duration-200", children: [_jsx(Modal, { isOpen: isModalOpen, onClose: () => setIsModalOpen(false), title: editingNote ? 'EDIT INVESTIGATION NOTE' : 'RECORD NEW INVESTIGATION NOTE', children: _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4 text-xs", children: [_jsx(FormField, { label: "NOTE TITLE", required: true, error: errors.title, children: _jsx(TextInput, { value: title, onChange: e => setTitle(e.target.value), placeholder: "e.g. Alibi Contradiction in Shift Logs", error: Boolean(errors.title) }) }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [_jsx(FormField, { label: "CATEGORY", required: true, children: _jsx(SelectInput, { value: category, onChange: e => setCategory(e.target.value), options: [
                                            { value: 'HYPOTHESIS', label: 'HYPOTHESIS' },
                                            { value: 'FORENSICS', label: 'FORENSIC LEAD' },
                                            { value: 'WITNESS_LEAD', label: 'WITNESS TESTIMONY' },
                                            { value: 'PROCEDURAL', label: 'PROCEDURAL' },
                                            { value: 'GENERAL', label: 'GENERAL NOTE' }
                                        ] }) }), _jsx(FormField, { label: "LINK EVIDENCE (OPTIONAL)", children: _jsx(SelectInput, { value: selectedEvidenceId, onChange: e => setSelectedEvidenceId(e.target.value), options: [
                                            { value: '', label: 'None' },
                                            ...(currentCase?.evidenceList.map(e => ({
                                                value: e.id,
                                                label: `[${e.code}] ${e.title}`
                                            })) || [])
                                        ] }) }), _jsx(FormField, { label: "LINK SUSPECT (OPTIONAL)", children: _jsx(SelectInput, { value: selectedSuspectId, onChange: e => setSelectedSuspectId(e.target.value), options: [
                                            { value: '', label: 'None' },
                                            ...(currentCase?.suspects.map(s => ({
                                                value: s.id,
                                                label: s.name
                                            })) || [])
                                        ] }) })] }), _jsx(FormField, { label: "NOTE CONTENT", required: true, error: errors.content, children: _jsx(TextArea, { value: content, onChange: e => setContent(e.target.value), placeholder: "Write detailed observations, chronological deductions, and investigative leads...", rows: 5, error: Boolean(errors.content) }) }), _jsx(FormActions, { submitLabel: editingNote ? 'UPDATE NOTE' : 'SAVE TO CASE FILE', onCancel: () => setIsModalOpen(false) })] }) }), _jsx(Modal, { isOpen: Boolean(noteToDelete), onClose: () => setNoteToDelete(null), title: "CONFIRM NOTE DELETION", children: _jsxs("div", { className: "space-y-4 text-xs", children: [_jsxs("div", { className: "p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-start gap-3", children: [_jsx(AlertTriangle, { className: "w-5 h-5 shrink-0 text-rose-400 mt-0.5" }), _jsxs("div", { children: [_jsx("p", { className: "font-bold text-white mb-1", children: "DELETE NOTE RECORD" }), _jsxs("p", { children: ["Are you sure you want to delete note ", _jsxs("strong", { children: ["\"", noteToDelete?.title, "\""] }), "? This action cannot be undone."] })] })] }), _jsxs("div", { className: "flex items-center justify-end gap-3 pt-4 border-t border-white/10", children: [_jsx(Button, { variant: "ghost", size: "sm", onClick: () => setNoteToDelete(null), children: "CANCEL" }), _jsx(Button, { variant: "primary", size: "sm", onClick: confirmDelete, className: "bg-rose-600 hover:bg-rose-500 text-white border-rose-500", children: "CONFIRM DELETE" })] })] }) }), _jsxs("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10", children: [_jsxs("div", { children: [_jsx("div", { className: "flex items-center gap-2", children: _jsxs("span", { className: "text-[10px] font-bold text-cyan-400 uppercase tracking-widest", children: ["CASE #", targetCaseId] }) }), _jsx("h1", { className: "font-hud font-bold text-2xl text-white tracking-wide", children: "INVESTIGATION NOTES & HYPOTHESES" }), _jsx("p", { className: "text-xs text-slate-400", children: "Log hypotheses, link evidence exhibits, and catalog detective reasoning for case evaluation." })] }), _jsx(Button, { variant: "primary", size: "sm", onClick: openCreateModal, icon: _jsx(Plus, { className: "w-3.5 h-3.5" }), className: "shadow-[0_0_15px_rgba(6,182,212,0.3)] self-start md:self-auto", children: "NEW INVESTIGATION NOTE" })] }), _jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs", children: [_jsxs("div", { className: "flex-1 w-full sm:w-auto relative", children: [_jsx(Search, { className: "w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }), _jsx("input", { type: "text", value: searchQuery, onChange: e => setSearchQuery(e.target.value), placeholder: "Search notes by keyword or hypothesis...", className: "w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-white text-xs outline-none focus:border-cyan-400" })] }), _jsxs("div", { className: "flex items-center gap-2 w-full sm:w-auto", children: [_jsxs("select", { value: categoryFilter, onChange: e => setCategoryFilter(e.target.value), className: "bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400 cursor-pointer", children: [_jsx("option", { value: "ALL", children: "ALL CATEGORIES" }), _jsx("option", { value: "HYPOTHESIS", children: "HYPOTHESIS" }), _jsx("option", { value: "FORENSICS", children: "FORENSICS" }), _jsx("option", { value: "WITNESS_LEAD", children: "WITNESS LEAD" }), _jsx("option", { value: "PROCEDURAL", children: "PROCEDURAL" }), _jsx("option", { value: "GENERAL", children: "GENERAL" })] }), _jsxs("select", { value: sortBy, onChange: e => setSortBy(e.target.value), className: "bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400 cursor-pointer", children: [_jsx("option", { value: "newest", children: "NEWEST FIRST" }), _jsx("option", { value: "oldest", children: "OLDEST FIRST" }), _jsx("option", { value: "title", children: "TITLE (A-Z)" })] })] })] }), filteredNotes.length === 0 ? (_jsx(EmptyState, { icon: _jsx(FileText, { className: "w-8 h-8 text-slate-500" }), title: "NO INVESTIGATION NOTES RECORDED", description: searchQuery
                    ? `Zero notes found matching "${searchQuery}".`
                    : 'Record detective hypotheses, forensic clues, and procedural notes for this active case.', actionLabel: "ADD FIRST NOTE", onAction: openCreateModal })) : (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: filteredNotes.map(note => (_jsxs("div", { className: "p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-cyan-400/30 transition-all flex flex-col justify-between group", children: [_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: `text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${categoryBadgeColor[note.category]}`, children: note.category }), _jsxs("div", { className: "flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity", children: [_jsx("button", { onClick: () => openEditModal(note), className: "p-1 rounded text-slate-400 hover:text-cyan-400 transition-colors", title: "Edit note", children: _jsx(Edit, { className: "w-3.5 h-3.5" }) }), _jsx("button", { onClick: () => setNoteToDelete(note), className: "p-1 rounded text-slate-400 hover:text-rose-400 transition-colors", title: "Delete note", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] })] }), _jsx("h3", { className: "font-hud font-bold text-sm text-white group-hover:text-cyan-300", children: note.title }), _jsx("p", { className: "text-xs text-slate-300 leading-relaxed whitespace-pre-line", children: note.content }), ((note.associatedEvidenceIds && note.associatedEvidenceIds.length > 0) ||
                                    (note.associatedSuspectIds && note.associatedSuspectIds.length > 0)) && (_jsxs("div", { className: "flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/5 text-[10px]", children: [note.associatedEvidenceIds?.map(evId => (_jsxs("span", { className: "px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1", children: [_jsx(FolderOpen, { className: "w-3 h-3" }), evId] }, evId))), note.associatedSuspectIds?.map(sId => (_jsxs("span", { className: "px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center gap-1", children: [_jsx(Users, { className: "w-3 h-3" }), sId] }, sId)))] }))] }), _jsxs("div", { className: "pt-3 mt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Calendar, { className: "w-3 h-3" }), new Date(note.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })] }), _jsxs("span", { children: ["Case #", note.caseId] })] })] }, note.id))) }))] }));
};
