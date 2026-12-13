import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { Upload, X, AlertTriangle, CheckCircle, FileText } from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { Button } from './Button';
export const CsvImportModal = ({ isOpen, onClose }) => {
    const { cases, importCasesFromCsv } = useCase();
    const [csvRawText, setCsvRawText] = useState('');
    const [parsedRows, setParsedRows] = useState([]);
    const [step, setStep] = useState('INPUT');
    const [importResult, setImportResult] = useState(null);
    if (!isOpen)
        return null;
    // Simple CSV line parser handling quotes
    const parseCsvLines = (text) => {
        const lines = [];
        const rawLines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
        for (const line of rawLines) {
            const row = [];
            let current = '';
            let insideQuotes = false;
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                if (char === '"') {
                    if (insideQuotes && line[i + 1] === '"') {
                        current += '"';
                        i++;
                    }
                    else {
                        insideQuotes = !insideQuotes;
                    }
                }
                else if (char === ',' && !insideQuotes) {
                    row.push(current.trim());
                    current = '';
                }
                else {
                    current += char;
                }
            }
            row.push(current.trim());
            lines.push(row);
        }
        return lines;
    };
    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const reader = new FileReader();
        reader.onload = event => {
            const content = event.target?.result;
            setCsvRawText(content);
            parseContent(content);
        };
        reader.readAsText(file);
    };
    const parseContent = (content) => {
        const grid = parseCsvLines(content);
        if (grid.length < 2) {
            setParsedRows([]);
            return;
        }
        const headers = grid[0].map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
        const rows = [];
        const idIdx = headers.findIndex(h => h.includes('caseid') || h.includes('id'));
        const titleIdx = headers.findIndex(h => h.includes('title') || h.includes('name'));
        const typeIdx = headers.findIndex(h => h.includes('type') || h.includes('classification') || h.includes('category'));
        const statusIdx = headers.findIndex(h => h.includes('status'));
        const priorityIdx = headers.findIndex(h => h.includes('priority'));
        const locationIdx = headers.findIndex(h => h.includes('location'));
        const investigatorIdx = headers.findIndex(h => h.includes('investigator') || h.includes('lead'));
        for (let i = 1; i < grid.length; i++) {
            const line = grid[i];
            const errors = [];
            const rawId = idIdx !== -1 && line[idIdx] ? line[idIdx].trim() : `IMP-${Date.now().toString(36)}-${i}`;
            const rawTitle = titleIdx !== -1 && line[titleIdx] ? line[titleIdx].trim() : '';
            if (!rawTitle) {
                errors.push('Missing Case Title');
            }
            const isDuplicate = cases.some(c => c.id.toLowerCase() === rawId.toLowerCase() || (rawTitle && c.title.toLowerCase() === rawTitle.toLowerCase()));
            if (isDuplicate) {
                errors.push('Potential duplicate ID or Title in active docket');
            }
            const caseData = {
                id: rawId,
                title: rawTitle || 'Untitled Case',
                type: typeIdx !== -1 && line[typeIdx] ? line[typeIdx] : 'FORENSIC INVESTIGATION',
                status: (statusIdx !== -1 && line[statusIdx] ? line[statusIdx].toUpperCase() : 'ACTIVE'),
                priority: (priorityIdx !== -1 && line[priorityIdx] ? line[priorityIdx].toUpperCase() : 'MEDIUM'),
                location: locationIdx !== -1 && line[locationIdx] ? line[locationIdx] : 'Metropolitan Area',
                leadInvestigator: investigatorIdx !== -1 && line[investigatorIdx] ? line[investigatorIdx] : 'Det. Pulkit Gupta'
            };
            rows.push({
                rowNumber: i + 1,
                data: caseData,
                errors,
                isDuplicate,
                isValid: errors.length === 0
            });
        }
        setParsedRows(rows);
        setStep('PREVIEW');
    };
    const handleCommitImport = () => {
        const validData = parsedRows.filter(r => r.isValid).map(r => r.data);
        const result = importCasesFromCsv(validData);
        setImportResult(result);
        setStep('RESULT');
    };
    const loadSampleCsv = () => {
        const sample = `Case ID,Title,Classification,Status,Priority,Location,Lead Investigator\nCSV-2026-001,The Phantom Wiretap,CYBERCRIME,ACTIVE,CRITICAL,"Wall Street Terminal 3","Det. Pulkit Gupta"\nCSV-2026-002,Warehouse Arson Incident,ARSON,UNDER INVESTIGATION,HIGH,"Brooklyn Docks Berth 12","Special Agent Chen"\nCSV-2026-003,Stolen Biometric Drive,DATA HEIST,ACTIVE,MEDIUM,"Cambridge Biotech Lab","Agent Sterling"`;
        setCsvRawText(sample);
        parseContent(sample);
    };
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn", children: _jsxs("div", { className: "w-full max-w-2xl bg-[#0a0f1d] border border-cyan-500/30 rounded-2xl shadow-2xl p-6 relative max-h-[90vh] flex flex-col", children: [_jsx("button", { onClick: onClose, className: "absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-colors", children: _jsx(X, { className: "w-5 h-5" }) }), _jsxs("div", { className: "flex items-center gap-3 mb-5 shrink-0", children: [_jsx("div", { className: "p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20", children: _jsx(Upload, { className: "w-6 h-6" }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-bold font-hud text-white tracking-wide", children: "BATCH CSV IMPORT WITH PREVIEW" }), _jsx("p", { className: "text-xs text-slate-400 font-mono", children: "Validation, Duplicate Detection & Schema Conformance" })] })] }), step === 'INPUT' && (_jsxs("div", { className: "space-y-4 overflow-y-auto flex-1 pr-1", children: [_jsxs("div", { className: "border-2 border-dashed border-white/10 hover:border-cyan-400/50 rounded-xl p-8 text-center transition-colors bg-white/[0.01]", children: [_jsx(FileText, { className: "w-10 h-10 text-cyan-400/60 mx-auto mb-3" }), _jsx("p", { className: "text-sm font-hud text-slate-200 mb-1", children: "Drag and drop your Case CSV spreadsheet here" }), _jsx("p", { className: "text-xs text-slate-400 font-mono mb-4", children: "Headers expected: Case ID, Title, Classification, Status, Priority, Location, Lead Investigator" }), _jsxs("label", { className: "inline-block px-4 py-2 rounded-xl bg-cyan-500 text-black font-mono text-xs font-bold hover:bg-cyan-400 cursor-pointer transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)]", children: ["SELECT CSV FILE", _jsx("input", { type: "file", accept: ".csv,text/csv", onChange: handleFileUpload, className: "hidden" })] })] }), _jsxs("div", { className: "flex items-center justify-between pt-2", children: [_jsx("span", { className: "text-xs font-mono text-slate-400", children: "Or test with pre-formatted forensic case templates:" }), _jsx("button", { type: "button", onClick: loadSampleCsv, className: "text-xs font-mono text-cyan-400 hover:underline", children: "Load Sample CSV \u2192" })] })] })), step === 'PREVIEW' && (_jsxs("div", { className: "space-y-4 overflow-y-auto flex-1 pr-1", children: [_jsxs("div", { className: "flex items-center justify-between text-xs font-mono", children: [_jsxs("span", { className: "text-slate-300", children: ["Found ", _jsx("strong", { className: "text-cyan-400", children: parsedRows.length }), " records in CSV"] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("span", { className: "text-emerald-400", children: [parsedRows.filter(r => r.isValid).length, " Valid"] }), _jsxs("span", { className: "text-rose-400", children: [parsedRows.filter(r => !r.isValid).length, " Issues"] })] })] }), _jsx("div", { className: "overflow-x-auto rounded-xl border border-white/10 bg-black/30 max-h-72", children: _jsxs("table", { className: "w-full text-left text-xs font-mono", children: [_jsx("thead", { className: "bg-white/5 border-b border-white/10 text-slate-400 text-[10px] uppercase", children: _jsxs("tr", { children: [_jsx("th", { className: "p-2.5", children: "Row" }), _jsx("th", { className: "p-2.5", children: "Case ID" }), _jsx("th", { className: "p-2.5", children: "Title" }), _jsx("th", { className: "p-2.5", children: "Status" }), _jsx("th", { className: "p-2.5", children: "Priority" }), _jsx("th", { className: "p-2.5", children: "Validation" })] }) }), _jsx("tbody", { className: "divide-y divide-white/5", children: parsedRows.map(row => (_jsxs("tr", { className: row.isValid ? 'hover:bg-white/[0.02]' : 'bg-rose-500/5', children: [_jsxs("td", { className: "p-2.5 text-slate-500", children: ["#", row.rowNumber] }), _jsx("td", { className: "p-2.5 text-cyan-400 font-bold", children: row.data.id }), _jsx("td", { className: "p-2.5 text-slate-200 truncate max-w-[180px]", children: row.data.title }), _jsx("td", { className: "p-2.5 text-slate-300", children: row.data.status }), _jsx("td", { className: "p-2.5 text-slate-300", children: row.data.priority }), _jsx("td", { className: "p-2.5", children: row.isValid ? (_jsxs("span", { className: "inline-flex items-center gap-1 text-emerald-400 text-[10px]", children: [_jsx(CheckCircle, { className: "w-3 h-3" }), " Ready"] })) : (_jsx("div", { className: "space-y-0.5 text-rose-400 text-[10px]", children: row.errors.map((err, i) => (_jsxs("div", { className: "flex items-center gap-1", children: [_jsx(AlertTriangle, { className: "w-3 h-3 shrink-0" }), _jsx("span", { children: err })] }, i))) })) })] }, row.rowNumber))) })] }) }), _jsxs("div", { className: "flex items-center justify-between pt-2", children: [_jsx(Button, { variant: "ghost", size: "sm", onClick: () => setStep('INPUT'), children: "BACK TO UPLOAD" }), _jsxs(Button, { variant: "primary", size: "sm", onClick: handleCommitImport, disabled: parsedRows.filter(r => r.isValid).length === 0, children: ["CONFIRM IMPORT (", parsedRows.filter(r => r.isValid).length, " ROWS)"] })] })] })), step === 'RESULT' && importResult && (_jsxs("div", { className: "space-y-4 py-4 text-center", children: [_jsx("div", { className: "w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-2", children: _jsx(CheckCircle, { className: "w-8 h-8" }) }), _jsx("h4", { className: "text-base font-bold font-hud text-white", children: "CSV BATCH IMPORT COMPLETED" }), _jsxs("div", { className: "grid grid-cols-2 gap-3 max-w-xs mx-auto text-xs font-mono py-2", children: [_jsxs("div", { className: "p-3 rounded-xl bg-white/[0.02] border border-white/10", children: [_jsx("div", { className: "text-xl font-bold text-emerald-400 font-hud", children: importResult.imported }), _jsx("div", { className: "text-slate-400 text-[10px] mt-1", children: "IMPORTED" })] }), _jsxs("div", { className: "p-3 rounded-xl bg-white/[0.02] border border-white/10", children: [_jsx("div", { className: "text-xl font-bold text-amber-400 font-hud", children: importResult.skipped }), _jsx("div", { className: "text-slate-400 text-[10px] mt-1", children: "SKIPPED / INVALID" })] })] }), importResult.errors.length > 0 && (_jsxs("div", { className: "text-left p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono max-h-32 overflow-y-auto", children: [_jsx("div", { className: "font-bold mb-1", children: "Row Exceptions:" }), importResult.errors.map((err, i) => (_jsxs("div", { className: "text-[11px] leading-relaxed", children: ["\u2022 ", err] }, i)))] })), _jsx("div", { className: "pt-4", children: _jsx(Button, { variant: "primary", size: "sm", onClick: onClose, children: "VIEW CASE DOCKET" }) })] }))] }) }));
};
