import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { useCase } from '../context/CaseContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { Sparkles, CheckCircle2, AlertTriangle, Lightbulb, Workflow } from 'lucide-react';

export const AIDeductionPage = () => {
    const contextValue = useCase() || {};
    const { selectedCase, showToast } = contextValue;
    const interviews = Array.isArray(contextValue.interviews) ? contextValue.interviews : [];
    const tasks = Array.isArray(contextValue.tasks) ? contextValue.tasks : [];

    const [isSynthesizing, setIsSynthesizing] = useState(false);
    const [synthesizedNotes, setSynthesizedNotes] = useState([]);

    if (!selectedCase) {
        return _jsx("div", { className: "p-8 text-center font-mono text-cyan-400", children: "NO CASE SELECTED" });
    }

    const safeMetrics = selectedCase.deductionMetrics && typeof selectedCase.deductionMetrics === 'object'
        ? selectedCase.deductionMetrics
        : {};
    const solvabilityRating = Number(safeMetrics.solvabilityRating) || 0;
    const keyFindings = Array.isArray(safeMetrics.keyFindings) ? safeMetrics.keyFindings : [];

    const suspects = Array.isArray(selectedCase.suspects) ? selectedCase.suspects : [];
    const evidenceList = Array.isArray(selectedCase.evidenceList) ? selectedCase.evidenceList : [];
    const timeline = Array.isArray(selectedCase.timeline) ? selectedCase.timeline : [];
    const witnesses = Array.isArray(selectedCase.witnesses) ? selectedCase.witnesses : [];

    const caseTasks = tasks.filter(task => task?.caseId === selectedCase.id);
    const pendingEvidence = evidenceList.filter(item => item?.reviewStatus !== 'REVIEWED');

    const missingInfo = [
        ...(!evidenceList.length ? ['No evidence exhibits are attached to this case.'] : []),
        ...(!witnesses.length ? ['No witness statements are attached to this case.'] : []),
        ...(!timeline.some(event => event?.verified) ? ['No timeline event is marked verified.'] : []),
        ...(pendingEvidence.length ? [`${pendingEvidence.length} evidence review(s) are still pending.`] : []),
        ...(!caseTasks.length ? ['No investigation tasks are recorded.'] : [])
    ];

    const handleSynthesize = () => {
        setIsSynthesizing(true);
        setTimeout(() => {
            setIsSynthesizing(false);
            const pendingReview = pendingEvidence.length;
            const flaggedTimeline = timeline.filter(event => event?.flaggedInconsistency).length;
            const caseInterviewCount = interviews.filter(interview => interview?.caseId === selectedCase.id).length;
            setSynthesizedNotes([
                `Recorded facts: ${evidenceList.length} evidence items; ${pendingReview} remain pending review.`,
                `Recorded facts: ${timeline.length} timeline events; ${flaggedTimeline} are currently flagged for inconsistency.`,
                `Open questions: corroborate the ${witnesses.length} witness records and ${caseInterviewCount} formal interview records against source material.`,
                `Outstanding work: ${caseTasks.filter(task => task?.status !== 'COMPLETED').length} of ${caseTasks.length} case tasks remain open.`,
                suspects.length
                    ? `Follow-up: review the ${suspects.length} linked person records without treating status or unverified leads as findings.`
                    : 'Follow-up: record relevant persons only when supported by the investigation.'
            ]);
            showToast?.('Rule-based demo analysis generated from the selected case records.');
        }, 1200);
    };

    const flaggedTimelineItems = timeline.filter(t => t?.flaggedInconsistency);

    return (_jsxs("div", {
        className: "max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6",
        children: [
            _jsxs("div", {
                className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-cyan-500/20",
                children: [
                    _jsxs("div", {
                        children: [
                            _jsxs("div", {
                                className: "flex items-center gap-2 mb-1",
                                children: [
                                    _jsx("span", { className: "w-2 h-2 rounded-full bg-purple-400 animate-pulse" }),
                                    _jsxs("span", { className: "text-xs font-mono text-purple-400 uppercase tracking-widest font-bold", children: ["RULE-BASED DEMO ANALYSIS // #", selectedCase.id] })
                                ]
                            }),
                            _jsx("h1", { className: "text-2xl sm:text-3xl font-bold font-hud text-white", children: "AI DEDUCTION & HYPOTHESIS SYNTHESIS" }),
                            _jsx("p", { className: "text-xs font-mono text-slate-400 mt-0.5", children: "No AI service is configured. This view summarizes recorded sample data and suggests verification questions only." })
                        ]
                    }),
                    _jsx(Button, {
                        variant: "primary",
                        size: "sm",
                        onClick: handleSynthesize,
                        loading: isSynthesizing,
                        icon: _jsx(Sparkles, { className: "w-4 h-4" }),
                        className: "shadow-[0_0_20px_rgba(168,85,247,0.4)]",
                        children: "GENERATE DEMO ANALYSIS"
                    })
                ]
            }),
            _jsxs("div", {
                className: "p-6 rounded-2xl bg-[#090d16]/90 border border-purple-500/30 shadow-[0_0_35px_rgba(168,85,247,0.15)] space-y-5",
                children: [
                    _jsxs("div", {
                        className: "flex flex-col md:flex-row md:items-center justify-between gap-4",
                        children: [
                            _jsxs("div", {
                                children: [
                                    _jsx("span", { className: "text-xs font-mono text-purple-400 font-bold uppercase tracking-wider block mb-1", children: "RECORDED WORKING HYPOTHESIS (UNVERIFIED):" }),
                                    _jsxs("p", { className: "text-lg sm:text-xl font-bold font-hud text-white leading-relaxed", children: ["\"", safeMetrics.primaryHypothesis || 'No hypothesis has been recorded.', "\""] })
                                ]
                            }),
                            _jsx("div", {
                                className: "w-full md:w-56 p-3 rounded-xl bg-slate-950/80 border border-slate-800 shrink-0 text-right",
                                children: _jsx(ProgressBar, {
                                    value: solvabilityRating,
                                    label: "CASE SOLVABILITY INDEX",
                                    size: "md",
                                    variant: solvabilityRating > 75 ? 'emerald' : 'cyan'
                                })
                            })
                        ]
                    }),
                    _jsxs("div", {
                        className: "space-y-2 pt-3 border-t border-slate-800",
                        children: [
                            _jsx("span", { className: "text-xs font-mono text-slate-400 uppercase font-bold", children: "RECORDED CASE DATA POINTS:" }),
                            keyFindings.length > 0
                                ? _jsx("div", {
                                      className: "grid grid-cols-1 md:grid-cols-3 gap-3",
                                      children: keyFindings.map((finding, idx) => (_jsxs("div", {
                                          className: "flex items-start gap-2.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs font-mono text-slate-300",
                                          children: [_jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-400 shrink-0 mt-0.5" }), _jsx("span", { children: finding })]
                                      }, idx)))
                                  })
                                : _jsx("p", { className: "text-xs font-mono text-slate-500", children: "No recorded key findings for this case." })
                        ]
                    })
                ]
            }),
            synthesizedNotes.length > 0 && (_jsxs("div", {
                className: "p-5 rounded-xl bg-purple-950/30 border border-purple-500/40 space-y-2",
                children: [
                    _jsxs("div", { className: "flex items-center gap-2 text-purple-300 text-xs font-mono font-bold", children: [_jsx(Lightbulb, { className: "w-4 h-4" }), _jsx("span", { children: "DEMO ANALYSIS \u2014 OBSERVATIONS AND FOLLOW-UP QUESTIONS" })] }),
                    _jsx("div", { className: "space-y-1.5 text-xs font-mono text-purple-100", children: synthesizedNotes.map((note, i) => (_jsxs("p", { children: ["\u2022 ", note] }, i))) })
                ]
            })),
            _jsxs("div", {
                className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
                children: [
                    _jsxs("div", {
                        className: "p-5 rounded-xl bg-[#090d16]/90 border border-slate-800 space-y-4",
                        children: [
                            _jsxs("h3", { className: "text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2", children: [_jsx(Workflow, { className: "w-4 h-4" }), "RECORDED PERSON DATA (NOT ATTRIBUTION)"] }),
                            _jsx("div", {
                                className: "space-y-3",
                                children: suspects.length > 0
                                    ? suspects.map((s, idx) => {
                                          const fp = s?.fingerprintMatchRate ?? s?.fingerprintMatch;
                                          const dna = s?.dnaMatchRate ?? s?.dnaMatch;
                                          return (_jsxs("div", {
                                              className: "p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2",
                                              children: [
                                                  _jsxs("div", { className: "flex items-center justify-between text-xs font-mono", children: [_jsx("span", { className: "font-bold text-white", children: s?.name || 'Unnamed Person' }), _jsx("span", { className: "text-slate-400", children: s?.status || 'UNKNOWN' })] }),
                                                  _jsxs("div", {
                                                      className: "flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono text-slate-400",
                                                      children: [
                                                          _jsxs("span", { children: ["Alibi status: ", s?.alibiStatus || 'not recorded'] }),
                                                          _jsxs("span", { children: ["Fingerprint field: ", fp ?? 'not recorded', fp != null ? '%' : ''] }),
                                                          _jsxs("span", { children: ["DNA field: ", dna ?? 'not recorded', dna != null ? '%' : ''] })
                                                      ]
                                                  })
                                              ]
                                          }, s?.id || idx));
                                      })
                                    : _jsx("p", { className: "text-xs font-mono text-slate-500", children: "No person records linked to this case." })
                            })
                        ]
                    }),
                    _jsxs("div", {
                        className: "p-5 rounded-xl bg-[#090d16]/90 border border-slate-800 space-y-4",
                        children: [
                            _jsxs("h3", { className: "text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2", children: [_jsx(AlertTriangle, { className: "w-4 h-4" }), "IDENTIFIED CRITICAL CONTRADICTIONS"] }),
                            _jsxs("div", {
                                className: "space-y-3",
                                children: [
                                    flaggedTimelineItems.map((item, idx) => (_jsxs("div", {
                                        className: "p-3.5 rounded-lg bg-rose-950/30 border border-rose-500/40 text-xs font-mono space-y-1",
                                        children: [
                                            _jsxs("div", { className: "flex items-center justify-between text-rose-300 font-bold", children: [_jsxs("span", { children: [item?.time || '', " // ", item?.title || 'Event'] }), _jsx(Badge, { variant: "red", size: "sm", children: "FLAGGED" })] }),
                                            _jsx("p", { className: "text-slate-300", children: item?.description || '' })
                                        ]
                                    }, item?.id || idx))),
                                    flaggedTimelineItems.length === 0 && (_jsxs("div", {
                                        className: "p-6 rounded-lg bg-slate-950/60 border border-slate-800 text-center text-xs font-mono text-slate-400",
                                        children: [_jsx(CheckCircle2, { className: "w-8 h-8 text-emerald-400 mx-auto mb-2" }), _jsx("p", { children: "No active chronological anomalies flagged in timeline sequence." })]
                                    }))
                                ]
                            })
                        ]
                    })
                ]
            }),
            _jsxs("section", {
                className: "grid grid-cols-1 lg:grid-cols-2 gap-4",
                children: [
                    _jsxs("div", {
                        className: "p-5 rounded-xl bg-[#090d16]/90 border border-cyan-500/20 space-y-3",
                        children: [
                            _jsx("h3", { className: "text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider", children: "EVIDENCE & TIMELINE CROSS-REFERENCES" }),
                            evidenceList.length
                                ? evidenceList.slice(0, 6).map((item, idx) => (_jsxs("div", {
                                      className: "rounded-lg border border-white/5 bg-black/20 p-3 text-xs",
                                      children: [
                                          _jsxs("div", { className: "flex justify-between gap-3", children: [_jsxs("span", { className: "text-white font-semibold", children: [item?.code || item?.id || 'EXH', " \u00B7 ", item?.title || 'Untitled'] }), _jsx("span", { className: "text-amber-300", children: item?.reviewStatus === 'REVIEWED' ? 'Reviewed' : 'Review pending' })] }),
                                          _jsx("p", { className: "mt-1 text-slate-400", children: item?.description || '' })
                                      ]
                                  }, item?.id || idx)))
                                : _jsx("p", { className: "text-xs text-slate-500", children: "No evidence is linked to this case yet." }),
                            timeline.slice(0, 5).map((event, idx) => (_jsxs("p", {
                                className: "text-[11px] text-slate-400 border-l border-cyan-500/40 pl-2",
                                children: [event?.date || selectedCase.incidentDate || '', " ", event?.time || '', " \u00B7 ", _jsx("span", { className: "text-slate-200", children: event?.title || '' }), " \u2014 ", event?.description || '']
                            }, event?.id || idx)))
                        ]
                    }),
                    _jsxs("div", {
                        className: "p-5 rounded-xl bg-[#090d16]/90 border border-amber-500/20 space-y-3",
                        children: [
                            _jsx("h3", { className: "text-xs font-mono font-bold text-amber-300 uppercase tracking-wider", children: "OUTSTANDING QUESTIONS & NEXT STEPS" }),
                            _jsxs("ul", {
                                className: "space-y-2 text-xs text-slate-300 list-disc pl-5",
                                children: [
                                    _jsx("li", { children: "Which independent source confirms the time and sequence of the recorded events?" }),
                                    _jsx("li", { children: "Have original evidence files, collection records, and custody transfers been checked?" }),
                                    _jsx("li", { children: "What observation can each witness personally confirm, and what remains second-hand?" }),
                                    _jsx("li", { children: "Do recorded alibis align with verified timeline entries? Treat any mismatch as a question to investigate." })
                                ]
                            }),
                            _jsx("h4", { className: "pt-2 text-[10px] font-bold text-rose-300 uppercase", children: "Missing information" }),
                            missingInfo.length
                                ? _jsx("ul", { className: "space-y-1 text-xs text-slate-400 list-disc pl-5", children: missingInfo.map(item => (_jsx("li", { children: item }, item))) })
                                : _jsx("p", { className: "text-xs text-slate-400", children: "No missing-data flags from the current demo rules; continue source verification." }),
                            _jsx("h4", { className: "pt-2 text-[10px] font-bold text-cyan-300 uppercase", children: "Suggested follow-up" }),
                            _jsx("p", { className: "text-xs text-slate-400", children: "Confirm provenance, interview witnesses using open-ended questions, document unanswered items, and update the case only when supporting records are available." })
                        ]
                    })
                ]
            })
        ]
    }));
};