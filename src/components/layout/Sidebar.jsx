import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Activity, AlertTriangle, CalendarDays, CheckSquare, ChevronRight, CircleHelp, ClipboardCheck, Cpu, FileText, FlaskConical, FolderKanban, FolderOpen, GitBranch, GitCompareArrows, Gavel, GraduationCap, LayoutDashboard, MapPinned, Network, ScanEye, Settings2, Shield, Video, Users, UserRound, X, MessagesSquare, Inbox, Printer, Database, GitFork } from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';

const groups = [
  { title: 'Overview', items: [['Command center', '/dashboard', LayoutDashboard], ['My investigations', '/my-investigations', FolderKanban], ['Recent activity', '/dashboard#activity', Activity]] },
  { title: 'Investigations', items: [['All cases', '/cases', FolderOpen], ['Crime scene', '/crime-scene', ScanEye], ['Evidence locker', '/evidence', Shield], ['Evidence review', '/evidence/review', Inbox], ['Suspects', '/suspects', UserRound], ['Witnesses', '/witnesses', Users], ['Timeline', '/timeline', Activity]] },
  { title: 'Forensics', items: [['Digital forensics lab', '/forensics', FlaskConical], ['CCTV monitoring', '/cctv', Video], ['Evidence warnings', '/evidence/conflicts', AlertTriangle]] },
  { title: 'Workspace', items: [['Task board', '/tasks', CheckSquare], ['Calendar', '/calendar', CalendarDays], ['Notes', '/notes', FileText], ['Reports', '/reports', Printer], ['Detective board', '/detective-board', Network]] },
  { title: 'Intelligence', items: [['Relationship explorer', '/relationships', GitBranch], ['Case comparison', '/cases/compare', GitCompareArrows], ['Investigation insights', '/ai-deduction', Cpu], ['Investigation map', '/map', MapPinned]] },
  { title: 'Database', items: [['Database Explorer', '/database-explorer', Database], ['ER Diagram', '/database-design/er-diagram', GitFork], ['Relationship Mapping', '/database-design/relationships', GitBranch], ['Database Normalization', '/database-design/normalization', GitFork]] },
  { title: 'System', items: [['Training simulation', '/training/last-signal', GraduationCap], ['Help center', '/help', CircleHelp], ['Settings', '/settings', Settings2]] },
];

export const Sidebar = ({ isOpen, isDesktopOpen, isDesktopCollapsed = false, onClose }) => {
  const location = useLocation();
  const { selectedCase, tasks } = useCase();
  const { user } = useAuth();
  const taskCount = tasks.filter(item => !['COMPLETED', 'CANCELLED'].includes(item.status)).length;
  const currentCase = selectedCase?.id;
  const hrefFor = href => {
    const caseRoute = {
      '/crime-scene': '/crime-scene', '/evidence': '/evidence', '/suspects': '/suspects', '/witnesses': '/witnesses',
      '/timeline': '/timeline', '/forensics': '/forensics', '/cctv': '/cctv', '/detective-board': '/detective-board', '/ai-deduction': '/ai-deduction',
      '/dashboard#activity': '/activity',
    };
    if (href === '/map') return '/map';
    return caseRoute[href] && currentCase ? `/cases/${encodeURIComponent(currentCase)}${caseRoute[href]}` : href;
  };
  const matches = href => {
    const target = hrefFor(href);
    if (href === '/cases') return location.pathname === '/cases' || /^\/cases\/[^/]+$/.test(location.pathname);
    return location.pathname === target || (target !== '/dashboard' && target !== '/cases/compare' && location.pathname.startsWith(target));
  };
  const asideClass = `cx-sidebar ${isOpen ? 'cx-sidebar-mobile-open' : ''} ${isDesktopOpen ? 'cx-sidebar-desktop-open' : ''} ${isDesktopCollapsed ? 'cx-sidebar-collapsed' : ''}`;
  return <>
    {isOpen && <button type="button" aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm lg:hidden" />}
    <aside className={asideClass} aria-label="Primary navigation">
      <div className="cx-sidebar-scroll">
        <div className="cx-sidebar-mobile-title lg:hidden"><span>CASE WORKSPACE</span><button type="button" onClick={onClose} aria-label="Close sidebar"><X className="h-4 w-4" /></button></div>
        {groups.map(group => <section className="cx-nav-group" key={group.title} aria-label={group.title}>
          <h2 className="cx-nav-group-title"><span>{group.title}</span><span className="cx-nav-rule" /></h2>
          {group.items.map(([label, href, Icon]) => {
            const to = hrefFor(href);
            const badge = href === '/tasks' && taskCount ? taskCount : href === '/evidence' && selectedCase ? selectedCase.evidenceList.length : null;
            return <NavLink key={label} to={to} onClick={onClose} title={isDesktopCollapsed ? label : undefined} aria-label={isDesktopCollapsed ? label : undefined} className={`cx-nav-link ${matches(href) ? 'cx-nav-link-active' : ''}`}><Icon className="cx-nav-icon" /><span className="cx-nav-label">{label}</span>{badge !== null && <span className="cx-nav-badge">{badge}</span>}<ChevronRight className="cx-nav-chevron" /></NavLink>;
          })}
        </section>)}
      </div>
      <div className="cx-sidebar-footer">
        {selectedCase && <div className="cx-active-case"><div className="flex items-center justify-between gap-2"><span className="cx-eyebrow">Selected case</span><span className="cx-case-dot" /></div><p className="cx-active-case-id">{selectedCase.id}</p><p className="cx-active-case-title">{selectedCase.title}</p><div className="cx-progress-track"><span style={{ width: `${selectedCase.progress || 0}%` }} /></div><p className="mt-1 text-right text-[10px] text-slate-500">{selectedCase.progress || 0}% task progress</p></div>}
        <NavLink to="/profile" onClick={onClose} title={isDesktopCollapsed ? 'Investigator profile' : undefined} className="cx-profile-link"><span className="cx-profile-avatar">{user?.name?.slice(0, 1)?.toUpperCase() || 'I'}</span><span className="cx-profile-text"><strong>{user?.name || 'Investigator'}</strong><small>Investigator profile</small></span><Settings2 className="cx-profile-settings" /></NavLink>
      </div>
    </aside>
  </>;
};
