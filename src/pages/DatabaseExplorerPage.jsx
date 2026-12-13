import React, { useEffect, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, Database, LoaderCircle, RefreshCw, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Panel = ({ children, className = '' }) => <section className={`rounded-2xl border border-white/10 bg-[#0a0f1d] ${className}`}>{children}</section>;

export const DatabaseExplorerPage = () => {
  const { sessionToken } = useAuth();
  const [table, setTable] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState({ state: 'loading', tables: [], selected: null });

  useEffect(() => {
    let active = true;
    if (!sessionToken) {
      setData({ state: 'error', tables: [], selected: null, message: 'Sign in with Email OTP to view database records.' });
      return () => { active = false; };
    }
    const params = new URLSearchParams({ page: String(page), pageSize: '25', search });
    if (table) params.set('table', table);
    setData(current => ({ ...current, state: 'loading' }));
    fetch(`/api/system/database-explorer?${params}`, { cache: 'no-store', headers: { Authorization: `Bearer ${sessionToken}` } })
      .then(async response => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok || body.connected !== true) throw new Error(body.error?.message || body.error || `Database request failed (${response.status}).`);
        if (active) setData({ ...body, state: 'connected' });
      })
      .catch(error => { if (active) setData(current => ({ ...current, state: 'error', message: error.message || 'MySQL is unavailable.' })); });
    return () => { active = false; };
  }, [sessionToken, table, search, page, refreshKey]);

  const chooseTable = name => { setTable(name); setPage(1); };
  const selected = data.selected;
  const totalPages = selected?.pages || 1;
  return <main className="mx-auto max-w-[1500px] space-y-5 px-4 py-6 sm:px-6">
    <header className="rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-cyan-400/[.07] to-[#0a0f1d] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-mono text-[10px] tracking-[.2em] text-cyan-300">CASEX // LIVE MYSQL</p><h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Database Explorer</h1><p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-400">Browse live table metadata and paginated records. Read-only view; database credentials and arbitrary SQL are never exposed.</p></div><div className="flex items-center gap-2"><span className={`rounded-full border px-3 py-1.5 font-mono text-[9px] tracking-widest ${data.state === 'connected' ? 'border-emerald-300/20 bg-emerald-300/[.06] text-emerald-200' : data.state === 'loading' ? 'border-cyan-300/20 text-cyan-100' : 'border-rose-300/20 text-rose-200'}`}>{data.state === 'connected' ? `CONNECTED · ${data.databaseName}` : data.state === 'loading' ? 'CHECKING MYSQL' : 'MYSQL UNAVAILABLE'}</span><button type="button" aria-label="Refresh database data" onClick={() => setRefreshKey(value => value + 1)} className="rounded-lg border border-white/10 p-2 text-slate-300 hover:text-white"><RefreshCw className={`h-4 w-4 ${data.state === 'loading' ? 'animate-spin' : ''}`} /></button></div></div>
      {data.state === 'connected' && <div className="mt-5 grid gap-2 border-t border-white/10 pt-4 sm:grid-cols-3"><div className="rounded-xl border border-white/5 bg-black/20 p-3"><p className="text-[9px] uppercase tracking-widest text-slate-500">Database</p><p className="mt-1 font-mono text-xs text-white">{data.databaseName}</p></div><div className="rounded-xl border border-white/5 bg-black/20 p-3"><p className="text-[9px] uppercase tracking-widest text-slate-500">Live tables</p><p className="mt-1 font-mono text-xs text-white">{data.totalTables}</p></div><div className="rounded-xl border border-white/5 bg-black/20 p-3"><p className="text-[9px] uppercase tracking-widest text-slate-500">Stored records</p><p className="mt-1 font-mono text-xs text-white">{data.totalRecords.toLocaleString()}</p></div></div>}
      {data.state === 'connected' && <p className="mt-3 text-[9px] text-slate-500">Last successful fetch: {new Date(data.checkedAt).toLocaleString()}</p>}
    </header>

    {data.state === 'loading' && <Panel className="flex items-center gap-3 p-6 text-xs text-cyan-100"><LoaderCircle className="h-4 w-4 animate-spin" />Connecting to MySQL and loading table metadata…</Panel>}
    {data.state === 'error' && <Panel className="p-5" role="alert"><p className="flex items-center gap-2 text-sm font-semibold text-rose-100"><AlertTriangle className="h-4 w-4" />Live database unavailable</p><p className="mt-2 text-xs text-rose-100/70">{data.message}. No local or sample records are being shown as MySQL data.</p></Panel>}
    {data.state === 'connected' && <div className="grid gap-4 xl:grid-cols-[17rem_minmax(0,1fr)]">
      <Panel className="overflow-hidden"><div className="border-b border-white/10 p-4"><div className="flex items-center gap-2 text-xs font-semibold text-white"><Database className="h-4 w-4 text-cyan-300" />Tables</div><p className="mt-1 text-[10px] text-slate-500">Actual tables returned by MySQL</p></div><div className="max-h-[68vh] overflow-auto p-2">{data.tables.length ? data.tables.map(item => <button key={item.name} type="button" onClick={() => chooseTable(item.name)} className={`mb-1 flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[10px] transition ${table === item.name ? 'bg-cyan-400/10 text-cyan-100 ring-1 ring-cyan-300/20' : 'text-slate-300 hover:bg-white/[.04]'}`}><span className="truncate font-mono">{item.name}</span><span className="shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">{item.count.toLocaleString()}</span></button>) : <p className="p-4 text-xs text-slate-500">No MySQL tables found.</p>}</div></Panel>
      <Panel className="min-w-0 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-mono text-xs font-bold uppercase tracking-widest text-white">{selected?.name || 'Select a table'}</h2><p className="mt-1 text-[10px] text-slate-500">{selected ? `${selected.total.toLocaleString()} matching records · page ${selected.page} of ${selected.pages}` : 'Choose a table to inspect live rows.'}</p></div><label className="relative w-full sm:max-w-xs"><span className="sr-only">Search selected table</span><Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" /><input value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Search selected table" disabled={!table} className="w-full rounded-lg border border-white/10 bg-black/20 py-2 pl-8 pr-3 text-[10px] text-white outline-none focus:border-cyan-300/30 disabled:opacity-40" /></label></div>
        {!selected ? <div className="p-12 text-center text-xs text-slate-500">Select a table from the list to see its actual MySQL columns and rows.</div> : <>
          <div className="max-h-[58vh] overflow-auto"><table className="w-full min-w-[800px] border-collapse text-left"><thead className="sticky top-0 bg-[#111827]"><tr>{selected.columns.map(column => <th key={column.name} className="border-b border-white/10 px-3 py-3 align-top"><span className="block font-mono text-[9px] text-slate-100">{column.name}</span><span className="mt-1 block font-mono text-[8px] text-cyan-200">{column.type}</span><span className="mt-1 block text-[8px] text-amber-200">{column.pk ? 'PK' : ''}{column.pk && column.fk ? ' · ' : ''}{column.fk ? `FK → ${column.fk.table}.${column.fk.column}` : ''}{column.isNullable === 'NO' ? ' · REQUIRED' : ''}</span></th>)}</tr></thead><tbody>{selected.records.length ? selected.records.map((record, rowIndex) => <tr key={selected.columns.map(column => String(record[column.name] ?? '')).join('|') || rowIndex} className="align-top hover:bg-white/[.025]">{selected.columns.map(column => <td key={column.name} className="max-w-[28rem] border-b border-white/[.04] px-3 py-2.5 font-mono text-[9px] leading-relaxed text-slate-300"><span className="line-clamp-4 break-all">{record[column.name] === null ? <span className="text-slate-600">NULL</span> : typeof record[column.name] === 'object' ? JSON.stringify(record[column.name]) : String(record[column.name])}</span></td>)}</tr>) : <tr><td colSpan={Math.max(1, selected.columns.length)} className="p-10 text-center text-xs text-slate-500">No records match this search.</td></tr>}</tbody></table></div>
          <div className="flex items-center justify-between border-t border-white/10 p-3 text-[10px] text-slate-400"><span>Showing {selected.records.length ? ((page - 1) * selected.pageSize + 1) : 0}–{Math.min(page * selected.pageSize, selected.total)} of {selected.total}</span><div className="flex items-center gap-2"><button type="button" onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page <= 1} aria-label="Previous page" className="rounded border border-white/10 p-1.5 disabled:opacity-30"><ChevronLeft className="h-3.5 w-3.5" /></button><span className="font-mono">{page} / {totalPages}</span><button type="button" onClick={() => setPage(value => Math.min(totalPages, value + 1))} disabled={page >= totalPages} aria-label="Next page" className="rounded border border-white/10 p-1.5 disabled:opacity-30"><ChevronRight className="h-3.5 w-3.5" /></button></div></div>
        </>}
      </Panel>
    </div>}
  </main>;
};
