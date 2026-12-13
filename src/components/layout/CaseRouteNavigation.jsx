import React from 'react';
import { NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, ClipboardList, Clock3, FileText, FolderOpen, LayoutDashboard, Users, UserRound } from 'lucide-react';

const tabs = [
  { label: 'Overview', route: '', icon: LayoutDashboard },
  { label: 'Evidence', route: '/evidence', icon: FolderOpen },
  { label: 'Suspects', route: '/suspects', icon: UserRound },
  { label: 'Witnesses', route: '/witnesses', icon: Users },
  { label: 'Timeline', route: '/timeline', icon: Clock3 },
  { label: 'Tasks', route: '/tasks', icon: ClipboardList },
  { label: 'Notes', route: '/notes', icon: FileText },
  { label: 'Activity', route: '/activity', icon: Activity },
];

export const CaseRouteNavigation = () => {
  const { caseId } = useParams();
  const location = useLocation();
  if (!caseId || ['/cases/new', '/cases/compare'].includes(location.pathname)) return null;
  const base = `/cases/${encodeURIComponent(caseId)}`;
  return <nav aria-label="Case workspace sections" className="cx-case-nav"><div className="cx-case-nav-inner">{tabs.map(({ label, route, icon: Icon }) => <NavLink key={label} end={!route} to={`${base}${route}`} className={({ isActive }) => `cx-case-tab ${isActive ? 'cx-case-tab-active' : ''}`}><Icon className="h-3.5 w-3.5" /><span>{label}</span></NavLink>)}</div></nav>;
};
