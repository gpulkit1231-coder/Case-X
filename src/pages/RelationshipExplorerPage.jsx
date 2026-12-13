import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Activity, Camera, FileSearch, GitBranch, Minus, Plus, RefreshCw, Search, Shield, UserRound, Users } from 'lucide-react';
import { useCase } from '../context/CaseContext';
import { buildRelationshipOverview } from '../utils/caseAnalysis';
import { EmptyState } from '../components/ui/EmptyState';

const TYPES = [
  ['case', 'Cases', '#22d3ee', Shield], ['suspect', 'Suspects', '#fb7185', UserRound], ['witness', 'Witnesses', '#c084fc', Users],
  ['evidence', 'Evidence', '#fbbf24', FileSearch], ['crimeScene', 'Crime scenes', '#a3e635', Camera], ['investigator', 'Investigators', '#60a5fa', Users], ['event', 'Events', '#34d399', Activity],
];

export const RelationshipExplorerPage = () => {
  const { caseId: routeCaseId } = useParams();
  const navigate = useNavigate();
  const { cases, selectedCaseId } = useCase();
  const [filter, setFilter] = useState('ALL');
  const [caseFilter, setCaseFilter] = useState(routeCaseId || selectedCaseId || 'ALL');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('');
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState(null);
  const graphResult = useMemo(() => {
    try { return { graph: buildRelationshipOverview(cases), error: null }; }
    catch (error) { return { graph: { nodes: [], edges: [] }, error: error?.message || 'Unable to build graph from saved records.' }; }
  }, [cases]);
  const allNodes = graphResult.graph.nodes;
  const caseRecord = cases.find(item => item.id === caseFilter);
  const matchingCaseIds = caseFilter === 'ALL' ? new Set(cases.map(item => item.id)) : new Set(caseRecord ? [caseRecord.id] : []);
  const normalizedQuery = query.trim().toLowerCase();
  const nodes = allNodes.filter(node => matchingCaseIds.has(node.caseId) && (filter === 'ALL' || node.kind === filter) && `${node.label} ${node.record?.id || ''} ${node.kind} ${node.record?.category || ''}`.toLowerCase().includes(normalizedQuery));
  const visibleIds = new Set(nodes.map(node => node.id));
  const edges = graphResult.graph.edges.filter(edge => visibleIds.has(edge.from) && visibleIds.has(edge.to));
  const related = new Set(selected ? edges.filter(edge => edge.from === selected || edge.to === selected).flatMap(edge => [edge.from, edge.to]) : []);
  const groupKinds = TYPES.map(([kind]) => kind);
  const groups = groupKinds.map(kind => nodes.filter(node => node.kind === kind));
  const maxRows = Math.max(1, ...groups.map(group => group.length));
  const graphHeight = Math.max(720, maxRows * 112 + 110);
  const positions = new Map();
  groups.forEach((group, groupIndex) => group.forEach((node, index) => positions.set(node.id, {
    x: 115 + groupIndex * 160,
    y: 70 + index * ((graphHeight - 130) / Math.max(group.length, 1)),
  })));
  const reset = () => { setScale(1); setOffset({ x: 0, y: 0 }); };
  const fit = () => { setScale(Math.max(.025, Math.min(1.2, 640 / graphHeight, 900 / 1240))); setOffset({ x: 0, y: 0 }); };

  if (graphResult.error) return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-5 text-sm text-rose-200">Relationship data could not be loaded: {graphResult.error}</div></main>;

  const renderDetails = node => {
    const record = node.record || {};
    const values = [
      ['Name', node.label], ['ID', record.id], ['Category', node.kind], ['Related case', cases.find(item => item.id === node.caseId)?.title || node.caseId],
      ['Status', record.status], ['Role', record.role || record.occupation], ['Location', record.location || record.locationFound || record.name],
      ['Recorded date', record.date || record.timestamp || record.incidentDate], ['Description', record.description || record.shortDescription || record.environmentDescription],
      ['Lead investigator', record.leadInvestigator], ['Review status', record.reviewStatus],
    ].filter(([, value]) => value !== undefined && value !== null && value !== '');
    const nodeLinks = edges.filter(edge => edge.from === node.id || edge.to === node.id);
    const otherNode = id => nodes.find(item => item.id === id);
    return <section className="rounded-xl border border-cyan-400/15 bg-black/20 p-3" aria-label="Selected record details"><div className="flex items-start justify-between gap-2"><div><h2 className="text-sm font-semibold text-white">{node.label}</h2><p className="mt-1 font-mono text-[9px] uppercase tracking-widest text-cyan-200">{node.kind} · {record.id || node.caseId}</p></div><span className="rounded border border-white/10 px-1.5 py-1 text-[9px] text-slate-400">{node.caseId}</span></div><dl className="mt-3 space-y-2">{values.map(([label, value]) => <div key={label}><dt className="text-[9px] uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-0.5 break-words text-[11px] leading-relaxed text-slate-200">{String(value)}</dd></div>)}</dl><div className="mt-3 border-t border-white/10 pt-3"><p className="mb-2 text-[9px] uppercase tracking-wide text-slate-500">Recorded links</p>{nodeLinks.length ? nodeLinks.map((edge, index) => { const other = otherNode(edge.from === node.id ? edge.to : edge.from); return <p key={`${edge.kind}-${index}`} className="mb-2 text-[10px] leading-relaxed text-slate-300"><span className="text-cyan-200">{other?.label || 'Saved record'}</span><br /><span className={edge.certainty === 'unverified' ? 'text-amber-200' : 'text-slate-500'}>{edge.kind}</span></p>; }) : <p className="text-[10px] text-slate-500">No other saved relationship is recorded.</p>}</div><button type="button" onClick={() => navigate(node.route || `/cases/${encodeURIComponent(node.caseId)}`)} className="mt-2 inline-flex items-center gap-1 rounded-md border border-cyan-400/20 px-2.5 py-2 text-[10px] text-cyan-100 hover:bg-cyan-400/10">Open record <GitBranch className="h-3 w-3" /></button></section>;
  };

  return <main className="mx-auto max-w-[1500px] space-y-5 px-4 py-6 sm:px-6">
    <header className="flex flex-col gap-4 border-b border-white/10 pb-4 xl:flex-row xl:items-end xl:justify-between"><div><p className="font-mono text-[10px] tracking-widest text-cyan-300">SAVED ASSOCIATIONS // CASEX RECORDS</p><h1 className="mt-1 text-2xl font-bold text-white">Relationship Overview</h1><p className="mt-1 max-w-2xl text-xs text-slate-400">Explore recorded links between cases, people, evidence, scenes, investigators, and events. Links show documented associations, not conclusions about guilt.</p></div><div className="flex flex-wrap items-center gap-2"><label className="relative min-w-52 flex-1 sm:flex-none"><span className="sr-only">Search by name or record ID</span><Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" /><input value={query} onChange={event => { setQuery(event.target.value); setSelected(''); }} placeholder="Search name or ID" className="w-full rounded-lg border border-white/10 bg-black/20 py-2 pl-8 pr-2 text-[10px] text-white outline-none focus:border-cyan-300/30" /></label><label className="text-[10px] text-slate-500">Case <select aria-label="Filter by case" value={caseFilter} onChange={event => { setCaseFilter(event.target.value); setSelected(''); }} className="ml-1 rounded-lg border border-white/10 bg-[#0a0f1d] px-2 py-2 text-slate-200"><option value="ALL">All cases</option>{cases.map(item => <option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}</select></label></div></header>
    <div className="flex flex-wrap items-center gap-2">{[['ALL', 'All types'], ...TYPES.map(([kind, label]) => [kind, label])].map(([kind, label]) => <button key={kind} type="button" onClick={() => { setFilter(kind); setSelected(''); }} className={`rounded-lg border px-3 py-2 text-[10px] ${filter === kind ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100' : 'border-white/10 text-slate-400 hover:text-white'}`}>{label}</button>)}<span className="ml-auto text-[10px] text-slate-500">{nodes.length} records · {edges.length} recorded links</span></div>
    {!cases.length ? <EmptyState title="NO SAVED CASE RECORDS" description="Add a case with saved related records to build the relationship overview." /> : !nodes.length ? <EmptyState title="NO MATCHING RECORDS" description="Try another search or adjust the selected case and entity filters." /> : <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <section className="overflow-hidden rounded-2xl border border-cyan-400/15 bg-[#080c14]" aria-label="Interactive relationship graph"><div className="flex flex-wrap items-center gap-2 border-b border-white/5 p-2"><button type="button" onClick={() => setScale(value => Math.min(2.5, value + .15))} aria-label="Zoom in" className="rounded-lg border border-white/10 p-2 text-slate-300 hover:text-white"><Plus className="h-4 w-4" /></button><button type="button" onClick={() => setScale(value => Math.max(.25, value - .15))} aria-label="Zoom out" className="rounded-lg border border-white/10 p-2 text-slate-300 hover:text-white"><Minus className="h-4 w-4" /></button><button type="button" onClick={fit} aria-label="Fit graph to screen" className="rounded-lg border border-white/10 px-2.5 py-2 text-[10px] text-slate-300 hover:text-white">Fit to screen</button><button type="button" onClick={reset} aria-label="Reset graph view" className="rounded-lg border border-white/10 p-2 text-slate-300 hover:text-white"><RefreshCw className="h-4 w-4" /></button><span className="ml-auto text-[9px] text-slate-500">Drag background to pan · select a node for details</span></div>
        <div className="max-h-[72vh] min-h-[28rem] overflow-auto touch-none" onPointerDown={event => { if (event.target.closest('[data-graph-node="true"]')) return; event.currentTarget.setPointerCapture(event.pointerId); setDrag({ x: event.clientX - offset.x, y: event.clientY - offset.y }); }} onPointerMove={event => { if (drag) setOffset({ x: event.clientX - drag.x, y: event.clientY - drag.y }); }} onPointerUp={event => { setDrag(null); if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }} onPointerCancel={() => setDrag(null)}>
          <svg viewBox={`0 0 1240 ${graphHeight}`} style={{ minWidth: '900px', height: `${graphHeight}px` }} className="w-full select-none" role="img" aria-label="Graph of recorded CaseX relationships"><defs><pattern id="relationship-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(34,211,238,.05)" strokeWidth="1" /></pattern></defs><rect width="1240" height={graphHeight} fill="url(#relationship-grid)" /><g transform={`translate(${offset.x} ${offset.y}) translate(620 ${graphHeight / 2}) scale(${scale}) translate(-620 ${-graphHeight / 2})`}>
            {edges.map((edge, index) => { const a = positions.get(edge.from); const b = positions.get(edge.to); if (!a || !b) return null; const unverified = edge.certainty === 'unverified'; const active = !selected || related.has(edge.from) && related.has(edge.to); return <g key={`${edge.from}-${edge.to}-${edge.kind}-${index}`} opacity={active ? .68 : .12}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={unverified ? '#fbbf24' : '#22d3ee'} strokeWidth={unverified ? 1.4 : 1.7} strokeDasharray={unverified ? '3 5' : undefined} /><title>{edge.kind}</title></g>; })}
            {nodes.map(node => { const point = positions.get(node.id); if (!point) return null; const config = TYPES.find(([kind]) => kind === node.kind); const color = config?.[2] || '#94a3b8'; const Icon = config?.[3] || GitBranch; const active = !selected || related.has(node.id); return <g key={node.id} data-graph-node="true" transform={`translate(${point.x} ${point.y})`} className="cursor-pointer outline-none" role="button" tabIndex={0} aria-label={`${node.kind}: ${node.label}, ${node.record?.id || node.caseId}`} opacity={active ? 1 : .28} onClick={() => setSelected(node.id)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(node.id); } }}><circle r={node.kind === 'case' ? 41 : 32} fill="#101827" stroke={color} strokeWidth={node.kind === 'case' ? 3 : 2} /><foreignObject x="-10" y="-19" width="20" height="18" className="pointer-events-none"><Icon size={16} color={color} /></foreignObject><text textAnchor="middle" y="8" fill="#e2e8f0" fontSize="8" fontFamily="monospace" fontWeight="bold">{node.label.length > 18 ? `${node.label.slice(0, 17)}…` : node.label}</text><text textAnchor="middle" y="19" fill="#64748b" fontSize="7" fontFamily="monospace">{(node.record?.id || node.caseId).slice(0, 19)}</text><title>{node.label} · {node.kind}</title></g>; })}
          </g></svg>
        </div>
      </section>
      <aside className="space-y-3 rounded-2xl border border-white/10 bg-[#0a0f1d] p-4"><h2 className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-200">Record details</h2>{selected && nodes.some(node => node.id === selected) ? renderDetails(nodes.find(node => node.id === selected)) : <p className="rounded-xl border border-white/5 p-3 text-xs text-slate-500">Select a graph node to see its saved metadata and linked records.</p>}<div className="space-y-2 border-t border-white/10 pt-3"><p className="font-mono text-[9px] uppercase tracking-widest text-slate-500">Legend</p>{TYPES.filter(([kind]) => nodes.some(node => node.kind === kind)).map(([kind, label, color, Icon]) => <p key={kind} className="flex items-center gap-2 text-[11px] text-slate-400"><Icon className="h-3.5 w-3.5" style={{ color }} />{label}<span className="ml-auto">{nodes.filter(node => node.kind === kind).length}</span></p>)}<p className="flex items-center gap-2 text-[10px] text-slate-400"><span className="w-5 border-t border-cyan-300" />Recorded association</p><p className="flex items-center gap-2 text-[10px] text-amber-200"><span className="w-5 border-t border-dashed border-amber-300" />Unverified board note</p></div><p className="text-[10px] leading-relaxed text-slate-500">Links come from saved case membership and explicit record references. Blackboard connections are marked unverified. Shared names alone never create a link.</p></aside>
    </div>}
  </main>;
};
