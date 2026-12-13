import React, { useEffect, useState } from 'react';
import { useCase } from '../context/CaseContext';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { AlertTriangle, CheckCircle2, Cpu, Dna, FileCheck2, Fingerprint, FlaskConical, Hash, Upload } from 'lucide-react';
import { validateUpload } from '../utils/validation';

const HASH_HISTORY_KEY = 'casex_sha256_history_v1';
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = ['.txt', '.csv', '.json', '.pdf', '.zip', '.7z', '.jpg', '.jpeg', '.png', '.wav', '.mp3', '.mp4', '.mov', '.bin', '.dat', '.img', '.dd'];
const readableBytes = bytes => bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
const getHex = buffer => [...new Uint8Array(buffer)].map(value => value.toString(16).padStart(2, '0')).join('');

export const ForensicsLabPage = () => {
  const { selectedCase, updateEvidence, showToast } = useCase();
  const [firstFile, setFirstFile] = useState(null);
  const [secondFile, setSecondFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  const [evidenceId, setEvidenceId] = useState('');
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem(HASH_HISTORY_KEY) || '[]'); } catch { return []; } });
  useEffect(() => { localStorage.setItem(HASH_HISTORY_KEY, JSON.stringify(history.slice(0, 50))); }, [history]);
  if (!selectedCase) return <div className="p-8 text-center font-mono text-cyan-400">NO CASE SELECTED</div>;

  const hashFile = async file => {
    const extension = `.${file.name.split('.').pop().toLowerCase()}`;
    const fileError = validateUpload(file, { maxBytes: MAX_FILE_BYTES });
    if (fileError) throw new Error(fileError);
    if (!ACCEPTED_EXTENSIONS.includes(extension)) throw new Error(`Unsupported file type ${extension}.`);
    if (!globalThis.crypto?.subtle) throw new Error('SHA-256 is unavailable in this browser context. Open CaseX over HTTPS or localhost and try again.');
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    return { name: file.name, size: file.size, type: file.type || extension, sha256: getHex(digest), analyzedAt: new Date().toISOString() };
  };
  const analyze = async event => {
    event.preventDefault();
    if (!firstFile) return setError('Choose the first file to hash.');
    setBusy(true); setError(''); setResults(null);
    try {
      const first = await hashFile(firstFile);
      const second = secondFile ? await hashFile(secondFile) : null;
      const match = second ? first.sha256 === second.sha256 : null;
      const newResults = { first, second, match, evidenceId: evidenceId || null };
      setResults(newResults);
      setHistory(previous => [{ ...first, caseId: selectedCase.id, evidenceId: evidenceId || null }, ...(second ? [{ ...second, caseId: selectedCase.id, evidenceId: evidenceId || null }] : []), ...previous].slice(0, 50));
      if (evidenceId) {
        const evidence = selectedCase.evidenceList.find(item => item.id === evidenceId);
        if (evidence) updateEvidence(selectedCase.id, { ...evidence, hashRecords: [...(evidence.hashRecords || []), { ...first, comparisonSha256: second?.sha256 || null, hashesMatch: match }] });
      }
      showToast('SHA-256 file digest calculated locally.', 'success');
    } catch (caught) { setError(caught.message || 'The file could not be hashed.'); }
    finally { setBusy(false); }
  };

  const iconFor = type => type === 'DNA' ? <Dna className="h-5 w-5 text-emerald-300" /> : type === 'FINGERPRINT' ? <Fingerprint className="h-5 w-5 text-cyan-300" /> : type === 'CYBER' ? <Cpu className="h-5 w-5 text-purple-300" /> : <FlaskConical className="h-5 w-5 text-amber-300" />;
  return <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
    <header className="flex flex-col gap-3 border-b border-cyan-500/20 pb-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-mono text-[10px] tracking-widest text-cyan-300">DIGITAL FORENSICS // {selectedCase.id}</p><h1 className="mt-1 text-2xl font-bold text-white">Forensics Lab</h1><p className="mt-1 text-xs text-slate-400">Recorded reports below are fictional scenario content. File hashing uses the browser Web Crypto SHA-256 implementation.</p></div><span className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs text-slate-300">{selectedCase.forensics.length} recorded reports</span></header>
    <section className="rounded-2xl border border-cyan-400/20 bg-[#0a0f1d] p-5 sm:p-6"><div className="mb-4 flex items-start gap-3"><span className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-2.5 text-cyan-200"><Hash className="h-5 w-5" /></span><div><h2 className="text-lg font-bold text-white">SHA-256 File Integrity Check</h2><p className="mt-1 text-xs leading-relaxed text-slate-400">Select one file to calculate its digest, or two files to compare their content hashes. Files are processed locally in this browser and are not uploaded.</p></div></div>
      <form onSubmit={analyze} className="grid gap-3 md:grid-cols-2">
        {[['First file', firstFile, setFirstFile], ['Second file (optional)', secondFile, setSecondFile]].map(([label, file, setter]) => <label key={label} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const dropped = event.dataTransfer.files?.[0]; if (dropped) { setter(dropped); setError(''); setResults(null); } }} className="rounded-xl border border-dashed border-white/15 bg-black/20 p-4 transition hover:border-cyan-200/35 hover:bg-cyan-200/[.025]"><span className="mb-2 block text-xs font-semibold text-slate-200">{label}</span><span className="mb-2 block text-[10px] text-slate-500">Drop a file here or browse</span><input type="file" accept={ACCEPTED_EXTENSIONS.join(',')} onChange={event => { setter(event.target.files?.[0] || null); setError(''); setResults(null); }} className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-400/10 file:px-3 file:py-2 file:text-xs file:text-cyan-200" aria-label={label} />{file && <span className="mt-2 block truncate text-[10px] text-slate-500">{file.name} · {file.type || 'Type not identified'} · {readableBytes(file.size)}</span>}</label>)}
        <label className="text-xs text-slate-400">Link first file digest to evidence (optional)<select value={evidenceId} onChange={event => setEvidenceId(event.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#080c14] px-3 py-2.5 text-white"><option value="">Do not link</option>{selectedCase.evidenceList.map(item => <option key={item.id} value={item.id}>{item.code} · {item.title}</option>)}</select></label>
        <div className="flex items-end"><button type="submit" disabled={busy || !firstFile} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-xs font-bold text-black disabled:opacity-50"><Upload className="h-4 w-4" />{busy ? 'Calculating digest…' : secondFile ? 'HASH & COMPARE FILES' : 'CALCULATE SHA-256'}</button></div>
      </form>
      {error && <p role="alert" className="mt-3 rounded-lg border border-rose-400/20 bg-rose-400/5 p-3 text-xs text-rose-200">{error}</p>}
      {results && <div className="mt-4 grid gap-3 md:grid-cols-2">{[results.first, results.second].filter(Boolean).map((file, index) => <article key={`${index}-${file.name}`} className="rounded-xl border border-white/10 bg-black/20 p-3"><p className="font-mono text-[9px] tracking-widest text-slate-500">{index ? 'COMPARISON FILE' : 'ORIGINAL FILE'}</p><p className="mt-1 truncate text-xs font-semibold text-white">{file.name}</p><p className="mt-1 break-all font-mono text-[10px] text-cyan-200">SHA-256: {file.sha256}</p><p className="mt-1 text-[10px] text-slate-500">{file.type} · {readableBytes(file.size)}{results.evidenceId && !index ? ` · Evidence ${results.evidenceId}` : ''}</p></article>)}{results.second && <div className={`md:col-span-2 flex flex-wrap items-center gap-2 rounded-xl border p-3 text-xs ${results.match ? 'border-emerald-400/25 bg-emerald-400/[.05] text-emerald-200' : 'border-amber-400/25 bg-amber-400/[.05] text-amber-100'}`}>{results.match ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}{results.match ? 'The selected files have matching SHA-256 digests.' : 'The selected files have different SHA-256 digests.'}<span>Compared {new Date(results.first.analyzedAt).toLocaleString()}. Matching digests compare content; they do not prove a complete chain of custody.</span></div>}</div>}
    </section>
    <section className="rounded-2xl border border-white/10 bg-[#0a0f1d] p-5"><h2 className="font-mono text-xs font-bold tracking-widest text-cyan-200">HASH VERIFICATION HISTORY</h2>{history.filter(item => item.caseId === selectedCase.id).length ? <div className="mt-3 divide-y divide-white/5">{history.filter(item => item.caseId === selectedCase.id).map((item, index) => <div key={`${item.sha256}-${index}`} className="grid gap-1 py-3 sm:grid-cols-[1fr_12rem]"><div><p className="truncate text-xs text-white">{item.name}</p><p className="mt-1 break-all font-mono text-[9px] text-cyan-300">{item.sha256}</p></div><p className="text-[10px] text-slate-500">{item.evidenceId ? `Evidence ${item.evidenceId} · ` : ''}{new Date(item.analyzedAt).toLocaleString()} · {readableBytes(item.size)}</p></div>)}</div> : <p className="mt-3 text-xs text-slate-500">No local hash comparisons have been recorded for this case.</p>}</section>
    <section><h2 className="mb-3 font-mono text-xs font-bold tracking-widest text-slate-300">RECORDED FORENSIC REPORTS <span className="font-normal text-slate-500">· FICTIONAL DEMO CONTENT</span></h2>{selectedCase.forensics.length ? <div className="grid gap-4 md:grid-cols-2">{selectedCase.forensics.map(report => <article key={report.id} className="space-y-3 rounded-2xl border border-white/10 bg-[#090d16] p-5"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3">{iconFor(report.type)}<div><p className="font-mono text-[10px] text-cyan-300">{report.id} · {report.type}</p><h3 className="text-sm font-bold text-white">{report.title}</h3></div></div><Badge variant={report.status === 'COMPLETED' ? 'emerald' : 'amber'} size="sm">{report.status}</Badge></div><ProgressBar value={report.confidenceScore ?? report.matchConfidence ?? 0} label="RECORDED DEMO SCORE" size="md" variant="cyan" /><div className="rounded-xl border border-white/5 bg-black/20 p-3"><p className="text-[10px] font-mono text-slate-500">SCENARIO SUMMARY</p><p className="mt-1 text-xs leading-relaxed text-slate-300">{report.conclusion || report.findings || 'No recorded result.'}</p></div><p className="text-[10px] text-slate-500">Examiner: {report.examiner || 'Not recorded'} · Date: {report.dateCompleted || report.completedDate || 'Not recorded'}</p></article>)}</div> : <p className="rounded-xl border border-white/10 p-6 text-center text-xs text-slate-500">No forensic reports are recorded for the selected case.</p>}</section>
  </main>;
};
