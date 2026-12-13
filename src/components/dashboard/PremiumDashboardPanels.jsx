import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Expand,
  FilePlus2,
  FolderPlus,
  Maximize2,
  Minimize2,
  ShieldAlert,
  Video,
} from 'lucide-react';
import { useCase } from '../../context/CaseContext';

const STATUS_META = [
  { status: 'ACTIVE', color: 'bg-cyan-400' },
  { status: 'UNDER INVESTIGATION', color: 'bg-blue-400' },
  { status: 'SOLVED', color: 'bg-emerald-400' },
  { status: 'COLD CASE', color: 'bg-amber-400' },
  { status: 'RESTRICTED', color: 'bg-slate-500' },
];

const PRIORITY_META = [
  { priority: 'CRITICAL', color: 'bg-rose-400' },
  { priority: 'HIGH', color: 'bg-amber-300' },
  { priority: 'MEDIUM', color: 'bg-blue-300' },
  { priority: 'LOW', color: 'bg-slate-400' },
];

const Panel = ({ children, className = '' }) => (
  <section className={`cx-panel ${className}`}>{children}</section>
);

const PanelTitle = ({ eyebrow, title, action }) => (
  <div className="mb-4 flex items-start justify-between gap-3">
    <div>
      <p className="cx-eyebrow">{eyebrow}</p>
      <h2 className="mt-1 text-base font-semibold tracking-tight text-slate-100">{title}</h2>
    </div>
    {action}
  </div>
);

const dateKey = value => {
  const parsed = Date.parse(value || '');
  return Number.isNaN(parsed) ? null : new Date(parsed).toISOString().slice(0, 10);
};

const level = count =>
  count === 0 ? 'bg-white/[.035]' : count === 1 ? 'bg-cyan-900/70' : count <= 3 ? 'bg-cyan-700/80' : 'bg-cyan-400';

