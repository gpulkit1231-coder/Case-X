import { jsx as _jsx } from "react/jsx-runtime";
import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { INITIAL_CASES, ensureCaseDemoRecords } from '../data/cases';
import { validateForm } from '../utils/validation';
import { useAuth } from './AuthContext';
import { deleteDatabaseRecord, saveDatabaseRecord } from '../services/databaseApi';
const CaseContext = createContext(undefined);
const DEFAULT_CHECKLIST = [
    { id: 'chk-1', label: 'Initial incident report & crime scene scanned', completed: false, category: 'SCENE', required: true },
    { id: 'chk-2', label: 'Physical and digital exhibits logged into Evidence Locker', completed: false, category: 'EVIDENCE', required: true },
    { id: 'chk-3', label: 'Forensic spectrometry analysis verified by lab technician', completed: false, category: 'FORENSICS', required: true },
    { id: 'chk-4', label: 'Suspect interrogations and alibis verified', completed: false, category: 'SUSPECTS', required: true },
    { id: 'chk-5', label: 'Witness statements cross-examined with CCTV anomalies', completed: false, category: 'WITNESSES', required: false },
    { id: 'chk-6', label: 'Chronological timeline established with zero contradictions', completed: false, category: 'TIMELINE', required: true },
    { id: 'chk-7', label: 'Judicial warrant probable cause affidavit signed', completed: false, category: 'LEGAL', required: true }
];
const INITIAL_TASKS = [
    {
        id: 'task-ny-1',
        caseId: 'NY-2026-0884',
        title: 'Examine Sub-Basement Breaker Relay 4B',
        description: 'Inspect physical terminal where the 92-second localized blackout was triggered.',
        priority: 'CRITICAL',
        dueDate: '2026-10-28',
        status: 'IN_PROGRESS',
        createdDate: '2026-07-14',
        assignedTo: 'Det. Pulkit Gupta'
    },
    {
        id: 'task-ny-2',
        caseId: 'NY-2026-0884',
        title: 'Subpoena New Jersey Pharma Batch Shipments',
        description: 'Cross-reference Zolpidem analog synthesis lot numbers with regional distributors.',
        priority: 'HIGH',
        dueDate: '2026-10-30',
        status: 'TODO',
        createdDate: '2026-07-14',
        assignedTo: 'Special Agent Chen'
    },
    {
        id: 'task-ny-3',
        caseId: 'NY-2026-0884',
        title: 'Acoustic Resonance Cutter Spectrogram Review',
        description: 'Complete ultrasonic frequency profile analysis on vault door steel microfractures.',
        priority: 'MEDIUM',
        dueDate: '2026-10-22',
        status: 'COMPLETED',
        createdDate: '2026-07-14',
        assignedTo: 'Dr. Aris Thorne'
    },
    {
        id: 'task-ny-4',
        caseId: 'NY-2026-0884',
        title: 'Cross-Examine Penthouse Security Guard',
        description: 'Re-interview Marcus Vance regarding his movements prior to the neurotoxin aerosol exposure.',
        priority: 'HIGH',
        dueDate: '2026-10-25',
        status: 'TODO',
        createdDate: '2026-07-15',
        assignedTo: 'Det. Pulkit Gupta'
    },
    {
        id: 'task-la-1',
        caseId: 'LA-2026-0317',
        title: 'Analyze Server Room Access Badges',
        description: 'Audit RFID scan logs between 01:00 and 03:00 on the night of the data exfiltration.',
        priority: 'CRITICAL',
        dueDate: '2026-11-02',
        status: 'IN_PROGRESS',
        createdDate: '2026-03-18',
        assignedTo: 'Agent Sterling'
    }
];
const INITIAL_TRANSFERS = [
    {
        id: 'tr-1',
        evidenceId: 'ev-ny-01',
        transferDate: '2026-07-14 04:30',
        transferredBy: 'Officer R. Davis (Crime Scene Unit)',
        receivedBy: 'Det. Pulkit Gupta (Lead Investigator)',
        storageLocation: 'Secure Evidence Locker B-14',
        notes: 'Vault dial micro-scrapings sealed in anti-static tamper-evident pouch.'
    },
    {
        id: 'tr-2',
        evidenceId: 'ev-ny-01',
        transferDate: '2026-07-14 06:15',
        transferredBy: 'Det. Pulkit Gupta (Lead Investigator)',
        receivedBy: 'Dr. Elena Rostova (Forensics Lab)',
        storageLocation: 'Forensics Spectroscopy Lab Unit 2',
        notes: 'Transferred for electron-microscope acoustic striation mapping.'
    },
    {
        id: 'tr-3',
        evidenceId: 'ev-ny-02',
        transferDate: '2026-07-14 03:45',
        transferredBy: 'Officer T. Walsh (CSU)',
        receivedBy: 'Det. Pulkit Gupta',
        storageLocation: 'Refrigerated Evidence Unit R-02',
        notes: 'Preserved at 4°C to avoid evaporation of volatile neurotoxin metabolites.'
    }
];
const INITIAL_INTERVIEWS = [
    {
        id: 'int-1',
        caseId: 'NY-2026-0884',
        witnessId: 'wit-ny-1',
        witnessName: 'Evelyn St. Claire',
        interviewerName: 'Det. Pulkit Gupta',
        interviewDate: '2026-07-14 11:30',
        location: '12th Precinct Interrogation Room A',
        notes: 'Witness appeared visibly anxious. Confirmed hearing a high-pitched hum approximately 20 seconds before the corridor lights failed.',
        keyFindings: [
            'Heard acoustic hum prior to blackout',
            'Noticed concierge elevator bypass at 02:30',
            'Reported faint scent of lavender or bitter almond'
        ]
    },
    {
        id: 'int-2',
        caseId: 'NY-2026-0884',
        witnessId: 'wit-ny-2',
        witnessName: 'Marcus Vance',
        interviewerName: 'Det. Pulkit Gupta',
        interviewDate: '2026-07-14 15:45',
        location: 'Metropolitan General Hospital, Room 402',
        notes: 'Subject recovering from sedative exposure. Stated he responded to a false thermal alarm near the gallery before losing consciousness.',
        keyFindings: [
            'Triggered by spoofed thermal alarm',
            'Confirms keycard was still in his breast pocket upon waking',
            'Saw silhouette wearing high-grade night vision optics'
        ]
    }
];
const INITIAL_NOTIFICATIONS = [
    {
        id: 'notif-1',
        title: 'Forensic Lab Alert',
        message: 'Spectrometry match completed for Evidence EV-NY-02 (Zolpidem stemware).',
        type: 'EVIDENCE',
        timestamp: '2 hours ago',
        read: false,
        link: '/cases/NY-2026-0884/evidence'
    },
    {
        id: 'notif-2',
        title: 'Task Overdue Notice',
        message: 'Task "Acoustic Resonance Cutter Spectrogram Review" was finalized.',
        type: 'TASK',
        timestamp: '5 hours ago',
        read: false,
        link: '/tasks'
    },
    {
        id: 'notif-3',
        title: 'New CCTV Anomaly Captured',
        message: 'Camera CAM-01 recorded an unflagged transient blackout signature.',
        type: 'CASE',
        timestamp: '1 day ago',
        read: true,
        link: '/cases/NY-2026-0884/cctv'
    }
];
const INITIAL_NOTES = [
    {
        id: 'note-ny-1',
        caseId: 'NY-2026-0884',
        title: 'Blackout Transient Duration Analysis',
        content: 'The 92-second localized blackout precisely targets sub-grid relay Alpha-4. Zero peripheral buildings experienced power drops, confirming direct physical sabotage inside Apex Tower elevator shafts.',
        category: 'HYPOTHESIS',
        associatedEvidenceIds: ['ev-ny-01', 'ev-ny-03'],
        associatedSuspectIds: ['susp-ny-01'],
        createdAt: '2026-07-14T04:15:00.000Z',
        updatedAt: '2026-07-14T04:15:00.000Z'
    },
    {
        id: 'note-ny-2',
        caseId: 'NY-2026-0884',
        title: 'Spectrometric Sedative Batch Match',
        content: 'Zolpidem residue recovered from executive champagne glass shows synthesized isotopic markers unique to pharmaceutical manufacturing facility in New Jersey.',
        category: 'FORENSICS',
        associatedEvidenceIds: ['ev-ny-02'],
        associatedSuspectIds: ['susp-ny-02'],
        createdAt: '2026-07-14T05:30:00.000Z',
        updatedAt: '2026-07-14T05:30:00.000Z'
    },
    {
        id: 'note-la-1',
        caseId: 'LA-2026-0317',
        title: 'Synthetic Neurotoxin Delivery Method',
        content: 'Aerosol canisters found in HVAC ventilation intake. Dual-stage release suggests remote timer trigger.',
        category: 'FORENSICS',
        associatedEvidenceIds: ['ev-la-01'],
        createdAt: '2026-03-18T09:00:00.000Z',
        updatedAt: '2026-03-18T09:00:00.000Z'
    }
];
const SAMPLE_CASE_NOTES = INITIAL_CASES.map((caseRecord) => ({
    id: `note-demo-${caseRecord.id}`,
    caseId: caseRecord.id,
    title: `Fictional demo note — ${caseRecord.title} source checks`,
    content: `FICTIONAL TRAINING NOTE — This is not a verified finding. Review the original intake record for ${caseRecord.title}, confirm the dates and chain of custody for ${caseRecord.evidenceList.slice(0, 2).map(item => item.code).join(' and ') || 'any linked exhibits'}, and compare witness accounts with independently verified timeline entries. Record any discrepancy as an open question until corroborated.`,
    category: 'GENERAL',
    associatedEvidenceIds: caseRecord.evidenceList.slice(0, 2).map(item => item.id),
    associatedSuspectIds: caseRecord.suspects.slice(0, 1).map(suspect => suspect.id),
    createdAt: caseRecord.incidentDate,
    updatedAt: caseRecord.incidentDate
}));
const collectDatabaseIds = (cases, tasks, notes, custodyTransfers) => ({
    cases: (cases || []).map(item => item.id),
    suspects: (cases || []).flatMap(item => item.suspects || []).map(item => item.id),
    witnesses: (cases || []).flatMap(item => item.witnesses || []).map(item => item.id),
    crimeScenes: (cases || []).filter(item => item.crimeScene).map(item => item.crimeScene.id || `scene-${item.id}`),
    evidence: (cases || []).flatMap(item => item.evidenceList || []).map(item => item.id),
    caseSuspects: (cases || []).flatMap(item => (item.suspects || []).map(person => `${item.id}|${person.id}`)),
    caseWitnesses: (cases || []).flatMap(item => (item.witnesses || []).map(person => `${item.id}|${person.id}`)),
    caseRelationships: (cases || []).flatMap(item => (item.boardConnections || []).map(connection => connection.databaseRelationshipId || `${item.id}:${connection.id}`)),
    custodyTransfers: (custodyTransfers || []).map(item => item.id),
    tasks: (tasks || []).map(item => item.id),
    notes: (notes || []).map(item => item.id),
});
const INITIAL_ACTIVITIES = [
    {
        id: 'act-1',
        caseId: 'NY-2026-0884',
        actionType: 'CASE_CREATED',
        description: 'Initial Case Dossier logged into CaseX central database.',
        timestamp: '2026-07-14 02:45'
    },
    {
        id: 'act-2',
        caseId: 'NY-2026-0884',
        actionType: 'EVIDENCE_COLLECTED',
        description: 'Collected Stemware with sedative residue from Penthouse 74.',
        timestamp: '2026-07-14 03:22',
        relatedRecordId: 'ev-ny-02'
    },
    {
        id: 'act-3',
        caseId: 'NY-2026-0884',
        actionType: 'EVIDENCE_VERIFIED',
        description: 'Forensic Lab verified Acoustic Resonance cutter marks on vault door.',
        timestamp: '2026-07-14 04:05',
        relatedRecordId: 'ev-ny-01'
    },
    {
        id: 'act-4',
        caseId: 'NY-2026-0884',
        actionType: 'NOTE_ADDED',
        description: 'Investigator logged new hypothesis on blackout transient duration.',
        timestamp: '2026-07-14 04:15'
    }
];
const DEFAULT_PREFERENCES = {
    density: 'comfortable',
    defaultCaseView: 'table',
    pageSize: 10,
    scanlinesEnabled: true,
    dateTimeFormat: 'locale',
    notificationsEnabled: true,
    notificationCategories: { CASE: true, EVIDENCE: true, TASK: true, WARRANT: true, SYSTEM: true },
    showWidgets: {
        recentEvidence: true,
        recentActivity: true,
        priorityAlerts: true,
        quickNotes: true,
        upcomingEvents: true,
        favorites: true,
        recentlyViewed: true,
        apiStatus: true,
        tasks: true
    }
};
const CASE_SEED_VERSION = 'casex-3.3';
const normalizeCases = (rawCases) => {
    return rawCases.map((c) => ({
        ...c,
        evidenceList: (c.evidenceList || []).map(e => ({
            ...e,
            currentCustodian: e.currentCustodian || 'Det. Pulkit Gupta (Lead Investigator)',
            storageLocation: e.storageLocation || 'Secure Evidence Locker B-14',
            tags: e.tags || [],
            reviewStatus: e.reviewStatus || (e.status === 'COLLECTED' ? 'REVIEWED' : 'PENDING_REVIEW'),
            custodyHistory: e.custodyHistory || []
        })),
        witnesses: c.witnesses || [],
        timeline: c.timeline || [],
        cctvFeeds: (c.cctvFeeds || []).map((feed, index) => ({
            ...feed,
            camCode: feed.camCode || `CAM-${String(index + 1).padStart(2, '0')}`,
            cameraName: feed.cameraName || feed.locationName || `Camera ${index + 1}`,
            location: feed.location || feed.locationName || c.location,
            status: feed.status || 'ARCHIVED'
        })),
        forensics: c.forensics || [],
        boardNodes: c.boardNodes || [],
        boardConnections: c.boardConnections || [],
        tags: c.tags || ['HIGH-PRIORITY', 'FORENSICS-REQUIRED'],
        isArchived: c.isArchived || false,
        checklist: Array.isArray(c.checklist) ? c.checklist : DEFAULT_CHECKLIST,
        tasks: c.tasks || [],
        suspects: (c.suspects || []).map((s) => ({
            ...s,
            threatScore: s.threatScore ?? s.riskScore ?? 50,
            riskScore: s.riskScore ?? s.threatScore ?? 50,
            fingerprintMatchRate: s.fingerprintMatchRate ?? s.fingerprintMatch ?? 0,
            fingerprintMatch: s.fingerprintMatch ?? s.fingerprintMatchRate ?? 0,
            dnaMatchRate: s.dnaMatchRate ?? s.dnaMatch ?? 0,
            dnaMatch: s.dnaMatch ?? s.dnaMatchRate ?? 0,
            linkedEvidence: s.linkedEvidence || s.evidenceLinks || [],
            evidenceLinks: s.evidenceLinks || s.linkedEvidence || [],
            interrogationNotes: s.interrogationNotes || s.notes || '',
            notes: s.notes || s.interrogationNotes || '',
            alibiStatus: s.alibiStatus || 'QUESTIONABLE',
            status: s.status || 'SUSPECT'
        }))
    }));
};
const mergeSeedData = (savedCases, initialCases) => {
    return initialCases.map(initCase => {
        const saved = savedCases.find(sc => sc.id === initCase.id);
        if (!saved)
            return initCase;
        // Merge suspects without losing user changes or missing seed entries
        const existingSuspectIds = new Set((saved.suspects || []).map(s => s.id));
        const mergedSuspects = [...(saved.suspects || [])];
        for (const initSuspect of initCase.suspects || []) {
            if (!existingSuspectIds.has(initSuspect.id)) {
                mergedSuspects.push(initSuspect);
            }
        }
        // Merge witnesses without losing user changes or missing seed entries
        const existingWitnessIds = new Set((saved.witnesses || []).map(w => w.id));
        const mergedWitnesses = [...(saved.witnesses || [])];
        for (const initWitness of initCase.witnesses || []) {
            if (!existingWitnessIds.has(initWitness.id)) {
                mergedWitnesses.push(initWitness);
            }
        }
        // Merge evidence if new exhibits exist
        const existingEvidenceIds = new Set((saved.evidenceList || []).map(e => e.id));
        const mergedEvidence = [...(saved.evidenceList || [])];
        for (const initEv of initCase.evidenceList || []) {
            if (!existingEvidenceIds.has(initEv.id)) {
                mergedEvidence.push(initEv);
            }
        }
        const existingCameraIds = new Set((saved.cctvFeeds || []).map(feed => feed.id));
        const mergedCameras = [...(saved.cctvFeeds || [])];
        for (const initFeed of initCase.cctvFeeds || []) {
            if (!existingCameraIds.has(initFeed.id))
                mergedCameras.push(initFeed);
        }
        const mergeById = (savedItems, seedItems) => {
            const merged = [...(savedItems || [])];
            const existingIds = new Set(merged.map(item => item.id));
            for (const item of seedItems || [])
                if (!existingIds.has(item.id))
                    merged.push(item);
            return merged;
        };
        const mergedTimeline = mergeById(saved.timeline, initCase.timeline);
        const mergedForensics = mergeById(saved.forensics, initCase.forensics);
        const mergedBoardNodes = mergeById(saved.boardNodes, initCase.boardNodes);
        const mergedBoardConnections = mergeById(saved.boardConnections, initCase.boardConnections);
        return {
            ...initCase,
            ...saved,
            evidenceList: mergedEvidence,
            cctvFeeds: mergedCameras,
            timeline: mergedTimeline,
            forensics: mergedForensics,
            boardNodes: mergedBoardNodes,
            boardConnections: mergedBoardConnections,
            suspects: mergedSuspects,
            witnesses: mergedWitnesses,
            evidenceCount: mergedEvidence.length,
            suspectCount: mergedSuspects.length,
            witnessCount: mergedWitnesses.length
        };
    }).concat(
    // Keep custom cases added by the user
    savedCases.filter(sc => !initialCases.some(ic => ic.id === sc.id)));
};
export const CaseProvider = ({ children }) => {
    const { sessionToken, isSessionLoading, user } = useAuth();
    const [databaseSyncStatus, setDatabaseSyncStatus] = useState('idle');
    const [databaseReadyToken, setDatabaseReadyToken] = useState(null);
    const databaseSyncRef = useRef({ lastAttemptAt: 0, disabledForToken: null, status: 'idle', recordIds: null });
    const databaseFailureNotifiedRef = useRef(null);
    // Cases State
    const [cases, setCases] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_cases_v3');
            if (saved) {
                const parsed = JSON.parse(saved);
                const seedVersion = localStorage.getItem('casex_seed_version');
                if (seedVersion !== CASE_SEED_VERSION) {
                    const migrated = normalizeCases(mergeSeedData(parsed, INITIAL_CASES)).map(c => ({
                        ...ensureCaseDemoRecords(c),
                        progress: 0,
                        checklist: (c.checklist || []).map(item => /^chk-[1-7]$/.test(item.id) ? { ...item, completed: false } : item)
                    }));
                    localStorage.setItem('casex_seed_version', CASE_SEED_VERSION);
                    return migrated;
                }
                return normalizeCases(mergeSeedData(parsed, INITIAL_CASES));
            }
            localStorage.setItem('casex_seed_version', CASE_SEED_VERSION);
            return normalizeCases(INITIAL_CASES);
        }
        catch {
            return normalizeCases(INITIAL_CASES);
        }
    });
    const [selectedCaseId, setSelectedCaseId] = useState(() => {
        try {
            return localStorage.getItem('casex_selected_case_id') || 'NY-2026-0884';
        }
        catch {
            return 'NY-2026-0884';
        }
    });
    const [recentCaseIds, setRecentCaseIds] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_recent_case_ids');
            return saved ? JSON.parse(saved) : ['NY-2026-0884', 'LA-2026-0317'];
        }
        catch {
            return ['NY-2026-0884', 'LA-2026-0317'];
        }
    });
    // Notes State
    const [notes, setNotes] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_notes_v3');
            const seedVersion = localStorage.getItem('casex_notes_seed_version');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (seedVersion !== 'casex-notes-1') {
                    const ids = new Set(parsed.map(note => note.id));
                    const merged = [...parsed, ...INITIAL_NOTES, ...SAMPLE_CASE_NOTES].filter((note, index, all) => !ids.has(note.id) || index < parsed.length);
                    localStorage.setItem('casex_notes_v3', JSON.stringify(merged));
                    localStorage.setItem('casex_notes_seed_version', 'casex-notes-1');
                    return merged;
                }
                return parsed;
            }
            localStorage.setItem('casex_notes_seed_version', 'casex-notes-1');
            return [...INITIAL_NOTES, ...SAMPLE_CASE_NOTES];
        }
        catch {
            return [...INITIAL_NOTES, ...SAMPLE_CASE_NOTES];
        }
    });
    // Activities State
    const [activities, setActivities] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_activities_v3');
            return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
        }
        catch {
            return INITIAL_ACTIVITIES;
        }
    });
    // Tasks State
    const [tasks, setTasks] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_tasks_v3');
            return saved ? JSON.parse(saved) : INITIAL_TASKS;
        }
        catch {
            return INITIAL_TASKS;
        }
    });
    // Custody Transfers State
    const [custodyTransfers, setCustodyTransfers] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_transfers_v3');
            return saved ? JSON.parse(saved) : INITIAL_TRANSFERS;
        }
        catch {
            return INITIAL_TRANSFERS;
        }
    });
    // Interviews State
    const [interviews, setInterviews] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_interviews_v3');
            return saved ? JSON.parse(saved) : INITIAL_INTERVIEWS;
        }
        catch {
            return INITIAL_INTERVIEWS;
        }
    });
    // Notifications State
    const [notifications, setNotifications] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_notifications_v3');
            return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
        }
        catch {
            return INITIAL_NOTIFICATIONS;
        }
    });
    // Favorites State
    const [favoriteCaseIds, setFavoriteCaseIds] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_fav_cases_v3');
            return saved ? JSON.parse(saved) : ['NY-2026-0884'];
        }
        catch {
            return ['NY-2026-0884'];
        }
    });
    const [favoriteEvidenceIds, setFavoriteEvidenceIds] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_fav_evidence_v3');
            return saved ? JSON.parse(saved) : ['ev-ny-01'];
        }
        catch {
            return ['ev-ny-01'];
        }
    });
    // Recently Viewed State
    const [recentlyViewed, setRecentlyViewed] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_recently_viewed_v3');
            return saved ? JSON.parse(saved) : [
                { id: 'NY-2026-0884', type: 'CASE', title: 'THE MIDNIGHT DIAMOND HEIST', subtitle: 'Apex Tower, Manhattan', path: '/cases/NY-2026-0884', viewedAt: new Date().toLocaleTimeString() },
                { id: 'ev-ny-01', type: 'EVIDENCE', title: 'Acoustic Resonance Dial Scrapings', subtitle: 'Apex Vault Door', path: '/cases/NY-2026-0884/evidence', viewedAt: new Date().toLocaleTimeString() }
            ];
        }
        catch {
            return [];
        }
    });
    // Undo Action State
    const [currentUndo, setCurrentUndo] = useState(null);
    // Preferences State
    const [preferences, setPreferences] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_user_preferences_v3');
            if (!saved)
                return DEFAULT_PREFERENCES;
            const parsed = JSON.parse(saved);
            return {
                ...DEFAULT_PREFERENCES,
                ...parsed,
                showWidgets: { ...DEFAULT_PREFERENCES.showWidgets, ...(parsed.showWidgets || {}) },
                notificationCategories: { ...DEFAULT_PREFERENCES.notificationCategories, ...(parsed.notificationCategories || {}) }
            };
        }
        catch {
            return DEFAULT_PREFERENCES;
        }
    });
    // Toast State
    const [toastMessage, setToastMessage] = useState(null);
    const [toastType, setToastType] = useState('info');
    const showToast = useCallback((msg, type = 'info') => {
        setToastMessage(msg);
        setToastType(type);
        setTimeout(() => {
            setToastMessage(null);
        }, 4500);
    }, []);
    const persistRecord = useCallback(async (resource, record, id) => {
        databaseSyncRef.current.status = 'syncing';
        setDatabaseSyncStatus('syncing');
        try {
            const result = await saveDatabaseRecord(sessionToken, resource, record, id);
            databaseSyncRef.current.status = 'operational';
            setDatabaseSyncStatus('operational');
            return result?.record || record;
        } catch (error) {
            const status = error.responseBody?.status === 'not_configured' ? 'not-configured' : error.status === 401 ? 'idle' : 'offline';
            databaseSyncRef.current.status = status;
            setDatabaseSyncStatus(status);
            if (status === 'not-configured') databaseSyncRef.current.disabledForToken = sessionToken;
            showToast(`Not saved: ${error.message}`, 'error');
            return null;
        }
    }, [sessionToken, showToast]);
    const removePersistedRecord = useCallback(async (resource, id) => {
        databaseSyncRef.current.status = 'syncing';
        setDatabaseSyncStatus('syncing');
        try {
            await deleteDatabaseRecord(sessionToken, resource, id);
            databaseSyncRef.current.status = 'operational';
            setDatabaseSyncStatus('operational');
            return true;
        } catch (error) {
            const status = error.responseBody?.status === 'not_configured' ? 'not-configured' : error.status === 401 ? 'idle' : 'offline';
            databaseSyncRef.current.status = status;
            setDatabaseSyncStatus(status);
            if (status === 'not-configured') databaseSyncRef.current.disabledForToken = sessionToken;
            showToast(`Not deleted: ${error.message}`, 'error');
            return false;
        }
    }, [sessionToken, showToast]);
    const hideToast = useCallback(() => setToastMessage(null), []);
    // Safe localStorage synchronization
    useEffect(() => {
        try {
            localStorage.setItem('casex_cases_v3', JSON.stringify(cases));
        }
        catch (e) {
            console.error('Error saving cases', e);
        }
    }, [cases]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_notes_v3', JSON.stringify(notes));
        }
        catch (e) {
            console.error('Error saving notes', e);
        }
    }, [notes]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_activities_v3', JSON.stringify(activities));
        }
        catch (e) {
            console.error('Error saving activities', e);
        }
    }, [activities]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_tasks_v3', JSON.stringify(tasks));
        }
        catch (e) {
            console.error('Error saving tasks', e);
        }
    }, [tasks]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_transfers_v3', JSON.stringify(custodyTransfers));
        }
        catch (e) {
            console.error('Error saving transfers', e);
        }
    }, [custodyTransfers]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_interviews_v3', JSON.stringify(interviews));
        }
        catch (e) {
            console.error('Error saving interviews', e);
        }
    }, [interviews]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_notifications_v3', JSON.stringify(notifications));
        }
        catch (e) {
            console.error('Error saving notifications', e);
        }
    }, [notifications]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_fav_cases_v3', JSON.stringify(favoriteCaseIds));
        }
        catch (e) {
            console.error('Error saving fav cases', e);
        }
    }, [favoriteCaseIds]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_fav_evidence_v3', JSON.stringify(favoriteEvidenceIds));
        }
        catch (e) {
            console.error('Error saving fav evidence', e);
        }
    }, [favoriteEvidenceIds]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_recently_viewed_v3', JSON.stringify(recentlyViewed));
        }
        catch (e) {
            console.error('Error saving recently viewed', e);
        }
    }, [recentlyViewed]);
    useEffect(() => {
        try {
            localStorage.setItem('casex_user_preferences_v3', JSON.stringify(preferences));
        }
        catch (e) {
            console.error('Error saving preferences', e);
        }
    }, [preferences]);
    useEffect(() => {
        if (!sessionToken || isSessionLoading) {
            setDatabaseReadyToken(null);
            return undefined;
        }
        let active = true;
        fetch('/api/data/snapshot', { cache: 'no-store', headers: { Authorization: `Bearer ${sessionToken}` } })
            .then(async response => {
                const body = await response.json().catch(() => ({}));
                if (!response.ok) throw Object.assign(new Error('Database snapshot is unavailable.'), { body });
                if (!active) return;
                const savedCases = Array.isArray(body.cases) ? body.cases : [];
                setCases(savedCases);
                setTasks(Array.isArray(body.tasks) ? body.tasks : []);
                setNotes(Array.isArray(body.notes) ? body.notes : []);
                setCustodyTransfers(Array.isArray(body.custodyTransfers) ? body.custodyTransfers : []);
                setActivities(Array.isArray(body.activities) ? body.activities : []);
                setInterviews(savedCases.flatMap(caseRecord => (caseRecord.witnesses || []).flatMap(witness => (witness.interviewHistory || []).filter(entry => entry.interviewId || entry.id).map(entry => ({ ...entry, id: entry.id || entry.interviewId, caseId: caseRecord.id, witnessId: witness.id, witnessName: witness.name || entry.witnessName, interviewDate: entry.interviewDate || entry.timestamp, notes: entry.notes || entry.response || '' })))));
                databaseSyncRef.current.recordIds = collectDatabaseIds(body.cases, body.tasks, body.notes, body.custodyTransfers);
                databaseSyncRef.current.disabledForToken = null;
                setDatabaseReadyToken(sessionToken);
            })
            .catch(error => {
                if (!active) return;
                if (error.body?.status === 'not_configured') {
                    databaseSyncRef.current.disabledForToken = sessionToken;
                    setDatabaseSyncStatus('not-configured');
                } else {
                    databaseSyncRef.current.disabledForToken = sessionToken;
                    databaseSyncRef.current.status = 'offline';
                    setDatabaseSyncStatus('offline');
                }
                setDatabaseReadyToken(sessionToken);
            });
        return () => { active = false; };
    }, [sessionToken, isSessionLoading]);
    useEffect(() => {
        if (!sessionToken || isSessionLoading) {
            databaseSyncRef.current.status = 'idle';
            setDatabaseSyncStatus('idle');
            return undefined;
        }
        if (databaseReadyToken !== sessionToken) return undefined;
        if (databaseSyncRef.current.disabledForToken === sessionToken) return undefined;
        const retryDelay = databaseSyncRef.current.status === 'offline' ? 60_000 : 1_200;
        if (databaseSyncRef.current.status === 'offline' && Date.now() - databaseSyncRef.current.lastAttemptAt < retryDelay) return undefined;
        const timer = window.setTimeout(async () => {
            databaseSyncRef.current.lastAttemptAt = Date.now();
            databaseSyncRef.current.status = 'syncing';
            setDatabaseSyncStatus('syncing');
            try {
                const recordIds = collectDatabaseIds(cases, tasks, notes, custodyTransfers);
                const previousIds = databaseSyncRef.current.recordIds;
                const deletedRecords = Object.fromEntries(Object.entries(recordIds).map(([kind, ids]) => [kind, previousIds ? (previousIds[kind] || []).filter(id => !ids.includes(id)) : []]));
                const response = await fetch('/api/data/snapshot', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}` },
                    body: JSON.stringify({ cases, tasks, notes, custodyTransfers, activities, deletedRecords })
                });
                const body = await response.json().catch(() => ({}));
                if (response.ok && body.success) {
                    databaseSyncRef.current.disabledForToken = null;
                    databaseSyncRef.current.status = 'operational';
                    databaseSyncRef.current.recordIds = recordIds;
                    setDatabaseSyncStatus('operational');
                    databaseFailureNotifiedRef.current = null;
                } else {
                    const status = body.status === 'not_configured' ? 'not-configured' : response.status === 401 ? 'idle' : 'offline';
                    databaseSyncRef.current.status = status;
                    setDatabaseSyncStatus(status);
                    if (status === 'not-configured') databaseSyncRef.current.disabledForToken = sessionToken;
                    if (status !== 'idle' && databaseFailureNotifiedRef.current !== sessionToken) {
                        databaseFailureNotifiedRef.current = sessionToken;
                        showToast('Database save failed. Changes from unsaved modules remain on this device and are not in MySQL.', 'error');
                    }
                }
            } catch {
                databaseSyncRef.current.status = 'offline';
                setDatabaseSyncStatus('offline');
                if (databaseFailureNotifiedRef.current !== sessionToken) {
                    databaseFailureNotifiedRef.current = sessionToken;
                    showToast('Database is unavailable. Changes from unsaved modules remain on this device and are not in MySQL.', 'error');
                }
            }
        }, retryDelay);
        return () => window.clearTimeout(timer);
    }, [sessionToken, isSessionLoading, databaseReadyToken, cases, tasks, notes, custodyTransfers, activities, showToast]);
    useEffect(() => {
        if (selectedCaseId) {
            localStorage.setItem('casex_selected_case_id', selectedCaseId);
            setRecentCaseIds(prev => {
                const next = [selectedCaseId, ...prev.filter(id => id !== selectedCaseId)].slice(0, 5);
                try {
                    localStorage.setItem('casex_recent_case_ids', JSON.stringify(next));
                }
                catch { /* no-op */ }
                return next;
            });
        }
    }, [selectedCaseId]);
    const selectedCase = useMemo(() => {
        return cases.find(c => c.id === selectedCaseId) || cases[0] || null;
    }, [cases, selectedCaseId]);
    const recentCases = useMemo(() => {
        return recentCaseIds
            .map(id => cases.find(c => c.id === id))
            .filter((c) => !!c);
    }, [recentCaseIds, cases]);
    const unreadNotificationCount = useMemo(() => {
        return notifications.filter(n => !n.read).length;
    }, [notifications]);
    const selectCase = useCallback((id) => {
        setSelectedCaseId(id);
    }, []);
    const switchCase = useCallback((id) => {
        const target = cases.find(c => c.id === id);
        if (target) {
            setSelectedCaseId(id);
            showToast(`Switched active investigation to ${target.title} (${target.id})`, 'info');
        }
    }, [cases, showToast]);
    const calculateCaseProgress = useCallback((c) => {
        // Progress rule: completed checklist items and completed tasks divided by
        // all checklist items and tasks for this case. Status is independent.
        const checklist = c.checklist || [];
        const caseTasks = tasks.filter(task => task.caseId === c.id);
        const total = checklist.length + caseTasks.length;
        if (!total)
            return 0;
        const completed = checklist.filter(item => item.completed).length + caseTasks.filter(task => task.status === 'COMPLETED').length;
        return Math.round((completed / total) * 100);
    }, [tasks]);
    // Keep the persisted case progress field synchronized with shared checklist/task state.
    useEffect(() => {
        setCases(prev => {
            let changed = false;
            const next = prev.map(c => {
                const progress = calculateCaseProgress(c);
                if (c.progress === progress)
                    return c;
                changed = true;
                return { ...c, progress };
            });
            return changed ? next : prev;
        });
    }, [calculateCaseProgress]);
    const addActivity = useCallback((actionType, description, caseId, relatedRecordId) => {
        const targetCaseId = caseId || selectedCaseId || 'GENERAL';
        const newRecord = {
            id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            caseId: targetCaseId,
            actionType,
            description,
            timestamp: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
            relatedRecordId
        };
        setActivities(prev => [newRecord, ...prev].slice(0, 150));
    }, [selectedCaseId]);
    const addNotification = useCallback((notification) => {
        if (!preferences.notificationsEnabled || !preferences.notificationCategories[notification.type])
            return;
        const newNotif = {
            ...notification,
            id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
            timestamp: 'Just now',
            read: false
        };
        setNotifications(prev => [newNotif, ...prev].slice(0, 50));
    }, [preferences.notificationsEnabled, preferences.notificationCategories]);
    const markNotificationRead = useCallback((id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }, []);
    const markAllNotificationsRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        showToast('All notifications marked as read', 'info');
    }, [showToast]);
    const clearNotifications = useCallback(() => {
        setNotifications([]);
        showToast('Notification center cleared', 'info');
    }, [showToast]);
    // Undo management
    const setUndoAction = useCallback((action) => {
        setCurrentUndo(action);
        setTimeout(() => {
            setCurrentUndo(prev => (prev?.id === action.id ? null : prev));
        }, 6000);
    }, []);
    const triggerUndo = useCallback(() => {
        if (currentUndo) {
            currentUndo.undo();
            showToast(`Reversed: ${currentUndo.description}`, 'info');
            setCurrentUndo(null);
        }
    }, [currentUndo, showToast]);
    const dismissUndo = useCallback(() => {
        setCurrentUndo(null);
    }, []);
    // Update selected case helper
    const updateSelectedCase = useCallback((updater) => {
        if (!selectedCaseId)
            return;
        setCases(prev => prev.map(c => {
            if (c.id === selectedCaseId) {
                const updated = updater(c);
                updated.progress = calculateCaseProgress(updated);
                updated.evidenceCount = updated.evidenceList.length;
                updated.suspectCount = updated.suspects.length;
                updated.witnessCount = updated.witnesses.length;
                return updated;
            }
            return c;
        }));
    }, [selectedCaseId, calculateCaseProgress]);
    // ===================== CASE CRUD & RESOLUTION =====================
    const addCase = useCallback(async (newCaseData) => {
        const validationErrors = validateForm('case', {
            ...newCaseData,
            description: newCaseData.fullBriefing || newCaseData.shortDescription || newCaseData.description,
            category: newCaseData.category || newCaseData.type,
            assignedTo: newCaseData.assignedTo || newCaseData.leadInvestigator
        }, { cases });
        if (Object.keys(validationErrors).length) {
            showToast(Object.values(validationErrors)[0], 'error');
            return null;
        }
        const fullCase = {
            ...ensureCaseDemoRecords(newCaseData),
            progress: 0,
            evidenceCount: newCaseData.evidenceList.length < 6 ? 6 : newCaseData.evidenceList.length,
            suspectCount: newCaseData.suspects.length < 6 ? 6 : newCaseData.suspects.length,
            witnessCount: newCaseData.witnesses.length < 6 ? 6 : newCaseData.witnesses.length,
            checklist: newCaseData.checklist || [],
            tags: newCaseData.tags || ['NEW-CASE'],
            isArchived: false
        };
        const savedCase = await persistRecord('cases', { ...fullCase, leadInvestigatorId: fullCase.leadInvestigatorId || user?.id });
        if (!savedCase) return null;
        const persistedCase = { ...fullCase, ...savedCase };
        setCases(prev => [persistedCase, ...prev.filter(item => item.id !== persistedCase.id)]);
        setSelectedCaseId(persistedCase.id);
        addActivity('CASE_CREATED', `New Investigation Case registered: ${persistedCase.title} (${persistedCase.id})`, persistedCase.id);
        addNotification({
            title: 'New Case Docket Registered',
            message: `${persistedCase.id}: ${persistedCase.title} added by Lead Investigator.`,
            type: 'CASE',
            link: `/cases/${persistedCase.id}`
        });
        showToast(`Case "${persistedCase.title}" (${persistedCase.id}) saved to database.`, 'success');
        return persistedCase;
    }, [cases, addActivity, addNotification, showToast, persistRecord, user]);
    const updateCase = useCallback(async (updatedCase) => {
        const savedCase = await persistRecord('cases', updatedCase, updatedCase.id);
        if (!savedCase) return false;
        setCases(prev => prev.map(c => {
            if (c.id === updatedCase.id) {
                const fresh = {
                    ...savedCase,
                    evidenceCount: (savedCase.evidenceList || []).length,
                    suspectCount: (savedCase.suspects || []).length,
                    witnessCount: (savedCase.witnesses || []).length
                };
                fresh.progress = calculateCaseProgress(fresh);
                return fresh;
            }
            return c;
        }));
        addActivity('CASE_UPDATED', `Case Dossier modified: ${updatedCase.title} (${updatedCase.id})`, updatedCase.id);
        showToast(`Case ${updatedCase.id} successfully updated`, 'success');
        showToast(`Case ${updatedCase.id} saved to database.`, 'success');
        return true;
    }, [calculateCaseProgress, addActivity, showToast, persistRecord]);
    const deleteCase = useCallback(async (caseId) => {
        const target = cases.find(c => c.id === caseId);
        if (!target)
            return false;
        if (!await removePersistedRecord('cases', caseId)) return false;
        const relatedNotes = notes.filter(note => note.caseId === caseId);
        const relatedTasks = tasks.filter(task => task.caseId === caseId);
        const relatedInterviews = interviews.filter(interview => interview.caseId === caseId);
        const evidenceIds = new Set(target.evidenceList.map(evidence => evidence.id));
        const relatedTransfers = custodyTransfers.filter(transfer => evidenceIds.has(transfer.evidenceId));
        // Register undo
        setUndoAction({
            id: `undo-del-case-${Date.now()}`,
            description: `Delete Case ${caseId}`,
            undo: () => {
                setCases(prev => [target, ...prev]);
                setNotes(prev => [...relatedNotes, ...prev]);
                setTasks(prev => [...relatedTasks, ...prev]);
                setInterviews(prev => [...relatedInterviews, ...prev]);
                setCustodyTransfers(prev => [...relatedTransfers, ...prev]);
            }
        });
        setCases(prev => prev.filter(c => c.id !== caseId));
        setNotes(prev => prev.filter(note => note.caseId !== caseId));
        setTasks(prev => prev.filter(task => task.caseId !== caseId));
        setInterviews(prev => prev.filter(interview => interview.caseId !== caseId));
        setCustodyTransfers(prev => prev.filter(transfer => !evidenceIds.has(transfer.evidenceId)));
        setNotifications(prev => prev.filter(notification => !notification.link?.startsWith(`/cases/${caseId}`)));
        setFavoriteCaseIds(prev => prev.filter(id => id !== caseId));
        setFavoriteEvidenceIds(prev => prev.filter(id => !evidenceIds.has(id)));
        setRecentlyViewed(prev => prev.filter(record => record.id !== caseId && !evidenceIds.has(record.id)));
        setRecentCaseIds(prev => prev.filter(id => id !== caseId));
        if (selectedCaseId === caseId) {
            const remaining = cases.filter(c => c.id !== caseId);
            if (remaining.length > 0) {
                setSelectedCaseId(remaining[0].id);
            }
            else {
                setSelectedCaseId(null);
            }
        }
        addActivity('CASE_DELETED', `Case Dossier removed: ${target.title} (${caseId})`, caseId);
        showToast(`Case ${caseId} deleted. Click Undo to restore.`, 'warning');
        return true;
    }, [cases, selectedCaseId, notes, tasks, interviews, custodyTransfers, setUndoAction, addActivity, showToast, removePersistedRecord]);
    const archiveCase = useCallback((caseId) => {
        setCases(prev => prev.map(c => c.id === caseId ? { ...c, isArchived: true } : c));
        addActivity('CASE_UPDATED', `Case Dossier archived: ${caseId}`, caseId);
        showToast(`Case ${caseId} moved to archive.`, 'info');
    }, [addActivity, showToast]);
    const restoreCase = useCallback((caseId) => {
        setCases(prev => prev.map(c => c.id === caseId ? { ...c, isArchived: false } : c));
        addActivity('CASE_UPDATED', `Case Dossier restored from archive: ${caseId}`, caseId);
        showToast(`Case ${caseId} restored to active docket.`, 'success');
    }, [addActivity, showToast]);
    const resolveCase = useCallback(async (caseId, resolutionSummary, sendEmail = true, recipientEmail) => {
        const target = cases.find(c => c.id === caseId);
        if (!target) {
            return { success: false, message: 'Case not found' };
        }
        // 1. Update Case status and progress in local state
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                return {
                    ...c,
                    status: 'SOLVED',
                    resolutionSummary,
                    warrantData: {
                        ...c.warrantData,
                        probableCauseSummary: resolutionSummary
                    }
                };
            }
            return c;
        }));
        addActivity('WARRANT_ISSUED', `Case officially RESOLVED: ${target.title} (${caseId}).`, caseId);
        addNotification({
            title: 'Investigation Solved & Sealed',
            message: `Case ${caseId}: ${target.title} has officially been marked SOLVED.`,
            type: 'WARRANT',
            link: `/cases/${caseId}`
        });
        let emailSent = false;
        let emailStatusMessage = '';
        // 2. Dispatch real resolution email via dedicated server endpoint
        if (sendEmail) {
            try {
                const response = await fetch('/api/cases/send-resolution-email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        caseId,
                        caseTitle: target.title,
                        resolutionSummary,
                        resolvedBy: target.leadInvestigator || 'Lead Investigator',
                        recipientEmail: recipientEmail || undefined,
                        resolutionDate: new Date().toISOString().split('T')[0]
                    })
                });
                const data = await response.json();
                if (response.ok && data.success) {
                    emailSent = true;
                    emailStatusMessage = data.message || 'Resolution email successfully dispatched.';
                }
                else {
                    emailStatusMessage = data.error || 'Email service unconfigured. Case saved as solved locally.';
                }
            }
            catch (err) {
                emailStatusMessage = `Failed to contact resolution email service: ${err.message}`;
            }
        }
        showToast(`Case ${caseId} officially marked SOLVED!`, 'success');
        return {
            success: true,
            emailSent,
            message: emailStatusMessage || 'Case solved successfully.'
        };
    }, [cases, addActivity, addNotification, showToast]);
    // ===================== EVIDENCE CRUD =====================
    const addEvidence = useCallback(async (caseId, item) => {
        const validationErrors = validateForm('evidence', item, {
            cases,
            caseId,
            evidence: cases.flatMap(record => record.evidenceList || [])
        });
        if (Object.keys(validationErrors).length) {
            showToast(Object.values(validationErrors)[0], 'error');
            return null;
        }
        const codeNumber = Math.floor(100 + Math.random() * 900);
        const newId = item.id || `ev-${Date.now().toString(36)}-${codeNumber}`;
        const newItem = {
            ...item,
            id: newId,
            code: item.code || `EX-${codeNumber}`,
            status: 'COLLECTED',
            collectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            currentCustodian: item.currentCustodian || 'Det. Pulkit Gupta',
            storageLocation: item.storageLocation || 'Secure Evidence Locker B-14',
            reviewStatus: 'PENDING_REVIEW',
            custodyHistory: []
        };
        const savedEvidence = await persistRecord('evidence', { ...newItem, caseId });
        if (!savedEvidence) return null;
        Object.assign(newItem, savedEvidence);
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const updatedEvidence = [newItem, ...c.evidenceList];
                const updated = { ...c, evidenceList: updatedEvidence };
                updated.progress = calculateCaseProgress(updated);
                updated.evidenceCount = updatedEvidence.length;
                return updated;
            }
            return c;
        }));
        addActivity('EVIDENCE_COLLECTED', `New Exhibit added: ${newItem.title} (${newItem.code})`, caseId, newId);
        addNotification({
            title: 'New Exhibit Logged',
            message: `${newItem.code}: ${newItem.title} logged into locker for case ${caseId}.`,
            type: 'EVIDENCE',
            link: `/cases/${caseId}/evidence`
        });
        showToast(`Evidence ${newItem.code} logged to locker!`, 'success');
        return newItem;
    }, [cases, calculateCaseProgress, addActivity, addNotification, showToast, persistRecord]);
    const updateEvidence = useCallback(async (caseId, item) => {
        const savedEvidence = await persistRecord('evidence', { ...item, caseId }, item.id);
        if (!savedEvidence) return false;
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const updatedList = c.evidenceList.map(e => (e.id === item.id ? savedEvidence : e));
                const updated = { ...c, evidenceList: updatedList };
                updated.progress = calculateCaseProgress(updated);
                return updated;
            }
            return c;
        }));
        addActivity('CASE_UPDATED', `Evidence exhibit updated: ${item.title} (${item.code})`, caseId, item.id);
        showToast(`Exhibit ${item.code} updated`, 'info');
        return true;
    }, [calculateCaseProgress, addActivity, showToast, persistRecord]);
    const deleteEvidence = useCallback(async (caseId, evidenceId) => {
        if (!await removePersistedRecord('evidence', evidenceId)) return false;
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const updatedList = c.evidenceList.filter(e => e.id !== evidenceId);
                const boardNodes = c.boardNodes.filter(node => node.refId !== evidenceId);
                const removedNodeIds = new Set(c.boardNodes.filter(node => node.refId === evidenceId).map(node => node.id));
                const updated = {
                    ...c,
                    evidenceList: updatedList,
                    suspects: c.suspects.map(suspect => ({
                        ...suspect,
                        evidenceLinks: (suspect.evidenceLinks || []).filter(id => id !== evidenceId),
                        linkedEvidence: (suspect.linkedEvidence || []).filter(id => id !== evidenceId)
                    })),
                    boardNodes,
                    boardConnections: c.boardConnections.filter(connection => !removedNodeIds.has(connection.fromId || connection.fromNodeId || '') && !removedNodeIds.has(connection.toId || connection.toNodeId || ''))
                };
                updated.progress = calculateCaseProgress(updated);
                updated.evidenceCount = updatedList.length;
                return updated;
            }
            return c;
        }));
        setNotes(prev => prev.map(note => note.caseId !== caseId ? note : {
            ...note,
            associatedEvidenceIds: (note.associatedEvidenceIds || []).filter(id => id !== evidenceId)
        }));
        setCustodyTransfers(prev => prev.filter(transfer => transfer.evidenceId !== evidenceId));
        setFavoriteEvidenceIds(prev => prev.filter(id => id !== evidenceId));
        setRecentlyViewed(prev => prev.filter(record => record.id !== evidenceId));
        addActivity('CASE_UPDATED', `Evidence exhibit removed: ${evidenceId}`, caseId, evidenceId);
        showToast('Evidence exhibit deleted from locker', 'warning');
        return true;
    }, [calculateCaseProgress, addActivity, showToast, removePersistedRecord]);
    const collectEvidence = useCallback((evidenceIdOrCode) => {
        updateSelectedCase(prev => {
            const updatedList = prev.evidenceList.map(e => {
                if (e.id === evidenceIdOrCode || e.code === evidenceIdOrCode) {
                    return {
                        ...e,
                        status: 'COLLECTED',
                        reviewStatus: 'PENDING_REVIEW',
                        collectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    };
                }
                return e;
            });
            return { ...prev, evidenceList: updatedList };
        });
        addActivity('EVIDENCE_COLLECTED', `Exhibit ${evidenceIdOrCode} transferred to evidence locker.`, selectedCaseId || undefined);
        showToast(`Exhibit logged and transferred to Evidence Locker`, 'success');
    }, [updateSelectedCase, addActivity, selectedCaseId, showToast]);
    const verifyEvidence = useCallback((caseId, evidenceId) => {
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const updatedList = c.evidenceList.map(e => {
                    if (e.id === evidenceId) {
                        return { ...e, reviewStatus: 'REVIEWED' };
                    }
                    return e;
                });
                const updated = { ...c, evidenceList: updatedList };
                updated.progress = calculateCaseProgress(updated);
                return updated;
            }
            return c;
        }));
        addActivity('CASE_UPDATED', `Evidence documentation review marked complete for ${evidenceId}.`, caseId, evidenceId);
        showToast('Evidence documentation review marked complete', 'success');
    }, [calculateCaseProgress, addActivity, showToast]);
    const toggleEvidenceReviewStatus = useCallback((caseId, evidenceId) => {
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const updatedList = c.evidenceList.map(e => {
                    if (e.id === evidenceId) {
                        const nextStatus = e.reviewStatus === 'REVIEWED' ? 'PENDING_REVIEW' : 'REVIEWED';
                        return { ...e, reviewStatus: nextStatus };
                    }
                    return e;
                });
                const updated = { ...c, evidenceList: updatedList };
                updated.progress = calculateCaseProgress(updated);
                return updated;
            }
            return c;
        }));
        addActivity('CASE_UPDATED', `Evidence review status changed for ${evidenceId}.`, caseId, evidenceId);
        showToast('Evidence review status updated', 'info');
    }, [calculateCaseProgress, addActivity, showToast]);
    const inspectHotspot = useCallback((hotspotId) => {
        updateSelectedCase(prev => {
            const hotspots = prev.crimeScene.hotspots.map(h => (h.id === hotspotId ? { ...h, inspected: true } : h));
            return { ...prev, crimeScene: { ...prev.crimeScene, hotspots } };
        });
    }, [updateSelectedCase]);
    const collectHotspot = useCallback((hotspotId) => {
        updateSelectedCase(prev => {
            let targetName = 'Exhibit';
            const hotspots = prev.crimeScene.hotspots.map(h => {
                if (h.id === hotspotId) {
                    targetName = h.name;
                    return { ...h, collected: true, inspected: true };
                }
                return h;
            });
            const existingEvidence = prev.evidenceList.find(e => e.id === hotspotId);
            let updatedEvidence = prev.evidenceList;
            if (!existingEvidence) {
                const hs = prev.crimeScene.hotspots.find(h => h.id === hotspotId);
                if (hs) {
                    const newEv = {
                        id: hs.id,
                        code: `EX-${Math.floor(100 + Math.random() * 900)}`,
                        title: hs.name,
                        category: hs.type,
                        importance: hs.importance,
                        locationFound: prev.crimeScene.name,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        description: hs.description,
                        forensicNotes: hs.details,
                        status: 'COLLECTED',
                        tags: [hs.type, 'CRIME-SCENE'],
                        currentCustodian: 'Det. Pulkit Gupta',
                        storageLocation: 'Secure Evidence Locker B-14',
                        reviewStatus: 'PENDING_REVIEW',
                        collectedAt: hs.discoveredAt || 'Just now',
                        custodyHistory: []
                    };
                    updatedEvidence = [newEv, ...prev.evidenceList];
                }
            }
            else {
                updatedEvidence = prev.evidenceList.map(e => e.id === hotspotId ? { ...e, status: 'COLLECTED' } : e);
            }
            addActivity('EVIDENCE_COLLECTED', `Collected hotspot artifact: ${targetName}`, prev.id, hotspotId);
            return {
                ...prev,
                crimeScene: { ...prev.crimeScene, hotspots },
                evidenceList: updatedEvidence
            };
        });
        showToast('Hotspot collected and added to Evidence Locker', 'success');
    }, [updateSelectedCase, addActivity, showToast]);
    const updateEvidenceNote = useCallback((evidenceId, note) => {
        updateSelectedCase(prev => ({
            ...prev,
            evidenceList: prev.evidenceList.map(e => (e.id === evidenceId ? { ...e, userNotes: note } : e))
        }));
    }, [updateSelectedCase]);
    const markEvidenceExamined = useCallback((evidenceId) => {
        updateSelectedCase(prev => ({
            ...prev,
            evidenceList: prev.evidenceList.map(e => e.id === evidenceId
                ? {
                    ...e,
                    status: e.status === 'UNINSPECTED' ? 'INSPECTED' : e.status
                }
                : e)
        }));
    }, [updateSelectedCase]);
    // Custody Transfers
    const addCustodyTransfer = useCallback(async (transfer) => {
        const newTransfer = {
            ...transfer,
            id: `tr-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`
        };
        const savedTransfer = await persistRecord('custodyTransfers', { ...newTransfer, transferredByUserId: user?.id || newTransfer.transferredByUserId });
        if (!savedTransfer) return null;
        Object.assign(newTransfer, savedTransfer);
        setCustodyTransfers(prev => [newTransfer, ...prev]);
        // Also update current custodian in the evidence item
        setCases(prev => prev.map(c => ({
            ...c,
            evidenceList: c.evidenceList.map(e => {
                if (e.id === transfer.evidenceId) {
                    return {
                        ...e,
                        currentCustodian: transfer.receivedBy,
                        storageLocation: transfer.storageLocation,
                        custodyHistory: [newTransfer, ...(e.custodyHistory || [])]
                    };
                }
                return e;
            })
        })));
        addActivity('EVIDENCE_VERIFIED', `Chain of custody recorded for Exhibit ${transfer.evidenceId}: Transferred to ${transfer.receivedBy}`);
        showToast(`Chain of Custody updated for exhibit`, 'success');
        return newTransfer;
    }, [addActivity, showToast, persistRecord, user]);
    const getEvidenceCustody = useCallback((evidenceId) => {
        return custodyTransfers.filter(tr => tr.evidenceId === evidenceId);
    }, [custodyTransfers]);
    // ===================== TIMELINE CRUD =====================
    const reorderTimeline = useCallback((fromIndex, toIndex) => {
        updateSelectedCase(prev => {
            const result = Array.from(prev.timeline);
            const [removed] = result.splice(fromIndex, 1);
            result.splice(toIndex, 0, removed);
            return { ...prev, timeline: result };
        });
    }, [updateSelectedCase]);
    const addTimelineEvent = useCallback((event) => {
        const newId = `tl-${Date.now().toString(36)}`;
        const newEvent = { ...event, id: newId };
        updateSelectedCase(prev => {
            const nextTimeline = [...prev.timeline, newEvent];
            const sorted = nextTimeline.sort((a, b) => {
                const left = String(a.time || '').trim();
                const right = String(b.time || '').trim();
                if (!left && right) return 1;
                if (left && !right) return -1;
                return left.localeCompare(right);
            });
            return { ...prev, timeline: sorted };
        });
        addActivity('TIMELINE_ADDED', `Timeline Event documented: ${event.title}`, selectedCaseId || undefined);
        showToast(`Event "${event.title}" added to investigation timeline`, 'success');
    }, [updateSelectedCase, addActivity, selectedCaseId, showToast]);
    const updateTimelineEvent = useCallback((caseId, event) => {
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                return {
                    ...c,
                    timeline: c.timeline.map(t => (t.id === event.id ? event : t))
                };
            }
            return c;
        }));
        showToast('Timeline event updated', 'info');
    }, [showToast]);
    const toggleTimelineFlag = useCallback((eventId) => {
        updateSelectedCase(prev => ({
            ...prev,
            timeline: prev.timeline.map(t => t.id === eventId
                ? {
                    ...t,
                    flagged: !t.flagged,
                    flaggedInconsistency: !t.flaggedInconsistency
                }
                : t)
        }));
    }, [updateSelectedCase]);
    const deleteTimelineEvent = useCallback((eventId) => {
        updateSelectedCase(prev => ({
            ...prev,
            timeline: prev.timeline.filter(t => t.id !== eventId)
        }));
        showToast('Timeline event deleted', 'warning');
    }, [updateSelectedCase, showToast]);
    // ===================== SUSPECT CRUD =====================
    const addSuspect = useCallback(async (caseId, suspect) => {
        const validationErrors = validateForm('suspect', suspect, { cases, caseId });
        if (Object.keys(validationErrors).length) {
            showToast(Object.values(validationErrors)[0], 'error');
            return null;
        }
        const newId = suspect.id || `susp-${Date.now().toString(36)}`;
        const newSuspect = {
            ...suspect,
            id: newId,
            threatScore: suspect.threatScore ?? suspect.riskScore ?? 45,
            riskScore: suspect.riskScore ?? suspect.threatScore ?? 45,
            riskLevel: suspect.riskLevel || 'MEDIUM',
            status: suspect.status || 'PERSON OF INTEREST'
        };
        const savedSuspect = await persistRecord('suspects', { ...newSuspect, caseId });
        if (!savedSuspect) return null;
        Object.assign(newSuspect, savedSuspect);
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const updatedSuspects = [newSuspect, ...c.suspects];
                const updated = { ...c, suspects: updatedSuspects, suspectCount: updatedSuspects.length };
                updated.progress = calculateCaseProgress(updated);
                return updated;
            }
            return c;
        }));
        addActivity('SUSPECT_UPDATED', `Suspect dossier added: ${newSuspect.name}`, caseId, newId);
        showToast(`Suspect profile "${newSuspect.name}" added to matrix`, 'success');
        return newSuspect;
    }, [cases, calculateCaseProgress, addActivity, showToast, persistRecord]);
    const updateSuspect = useCallback(async (caseId, suspect) => {
        const savedSuspect = await persistRecord('suspects', { ...suspect, caseId }, suspect.id);
        if (!savedSuspect) return false;
        setCases(prev => prev.map(c => {
            if (c.suspects.some(item => item.id === suspect.id)) {
                return {
                    ...c,
                    suspects: c.suspects.map(s => (s.id === suspect.id ? savedSuspect : s))
                };
            }
            return c;
        }));
        addActivity('SUSPECT_UPDATED', `Suspect dossier updated: ${suspect.name}`, caseId, suspect.id);
        showToast(`Suspect dossier updated: ${suspect.name}`, 'info');
        return true;
    }, [addActivity, showToast, persistRecord]);
    const deleteSuspect = useCallback(async (caseId, suspectId) => {
        if (!await removePersistedRecord('suspects', suspectId)) return false;
        setCases(prev => prev.map(c => {
            if (c.suspects.some(item => item.id === suspectId)) {
                const updatedSuspects = c.suspects.filter(s => s.id !== suspectId);
                const boardNodes = c.boardNodes.filter(node => node.refId !== suspectId);
                const removedNodeIds = new Set(c.boardNodes.filter(node => node.refId === suspectId).map(node => node.id));
                return {
                    ...c,
                    suspects: updatedSuspects,
                    suspectCount: updatedSuspects.length,
                    boardNodes,
                    boardConnections: c.boardConnections.filter(connection => !removedNodeIds.has(connection.fromId || connection.fromNodeId || '') && !removedNodeIds.has(connection.toId || connection.toNodeId || '')),
                    warrantData: c.warrantData.eligibleSuspectId === suspectId || c.warrantData.primeSuspectId === suspectId
                        ? { ...c.warrantData, eligibleSuspectId: undefined, primeSuspectId: undefined }
                        : c.warrantData
                };
            }
            return c;
        }));
        setNotes(prev => prev.map(note => note.caseId !== caseId ? note : {
            ...note,
            associatedSuspectIds: (note.associatedSuspectIds || []).filter(id => id !== suspectId)
        }));
        setRecentlyViewed(prev => prev.filter(record => record.id !== suspectId));
        addActivity('SUSPECT_UPDATED', `Suspect record removed: ${suspectId}`, caseId, suspectId);
        showToast('Suspect dossier removed from matrix', 'warning');
        return true;
    }, [addActivity, showToast, removePersistedRecord]);
    const updateSuspectAlibiStatus = useCallback((suspectId, status) => {
        updateSelectedCase(prev => ({
            ...prev,
            suspects: prev.suspects.map(s => (s.id === suspectId ? { ...s, alibiStatus: status } : s))
        }));
        addActivity('SUSPECT_UPDATED', `Alibi status for suspect updated to ${status}.`, selectedCaseId || undefined, suspectId);
        showToast(`Alibi status set to ${status}`, 'info');
    }, [updateSelectedCase, addActivity, selectedCaseId, showToast]);
    const updateSuspectNotes = useCallback((suspectId, notes) => {
        updateSelectedCase(prev => ({
            ...prev,
            suspects: prev.suspects.map(s => s.id === suspectId
                ? {
                    ...s,
                    notes,
                    interrogationNotes: notes
                }
                : s)
        }));
    }, [updateSelectedCase]);
    const updateSuspectStatus = useCallback((suspectId, status) => {
        updateSelectedCase(prev => ({
            ...prev,
            suspects: prev.suspects.map(s => (s.id === suspectId ? { ...s, status } : s))
        }));
        showToast(`Suspect status updated to ${status}`, 'info');
    }, [updateSelectedCase, showToast]);
    const setPrimeSuspect = useCallback((suspectId) => {
        updateSelectedCase(prev => {
            const suspects = prev.suspects.map(s => ({
                ...s,
                status: s.id === suspectId ? 'PRIME SUSPECT' : s.status === 'PRIME SUSPECT' ? 'SUSPECT' : s.status
            }));
            return {
                ...prev,
                suspects,
                warrantData: {
                    ...prev.warrantData,
                    primeSuspectId: suspectId,
                    eligibleSuspectId: suspectId
                }
            };
        });
        addActivity('SUSPECT_UPDATED', `Designated Prime Suspect for judicial indictment.`, selectedCaseId || undefined, suspectId);
        showToast(`Prime suspect designated for warrant processing`, 'warning');
    }, [updateSelectedCase, addActivity, selectedCaseId, showToast]);
    // ===================== WITNESS CRUD & INTERVIEWS =====================
    const addWitness = useCallback(async (caseId, witness) => {
        const validationErrors = validateForm('witness', witness, { cases, caseId });
        if (Object.keys(validationErrors).length) {
            showToast(Object.values(validationErrors)[0], 'error');
            return null;
        }
        const newId = witness.id || `wit-${Date.now().toString(36)}`;
        const newWitness = {
            ...witness,
            id: newId,
            credibilityScore: witness.credibilityScore ?? witness.credibility ?? 70,
            credibility: witness.credibility ?? witness.credibilityScore ?? 70,
            verificationStatus: witness.verificationStatus || 'UNVERIFIED',
            interviewHistory: witness.interviewHistory || []
        };
        const savedWitness = await persistRecord('witnesses', { ...newWitness, caseId });
        if (!savedWitness) return null;
        Object.assign(newWitness, savedWitness);
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const updatedWitnesses = [newWitness, ...c.witnesses];
                const updated = { ...c, witnesses: updatedWitnesses, witnessCount: updatedWitnesses.length };
                updated.progress = calculateCaseProgress(updated);
                return updated;
            }
            return c;
        }));
        addActivity('CASE_UPDATED', `Witness deposition recorded: ${newWitness.name}`, caseId, newId);
        showToast(`Witness "${newWitness.name}" added to dossier`, 'success');
        return newWitness;
    }, [cases, calculateCaseProgress, addActivity, showToast, persistRecord]);
    const updateWitness = useCallback(async (caseId, witness) => {
        const savedWitness = await persistRecord('witnesses', { ...witness, caseId }, witness.id);
        if (!savedWitness) return false;
        setCases(prev => prev.map(c => {
            if (c.witnesses.some(item => item.id === witness.id)) {
                return {
                    ...c,
                    witnesses: c.witnesses.map(w => (w.id === witness.id ? savedWitness : w))
                };
            }
            return c;
        }));
        addActivity('CASE_UPDATED', `Witness record updated: ${witness.name}`, caseId, witness.id);
        showToast(`Witness record updated: ${witness.name}`, 'info');
        return true;
    }, [addActivity, showToast, persistRecord]);
    const deleteWitness = useCallback(async (caseId, witnessId) => {
        if (!await removePersistedRecord('witnesses', witnessId)) return false;
        const witnessInterviews = interviews.filter(interview => interview.caseId === caseId && interview.witnessId === witnessId);
        setCases(prev => prev.map(c => {
            if (c.witnesses.some(item => item.id === witnessId)) {
                const updatedWitnesses = c.witnesses.filter(w => w.id !== witnessId);
                const removedNodeIds = new Set(c.boardNodes.filter(node => node.refId === witnessId).map(node => node.id));
                return {
                    ...c,
                    witnesses: updatedWitnesses,
                    witnessCount: updatedWitnesses.length,
                    boardNodes: c.boardNodes.filter(node => node.refId !== witnessId),
                    boardConnections: c.boardConnections.filter(connection => !removedNodeIds.has(connection.fromId || connection.fromNodeId || '') && !removedNodeIds.has(connection.toId || connection.toNodeId || '')),
                    timeline: c.timeline.filter(event => !witnessInterviews.some(interview => event.id === `tl-${interview.id}`))
                };
            }
            return c;
        }));
        setInterviews(prev => prev.filter(interview => !(interview.caseId === caseId && interview.witnessId === witnessId)));
        setRecentlyViewed(prev => prev.filter(record => record.id !== witnessId));
        addActivity('CASE_UPDATED', `Witness record removed: ${witnessId}`, caseId, witnessId);
        showToast('Witness record deleted', 'warning');
        return true;
    }, [interviews, addActivity, showToast, removePersistedRecord]);
    const interviewWitness = useCallback((witnessId, question) => {
        const defaultResponse = 'No response recorded. Enter the witness\'s actual response after the interview.';
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        updateSelectedCase(prev => ({
            ...prev,
            witnesses: prev.witnesses.map(w => {
                if (w.id === witnessId) {
                    const interviewHistory = w.interviewHistory || [];
                    return {
                        ...w,
                        interviewHistory: [...interviewHistory, { question, response: defaultResponse, timestamp: time }]
                    };
                }
                return w;
            })
        }));
        return defaultResponse;
    }, [updateSelectedCase]);
    const updateWitnessVerification = useCallback((witnessId, status) => {
        updateSelectedCase(prev => ({
            ...prev,
            witnesses: prev.witnesses.map(w => (w.id === witnessId ? { ...w, verificationStatus: status } : w))
        }));
        showToast(`Witness verification set to ${status}`, 'info');
    }, [updateSelectedCase, showToast]);
    const verifyWitness = useCallback((witnessId) => updateWitnessVerification(witnessId, 'VERIFIED'), [updateWitnessVerification]);
    const flagWitness = useCallback((witnessId) => updateWitnessVerification(witnessId, 'FLAGGED'), [updateWitnessVerification]);
    const addWitnessNote = useCallback((witnessId, note) => {
        updateSelectedCase(prev => ({
            ...prev,
            witnesses: prev.witnesses.map(w => (w.id === witnessId ? { ...w, notes: note } : w))
        }));
    }, [updateSelectedCase]);
    // Witness Interview Records
    const addInterview = useCallback((interview) => {
        const newInterview = {
            ...interview,
            id: `int-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`
        };
        setInterviews(prev => [newInterview, ...prev]);
        const recordedResponse = newInterview.audioTranscript || newInterview.notes || newInterview.keyFindings.join('; ') || 'Interview record created; transcript not provided.';
        setCases(prev => prev.map(c => c.id !== newInterview.caseId ? c : {
            ...c,
            witnesses: c.witnesses.map(w => w.id !== newInterview.witnessId ? w : {
                ...w,
                interviewStatus: 'COMPLETED',
                nextInterviewDate: undefined,
                interviewHistory: [...(w.interviewHistory || []), {
                        ...newInterview,
                        interviewId: newInterview.id,
                        question: 'Recorded interview',
                        response: recordedResponse,
                        timestamp: newInterview.interviewDate
                    }]
            }),
            timeline: [...c.timeline, {
                    id: `tl-${newInterview.id}`,
                    time: newInterview.interviewDate,
                    date: newInterview.interviewDate,
                    title: `Witness interview recorded: ${newInterview.witnessName}`,
                    description: newInterview.notes || newInterview.keyFindings.join('; ') || 'Interview record added.',
                    source: 'WITNESS',
                    type: 'INTERVIEW',
                    verified: false
                }]
        }));
        addActivity('CASE_UPDATED', `Formal witness deposition logged with ${interview.witnessName}`, interview.caseId);
        showToast(`Interview record saved for ${interview.witnessName}`, 'success');
        return newInterview;
    }, [addActivity, showToast]);
    const updateInterview = useCallback((interview) => {
        setInterviews(prev => prev.map(i => i.id === interview.id ? interview : i));
        const recordedResponse = interview.audioTranscript || interview.notes || interview.keyFindings.join('; ') || 'Interview record created; transcript not provided.';
        setCases(prev => prev.map(c => c.id !== interview.caseId ? c : {
            ...c,
            witnesses: c.witnesses.map(w => w.id !== interview.witnessId ? w : {
                ...w,
                interviewStatus: 'COMPLETED',
                nextInterviewDate: undefined,
                interviewHistory: (w.interviewHistory || []).map(entry => entry.interviewId === interview.id || entry.id === interview.id ? {
                    ...entry,
                    ...interview,
                    id: interview.id,
                    interviewId: interview.id,
                    response: recordedResponse,
                    timestamp: interview.interviewDate
                } : entry)
            }),
            timeline: c.timeline.map(event => event.id === `tl-${interview.id}` ? {
                ...event,
                time: interview.interviewDate,
                date: interview.interviewDate,
                description: interview.notes || interview.keyFindings.join('; ') || 'Interview record updated.'
            } : event)
        }));
        addActivity('CASE_UPDATED', `Witness interview updated: ${interview.witnessName}`, interview.caseId, interview.id);
        showToast('Interview transcript updated', 'info');
    }, [addActivity, showToast]);
    const deleteInterview = useCallback((interviewId) => {
        const target = interviews.find(interview => interview.id === interviewId);
        setInterviews(prev => prev.filter(i => i.id !== interviewId));
        if (target)
            setCases(prev => prev.map(c => c.id !== target.caseId ? c : {
                ...c,
                witnesses: c.witnesses.map(w => w.id !== target.witnessId ? w : {
                    ...w,
                    interviewStatus: 'NOT_SCHEDULED',
                    interviewHistory: (w.interviewHistory || []).filter(entry => entry.interviewId !== interviewId)
                }),
                timeline: c.timeline.filter(event => event.id !== `tl-${interviewId}`)
            }));
        if (target)
            addActivity('CASE_UPDATED', `Witness interview removed: ${target.witnessName}`, target.caseId, interviewId);
        showToast('Interview record removed', 'warning');
    }, [interviews, addActivity, showToast]);
    const getCaseInterviews = useCallback((caseId) => {
        const targetCaseId = caseId || selectedCaseId;
        return targetCaseId ? interviews.filter(i => i.caseId === targetCaseId) : interviews;
    }, [selectedCaseId, interviews]);
    // ===================== NOTES CRUD =====================
    const addNote = useCallback(async (noteData) => {
        const validationErrors = validateForm('note', noteData, { cases });
        if (Object.keys(validationErrors).length) {
            showToast(Object.values(validationErrors)[0], 'error');
            return null;
        }
        const nowIso = new Date().toISOString();
        const newNote = {
            ...noteData,
            id: `note-${Date.now().toString(36)}`,
            createdAt: nowIso,
            updatedAt: nowIso
        };
        const savedNote = await persistRecord('notes', { ...newNote, authorUserId: user?.id });
        if (!savedNote) return null;
        Object.assign(newNote, savedNote);
        setNotes(prev => [newNote, ...prev]);
        addActivity('NOTE_ADDED', `Field Note documented: "${newNote.title}"`, newNote.caseId, newNote.id);
        showToast(`Note "${newNote.title}" saved`, 'success');
        return newNote;
    }, [cases, addActivity, showToast, persistRecord, user]);
    const updateNote = useCallback(async (note) => {
        const updated = { ...note, updatedAt: new Date().toISOString() };
        const savedNote = await persistRecord('notes', updated, note.id);
        if (!savedNote) return false;
        setNotes(prev => prev.map(n => (n.id === note.id ? savedNote : n)));
        addActivity('NOTE_UPDATED', `Field Note updated: "${note.title}"`, note.caseId, note.id);
        showToast('Investigation note saved', 'info');
        return true;
    }, [addActivity, showToast, persistRecord]);
    const deleteNote = useCallback(async (noteId) => {
        const noteToDelete = notes.find(n => n.id === noteId);
        if (!await removePersistedRecord('notes', noteId)) return false;
        if (noteToDelete) {
            setUndoAction({
                id: `undo-note-${Date.now()}`,
                description: `Delete note "${noteToDelete.title}"`,
                undo: () => {
                    setNotes(prev => [noteToDelete, ...prev]);
                }
            });
        }
        setNotes(prev => prev.filter(n => n.id !== noteId));
        showToast('Note deleted. Click Undo to restore.', 'warning');
        return true;
    }, [notes, setUndoAction, showToast, removePersistedRecord]);
    const getCaseNotes = useCallback((caseId) => {
        const targetCaseId = caseId || selectedCaseId;
        return targetCaseId ? notes.filter(n => n.caseId === targetCaseId) : notes;
    }, [selectedCaseId, notes]);
    // ===================== TASKS CRUD =====================
    const addTask = useCallback(async (taskData) => {
        const validationErrors = validateForm('task', taskData, { cases });
        if (Object.keys(validationErrors).length) {
            showToast(Object.values(validationErrors)[0], 'error');
            return null;
        }
        const newTask = {
            ...taskData,
            id: `task-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
            createdDate: new Date().toISOString().split('T')[0]
        };
        const savedTask = await persistRecord('tasks', { ...newTask, assignedToUserId: user?.id || newTask.assignedToUserId });
        if (!savedTask) return null;
        Object.assign(newTask, savedTask);
        setTasks(prev => [newTask, ...prev]);
        addActivity('CASE_UPDATED', `New investigation task assigned: "${newTask.title}"`, newTask.caseId);
        addNotification({
            title: 'New Task Assigned',
            message: `Task "${newTask.title}" assigned to ${newTask.assignedTo || 'Investigator'}.`,
            type: 'TASK',
            link: '/tasks'
        });
        showToast(`Task "${newTask.title}" added to board`, 'success');
        return newTask;
    }, [cases, addActivity, addNotification, showToast, persistRecord, user]);
    const updateTask = useCallback(async (task) => {
        const savedTask = await persistRecord('tasks', task, task.id);
        if (!savedTask) return false;
        setTasks(prev => prev.map(t => t.id === task.id ? savedTask : t));
        addActivity('CASE_UPDATED', `Investigation task updated: ${task.title}`, task.caseId, task.id);
        showToast(`Task "${task.title}" updated`, 'info');
        return true;
    }, [addActivity, showToast, persistRecord]);
    const deleteTask = useCallback(async (taskId) => {
        const taskToDelete = tasks.find(t => t.id === taskId);
        if (!await removePersistedRecord('tasks', taskId)) return false;
        if (taskToDelete) {
            setUndoAction({
                id: `undo-task-${Date.now()}`,
                description: `Delete task "${taskToDelete.title}"`,
                undo: () => setTasks(prev => [taskToDelete, ...prev])
            });
        }
        setTasks(prev => prev.filter(t => t.id !== taskId));
        if (taskToDelete)
            addActivity('CASE_UPDATED', `Investigation task removed: ${taskToDelete.title}`, taskToDelete.caseId, taskToDelete.id);
        showToast('Task removed from board. Click Undo to restore.', 'warning');
        return true;
    }, [tasks, setUndoAction, addActivity, showToast, removePersistedRecord]);
    const updateTaskStatus = useCallback(async (taskId, status) => {
        const target = tasks.find(t => t.id === taskId);
        const savedTask = target ? await persistRecord('tasks', { ...target, status }, taskId) : null;
        if (target && !savedTask) return false;
        if (target) {
            const prevStatus = target.status;
            setUndoAction({
                id: `undo-status-${Date.now()}`,
                description: `Change task status back to ${prevStatus}`,
                undo: () => setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: prevStatus } : t))
            });
        }
        setTasks(prev => prev.map(t => t.id === taskId ? (savedTask || { ...t, status }) : t));
        if (target)
            addActivity('CASE_UPDATED', `Task status updated: ${target.title} → ${status}`, target.caseId, target.id);
        if (status === 'COMPLETED') {
            showToast('Task marked as COMPLETED!', 'success');
        }
        return true;
    }, [tasks, setUndoAction, addActivity, showToast, persistRecord]);
    const getCaseTasks = useCallback((caseId) => {
        const targetCaseId = caseId || selectedCaseId;
        return targetCaseId ? tasks.filter(t => t.caseId === targetCaseId) : tasks;
    }, [selectedCaseId, tasks]);
    // ===================== CHECKLIST =====================
    const toggleChecklistItem = useCallback((caseId, itemId) => {
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const currentList = c.checklist || [];
                const updatedChecklist = currentList.map(item => item.id === itemId ? { ...item, completed: !item.completed } : item);
                const updated = { ...c, checklist: updatedChecklist };
                updated.progress = calculateCaseProgress(updated);
                return updated;
            }
            return c;
        }));
        addActivity('CASE_UPDATED', `Case checklist milestone updated: ${itemId}`, caseId, itemId);
        showToast('Checklist item updated', 'info');
    }, [calculateCaseProgress, addActivity, showToast]);
    const addChecklistItem = useCallback((caseId, label, category = 'PROCEDURAL', required = false) => {
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const currentList = c.checklist || [];
                const newItem = {
                    id: `chk-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
                    label,
                    completed: false,
                    category,
                    required
                };
                const updatedChecklist = [...currentList, newItem];
                const updated = { ...c, checklist: updatedChecklist };
                updated.progress = calculateCaseProgress(updated);
                return updated;
            }
            return c;
        }));
        addActivity('CASE_UPDATED', `Case checklist milestone added: ${label}`, caseId);
        showToast(`Checklist item added to case`, 'success');
    }, [calculateCaseProgress, addActivity, showToast]);
    const getCaseChecklist = useCallback((caseId) => {
        const targetCase = cases.find(c => c.id === (caseId || selectedCaseId));
        return targetCase?.checklist || [];
    }, [cases, selectedCaseId]);
    // ===================== ACTIVITIES =====================
    const getCaseActivities = useCallback((caseId) => {
        const targetCaseId = caseId || selectedCaseId;
        return targetCaseId ? activities.filter(a => a.caseId === targetCaseId) : activities;
    }, [selectedCaseId, activities]);
    // ===================== BOARD & CCTV =====================
    const addBoardNode = useCallback((node) => {
        const newId = `node-${Date.now().toString(36)}`;
        updateSelectedCase(prev => ({
            ...prev,
            boardNodes: [...prev.boardNodes, { ...node, id: newId }]
        }));
        addActivity('NOTE_ADDED', `Detective blackboard item added: ${node.title}`, selectedCaseId || undefined, newId);
    }, [updateSelectedCase, addActivity, selectedCaseId]);
    const updateBoardNode = useCallback((id, changes) => {
        updateSelectedCase(prev => ({
            ...prev,
            boardNodes: prev.boardNodes.map(node => node.id === id ? { ...node, ...changes } : node)
        }));
        addActivity('NOTE_UPDATED', `Detective blackboard item updated: ${changes.title || id}`, selectedCaseId || undefined, id);
    }, [updateSelectedCase, addActivity, selectedCaseId]);
    const updateBoardNodePos = useCallback((id, x, y) => {
        updateSelectedCase(prev => ({
            ...prev,
            boardNodes: prev.boardNodes.map(n => (n.id === id ? { ...n, x, y } : n))
        }));
    }, [updateSelectedCase]);
    const deleteBoardNode = useCallback((id) => {
        updateSelectedCase(prev => ({
            ...prev,
            boardNodes: prev.boardNodes.filter(n => n.id !== id),
            boardConnections: prev.boardConnections.filter(c => c.fromId !== id && c.toId !== id)
        }));
    }, [updateSelectedCase]);
    const addBoardConnection = useCallback((connection) => {
        const newId = `conn-${Date.now().toString(36)}`;
        updateSelectedCase(prev => ({
            ...prev,
            boardConnections: [...prev.boardConnections, { ...connection, id: newId }]
        }));
    }, [updateSelectedCase]);
    const deleteBoardConnection = useCallback((id) => {
        updateSelectedCase(prev => ({
            ...prev,
            boardConnections: prev.boardConnections.filter(c => c.id !== id)
        }));
    }, [updateSelectedCase]);
    const addCCTVFeed = useCallback((caseId, feed) => {
        const id = `cam-${Date.now().toString(36)}`;
        setCases(prev => prev.map(item => item.id === caseId ? { ...item, cctvFeeds: [...item.cctvFeeds, { ...feed, id }] } : item));
        addActivity('NOTE_ADDED', `CCTV camera configured: ${feed.cameraName || feed.camCode || id}`, caseId, id);
        return id;
    }, [addActivity]);
    const updateCCTVFeed = useCallback((caseId, feedId, changes) => {
        setCases(prev => prev.map(item => item.id !== caseId ? item : { ...item, cctvFeeds: item.cctvFeeds.map(feed => feed.id === feedId ? { ...feed, ...changes } : feed) }));
        addActivity('NOTE_UPDATED', `CCTV camera updated: ${feedId}`, caseId, feedId);
    }, [addActivity]);
    const deleteCCTVFeed = useCallback((caseId, feedId) => {
        setCases(prev => prev.map(item => item.id !== caseId ? item : { ...item, cctvFeeds: item.cctvFeeds.filter(feed => feed.id !== feedId) }));
        addActivity('NOTE_UPDATED', `CCTV camera removed: ${feedId}`, caseId, feedId);
    }, [addActivity]);
    const captureCCTVClue = useCallback((camId) => {
        updateSelectedCase(prev => ({
            ...prev,
            cctvFeeds: prev.cctvFeeds.map(f => (f.id === camId ? { ...f, clueCaptured: true } : f))
        }));
        addActivity('EVIDENCE_COLLECTED', `Flagged critical CCTV forensic anomaly from feed ${camId}.`, selectedCaseId || undefined);
        showToast(`Forensic snapshot captured from camera ${camId}`, 'success');
    }, [updateSelectedCase, addActivity, selectedCaseId, showToast]);
    // ===================== WARRANT =====================
    const issueArrestWarrant = useCallback((suspectId, probableCauseSummary) => {
        if (!selectedCase) {
            return { success: false, message: 'No active case selected.' };
        }
        const suspect = selectedCase.suspects.find(s => s.id === suspectId);
        if (!suspect) {
            return { success: false, message: 'Selected suspect dossier not found.' };
        }
        const warrantNum = `WAR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const nowIso = new Date().toISOString();
        updateSelectedCase(prev => ({
            ...prev,
            status: 'SOLVED',
            warrantData: {
                ...prev.warrantData,
                eligibleSuspectId: suspectId,
                primeSuspectId: suspectId,
                warrantIssued: true,
                warrantNumber: warrantNum,
                issuedDate: nowIso,
                warrantDate: nowIso.split('T')[0],
                judgeName: 'Hon. Margaret Vance, District Magistrate',
                probableCauseSummary: probableCauseSummary || prev.warrantData.probableCauseSummary || 'Affidavit confirms biometric and timeline correlation.'
            }
        }));
        addActivity('WARRANT_ISSUED', `Judicial Arrest Warrant ${warrantNum} issued for ${suspect.name}.`, selectedCase.id);
        addNotification({
            title: 'Judicial Warrant Executed',
            message: `Arrest warrant ${warrantNum} issued for ${suspect.name}. Case marked SOLVED.`,
            type: 'WARRANT',
            link: `/cases/${selectedCase.id}/warrant`
        });
        showToast(`Arrest Warrant ${warrantNum} signed & sealed by District Magistrate!`, 'success');
        return { success: true, message: `Arrest Warrant ${warrantNum} successfully issued.` };
    }, [selectedCase, updateSelectedCase, addActivity, addNotification, showToast]);
    // ===================== FAVORITES & RECENTLY VIEWED =====================
    const toggleFavoriteCase = useCallback((caseId) => {
        setFavoriteCaseIds(prev => {
            const exists = prev.includes(caseId);
            const next = exists ? prev.filter(id => id !== caseId) : [...prev, caseId];
            showToast(exists ? `Removed case ${caseId} from favorites` : `Added case ${caseId} to favorites`, 'info');
            return next;
        });
    }, [showToast]);
    const toggleFavoriteEvidence = useCallback((evidenceId) => {
        setFavoriteEvidenceIds(prev => {
            const exists = prev.includes(evidenceId);
            const next = exists ? prev.filter(id => id !== evidenceId) : [...prev, evidenceId];
            showToast(exists ? `Removed exhibit from favorites` : `Saved exhibit to favorites`, 'info');
            return next;
        });
    }, [showToast]);
    const isCaseFavorite = useCallback((caseId) => favoriteCaseIds.includes(caseId), [favoriteCaseIds]);
    const isEvidenceFavorite = useCallback((evidenceId) => favoriteEvidenceIds.includes(evidenceId), [favoriteEvidenceIds]);
    const trackRecentlyViewed = useCallback((record) => {
        const fullRecord = {
            ...record,
            viewedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setRecentlyViewed(prev => {
            const filtered = prev.filter(r => !(r.id === record.id && r.type === record.type));
            return [fullRecord, ...filtered].slice(0, 20);
        });
    }, []);
    const clearRecentlyViewed = useCallback(() => {
        setRecentlyViewed([]);
        showToast('Recently viewed history cleared', 'info');
    }, [showToast]);
    // ===================== TAGS =====================
    const addCaseTag = useCallback((caseId, tag) => {
        const cleanTag = tag.trim().toUpperCase();
        if (!cleanTag)
            return;
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const currentTags = c.tags || [];
                if (!currentTags.includes(cleanTag)) {
                    return { ...c, tags: [...currentTags, cleanTag] };
                }
            }
            return c;
        }));
        showToast(`Tag #${cleanTag} added`, 'info');
    }, [showToast]);
    const removeCaseTag = useCallback((caseId, tag) => {
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                return { ...c, tags: (c.tags || []).filter(t => t !== tag) };
            }
            return c;
        }));
    }, []);
    const addEvidenceTag = useCallback((caseId, evidenceId, tag) => {
        const cleanTag = tag.trim().toUpperCase();
        if (!cleanTag)
            return;
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                return {
                    ...c,
                    evidenceList: c.evidenceList.map(e => {
                        if (e.id === evidenceId) {
                            const currentTags = e.tags || [];
                            return currentTags.includes(cleanTag) ? e : { ...e, tags: [...currentTags, cleanTag] };
                        }
                        return e;
                    })
                };
            }
            return c;
        }));
    }, []);
    const removeEvidenceTag = useCallback((caseId, evidenceId, tag) => {
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                return {
                    ...c,
                    evidenceList: c.evidenceList.map(e => e.id === evidenceId ? { ...e, tags: (e.tags || []).filter(t => t !== tag) } : e)
                };
            }
            return c;
        }));
    }, []);
    // ===================== BULK ACTIONS =====================
    const bulkUpdateCaseStatus = useCallback((caseIds, status) => {
        setCases(prev => prev.map(c => (caseIds.includes(c.id) ? { ...c, status } : c)));
        showToast(`Updated status for ${caseIds.length} cases to ${status}`, 'success');
    }, [showToast]);
    const bulkDeleteCases = useCallback((caseIds) => {
        setCases(prev => prev.filter(c => !caseIds.includes(c.id)));
        showToast(`Deleted ${caseIds.length} case dossiers`, 'warning');
    }, [showToast]);
    const bulkArchiveCases = useCallback((caseIds) => {
        setCases(prev => prev.map(c => (caseIds.includes(c.id) ? { ...c, isArchived: true } : c)));
        showToast(`Archived ${caseIds.length} case dossiers`, 'info');
    }, [showToast]);
    // ===================== CSV IMPORT =====================
    const importCasesFromCsv = useCallback((newCases) => {
        let imported = 0;
        let skipped = 0;
        const errors = [];
        const validCases = [];
        newCases.forEach((raw, idx) => {
            const rowNum = idx + 2;
            if (!raw.title || !raw.id) {
                errors.push(`Row ${rowNum}: Missing mandatory Case ID or Title.`);
                skipped++;
                return;
            }
            // Check duplicates
            const isDuplicate = cases.some(c => c.id.toLowerCase() === raw.id?.toLowerCase() || c.title.toLowerCase() === raw.title?.toLowerCase());
            if (isDuplicate) {
                errors.push(`Row ${rowNum}: Case ID ${raw.id} or Title already exists.`);
                skipped++;
                return;
            }
            const fullCase = ensureCaseDemoRecords({
                id: raw.id,
                title: raw.title,
                type: raw.type || 'SPECIAL INVESTIGATION',
                location: raw.location || 'Metropolitan Area',
                incidentDate: raw.incidentDate || new Date().toISOString().split('T')[0],
                status: raw.status || 'ACTIVE',
                priority: raw.priority || 'MEDIUM',
                shortDescription: raw.shortDescription || 'Imported case dossier.',
                fullBriefing: raw.fullBriefing || 'Detailed briefing pending intake review.',
                leadInvestigator: raw.leadInvestigator || 'Unassigned',
                progress: 0,
                evidenceCount: 0,
                suspectCount: 0,
                witnessCount: 0,
                themeColor: 'cyan',
                tags: ['CSV-IMPORTED'],
                isArchived: false,
                crimeScene: {
                    name: 'Primary Incident Location',
                    environmentDescription: 'Secure forensic perimeter established.',
                    dimensions: '10m x 10m',
                    hotspots: []
                },
                evidenceList: [],
                suspects: [],
                witnesses: [],
                timeline: [],
                cctvFeeds: [],
                forensics: [],
                boardNodes: [],
                boardConnections: [],
                deductionMetrics: {
                    evidenceSynthesisScore: 20,
                    timelineCoherence: 25,
                    suspectCorrelation: 15,
                    solvabilityRating: 30,
                    primaryHypothesis: 'Intake pending',
                    contradictionsCount: 0,
                    keyFindings: []
                },
                warrantData: {
                    warrantIssued: false
                },
                checklist: [],
                tasks: []
            });
            validCases.push(fullCase);
            imported++;
        });
        if (validCases.length > 0) {
            setCases(prev => [...validCases, ...prev]);
            addActivity('CASE_CREATED', `Imported ${imported} case dossiers via CSV batch upload.`);
            showToast(`Successfully imported ${imported} cases from CSV!`, 'success');
        }
        return { imported, skipped, errors };
    }, [cases, addActivity, showToast]);
    // ===================== PREFERENCES =====================
    const updatePreferences = useCallback((newPrefs) => {
        setPreferences(prev => ({
            ...prev,
            ...newPrefs,
            showWidgets: {
                ...prev.showWidgets,
                ...(newPrefs.showWidgets || {})
            },
            notificationCategories: {
                ...prev.notificationCategories,
                ...(newPrefs.notificationCategories || {})
            }
        }));
        showToast('Display preferences updated', 'info');
    }, [showToast]);
    // ===================== SYSTEM & RESET =====================
    const resetCase = useCallback((caseId) => {
        const targetCaseId = caseId || selectedCaseId;
        if (!targetCaseId)
            return;
        const initialCase = INITIAL_CASES.find(c => c.id === targetCaseId);
        if (!initialCase) {
            showToast(`Default template for ${targetCaseId} not found in archive`, 'error');
            return;
        }
        const normalizedDefault = normalizeCases([initialCase])[0];
        setCases(prev => prev.map(c => (c.id === targetCaseId ? normalizedDefault : c)));
        setNotes(prev => prev.filter(n => n.caseId !== targetCaseId).concat(INITIAL_NOTES.filter(n => n.caseId === targetCaseId), SAMPLE_CASE_NOTES.filter(n => n.caseId === targetCaseId)));
        setTasks(prev => prev.filter(t => t.caseId !== targetCaseId).concat(INITIAL_TASKS.filter(t => t.caseId === targetCaseId)));
        addActivity('CASE_UPDATED', `Case ${targetCaseId} reset to initial factory state.`, targetCaseId);
        showToast(`Case ${targetCaseId} has been reset to initial state.`, 'info');
    }, [selectedCaseId, addActivity, showToast]);
    const resetAllCasesToDefault = useCallback(() => {
        const seedCaseIds = new Set(INITIAL_CASES.map(c => c.id));
        const userCases = cases.filter(c => !seedCaseIds.has(c.id));
        const userCaseIds = new Set(userCases.map(c => c.id));
        const userEvidenceIds = new Set(userCases.flatMap(c => c.evidenceList.map(e => e.id)));
        const isUserRelatedPath = (link) => !!link && [...userCaseIds].some(id => link.startsWith(`/cases/${id}`));
        setCases([...normalizeCases(INITIAL_CASES), ...userCases]);
        setNotes([...INITIAL_NOTES, ...SAMPLE_CASE_NOTES, ...notes.filter(note => userCaseIds.has(note.caseId))]);
        setTasks([...INITIAL_TASKS, ...tasks.filter(task => userCaseIds.has(task.caseId))]);
        setActivities([...INITIAL_ACTIVITIES, ...activities.filter(activity => userCaseIds.has(activity.caseId) || activity.caseId === 'GENERAL')]);
        setCustodyTransfers([...INITIAL_TRANSFERS, ...custodyTransfers.filter(transfer => userEvidenceIds.has(transfer.evidenceId))]);
        setInterviews([...INITIAL_INTERVIEWS, ...interviews.filter(interview => userCaseIds.has(interview.caseId))]);
        setNotifications([...INITIAL_NOTIFICATIONS, ...notifications.filter(notification => !notification.link || isUserRelatedPath(notification.link))]);
        setFavoriteCaseIds(['NY-2026-0884', ...favoriteCaseIds.filter(id => userCaseIds.has(id))]);
        setFavoriteEvidenceIds(['ev-ny-01', ...favoriteEvidenceIds.filter(id => userEvidenceIds.has(id))]);
        setRecentlyViewed(prev => prev.filter(record => userCaseIds.has(record.id) || userEvidenceIds.has(record.id)));
        setRecentCaseIds(prev => [...prev.filter(id => userCaseIds.has(id)), ...INITIAL_CASES.slice(0, 2).map(c => c.id)]);
        if (!userCaseIds.has(selectedCaseId || ''))
            setSelectedCaseId('NY-2026-0884');
        showToast(`Fictional demo cases reset. ${userCases.length} user-created case(s) were preserved.`, 'success');
    }, [cases, notes, tasks, activities, custodyTransfers, interviews, notifications, favoriteCaseIds, favoriteEvidenceIds, selectedCaseId, showToast]);
    return (_jsx(CaseContext.Provider, { value: {
            cases,
            selectedCaseId,
            selectedCase,
            recentCases,
            notes,
            activities,
            tasks,
            custodyTransfers,
            interviews,
            notifications,
            unreadNotificationCount,
            favoriteCaseIds,
            favoriteEvidenceIds,
            recentlyViewed,
            currentUndo,
            preferences,
            databaseSyncStatus,
            selectCase,
            switchCase,
            addCase,
            updateCase,
            deleteCase,
            archiveCase,
            restoreCase,
            resolveCase,
            addEvidence,
            updateEvidence,
            deleteEvidence,
            collectEvidence,
            verifyEvidence,
            inspectHotspot,
            collectHotspot,
            updateEvidenceNote,
            markEvidenceExamined,
            toggleEvidenceReviewStatus,
            addCustodyTransfer,
            getEvidenceCustody,
            reorderTimeline,
            addTimelineEvent,
            updateTimelineEvent,
            toggleTimelineFlag,
            deleteTimelineEvent,
            addSuspect,
            updateSuspect,
            deleteSuspect,
            updateSuspectAlibiStatus,
            updateSuspectNotes,
            updateSuspectStatus,
            setPrimeSuspect,
            addWitness,
            updateWitness,
            deleteWitness,
            interviewWitness,
            updateWitnessVerification,
            verifyWitness,
            flagWitness,
            addWitnessNote,
            addInterview,
            updateInterview,
            deleteInterview,
            getCaseInterviews,
            addNote,
            updateNote,
            deleteNote,
            getCaseNotes,
            addTask,
            updateTask,
            deleteTask,
            updateTaskStatus,
            getCaseTasks,
            toggleChecklistItem,
            addChecklistItem,
            getCaseChecklist,
            addActivity,
            getCaseActivities,
            addBoardNode,
            updateBoardNode,
            updateBoardNodePos,
            deleteBoardNode,
            addBoardConnection,
            deleteBoardConnection,
            addCCTVFeed,
            updateCCTVFeed,
            deleteCCTVFeed,
            captureCCTVClue,
            issueArrestWarrant,
            toggleFavoriteCase,
            toggleFavoriteEvidence,
            isCaseFavorite,
            isEvidenceFavorite,
            trackRecentlyViewed,
            clearRecentlyViewed,
            addNotification,
            markNotificationRead,
            markAllNotificationsRead,
            clearNotifications,
            setUndoAction,
            triggerUndo,
            dismissUndo,
            addCaseTag,
            removeCaseTag,
            addEvidenceTag,
            removeEvidenceTag,
            bulkUpdateCaseStatus,
            bulkDeleteCases,
            bulkArchiveCases,
            importCasesFromCsv,
            updatePreferences,
            resetCase,
            resetAllCasesToDefault,
            toastMessage,
            toastType,
            showToast,
            hideToast
        }, children: children }));
};
export const useCase = () => {
    const context = useContext(CaseContext);
    if (!context) {
        throw new Error('useCase must be used within a CaseProvider');
    }
    return context;
};
