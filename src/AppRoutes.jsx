import React, { Suspense } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { CaseReadinessPanel } from './components/cases/CaseReadinessPanel';
import { useCase } from './context/CaseContext';

import { PremiumDashboardPanels } from './components/dashboard/PremiumDashboardPanels';
import { InvestigationProgressJourney } from './components/cases/InvestigationProgressJourney';

const LandingPage = React.lazy(() => import('./pages/LandingPage').then(module => ({ default: module.LandingPage })));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage').then(module => ({ default: module.DashboardPage })));
const CaseLibraryPage = React.lazy(() => import('./pages/CaseLibraryPage').then(module => ({ default: module.CaseLibraryPage })));
const CaseDetails = React.lazy(() => import('./pages/CaseDetails').then(module => ({ default: module.CaseDetails })));
const CaseForm = React.lazy(() => import('./pages/CaseForm').then(module => ({ default: module.CaseForm })));
const CrimeScenePage = React.lazy(() => import('./pages/CrimeScenePage').then(module => ({ default: module.CrimeScenePage })));
const EvidenceLockerPage = React.lazy(() => import('./pages/EvidenceLockerPage').then(module => ({ default: module.EvidenceLockerPage })));
const EvidenceDetails = React.lazy(() => import('./pages/EvidenceDetails').then(module => ({ default: module.EvidenceDetails })));
const EvidenceForm = React.lazy(() => import('./pages/EvidenceForm').then(module => ({ default: module.EvidenceForm })));
const EvidenceReviewQueuePage = React.lazy(() => import('./pages/EvidenceReviewQueuePage').then(module => ({ default: module.EvidenceReviewQueuePage })));
const EvidenceConflictsPage = React.lazy(() => import('./pages/EvidenceConflictsPage').then(module => ({ default: module.EvidenceConflictsPage })));
const SuspectMatrixPage = React.lazy(() => import('./pages/SuspectMatrixPage').then(module => ({ default: module.SuspectMatrixPage })));
const SuspectDetails = React.lazy(() => import('./pages/SuspectDetails').then(module => ({ default: module.SuspectDetails })));
const WitnessInterviewPage = React.lazy(() => import('./pages/WitnessInterviewPage').then(module => ({ default: module.WitnessInterviewPage })));
const Notes = React.lazy(() => import('./pages/Notes').then(module => ({ default: module.Notes })));
const CCTVSurveillancePage = React.lazy(() => import('./pages/CCTVSurveillancePage').then(module => ({ default: module.CCTVSurveillancePage })));
const ForensicsLabPage = React.lazy(() => import('./pages/ForensicsLabPage').then(module => ({ default: module.ForensicsLabPage })));
const DetectiveBoardPage = React.lazy(() => import('./pages/DetectiveBoardPage').then(module => ({ default: module.DetectiveBoardPage })));
const AIDeductionPage = React.lazy(() => import('./pages/AIDeductionPage').then(module => ({ default: module.AIDeductionPage })));
const ArrestWarrantPage = React.lazy(() => import('./pages/ArrestWarrantPage').then(module => ({ default: module.ArrestWarrantPage })));
const Intelligence = React.lazy(() => import('./pages/Intelligence').then(module => ({ default: module.Intelligence })));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then(module => ({ default: module.ProfilePage })));
const MyInvestigationsPage = React.lazy(() => import('./pages/MyInvestigationsPage').then(module => ({ default: module.MyInvestigationsPage })));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage').then(module => ({ default: module.SettingsPage })));
const TaskBoardPage = React.lazy(() => import('./pages/TaskBoardPage').then(module => ({ default: module.TaskBoardPage })));
const InvestigationWorkspacePage = React.lazy(() => import('./pages/InvestigationWorkspacePage').then(module => ({ default: module.InvestigationWorkspacePage })));
const InvestigationCalendarPage = React.lazy(() => import('./pages/InvestigationCalendarPage').then(module => ({ default: module.InvestigationCalendarPage })));
const CaseComparisonPage = React.lazy(() => import('./pages/CaseComparisonPage').then(module => ({ default: module.CaseComparisonPage })));
const CaseReportPage = React.lazy(() => import('./pages/CaseReportPage').then(module => ({ default: module.CaseReportPage })));
const HelpCenterPage = React.lazy(() => import('./pages/HelpCenterPage').then(module => ({ default: module.HelpCenterPage })));
const RelationshipExplorerPage = React.lazy(() => import('./pages/RelationshipExplorerPage').then(module => ({ default: module.RelationshipExplorerPage })));
const CaseReadinessPage = React.lazy(() => import('./pages/CaseReadinessPage').then(module => ({ default: module.CaseReadinessPage })));
const TrainingSimulationPage = React.lazy(() => import('./pages/TrainingSimulationPage').then(module => ({ default: module.TrainingSimulationPage })));
const NotFound = React.lazy(() => import('./pages/NotFound').then(module => ({ default: module.NotFound })));
const InvestigationMapPage = React.lazy(() => import('./pages/InvestigationMapPage').then(module => ({ default: module.InvestigationMapPage })));
const CaseActivityPage = React.lazy(() => import('./pages/CaseActivityPage').then(module => ({ default: module.CaseActivityPage })));
const ProfessionalTimelinePage = React.lazy(() => import('./pages/ProfessionalTimelinePage').then(module => ({ default: module.ProfessionalTimelinePage })));
const ERDiagramPage = React.lazy(() => import('./pages/DatabaseDesignPages').then(module => ({ default: module.ERDiagramPage })));
const RelationshipMappingPage = React.lazy(() => import('./pages/DatabaseDesignPages').then(module => ({ default: module.RelationshipMappingPage })));
const DatabaseNormalizationPage = React.lazy(() => import('./pages/DatabaseDesignPages').then(module => ({ default: module.DatabaseNormalizationPage })));
const DatabaseExplorerPage = React.lazy(() => import('./pages/DatabaseExplorerPage').then(module => ({ default: module.DatabaseExplorerPage })));