export const PremiumDashboardPanels = () => {
  const contextValue = useCase() || {};
  const safeCases = Array.isArray(contextValue.cases) ? contextValue.cases : [];
  const safeActivities = Array.isArray(contextValue.activities) ? contextValue.activities : [];
  const safeTasks = Array.isArray(contextValue.tasks) ? contextValue.tasks : [];
  const { selectedCaseId, selectCase } = contextValue;

  const [activeDay, setActiveDay] = useState('');
  const [activityCaseId, setActivityCaseId] = useState('ALL');
  const [activityView, setActivityView] = useState('daily');
  const [commandMode, setCommandMode] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  const todayStamp = new Date().toISOString().slice(0, 10);

  const heatmapDays = useMemo(() => {
    const baseDate = new Date(`${todayStamp}T00:00:00Z`);
    const source =
      activityCaseId === 'ALL'
        ? safeActivities
        : safeActivities.filter(item => item.caseId === activityCaseId);

    const counts = new Map();
    source.forEach(item => {
      const key = dateKey(item?.createdAt || item?.timestamp || item?.date);
      if (key) counts.set(key, (counts.get(key) || 0) + 1);
    });

    return Array.from({ length: 84 }, (_, index) => {
      const date = new Date(baseDate);
      date.setUTCDate(baseDate.getUTCDate() - (83 - index));
      const key = date.toISOString().slice(0, 10);
      return { key, date, count: counts.get(key) || 0 };
    });
  }, [safeActivities, activityCaseId, todayStamp]);

  const heatmapCells = useMemo(() => {
    if (activityView === 'daily') return heatmapDays;

    return Array.from({ length: 12 }, (_, weekIndex) => {
      const days = heatmapDays.slice(weekIndex * 7, weekIndex * 7 + 7);
      const firstKey = days[0]?.key || '';
      const lastKey = days.at(-1)?.key || '';
      return {
        key: `week-${firstKey || weekIndex}`,
        weekLabel: days.length ? `${firstKey} — ${lastKey}` : '',
        count: days.reduce((total, day) => total + day.count, 0),
        dayKeys: days.map(day => day.key),
      };
    });
  }, [heatmapDays, activityView]);

  const selectedDayEvents = useMemo(() => {
    if (!activeDay) return [];
    const selectedCell = heatmapCells.find(cell => cell.key === activeDay);

    return safeActivities.filter(item => {
      const key = dateKey(item?.createdAt || item?.timestamp || item?.date);
      const matchesPeriod = selectedCell?.dayKeys ? selectedCell.dayKeys.includes(key) : key === activeDay;
      const matchesCase = activityCaseId === 'ALL' || item?.caseId === activityCaseId;
      return Boolean(key) && matchesPeriod && matchesCase;
    });
  }, [safeActivities, activeDay, activityCaseId, heatmapCells]);

  const statusCounts = STATUS_META.map(({ status, color }) => ({
    status,
    color,
    count: safeCases.filter(item => item?.status === status).length,
  }));

  const priorityCounts = PRIORITY_META.map(({ priority, color }) => ({
    priority,
    color,
    count: safeCases.filter(item => item?.priority === priority && item?.status !== 'SOLVED').length,
  }));

  const allEvidence = safeCases.flatMap(caseRecord =>
    (Array.isArray(caseRecord?.evidenceList) ? caseRecord.evidenceList : []).map(item => ({
      ...item,
      caseId: caseRecord.id,
      caseTitle: caseRecord.title,
    }))
  );

  const evidenceCategories = [
    ...allEvidence.reduce((counts, item) => {
      const category = item?.category || 'Unclassified';
      return counts.set(category, (counts.get(category) || 0) + 1);
    }, new Map()),
  ].map(([category, count]) => ({ category, count }));

  const maxCategoryCount = Math.max(1, ...evidenceCategories.map(item => item.count));
  const completedTaskCount = safeTasks.filter(item => item?.status === 'COMPLETED').length;
  const taskCompletionPercent = safeTasks.length ? Math.round((completedTaskCount / safeTasks.length) * 100) : 0;

  const pendingEvidence = allEvidence.filter(
    item => !['REVIEWED', 'VERIFIED'].includes(String(item?.reviewStatus || '').toUpperCase())
  );

  const recentlyAddedEvidence = [...allEvidence]
    .sort((a, b) => (Date.parse(b?.timestamp || '') || 0) - (Date.parse(a?.timestamp || '') || 0))
    .slice(0, 4);

  const pendingTasks = safeTasks.filter(
    item => !['COMPLETED', 'CANCELLED'].includes(String(item?.status || '').toUpperCase())
  );

  const overdueTasks = pendingTasks.filter(item => item?.dueDate && Date.parse(item.dueDate) < Date.now());

  const upcomingTasks = pendingTasks
    .filter(item => item?.dueDate && Date.parse(item.dueDate) >= Date.now())
    .sort((a, b) => Date.parse(a.dueDate) - Date.parse(b.dueDate))
    .slice(0, 4);

  const criticalCases = safeCases.filter(item => item?.priority === 'CRITICAL' && item?.status !== 'SOLVED');
  const maxStatus = Math.max(1, ...statusCounts.map(item => item.count));
  const maxPriority = Math.max(1, ...priorityCounts.map(item => item.count));

  const DashboardPanels = (
    <div className="cx-analytics space-y-4 px-4 pb-8 sm:px-6">
      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <Panel>
          <PanelTitle
            eyebrow="CASE DISTRIBUTION"
            title="Current portfolio"
            action={
              <Link to="/cases" className="cx-text-link">
                VIEW ARCHIVE <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="space-y-3">
            {statusCounts.map(item => (
              <button
                type="button"
                key={item.status}
                onClick={() => setSelectedStatus(selectedStatus === item.status ? '' : item.status)}
                className={`group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition ${
                  selectedStatus === item.status ? 'bg-white/[.06]' : 'hover:bg-white/[.03]'
                }`}
                title={`${item.count} cases in ${item.status}`}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${item.color}`} />
                <span className="w-36 shrink-0 truncate text-xs text-slate-400">{item.status}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/[.06]">
                  <span
                    className={`block h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{ width: `${(item.count / maxStatus) * 100}%` }}
                  />
                </span>
                <strong className="w-8 text-right text-xs tabular-nums text-slate-200">{item.count}</strong>
              </button>
            ))}
          </div>

          {selectedStatus && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[.07] pt-3">
              {safeCases
                .filter(item => item?.status === selectedStatus)
                .slice(0, 6)
                .map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      selectCase?.(item.id);
                      setSelectedStatus('');
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                      selectedCaseId === item.id
                        ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100'
                        : 'border-white/10 bg-black/10 text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <span className="mr-1 font-mono text-cyan-300">{item.id}</span>
                    {item.title}
                  </button>
                ))}
            </div>
          )}
        </Panel>

        <Panel>
          <PanelTitle
            eyebrow="OPEN INVESTIGATIONS"
            title="Priority distribution"
            action={<ShieldAlert className="h-4 w-4 text-amber-300" />}
          />
          <div className="grid grid-cols-2 gap-2">
            {priorityCounts.map(item => (
              <div key={item.priority} className="rounded-xl border border-white/[.07] bg-black/10 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-medium tracking-wide text-slate-400">{item.priority}</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${item.color}`} />
                </div>
                <strong className="mt-1 block text-xl font-semibold tabular-nums text-slate-100">{item.count}</strong>
                <div className="mt-2 h-1 overflow-hidden rounded bg-white/[.06]">
                  <div
                    className={`h-full rounded ${item.color}`}
                    style={{ width: `${(item.count / maxPriority) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-slate-500">
            Counts reflect current unsolved case records. No growth or historical trend is inferred.
          </p>
        </Panel>
      </div>

      <Panel>
        <PanelTitle
          eyebrow="RECORDED CASE ACTIVITY"
          title="Activity heatmap"
          action={
            <label className="sr-only" htmlFor="activity-case-filter">
              Filter heatmap by case
            </label>
          }
        />
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Switch between daily and weekly counts. Intensity uses saved activity entries only.
          </p>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div
              className="flex rounded-lg border border-white/10 bg-black/20 p-1"
              role="group"
              aria-label="Activity heatmap interval"
            >
              {['daily', 'weekly'].map(interval => (
                <button
                  key={interval}
                  type="button"
                  aria-pressed={activityView === interval}
                  onClick={() => {
                    setActivityView(interval);
                    setActiveDay('');
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-[9px] uppercase ${
                    activityView === interval ? 'bg-cyan-300/10 text-cyan-100' : 'text-slate-500 hover:text-slate-200'
                  }`}
                >
                  {interval}
                </button>
              ))}
            </div>
            <label className="sr-only" htmlFor="activity-case-filter">
              Filter heatmap by case
            </label>
            <select
              id="activity-case-filter"
              value={activityCaseId}
              onChange={event => {
                setActivityCaseId(event.target.value);
                setActiveDay('');
              }}
              className="cx-input w-full sm:w-56"
              aria-label="Filter activity heatmap by case"
            >
              <option value="ALL">All cases</option>
              {safeCases.map(item => (
                <option key={item.id} value={item.id}>
                  {item.id} · {item.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className={`grid gap-1 overflow-x-auto pb-2 ${
            activityView === 'daily' ? 'grid-flow-col grid-rows-7' : 'grid-flow-col grid-rows-1'
          }`}
          role="group"
          aria-label={`${activityView === 'daily' ? '84-day' : '12-week'} investigation activity heatmap`}
        >
          {heatmapCells.map(cell => {
            const label = activityView === 'daily' ? cell.key : cell.weekLabel;
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setActiveDay(activeDay === cell.key ? '' : cell.key)}
                title={`${label}: ${cell.count} recorded activities`}
                aria-label={`${label}: ${cell.count} recorded activities`}
                aria-pressed={activeDay === cell.key}
                className={`h-3.5 w-3.5 rounded-[3px] ${level(cell.count)} transition hover:ring-2 hover:ring-cyan-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 ${
                  activeDay === cell.key ? 'ring-2 ring-white' : ''
                }`}
              />
            );
          })}
        </div>

        <div className="mt-3 flex flex-col gap-3 border-t border-white/[.07] pt-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <span>LESS</span>
            {[0, 1, 2, 4].map(n => (
              <span key={n} className={`h-3 w-3 rounded-[3px] ${level(n)}`} />
            ))}
            <span>MORE</span>
            <span className="ml-2 text-slate-600">{safeActivities.length} total recorded</span>
          </div>
          {activeDay && (
            <div className="min-w-0 flex-1 sm:max-w-[55%]">
              <p className="mb-1 font-mono text-[10px] text-cyan-200">
                {heatmapCells.find(cell => cell.key === activeDay)?.weekLabel || activeDay} · {selectedDayEvents.length}{' '}
                ACTIVITY RECORDS
              </p>
              {selectedDayEvents.length ? (
                selectedDayEvents.slice(0, 3).map((event, index) => (
                  <p key={event.id || index} className="truncate text-[11px] text-slate-400">
                    {event.description || event.action || event.actionType || 'Saved investigation activity'}{' '}
                    <span className="text-slate-600">· {event.caseId}</span>
                  </p>
                ))
              ) : (
                <p className="text-[11px] text-slate-500">No activity recorded for this period.</p>
              )}
            </div>
          )}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <PanelTitle
            eyebrow="REPOSITORY CONTENT"
            title="Evidence by category"
            action={
              <Link to="/evidence" className="cx-text-link">
                OPEN LOCKER <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {evidenceCategories.length ? (
            <div className="space-y-3">
              {evidenceCategories.map(item => (
                <div key={item.category} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 truncate text-[10px] text-slate-400">{item.category}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[.06]">
                    <div
                      className="h-full rounded-full bg-blue-400/75"
                      style={{ width: `${(item.count / maxCategoryCount) * 100}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-[10px] tabular-nums text-slate-300">{item.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No evidence records are available.</p>
          )}
        </Panel>

        <Panel>
          <PanelTitle
            eyebrow="TASK BOARD"
            title="Completion progress"
            action={
              <Link to="/tasks" className="cx-text-link">
                OPEN TASKS <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="flex items-end justify-between">
            <div>
              <strong className="text-3xl font-semibold tabular-nums text-white">{taskCompletionPercent}%</strong>
              <p className="mt-1 text-[10px] text-slate-500">
                {completedTaskCount} complete · {pendingTasks.length} open · {safeTasks.length} total
              </p>
            </div>
            <ClipboardList className="mb-1 h-5 w-5 text-cyan-200" />
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[.07]">
            <div
              className="h-full rounded-full bg-emerald-300/80 transition-all"
              style={{ width: `${taskCompletionPercent}%` }}
            />
          </div>
          <p className="mt-2 text-[10px] text-slate-500">
            Calculated from current task statuses. No case progress is inferred from other records.
          </p>
        </Panel>

        <Panel>
          <PanelTitle
            eyebrow="LATEST RECORDS"
            title="Recently added evidence"
            action={
              <Link to="/evidence/review" className="cx-text-link">
                REVIEW QUEUE <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {recentlyAddedEvidence.length ? (
            <div className="space-y-2">
              {recentlyAddedEvidence.map(item => (
                <Link
                  key={`${item.caseId}-${item.id}`}
                  to={`/cases/${encodeURIComponent(item.caseId)}/evidence/${encodeURIComponent(item.id)}`}
                  className="flex items-center justify-between gap-2 border-b border-white/[.06] pb-2 last:border-0"
                >
                  <span className="min-w-0">
                    <strong className="block truncate text-xs font-medium text-slate-200">{item.title}</strong>
                    <span className="text-[9px] text-slate-500">
                      {item.caseId} · {item.code || item.id}
                    </span>
                  </span>
                  <span className="shrink-0 text-[9px] text-slate-500">
                    {item.reviewStatus === 'REVIEWED' ? 'REVIEWED' : 'PENDING'}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No evidence is recorded yet.</p>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <PanelTitle
            eyebrow="NEEDS ATTENTION"
            title="Critical alerts"
            action={<AlertTriangle className="h-4 w-4 text-amber-300" />}
          />
          <div className="space-y-2">
            {criticalCases.length || overdueTasks.length || pendingEvidence.length ? (
              <>
                {criticalCases.slice(0, 2).map(item => (
                  <Link
                    key={item.id}
                    to={`/cases/${encodeURIComponent(item.id)}`}
                    className="flex items-start gap-2 rounded-lg border border-rose-400/10 bg-rose-400/[.035] p-2.5 hover:border-rose-300/25"
                  >
                    <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-rose-400" />
                    <span className="min-w-0">
                      <strong className="block truncate text-xs font-medium text-slate-200">{item.title}</strong>
                      <span className="text-[10px] text-rose-200/70">Critical priority · {item.id}</span>
                    </span>
                  </Link>
                ))}
                {overdueTasks.slice(0, 2).map(item => (
                  <Link
                    key={item.id}
                    to="/tasks"
                    className="flex items-start gap-2 rounded-lg border border-amber-300/10 p-2.5 hover:border-amber-200/25"
                  >
                    <CalendarClock className="mt-0.5 h-3.5 w-3.5 text-amber-300" />
                    <span className="min-w-0">
                      <strong className="block truncate text-xs text-slate-200">Overdue: {item.title}</strong>
                      <span className="text-[10px] text-slate-500">Due {item.dueDate}</span>
                    </span>
                  </Link>
                ))}
                {pendingEvidence.length > 0 && (
                  <Link
                    to="/evidence/review"
                    className="flex items-center justify-between rounded-lg border border-white/[.07] p-2.5 text-xs text-slate-300 hover:border-cyan-300/20"
                  >
                    <span>{pendingEvidence.length} evidence items awaiting review</span>
                    <ChevronRight className="h-3.5 w-3.5 text-cyan-300" />
                  </Link>
                )}
              </>
            ) : (
              <p className="rounded-lg border border-emerald-300/10 bg-emerald-300/[.03] p-3 text-xs text-slate-400">
                <CheckCircle2 className="mr-1.5 inline h-4 w-4 text-emerald-300" />
                No critical alerts are currently derived from saved records.
              </p>
            )}
          </div>
        </Panel>

        <Panel>
          <PanelTitle
            eyebrow="DEADLINE WATCH"
            title="Upcoming tasks"
            action={
              <Link to="/calendar" className="cx-text-link">
                CALENDAR <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {upcomingTasks.length ? (
            <div className="space-y-2">
              {upcomingTasks.map(item => (
                <Link
                  key={item.id}
                  to="/tasks"
                  className="flex items-center justify-between gap-3 border-b border-white/[.06] pb-2 last:border-0"
                >
                  <span className="min-w-0">
                    <strong className="block truncate text-xs font-medium text-slate-200">{item.title}</strong>
                    <span className="text-[10px] text-slate-500">{item.caseId || 'Unassigned case'}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-cyan-200">{item.dueDate}</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No upcoming task deadlines are recorded.</p>
          )}
        </Panel>

        <Panel>
          <PanelTitle
            eyebrow="WORKFLOW SHORTCUTS"
            title="Quick actions"
            action={<Expand className="h-4 w-4 text-slate-500" />}
          />
          <div className="grid grid-cols-2 gap-2">
            {[
              ['Create case', '/cases/new', FolderPlus],
              ['Add evidence', '/evidence', FilePlus2],
              ['Task board', '/tasks', ClipboardList],
              ['CCTV', '/cctv', Video],
            ].map(([label, to, Icon]) => (
              <Link
                key={label}
                to={to}
                className="group flex items-center gap-2 rounded-lg border border-white/[.07] bg-black/10 p-2.5 text-[11px] text-slate-300 transition hover:border-cyan-300/25 hover:bg-cyan-300/[.04] hover:text-white"
              >
                <Icon className="h-4 w-4 text-cyan-200 transition group-hover:scale-105" />
                {label}
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex justify-end px-4 pb-4 sm:px-6">
        <button type="button" onClick={() => setCommandMode(true)} className="cx-secondary-button">
          <Maximize2 className="h-3.5 w-3.5" /> OPEN COMMAND CENTER MODE
        </button>
      </div>
      {!commandMode && DashboardPanels}
      {commandMode && (
        <div
          className="fixed inset-0 z-[100] overflow-y-auto bg-[#070b12] p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="command-center-title"
        >
          <div className="mx-auto max-w-[1500px]">
            <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="cx-eyebrow">CASEX · INVESTIGATION OPERATIONS</p>
                <h1 id="command-center-title" className="mt-1 text-2xl font-semibold text-white">
                  Command center mode
                </h1>
                <p className="mt-1 text-xs text-slate-400">
                  Live portfolio view from shared case, activity, review, and task records.
                </p>
              </div>
              <button type="button" onClick={() => setCommandMode(false)} className="cx-secondary-button">
                <Minimize2 className="h-4 w-4" /> EXIT FULL SCREEN
              </button>
            </header>
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                [
                  'ACTIVE CASES',
                  safeCases.filter(item => ['ACTIVE', 'UNDER INVESTIGATION'].includes(item?.status)).length,
                ],
                ['CRITICAL ALERTS', criticalCases.length],
                ['PENDING REVIEWS', pendingEvidence.length],
                ['OPEN TASKS', pendingTasks.length],
              ].map(([label, count]) => (
                <div key={label} className="cx-panel">
                  <p className="cx-eyebrow">{label}</p>
                  <strong className="mt-2 block text-2xl tabular-nums text-white">{count}</strong>
                </div>
              ))}
            </div>
            {DashboardPanels}
          </div>
        </div>
      )}
    </>
  );
};