import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, CheckCircle, AlertTriangle, RotateCcw } from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { Button } from '../common/Button';
const DEFAULT_DRAFT = {
    id: '',
    title: '',
    type: 'CYBERCRIME',
    location: '',
    incidentDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    priority: 'HIGH',
    leadInvestigator: 'Det. Pulkit Gupta (DET-7091)',
    shortDescription: '',
    fullBriefing: '',
    tags: ['HIGH-PRIORITY', 'FORENSICS-REQUIRED']
};
export const CaseCreationWizard = () => {
    const navigate = useNavigate();
    const { cases, addCase, showToast } = useCase();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState(() => {
        try {
            const savedDraft = localStorage.getItem('casex_case_wizard_draft');
            if (savedDraft) {
                return JSON.parse(savedDraft);
            }
        }
        catch { /* no-op */ }
        return {
            ...DEFAULT_DRAFT,
            id: `CASE-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`
        };
    });
    const [hasRestoredDraft, setHasRestoredDraft] = useState(false);
    const [tagInput, setTagInput] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Auto-save draft to localStorage
    useEffect(() => {
        if (formData.title || formData.location) {
            try {
                localStorage.setItem('casex_case_wizard_draft', JSON.stringify(formData));
            }
            catch { /* no-op */ }
        }
    }, [formData]);
    // Check for duplicate warning
    const duplicateMatch = cases.find(c => c.id.toLowerCase() === formData.id.toLowerCase() ||
        (formData.title.trim() && c.title.toLowerCase() === formData.title.trim().toLowerCase()));
    const discardDraft = () => {
        localStorage.removeItem('casex_case_wizard_draft');
        setFormData({
            ...DEFAULT_DRAFT,
            id: `CASE-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`
        });
        setHasRestoredDraft(false);
        showToast('Draft discarded', 'info');
    };
    const handleNext = () => {
        if (currentStep === 1) {
            if (!formData.id.trim() || !formData.title.trim() || !formData.location.trim()) {
                showToast('Please enter mandatory Case ID, Title, and Location', 'warning');
                return;
            }
        }
        if (currentStep < 4) {
            setCurrentStep(prev => prev + 1);
        }
    };
    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(prev => prev - 1);
        }
    };
    const handleAddTag = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const clean = tagInput.trim().toUpperCase();
            if (clean && !formData.tags.includes(clean)) {
                setFormData(prev => ({ ...prev, tags: [...prev.tags, clean] }));
                setTagInput('');
            }
        }
    };
    const removeTag = (tagToRemove) => {
        setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tagToRemove) }));
    };
    const handleSubmit = async () => {
        if (!formData.id.trim() || !formData.title.trim())
            return;
        setIsSubmitting(true);
        const newCase = {
            id: formData.id.trim(),
            title: formData.title.trim().toUpperCase(),
            type: formData.type,
            location: formData.location.trim(),
            incidentDate: formData.incidentDate,
            status: formData.status,
            priority: formData.priority,
            leadInvestigator: formData.leadInvestigator,
            shortDescription: formData.shortDescription || 'Initial case briefing pending intake.',
            fullBriefing: formData.fullBriefing || formData.shortDescription || 'Comprehensive case dossier registered.',
            themeColor: 'cyan',
            evidenceCount: 0,
            suspectCount: 0,
            witnessCount: 0,
            tags: formData.tags,
            isArchived: false,
            crimeScene: {
                name: `${formData.location} Crime Scene`,
                environmentDescription: 'Perimeter secured by preliminary forensics unit.',
                dimensions: '15m x 12m',
                hotspots: []
            },
            evidenceList: [],
            suspects: [],
            witnesses: [],
            timeline: [
                {
                    id: `tl-init-${Date.now()}`,
                    time: formData.incidentDate,
                    title: 'Incident Reported',
                    description: formData.shortDescription || 'Incident logged into central dispatch.',
                    source: 'DISPATCH',
                    type: 'DISPATCH'
                }
            ],
            cctvFeeds: [],
            forensics: [],
            boardNodes: [],
            boardConnections: [],
            deductionMetrics: {
                evidenceSynthesisScore: 25,
                timelineCoherence: 20,
                suspectCorrelation: 15,
                solvabilityRating: 30,
                primaryHypothesis: 'Intake analysis in progress',
                contradictionsCount: 0,
                keyFindings: []
            },
            warrantData: {
                warrantIssued: false
            }
        };
        const created = await addCase(newCase);
        if (!created) {
            setIsSubmitting(false);
            return;
        }
        localStorage.removeItem('casex_case_wizard_draft');
        setIsSubmitting(false);
        navigate(`/cases/${created.id}`);
    };
    const steps = [
        { num: 1, title: 'Case Identifiers' },
        { num: 2, title: 'Classification & Priority' },
        { num: 3, title: 'Briefing & Tags' },
        { num: 4, title: 'Review & Commit' }
    ];
    return (_jsxs("div", { className: "max-w-3xl mx-auto space-y-6", children: [localStorage.getItem('casex_case_wizard_draft') && !hasRestoredDraft && (_jsxs("div", { className: "p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between text-xs font-mono text-cyan-300", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(RotateCcw, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "Saved case draft detected from earlier session." })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { type: "button", onClick: () => setHasRestoredDraft(true), className: "px-2.5 py-1 rounded bg-cyan-500 text-black font-bold text-[10px]", children: "KEEP DRAFT" }), _jsx("button", { type: "button", onClick: discardDraft, className: "text-slate-400 hover:text-rose-400 text-[10px] underline", children: "Discard Draft" })] })] })), duplicateMatch && (_jsxs("div", { className: "p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs font-mono text-amber-300", children: [_jsx(AlertTriangle, { className: "w-5 h-5 text-amber-400 shrink-0" }), _jsxs("div", { children: [_jsx("span", { className: "font-bold", children: "DUPLICATE RECORD WARNING:" }), " Case", ' ', _jsx("strong", { className: "text-white", children: duplicateMatch.id }), " (", duplicateMatch.title, ") already exists in the central docket. You may adjust the Case ID or Title before proceeding."] })] })), _jsx("div", { className: "grid grid-cols-4 gap-2", children: steps.map(s => {
                    const isActive = currentStep === s.num;
                    const isDone = currentStep > s.num;
                    return (_jsxs("div", { className: `p-3 rounded-xl border text-center transition-all ${isActive
                            ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                            : isDone
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                                : 'border-white/10 bg-white/[0.01] text-slate-500'}`, children: [_jsxs("div", { className: "text-[10px] font-mono uppercase tracking-wider", children: ["STEP 0", s.num] }), _jsx("div", { className: "text-xs font-bold font-hud truncate mt-0.5", children: s.title })] }, s.num));
                }) }), _jsxs("div", { className: "p-6 rounded-2xl bg-[#0a0f1d] border border-white/10 space-y-5", children: [currentStep === 1 && (_jsxs("div", { className: "space-y-4", children: [_jsx("h4", { className: "text-sm font-bold font-hud text-white uppercase tracking-wider border-b border-white/5 pb-2", children: "STEP 1: CASE IDENTIFIERS & JURISDICTION" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: ["CASE DOSSIER ID ", _jsx("span", { className: "text-cyan-400", children: "*" })] }), _jsx("input", { type: "text", value: formData.id, onChange: e => setFormData({ ...formData, id: e.target.value }), placeholder: "e.g. NY-2026-0884", required: true, className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: ["INCIDENT DATE & TIME ", _jsx("span", { className: "text-cyan-400", children: "*" })] }), _jsx("input", { type: "date", value: formData.incidentDate, onChange: e => setFormData({ ...formData, incidentDate: e.target.value }), required: true, className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none" })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: ["OFFICIAL CASE TITLE ", _jsx("span", { className: "text-cyan-400", children: "*" })] }), _jsx("input", { type: "text", value: formData.title, onChange: e => setFormData({ ...formData, title: e.target.value }), placeholder: "e.g. THE MIDNIGHT DIAMOND HEIST", required: true, className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none uppercase" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: ["INCIDENT LOCATION / SCENE ", _jsx("span", { className: "text-cyan-400", children: "*" })] }), _jsx("input", { type: "text", value: formData.location, onChange: e => setFormData({ ...formData, location: e.target.value }), placeholder: "e.g. Apex Tower, Penthouse 74, Manhattan, NY", required: true, className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none" })] })] })), currentStep === 2 && (_jsxs("div", { className: "space-y-4", children: [_jsx("h4", { className: "text-sm font-bold font-hud text-white uppercase tracking-wider border-b border-white/5 pb-2", children: "STEP 2: CLASSIFICATION & PRIORITY LEVEL" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: "INVESTIGATION TYPE" }), _jsxs("select", { value: formData.type, onChange: e => setFormData({ ...formData, type: e.target.value }), className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none", children: [_jsx("option", { value: "HIGH-VALUE THEFT", children: "HIGH-VALUE THEFT" }), _jsx("option", { value: "HOMICIDE", children: "HOMICIDE" }), _jsx("option", { value: "CYBERCRIME", children: "CYBERCRIME" }), _jsx("option", { value: "ESPIONAGE", children: "ESPIONAGE" }), _jsx("option", { value: "FINANCIAL FRAUD", children: "FINANCIAL FRAUD" }), _jsx("option", { value: "NARCOTICS TRAFFICKING", children: "NARCOTICS TRAFFICKING" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: "INITIAL STATUS" }), _jsxs("select", { value: formData.status, onChange: e => setFormData({ ...formData, status: e.target.value }), className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none", children: [_jsx("option", { value: "ACTIVE", children: "ACTIVE" }), _jsx("option", { value: "UNDER INVESTIGATION", children: "UNDER INVESTIGATION" }), _jsx("option", { value: "COLD CASE", children: "COLD CASE" }), _jsx("option", { value: "RESTRICTED", children: "RESTRICTED" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-2 font-bold", children: "PRIORITY CLEARANCE" }), _jsx("div", { className: "grid grid-cols-4 gap-2", children: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(pri => (_jsx("button", { type: "button", onClick: () => setFormData({ ...formData, priority: pri }), className: `py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all ${formData.priority === pri
                                                ? pri === 'CRITICAL'
                                                    ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
                                                    : pri === 'HIGH'
                                                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                                                        : 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'}`, children: pri }, pri))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: "LEAD INVESTIGATOR" }), _jsx("input", { type: "text", value: formData.leadInvestigator, onChange: e => setFormData({ ...formData, leadInvestigator: e.target.value }), className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none" })] })] })), currentStep === 3 && (_jsxs("div", { className: "space-y-4", children: [_jsx("h4", { className: "text-sm font-bold font-hud text-white uppercase tracking-wider border-b border-white/5 pb-2", children: "STEP 3: INVESTIGATIVE BRIEFING & TAGS" }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: "EXECUTIVE SUMMARY" }), _jsx("textarea", { rows: 2, value: formData.shortDescription, onChange: e => setFormData({ ...formData, shortDescription: e.target.value }), placeholder: "High-level incident summary for dashboard widgets...", className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl p-3 text-xs font-sans text-white focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: "FULL FORENSIC BRIEFING" }), _jsx("textarea", { rows: 4, value: formData.fullBriefing, onChange: e => setFormData({ ...formData, fullBriefing: e.target.value }), placeholder: "Detailed crime scene telemetry, MO analysis, and operational constraints...", className: "w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl p-3 text-xs font-sans text-white focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono text-slate-300 uppercase mb-1 font-bold", children: "INVESTIGATION TAGS (PRESS ENTER TO ADD)" }), _jsxs("div", { className: "flex flex-wrap items-center gap-1.5 p-2 bg-black/50 border border-white/10 rounded-xl min-h-[42px]", children: [formData.tags.map(tag => (_jsxs("span", { className: "inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono", children: ["#", tag, _jsx("button", { type: "button", onClick: () => removeTag(tag), className: "text-slate-400 hover:text-white ml-0.5", children: "\u00D7" })] }, tag))), _jsx("input", { type: "text", value: tagInput, onChange: e => setTagInput(e.target.value), onKeyDown: handleAddTag, placeholder: "Type tag and press Enter...", className: "bg-transparent text-xs font-mono text-white placeholder-slate-600 focus:outline-none px-2 flex-1" })] })] })] })), currentStep === 4 && (_jsxs("div", { className: "space-y-4", children: [_jsxs("h4", { className: "text-sm font-bold font-hud text-white uppercase tracking-wider border-b border-white/5 pb-2 flex items-center justify-between", children: [_jsx("span", { children: "STEP 4: FINAL DOSSIER VERIFICATION" }), _jsx("span", { className: "text-xs font-mono text-cyan-400 font-bold", children: "READY TO COMMIT" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs font-mono p-4 rounded-xl bg-white/[0.02] border border-white/10", children: [_jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "CASE ID" }), _jsx("span", { className: "text-cyan-400 font-bold", children: formData.id })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "PRIORITY" }), _jsx("span", { className: "text-rose-400 font-bold", children: formData.priority })] }), _jsxs("div", { className: "col-span-2", children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "CASE TITLE" }), _jsx("span", { className: "text-white font-bold", children: formData.title })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "CLASSIFICATION" }), _jsx("span", { className: "text-slate-200", children: formData.type })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "STATUS" }), _jsx("span", { className: "text-emerald-400", children: formData.status })] }), _jsxs("div", { className: "col-span-2", children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "SCENE LOCATION" }), _jsx("span", { className: "text-slate-200", children: formData.location })] }), _jsxs("div", { className: "col-span-2", children: [_jsx("span", { className: "text-slate-500 block text-[10px]", children: "LEAD INVESTIGATOR" }), _jsx("span", { className: "text-slate-200", children: formData.leadInvestigator })] })] }), duplicateMatch && (_jsxs("div", { className: "p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2", children: [_jsx(AlertTriangle, { className: "w-4 h-4 shrink-0" }), _jsx("span", { children: "Please resolve duplicate warning before final creation or proceed deliberately." })] }))] })), _jsxs("div", { className: "flex items-center justify-between pt-4 border-t border-white/5", children: [_jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: currentStep === 1 ? () => navigate('/cases') : handleBack, icon: _jsx(ChevronLeft, { className: "w-4 h-4" }), children: currentStep === 1 ? 'CANCEL' : 'BACK' }), _jsx("div", { className: "flex items-center gap-2", children: currentStep < 4 ? (_jsxs(Button, { type: "button", variant: "primary", size: "sm", onClick: handleNext, icon: _jsx(ChevronRight, { className: "w-4 h-4" }), children: ["PROCEED TO STEP 0", currentStep + 1] })) : (_jsx(Button, { type: "button", variant: "primary", size: "sm", onClick: handleSubmit, isLoading: isSubmitting, className: "bg-cyan-500 hover:bg-cyan-400 text-black font-bold shadow-[0_0_20px_rgba(6,182,212,0.4)]", icon: _jsx(CheckCircle, { className: "w-4 h-4" }), children: "COMMIT & OPEN CASE DOSSIER" })) })] })] })] }));
};
