import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowRight, FolderOpen } from 'lucide-react';
import { useCase } from '../context/CaseContext';

export const CaseComparisonPage = () => {
    const contextValue = useCase() || {};
    const cases = Array.isArray(contextValue.cases) ? contextValue.cases : [];
    const tasks = Array.isArray(contextValue.tasks) ? contextValue.tasks : [];

    const [caseAId, setCaseAId] = useState(cases[0]?.id || 'NY-2026-0884');
    const [caseBId, setCaseBId] = useState(cases[1]?.id || cases[0]?.id || 'LA-2026-0317');

    const caseA = cases.find(c => c?.id === caseAId) || cases[0] || null;
    const caseB = cases.find(c => c?.id === caseBId) || cases[1] || cases[0] || null;

    const getEvidenceList = (record) => (Array.isArray(record?.evidenceList) ? record.evidenceList : []);
    const getSuspects = (record) => (Array.isArray(record?.suspects) ? record.suspects : []);
    const getWitnesses = (record) => (Array.isArray(record?.witnesses) ? record.witnesses : []);
    const getTimeline = (record) => (Array.isArray(record?.timeline) ? record.timeline : []);
    const isWarrantIssued = (record) => Boolean(record?.warrantData?.warrantIssued);

    const getCompletedTasks = (id) => tasks.filter(t => t?.caseId === id && t?.status === 'COMPLETED').length;
    const getPendingTasks = (id) => tasks.filter(t => t?.caseId === id && !['COMPLETED', 'CANCELLED'].includes(t?.status)).length;
    const getTaskPercent = (id) => {
        const assigned = tasks.filter(t => t?.caseId === id && t?.status !== 'CANCELLED');
        return assigned.length ? Math.round(assigned.filter(t => t?.status === 'COMPLETED').length / assigned.length * 100) : 0;
    };
    const getPendingReviews = (record) =>
        getEvidenceList(record).filter(item => !['REVIEWED', 'VERIFIED'].includes(String(item?.reviewStatus || '').toUpperCase())).length;

    const warrantAIssued = isWarrantIssued(caseA);
    const warrantBIssued = isWarrantIssued(caseB);

    const comparisonRows = [
        { label: 'CASE DOSSIER ID', valA: caseA?.id, valB: caseB?.id, highlight: false },
        { label: 'CLASSIFICATION', valA: caseA?.type, valB: caseB?.type, highlight: caseA?.type !== caseB?.type },
        { label: 'INCIDENT STATUS', valA: caseA?.status, valB: caseB?.status, highlight: caseA?.status !== caseB?.status },
        { label: 'PRIORITY LEVEL', valA: caseA?.priority, valB: caseB?.priority, highlight: caseA?.priority !== caseB?.priority },
        { label: 'INVESTIGATION PROGRESS', valA: `${Number(caseA?.progress) || 0}%`, valB: `${Number(caseB?.progress) || 0}%`, highlight: true },
        { label: 'INCIDENT DATE', valA: caseA?.incidentDate, valB: caseB?.incidentDate, highlight: false },
        { label: 'PRIMARY CRIME SCENE', valA: caseA?.location, valB: caseB?.location, highlight: false },
        { label: 'LEAD INVESTIGATOR', valA: caseA?.leadInvestigator, valB: caseB?.leadInvestigator, highlight: false },
        { label: 'EVIDENCE EXHIBITS', valA: `${getEvidenceList(caseA).length} Exhibits`, valB: `${getEvidenceList(caseB).length} Exhibits`, highlight: true },
        { label: 'EVIDENCE PENDING REVIEW', valA: `${getPendingReviews(caseA)} pending`, valB: `${getPendingReviews(caseB)} pending`, highlight: getPendingReviews(caseA) !== getPendingReviews(caseB) },
        { label: 'SUSPECT DOSSIERS', valA: `${getSuspects(caseA).length} Suspects`, valB: `${getSuspects(caseB).length} Suspects`, highlight: true },
        { label: 'WITNESS DEPOSITIONS', valA: `${getWitnesses(caseA).length} Witnesses`, valB: `${getWitnesses(caseB).length} Witnesses`, highlight: true },
        { label: 'TIMELINE CHRONOLOGY', valA: `${getTimeline(caseA).length} Events`, valB: `${getTimeline(caseB).length} Events`, highlight: true },
        { label: 'COMPLETED TASKS', valA: `${getCompletedTasks(caseA?.id || '')} Tasks`, valB: `${getCompletedTasks(caseB?.id || '')} Tasks`, highlight: true },
        { label: 'OUTSTANDING TASKS', valA: `${getPendingTasks(caseA?.id || '')} Active`, valB: `${getPendingTasks(caseB?.id || '')} Active`, highlight: true },
        { label: 'TASK COMPLETION RATE', valA: `${getTaskPercent(caseA?.id || '')}%`, valB: `${getTaskPercent(caseB?.id || '')}%`, highlight: getTaskPercent(caseA?.id || '') !== getTaskPercent(caseB?.id || '') },
        {
            label: 'JUDICIAL WARRANT STATUS',
            valA: warrantAIssued ? 'ISSUED / EXECUTED' : 'AFFIDAVIT PENDING',
            valB: warrantBIssued ? 'ISSUED / EXECUTED' : 'AFFIDAVIT PENDING',
            highlight: warrantAIssued !== warrantBIssued
        }
    ];

    return (_jsxs("div", {
        className: "space-y-6",
        children: [
            _jsx("div", {
                className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10",
                children: _jsxs("div", {
                    children: [
                        _jsxs("div", { className: "flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1", children: [_jsx(Layers, { className: "w-4 h-4" }), _jsx("span", { children: "CROSS-CASE ANALYSIS ENGINE" })] }),
                        _jsx("h1", { className: "text-2xl font-bold font-hud text-white tracking-wide", children: "CASE COMPARISON" }),
                        _jsx("p", { className: "text-xs text-slate-400 font-mono", children: "Side-by-side forensic matrix comparing indicators, timelines, exhibit counts, and progress." })
                    ]
                })
            }),
            _jsxs("div", {
                className: "grid grid-cols-1 md:grid-cols-2 gap-6",
                children: [
                    _jsxs("div", {
                        className: "p-4 rounded-xl bg-[#0a0f1d] border border-cyan-500/30 space-y-2",
                        children: [
                            _jsx("label", { className: "block text-xs font-mono uppercase text-cyan-400 font-bold", children: "CASE DOSSIER A" }),
                            _jsx("select", {
                                value: caseAId,
                                onChange: e => setCaseAId(e.target.value),
                                className: "w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400 font-bold",
                                children: cases.map((c, idx) => (_jsxs("option", { value: c?.id ?? '', children: [c?.id || 'N/A', " - ", c?.title || 'Untitled Case'] }, c?.id || idx)))
                            }),
                            _jsx("div", { className: "text-[11px] font-mono text-slate-400 pt-1", children: caseA?.shortDescription || '' })
                        ]
                    }),
                    _jsxs("div", {
                        className: "p-4 rounded-xl bg-[#0a0f1d] border border-purple-500/30 space-y-2",
                        children: [
                            _jsx("label", { className: "block text-xs font-mono uppercase text-purple-400 font-bold", children: "CASE DOSSIER B" }),
                            _jsx("select", {
                                value: caseBId,
                                onChange: e => setCaseBId(e.target.value),
                                className: "w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-purple-400 font-bold",
                                children: cases.map((c, idx) => (_jsxs("option", { value: c?.id ?? '', children: [c?.id || 'N/A', " - ", c?.title || 'Untitled Case'] }, c?.id || idx)))
                            }),
                            _jsx("div", { className: "text-[11px] font-mono text-slate-400 pt-1", children: caseB?.shortDescription || '' })
                        ]
                    })
                ]
            }),
            _jsx("div", {
                className: "rounded-2xl border border-white/10 overflow-hidden bg-[#0a0f1d]",
                children: _jsxs("table", {
                    className: "w-full text-left text-xs font-mono",
                    children: [
                        _jsx("thead", {
                            className: "bg-white/5 border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400",
                            children: _jsxs("tr", {
                                children: [
                                    _jsx("th", { className: "p-4 w-1/3", children: "INVESTIGATION METRIC" }),
                                    _jsx("th", { className: "p-4 w-1/3 text-cyan-300 font-hud", children: _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx(FolderOpen, { className: "w-3.5 h-3.5 text-cyan-400" }), caseA?.title || 'No Case Selected', " (#", caseA?.id || 'N/A', ")"] }) }),
                                    _jsx("th", { className: "p-4 w-1/3 text-purple-300 font-hud", children: _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx(FolderOpen, { className: "w-3.5 h-3.5 text-purple-400" }), caseB?.title || 'No Case Selected', " (#", caseB?.id || 'N/A', ")"] }) })
                                ]
                            })
                        }),
                        _jsx("tbody", {
                            className: "divide-y divide-white/5",
                            children: comparisonRows.map((row, idx) => (_jsxs("tr", {
                                className: "hover:bg-white/[0.02] transition-colors",
                                children: [
                                    _jsx("td", { className: "p-4 font-bold text-slate-400 text-[11px]", children: row.label }),
                                    _jsx("td", { className: "p-4 text-white font-medium", children: row.valA || _jsx("span", { className: "text-slate-600 italic", children: "Not recorded" }) }),
                                    _jsx("td", { className: "p-4 text-white font-medium", children: row.valB || _jsx("span", { className: "text-slate-600 italic", children: "Not recorded" }) })
                                ]
                            }, idx)))
                        })
                    ]
                })
            }),
            _jsxs("div", {
                className: "flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 text-xs font-mono",
                children: [
                    caseA?.id
                        ? _jsxs(Link, { to: `/cases/${caseA.id}`, className: "text-cyan-400 hover:underline flex items-center gap-1", children: [_jsxs("span", { children: ["Open Full Dossier for #", caseA.id] }), _jsx(ArrowRight, { className: "w-3 h-3" })] })
                        : _jsx("span", { className: "text-slate-600", children: "No Dossier A selected" }),
                    caseB?.id
                        ? _jsxs(Link, { to: `/cases/${caseB.id}`, className: "text-purple-400 hover:underline flex items-center gap-1", children: [_jsxs("span", { children: ["Open Full Dossier for #", caseB.id] }), _jsx(ArrowRight, { className: "w-3 h-3" })] })
                        : _jsx("span", { className: "text-slate-600", children: "No Dossier B selected" })
                ]
            })
        ]
    }));
};