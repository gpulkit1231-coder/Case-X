import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCase } from '../context/CaseContext';
import { FormField } from '../components/forms/FormField';
import { TextInput } from '../components/forms/TextInput';
import { TextArea } from '../components/forms/TextArea';
import { SelectInput } from '../components/forms/SelectInput';
import { FormActions } from '../components/forms/FormActions';
import { ArrowLeft, Package } from 'lucide-react';
export const EvidenceForm = () => {
    const { caseId, evidenceId } = useParams();
    const navigate = useNavigate();
    const { cases, addEvidence, updateEvidence } = useCase();
    const currentCase = cases.find(c => c.id === caseId);
    const isEditMode = Boolean(evidenceId);
    const existingEvidence = isEditMode
        ? currentCase?.evidenceList.find(e => e.id === evidenceId || e.code === evidenceId)
        : null;
    // Form State
    const [title, setTitle] = useState('');
    const [code, setCode] = useState('');
    const [category, setCategory] = useState('PHYSICAL');
    const [importance, setImportance] = useState('HIGH');
    const [locationFound, setLocationFound] = useState('');
    const [timestamp, setTimestamp] = useState('');
    const [description, setDescription] = useState('');
    const [forensicNotes, setForensicNotes] = useState('');
    const [tagsInput, setTagsInput] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    useEffect(() => {
        if (existingEvidence) {
            setTitle(existingEvidence.title);
            setCode(existingEvidence.code);
            setCategory(existingEvidence.category);
            setImportance(existingEvidence.importance);
            setLocationFound(existingEvidence.locationFound);
            setTimestamp(existingEvidence.timestamp);
            setDescription(existingEvidence.description);
            setForensicNotes(existingEvidence.forensicNotes);
            setTagsInput(existingEvidence.tags?.join(', ') || '');
        }
        else {
            // Default code for new evidence
            const randNum = Math.floor(10 + Math.random() * 90);
            setCode(`EV-${caseId?.substring(0, 2) || 'CX'}-${randNum}`);
            setTimestamp(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' EST');
        }
    }, [existingEvidence, caseId]);
    const validate = () => {
        const errs = {};
        if (!title.trim()) {
            errs.title = 'Evidence title is required.';
        }
        else if (title.trim().length < 3) {
            errs.title = 'Title must be at least 3 characters.';
        }
        if (!code.trim()) {
            errs.code = 'Evidence registry code is required.';
        }
        if (!locationFound.trim()) {
            errs.locationFound = 'Found location is required.';
        }
        if (!description.trim()) {
            errs.description = 'Physical description is required.';
        }
        if (!forensicNotes.trim()) {
            errs.forensicNotes = 'Preliminary forensic notes are required.';
        }
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentCase || !validate()) {
            return;
        }
        setIsSubmitting(true);
        const tags = tagsInput
            .split(',')
            .map(t => t.trim())
            .filter(Boolean);
        if (isEditMode && existingEvidence) {
            const updated = {
                ...existingEvidence,
                title: title.trim(),
                code: code.trim().toUpperCase(),
                category,
                importance,
                locationFound: locationFound.trim(),
                timestamp: timestamp.trim(),
                description: description.trim(),
                forensicNotes: forensicNotes.trim(),
                tags
            };
            const saved = await updateEvidence(currentCase.id, updated);
            setIsSubmitting(false);
            if (!saved) return;
            navigate(`/cases/${currentCase.id}/evidence/${updated.id}`);
        }
        else {
            const newEvidenceData = {
                code: code.trim().toUpperCase(),
                title: title.trim(),
                category,
                importance,
                locationFound: locationFound.trim(),
                timestamp: timestamp.trim(),
                description: description.trim(),
                forensicNotes: forensicNotes.trim(),
                tags,
                analysisResults: {
                    matchRate: 94,
                    technician: 'Forensic Lab Unit',
                    details: 'Exhibit securely logged and verified under clean-room protocol.',
                    verified: false
                }
            };
            const created = await addEvidence(currentCase.id, newEvidenceData);
            setIsSubmitting(false);
            if (!created) return;
            navigate(`/cases/${currentCase.id}/evidence/${created.id}`);
        }
    };
    return (_jsxs("div", { className: "max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 font-mono", children: [_jsxs("button", { onClick: () => navigate(-1), className: "flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors mb-4 cursor-pointer", children: [_jsx(ArrowLeft, { className: "w-4 h-4" }), _jsx("span", { children: "BACK" })] }), _jsxs("div", { className: "rounded-2xl bg-slate-900/80 border border-white/10 p-6 sm:p-8 backdrop-blur-xl", children: [_jsxs("div", { className: "flex items-center gap-3 mb-6 pb-4 border-b border-white/10", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]", children: _jsx(Package, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("h1", { className: "font-hud font-bold text-lg sm:text-xl text-white tracking-wider", children: isEditMode ? `EDIT EVIDENCE EXHIBIT: ${existingEvidence?.code}` : 'CATALOG NEW PHYSICAL EVIDENCE' }), _jsx("p", { className: "text-xs text-slate-400", children: isEditMode
                                            ? 'Update forensic parameters, exhibit categorization, and discovery notes.'
                                            : `Log a discovered exhibit into Case #${caseId} Evidence Locker.` })] })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsx(FormField, { label: "EXHIBIT TITLE", required: true, error: errors.title, children: _jsx(TextInput, { value: title, onChange: e => setTitle(e.target.value), placeholder: "e.g. Broken Acoustic Laser Diode", error: Boolean(errors.title) }) }), _jsx(FormField, { label: "EVIDENCE CODE", required: true, error: errors.code, children: _jsx(TextInput, { value: code, onChange: e => setCode(e.target.value), placeholder: "e.g. EV-NY-09", error: Boolean(errors.code) }) })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsx(FormField, { label: "EVIDENCE CATEGORY", required: true, children: _jsx(SelectInput, { value: category, onChange: e => setCategory(e.target.value), options: [
                                                { value: 'PHYSICAL', label: 'PHYSICAL OBJECT / HARDWARE' },
                                                { value: 'BIOLOGICAL', label: 'BIOLOGICAL / DNA / RESIDUE' },
                                                { value: 'DIGITAL', label: 'DIGITAL STORAGE / TELEMETRY' },
                                                { value: 'TRACE', label: 'TRACE FIBER / RESIDUE' },
                                                { value: 'BALLISTICS', label: 'BALLISTICS / PROJECTILE' },
                                                { value: 'DOCUMENT', label: 'DOCUMENT / LEDGER / BLUEPRINT' }
                                            ] }) }), _jsx(FormField, { label: "LEGAL IMPORTANCE", required: true, children: _jsx(SelectInput, { value: importance, onChange: e => setImportance(e.target.value), options: [
                                                { value: 'CRITICAL', label: 'CRITICAL (CASE-BREAKING)' },
                                                { value: 'HIGH', label: 'HIGH (DIRECT CORROBORATION)' },
                                                { value: 'MEDIUM', label: 'MEDIUM (CIRCUMSTANTIAL)' },
                                                { value: 'LOW', label: 'LOW (PERIPHERAL)' }
                                            ] }) })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsx(FormField, { label: "FOUND AT (EXACT SCENE LOCATION)", required: true, error: errors.locationFound, children: _jsx(TextInput, { value: locationFound, onChange: e => setLocationFound(e.target.value), placeholder: "e.g. Master Vault interior floor, under safe latch", error: Boolean(errors.locationFound) }) }), _jsx(FormField, { label: "DISCOVERY TIMESTAMP", required: true, children: _jsx(TextInput, { value: timestamp, onChange: e => setTimestamp(e.target.value), placeholder: "e.g. 03:45 EST" }) })] }), _jsx(FormField, { label: "PHYSICAL APPEARANCE & SPECIFICATIONS", required: true, error: errors.description, children: _jsx(TextArea, { value: description, onChange: e => setDescription(e.target.value), placeholder: "Detailed physical characteristics, color, serial numbers, wear, damage...", rows: 3, error: Boolean(errors.description) }) }), _jsx(FormField, { label: "PRELIMINARY FORENSIC NOTES", required: true, error: errors.forensicNotes, children: _jsx(TextArea, { value: forensicNotes, onChange: e => setForensicNotes(e.target.value), placeholder: "Initial lab notes, spectrometer indications, chemical or biometric signatures...", rows: 3, error: Boolean(errors.forensicNotes) }) }), _jsx(FormField, { label: "TAGS (COMMA-SEPARATED)", hint: "e.g. laser, vault, bypass, acoustic", children: _jsx(TextInput, { value: tagsInput, onChange: e => setTagsInput(e.target.value), placeholder: "laser, bypass, safe, hardware" }) }), _jsx(FormActions, { submitLabel: isEditMode ? 'SAVE EXHIBIT' : 'PACKAGE & LOG EVIDENCE', onCancel: () => navigate(-1), isSubmitting: isSubmitting })] })] })] }));
};