const Secure = ({ children, requireDatabase }) => <ProtectedRoute requireDatabase={requireDatabase}>{children}</ProtectedRoute>;
const ActiveCaseRedirect = ({ subpath }) => {
  const { selectedCaseId, cases } = useCase();
  const caseId = selectedCaseId || cases[0]?.id;
  return caseId ? <Navigate to={`/cases/${encodeURIComponent(caseId)}/${subpath}`} replace /> : <Navigate to="/cases" replace />;
};
const DashboardWithReadiness = () => {
  const { selectedCase } = useCase();
  return <><DashboardPage />{selectedCase && <div className="mx-auto max-w-7xl px-4 sm:px-6"><CaseReadinessPanel caseRecord={selectedCase} /></div>}<PremiumDashboardPanels /></>;
};
const CaseDetailsWithReadiness = () => {
  const { caseId } = useParams();
  const { cases, tasks, getCaseInterviews } = useCase();
  const caseRecord = cases.find(item => item.id === caseId);
  return <>{caseRecord && <div className="mx-auto max-w-7xl space-y-4 px-4 pt-5 sm:px-6"><InvestigationProgressJourney caseRecord={caseRecord} tasks={tasks} interviews={getCaseInterviews(caseRecord.id)} /><CaseReadinessPanel caseRecord={caseRecord} /></div>}<CaseDetails /></>;
};

export const AppRoutes = () => <Suspense fallback={<main className="cx-page-shell"><div className="cx-panel text-xs text-slate-400">Loading investigation workspace…</div></main>}><Routes><Route element={<AppLayout />}>
  <Route path="/" element={<LandingPage />} />
  <Route path="/dashboard" element={<Secure><DashboardWithReadiness /></Secure>} />
  <Route path="/cases" element={<Secure><CaseLibraryPage /></Secure>} />
  <Route path="/cases/new" element={<Secure><CaseForm /></Secure>} />
  <Route path="/cases/compare" element={<Secure><CaseComparisonPage /></Secure>} />
  <Route path="/cases/:caseId" element={<Secure><CaseDetailsWithReadiness /></Secure>} />
  <Route path="/cases/:caseId/edit" element={<Secure><CaseForm /></Secure>} />
  <Route path="/cases/:caseId/readiness" element={<Secure><CaseReadinessPage /></Secure>} />
  <Route path="/cases/:caseId/activity" element={<Secure><CaseActivityPage /></Secure>} />
  <Route path="/cases/:caseId/relationships" element={<Secure><RelationshipExplorerPage /></Secure>} />
  <Route path="/relationships" element={<Secure><RelationshipExplorerPage /></Secure>} />
  <Route path="/cases/:caseId/crime-scene" element={<Secure><CrimeScenePage /></Secure>} />
  <Route path="/crime-scene" element={<ActiveCaseRedirect subpath="crime-scene" />} />
  <Route path="/cases/:caseId/evidence" element={<Secure><EvidenceLockerPage /></Secure>} />
  <Route path="/cases/:caseId/evidence/new" element={<Secure><EvidenceForm /></Secure>} />
  <Route path="/cases/:caseId/evidence/:evidenceId" element={<Secure><EvidenceDetails /></Secure>} />
  <Route path="/cases/:caseId/evidence/:evidenceId/edit" element={<Secure><EvidenceForm /></Secure>} />
  <Route path="/evidence" element={<ActiveCaseRedirect subpath="evidence" />} />
  <Route path="/evidence/review" element={<Secure><EvidenceReviewQueuePage /></Secure>} />
  <Route path="/evidence/conflicts" element={<Secure><EvidenceConflictsPage /></Secure>} />
  <Route path="/cases/:caseId/timeline" element={<Secure><ProfessionalTimelinePage /></Secure>} />
  <Route path="/timeline" element={<ActiveCaseRedirect subpath="timeline" />} />
  <Route path="/cases/:caseId/suspects" element={<Secure><SuspectMatrixPage /></Secure>} />
  <Route path="/cases/:caseId/suspects/:suspectId" element={<Secure><SuspectDetails /></Secure>} />
  <Route path="/suspects" element={<ActiveCaseRedirect subpath="suspects" />} />
  <Route path="/cases/:caseId/witnesses" element={<Secure><WitnessInterviewPage /></Secure>} />
  <Route path="/witnesses" element={<ActiveCaseRedirect subpath="witnesses" />} />
  <Route path="/cases/:caseId/notes" element={<Secure><Notes /></Secure>} />
  <Route path="/notes" element={<ActiveCaseRedirect subpath="notes" />} />
  <Route path="/cases/:caseId/cctv" element={<Secure><CCTVSurveillancePage /></Secure>} />
  <Route path="/cctv" element={<ActiveCaseRedirect subpath="cctv" />} />
  <Route path="/cases/:caseId/forensics" element={<Secure><ForensicsLabPage /></Secure>} />
  <Route path="/forensics" element={<ActiveCaseRedirect subpath="forensics" />} />
  <Route path="/cases/:caseId/detective-board" element={<Secure><DetectiveBoardPage /></Secure>} />
  <Route path="/detective-board" element={<ActiveCaseRedirect subpath="detective-board" />} />
  <Route path="/cases/:caseId/ai-deduction" element={<Secure><AIDeductionPage /></Secure>} />
  <Route path="/ai-deduction" element={<ActiveCaseRedirect subpath="ai-deduction" />} />
  <Route path="/cases/:caseId/warrant" element={<Secure><ArrestWarrantPage /></Secure>} />
  <Route path="/warrant" element={<ActiveCaseRedirect subpath="warrant" />} />
  <Route path="/intelligence" element={<Secure><Intelligence /></Secure>} />
  <Route path="/tasks" element={<Secure><TaskBoardPage /></Secure>} />
  <Route path="/cases/:caseId/tasks" element={<Secure><TaskBoardPage /></Secure>} />
  <Route path="/cases/:caseId/workspace" element={<Secure><InvestigationWorkspacePage /></Secure>} />
  <Route path="/workspace" element={<ActiveCaseRedirect subpath="workspace" />} />
  <Route path="/calendar" element={<Secure><InvestigationCalendarPage /></Secure>} />
  <Route path="/cases/:caseId/report" element={<Secure><CaseReportPage /></Secure>} />
  <Route path="/reports" element={<ActiveCaseRedirect subpath="report" />} />
  <Route path="/help" element={<Secure><HelpCenterPage /></Secure>} />
  <Route path="/training/last-signal" element={<Secure><TrainingSimulationPage /></Secure>} />
  <Route path="/database-design/er-diagram" element={<Secure requireDatabase={false}><ERDiagramPage /></Secure>} />
  <Route path="/database-design/relationships" element={<Secure requireDatabase={false}><RelationshipMappingPage /></Secure>} />
  <Route path="/database-design/normalization" element={<Secure requireDatabase={false}><DatabaseNormalizationPage /></Secure>} />
  <Route path="/database-explorer" element={<Secure requireDatabase={false}><DatabaseExplorerPage /></Secure>} />
  <Route path="/map" element={<Secure><InvestigationMapPage /></Secure>} />
  <Route path="/profile" element={<Secure><ProfilePage /></Secure>} />
  <Route path="/my-investigations" element={<Secure><MyInvestigationsPage /></Secure>} />
  <Route path="/settings" element={<Secure><SettingsPage /></Secure>} />
  <Route path="*" element={<NotFound />} />
</Route></Routes></Suspense>;
