import dotenv from 'dotenv';
import { databasePool, databaseConfiguration } from '../config/db.js';

dotenv.config();
if (!databaseConfiguration.configured || !databasePool) {
  console.error('Database seeding requires DB_HOST, DB_USER, and DB_PASSWORD in the server environment.');
  process.exit(1);
}

const prefix = 'CX-DEMO-';
const userNames = [
  ['Investigator Rowan Vale', 'DEMO-101', 'Major Cases'],
  ['Investigator Mira Sol', 'DEMO-102', 'Digital Forensics'],
  ['Investigator Ellis North', 'DEMO-103', 'Evidence Services'],
  ['Investigator Sage Kim', 'DEMO-104', 'Interview Unit'],
  ['Investigator Arden Fox', 'DEMO-105', 'Scene Response'],
];
const users = userNames.map(([full_name, badge_number, department], index) => ({
  user_id: `${prefix}USER-${String(index + 1).padStart(2, '0')}`,
  email: `investigator${index + 1}@casex-demo.invalid`, full_name, badge_number, department, role: 'INVESTIGATOR',
}));

const caseBriefs = [
  ['North Harbor Archive Inventory', 'PROPERTY REVIEW', 'NORTH HARBOR TRAINING DISTRICT', 'A sealed archive cabinet was found open during a scheduled inventory. Preserve the access log and compare the seal photographs before drawing conclusions.'],
  ['Juniper Glasshouse Signal Loss', 'DIGITAL INVESTIGATION', 'JUNIPER CONSERVATORY TRAINING SITE', 'A greenhouse monitoring hub stopped reporting for eleven minutes. Review maintenance records and the device clock offset.'],
  ['Copperline Museum Exhibit Audit', 'PROPERTY INVESTIGATION', 'COPPERLINE MUSEUM TRAINING QUARTER', 'A replica display label was moved from its mount. Document the mount, handling history, and exhibit-room access entries.'],
  ['Cedar Basin Research Sample Review', 'LABORATORY REVIEW', 'CEDAR BASIN RESEARCH CAMPUS', 'A training sample inventory has a duplicate seal number. Reconcile the intake register and transfer signatures.'],
  ['Blue Lantern Transit Locker', 'THEFT REVIEW', 'BLUE LANTERN TRANSIT DEPOT', 'A locker was reported unsecured after a shift change. Compare the key sign-out sheet with the recorded inspection time.'],
  ['Silver Fern Records Room', 'ACCESS INVESTIGATION', 'SILVER FERN CIVIC ANNEX', 'A cabinet sensor registered an unexpected opening. Confirm sensor calibration and the authorized access schedule.'],
  ['Westbridge Signal Cabinet', 'INFRASTRUCTURE REVIEW', 'WESTBRIDGE TRAINING BLOCK', 'A low-voltage cabinet seal was disturbed during a simulated outage drill. Preserve the drill roster and maintenance notes.'],
  ['Ember Court Archive Parcel', 'PROPERTY REVIEW', 'EMBER COURT TRAINING HALL', 'A training parcel was logged at a different shelf position. Reconstruct the shelving checks from signed inventory sheets.'],
  ['Pineglass Studio Equipment Log', 'EQUIPMENT INVESTIGATION', 'PINEGLASS ARTS TRAINING CAMPUS', 'A camera-kit checkout contains a time discrepancy. Compare the paper receipt, device clock, and return inspection.'],
  ['Redwood Observatory Access Review', 'ACCESS INVESTIGATION', 'REDWOOD OBSERVATORY TRAINING SITE', 'A practice access card generated a late entry notification. Validate the test-card schedule and reader configuration.'],
  ['Marble Quay Storage Register', 'PROPERTY INVESTIGATION', 'MARBLE QUAY TRAINING YARD', 'A storage bin count differs from the morning sheet. Document the recount and compare supervisor initials.'],
  ['Orchid Vale Network Cabinet', 'DIGITAL INVESTIGATION', 'ORCHID VALE TRAINING CENTER', 'A network cabinet audit reported a changed port label. Check the configuration snapshot and maintenance ticket.'],
  ['Lantern Ridge Sample Courier', 'CHAIN OF CUSTODY REVIEW', 'LANTERN RIDGE TRAINING CLINIC', 'A courier handoff form is missing one witness signature. Preserve the unopened sample and request a documented reconciliation.'],
  ['Willowglass Reading Room', 'ACCESS INVESTIGATION', 'WILLOWGLASS TRAINING LIBRARY', 'A room-use ledger has a blank interval. Compare the room booking register with the entry counter maintenance log.'],
  ['Stonebridge Evidence Cart', 'EVIDENCE AUDIT', 'STONEBRIDGE TRAINING PRECINCT', 'An evidence cart seal number was copied incorrectly to a worksheet. Verify the original seal and correction history.'],
  ['Cobalt Meadow Sensor Trial', 'TECHNICAL REVIEW', 'COBALT MEADOW TRAINING LAB', 'A motion sensor produced a duplicate alert during a controlled test. Review test parameters and timestamps.'],
  ['Amberline Depot Key Audit', 'PROPERTY REVIEW', 'AMBERLINE TRAINING DEPOT', 'A key cabinet tally needs a second-person check. Reconcile issue slips and return signatures.'],
  ['Cloudstone Gallery Label Check', 'DOCUMENT REVIEW', 'CLOUDSTONE TRAINING GALLERY', 'A training display label differs from the approved exhibit list. Confirm version history and installation notes.'],
  ['Moss Harbor Device Intake', 'DIGITAL EVIDENCE REVIEW', 'MOSS HARBOR TRAINING INTAKE', 'A device intake sheet has an incomplete condition field. Photograph the packaging and document the correction trail.'],
  ['Golden Birch Records Transfer', 'CHAIN OF CUSTODY REVIEW', 'GOLDEN BIRCH TRAINING ARCHIVE', 'A scheduled file transfer is missing a receipt stamp. Compare the sender log and receiver checklist.'],
];
const suspectNames = ['Avery Quinn', 'Blair Mercer', 'Casey Rowan', 'Drew Hollis', 'Emery Vale', 'Finley Park', 'Gray Ellis', 'Harper Sloan', 'Indigo Shaw', 'Jules Carter', 'Kendall Reed', 'Lane Avery', 'Morgan Bell', 'Noel Rivers', 'Oakley Price', 'Parker Wynn', 'Quinn Harper', 'Rory Ellis', 'Skyler Dean', 'Tatum Wells'];
const witnessNames = ['Morgan Lee', 'Riley Chen', 'Taylor Brooks', 'Jamie North', 'Alex River', 'Robin Vale', 'Cameron West', 'Dakota Gray', 'Elliot Shore', 'Frankie Moss', 'Hayden Park', 'Ira Stone', 'Jordan Lake', 'Kai Winter', 'Logan Reed', 'Micah Green', 'Nico Hart', 'Onyx Lane', 'Peyton Snow', 'Remy Fox'];
const occupations = ['archive contractor', 'night supervisor', 'facilities technician', 'records clerk', 'courier coordinator', 'systems analyst', 'exhibit preparator', 'inventory assistant', 'site electrician', 'training coordinator'];
const evidenceKinds = [
  ['DOCUMENT', 'Signed access register'], ['DIGITAL', 'Reader event export'], ['TRACE', 'Protective seal fragment'], ['PHOTOGRAPH', 'Intake-area condition photograph'],
  ['PHYSICAL', 'Numbered storage tag'], ['DIGITAL', 'Device clock audit'], ['DOCUMENT', 'Maintenance worksheet'], ['TRACE', 'Packaging fiber sample'],
];
const evidenceLocations = ['North intake desk', 'West service corridor', 'Records counter', 'Secured storage shelf', 'Training room entrance', 'Dispatch station', 'Inspection bench', 'Archive passage'];
const sceneNames = ['Main intake room', 'East archive aisle', 'Service corridor', 'Secure review bench', 'Receiving bay', 'Records counter', 'Equipment alcove', 'Training interview room'];
const evidenceId = index => `${prefix}E-${String(index + 1).padStart(3, '0')}`;
const caseId = index => index === 0 ? `${prefix}0001` : `${prefix}CASE-${String(index + 1).padStart(2, '0')}`;
const cases = caseBriefs.map(([title, type, location, briefing], index) => {
  const id = caseId(index);
  const lead = users[index % users.length];
  const incidentDate = `2026-${String(8 + Math.floor(index / 5)).padStart(2, '0')}-${String(3 + (index % 24)).padStart(2, '0')} ${String(8 + (index % 10)).padStart(2, '0')}:30`;
  const suspect = { id: `${prefix}S-${String(index + 1).padStart(3, '0')}`, name: suspectNames[index], status: index % 4 === 0 ? 'PERSON OF INTEREST' : 'REVIEW SUBJECT', occupation: occupations[index % occupations.length], alibiStatus: 'UNVERIFIED', riskScore: 20 + ((index * 7) % 55), notes: 'FICTIONAL TRAINING PROFILE. This record does not imply wrongdoing; corroboration is required.' };
  const witness = { id: `${prefix}W-${String(index + 1).padStart(3, '0')}`, name: witnessNames[index], role: occupations[(index + 3) % occupations.length], verificationStatus: index % 3 === 0 ? 'PENDING' : 'UNVERIFIED', statement: 'Fictional training statement. Confirm wording against an authenticated interview record before use.' };
  const evidenceList = [0, 1].map(slot => {
    const n = index * 2 + slot;
    const [category, title] = evidenceKinds[n % evidenceKinds.length];
    return { id: evidenceId(n), code: `${prefix}CODE-${String(n + 1).padStart(3, '0')}`, caseId: id, title: `${title} ${String(index + 1).padStart(2, '0')}`, category, importance: slot ? 'ROUTINE' : 'REVIEW', description: `Fictional training exhibit for ${title.toLowerCase()}; verify source and chain of custody.`, locationFound: `${location} — ${evidenceLocations[n % evidenceLocations.length]}`, timestamp: `${incidentDate}:00`, collectedBy: lead.full_name, reviewStatus: n % 3 === 0 ? 'PENDING_REVIEW' : 'REVIEWED', currentCustodian: lead.full_name, storageLocation: `Training Evidence Locker ${String.fromCharCode(65 + (index % 5))}-${String((n % 20) + 1).padStart(2, '0')}`, tags: ['FICTIONAL', 'TRAINING'], custodyHistory: [] };
  });
  const scene = index < 15 ? { id: `${prefix}SCENE-${String(index + 1).padStart(3, '0')}`, name: `${location} ${sceneNames[index % sceneNames.length]}`, environmentDescription: 'Fictional training scene. Documented for data integration demonstration only.', dimensions: `${8 + (index % 5)}m x ${6 + (index % 4)}m`, hotspots: [{ id: `${prefix}HOT-${String(index + 1).padStart(2, '0')}`, name: 'Training inspection point', x: 35 + (index % 4) * 8, y: 42 + (index % 3) * 7, type: 'DOCUMENTATION', importance: 'ROUTINE', description: 'Fictional point for demonstrating a linked scene record.' }] } : undefined;
  const nodes = [
    { id: `node-${index + 1}-s`, type: 'SUSPECT', title: suspect.name, subtitle: 'Fictional review subject', x: 180, y: 140, refId: suspect.id },
    { id: `node-${index + 1}-e`, type: 'EVIDENCE', title: evidenceList[0].title, subtitle: evidenceList[0].code, x: 480, y: 220, refId: evidenceList[0].id },
    { id: `node-${index + 1}-w`, type: 'WITNESS', title: witness.name, subtitle: 'Fictional witness record', x: 760, y: 140, refId: witness.id },
  ];
  const boardConnections = [{ id: `${prefix}REL-${String(index + 1).padStart(3, '0')}`, fromId: nodes[0].id, toId: nodes[1].id, label: 'Unverified training association — validate source' }];
  if (index < 5) boardConnections.push({ id: `${prefix}REL-${String(index + 21).padStart(3, '0')}`, fromId: nodes[1].id, toId: nodes[2].id, label: 'Training prompt: compare recorded timestamps' });
  return { id, title, type, location, incidentDate, status: index < 14 ? 'ACTIVE' : 'UNDER REVIEW', priority: ['HIGH', 'MEDIUM', 'LOW'][index % 3], leadInvestigator: lead.full_name, leadInvestigatorId: lead.user_id, progress: 0, shortDescription: 'FICTIONAL TRAINING CASE — records are illustrative and not real findings.', fullBriefing: `FICTIONAL TRAINING CASE. ${briefing} No person is presumed responsible. All linked associations are for data integration practice and require independent verification.`, isArchived: false, evidenceList, suspects: [suspect], witnesses: [witness], crimeScene: scene, timeline: [{ id: `${prefix}EVENT-${String(index + 1).padStart(2, '0')}`, timestamp: incidentDate, title: 'Training intake recorded', description: 'Fictional demo event for testing linked case timelines.', category: 'CASE', status: 'DOCUMENTED' }], cctvFeeds: [], forensics: [], boardNodes: nodes, boardConnections, checklist: [] };
});

const suspectLinks = cases.map((c, i) => [c.id, c.suspects[0].id]);
const witnessLinks = cases.map((c, i) => [c.id, c.witnesses[0].id]);
for (let i = 0; i < 5; i += 1) {
  suspectLinks.push([cases[i].id, cases[15 + i].suspects[0].id]);
  witnessLinks.push([cases[i].id, cases[15 + i].witnesses[0].id]);
}
const scenes = cases.filter(c => c.crimeScene).map(c => ({ ...c.crimeScene, caseId: c.id }));
const evidence = cases.flatMap(c => c.evidenceList);
const custody = evidence.map((item, index) => {
  const transferredBy = users[index % users.length];
  const receivedBy = users[(index + 1) % users.length];
  const transferDate = `${item.timestamp.slice(0, 10)} ${String(10 + (index % 8)).padStart(2, '0')}:15:00`;
  return { id: `${prefix}CT-${String(index + 1).padStart(3, '0')}`, evidenceId: item.id, transferDate, transferredBy: transferredBy.full_name, receivedBy: receivedBy.full_name, transferredByUserId: transferredBy.user_id, receivedByUserId: receivedBy.user_id, storageLocation: item.storageLocation, notes: 'Fictional chain-of-custody training entry. Validate each handoff in a real investigation.' };
});
const tasks = Array.from({ length: 30 }, (_, index) => {
  const c = cases[index % cases.length];
  return { id: `${prefix}TASK-${String(index + 1).padStart(3, '0')}`, caseId: c.id, title: ['Verify intake register provenance', 'Compare device clock offsets', 'Complete second-person seal review', 'Reconcile transfer receipt'][index % 4], description: `Fictional training task for ${c.title}; document method and source references.`, status: index % 5 === 0 ? 'COMPLETED' : index % 3 === 0 ? 'IN_PROGRESS' : 'TODO', priority: ['HIGH', 'MEDIUM', 'LOW'][index % 3], dueDate: `2026-12-${String(10 + (index % 18)).padStart(2, '0')}`, assignedTo: users[index % users.length].full_name, assignedToUserId: users[index % users.length].user_id };
});
const notes = Array.from({ length: 30 }, (_, index) => {
  const c = cases[index % cases.length];
  const item = c.evidenceList[index % c.evidenceList.length];
  return { id: `${prefix}NOTE-${String(index + 1).padStart(3, '0')}`, caseId: c.id, title: `Fictional training note ${String(index + 1).padStart(2, '0')}`, content: `FICTIONAL TRAINING DATA — For ${c.title}, compare ${item.code} against the original intake record, preserve the review history, and record discrepancies as open questions. This note is not a verified finding.`, category: ['GENERAL', 'EVIDENCE', 'FOLLOW_UP'][index % 3], associatedEvidenceIds: [item.id], associatedSuspectIds: [c.suspects[0].id], createdAt: `${c.incidentDate}:00`, updatedAt: `${c.incidentDate}:00`, author: users[index % users.length].full_name, authorUserId: users[index % users.length].user_id };
});
const relations = Array.from({ length: 25 }, (_, index) => {
  const c = cases[index % cases.length];
  const source = index < 20 ? c.suspects[0] : c.evidenceList[0];
  const target = index < 20 ? c.evidenceList[index % 2] : c.witnesses[0];
  const connection = c.boardConnections[index >= 20 || index < 5 ? 1 : 0] || c.boardConnections[0];
  const relationId = `${prefix}REL-${String(index + 1).padStart(3, '0')}`;
  return { id: relationId, caseId: c.id, sourceType: index < 20 ? 'SUSPECT' : 'EVIDENCE', sourceId: source.id, targetType: index < 20 ? 'EVIDENCE' : 'WITNESS', targetId: target.id, label: connection.label, verificationStatus: 'UNVERIFIED', createdByUserId: users[index % users.length].user_id, record: { id: relationId, demo: true, note: 'Fictional training relationship. This recorded association does not infer guilt or causation.' } };
});
const activityTypes = ['CASE_CREATED', 'EVIDENCE_LOGGED', 'TASK_UPDATED', 'NOTE_ADDED', 'CHAIN_TRANSFER_RECORDED'];
const audits = Array.from({ length: 50 }, (_, index) => {
  const c = cases[index % cases.length];
  const action = activityTypes[index % activityTypes.length];
  return { id: `${prefix}AUDIT-${String(index + 1).padStart(3, '0')}`, userId: users[index % users.length].user_id, caseId: c.id, action, entityType: action.startsWith('EVIDENCE') ? 'EVIDENCE' : action.startsWith('TASK') ? 'TASK' : action.startsWith('NOTE') ? 'NOTE' : 'CASE', recordId: action.startsWith('EVIDENCE') ? c.evidenceList[0].id : c.id, summary: `Fictional demo activity: ${action.toLowerCase().replaceAll('_', ' ')} for ${c.title}.`, timestamp: `${c.incidentDate}:00`, record: { fictional: true, trainingOnly: true } };
});

const expected = { users: 5, cases: 20, suspects: 20, witnesses: 20, crime_scenes: 15, evidence: 40, case_suspects: 25, case_witnesses: 25, custody_transfers: 40, case_tasks: 30, case_notes: 30, case_relationships: 25, audit_logs: 50 };
const insertRows = async (connection, table, columns, rows, updateDemoRow = false) => {
  const names = columns.map(column => `\`${column}\``).join(',');
  const values = columns.map(() => '?').join(',');
  const onDuplicate = updateDemoRow ? ` ON DUPLICATE KEY UPDATE ${columns.slice(1).map(column => `\`${column}\`=VALUES(\`${column}\`)`).join(',')}` : '';
  const insertMode = updateDemoRow ? 'INSERT' : 'INSERT IGNORE';
  for (const row of rows) await connection.execute(`${insertMode} INTO \`${table}\` (${names}) VALUES (${values})${onDuplicate}`, columns.map(column => row[column] ?? null));
};
const demoCountQueries = {
  users: ['users', 'user_id'], cases: ['cases', 'case_id'], suspects: ['suspects', 'suspect_id'], witnesses: ['witnesses', 'witness_id'], crime_scenes: ['crime_scenes', 'scene_id'], evidence: ['evidence', 'evidence_id'],
  case_suspects: ['case_suspects', 'case_id'], case_witnesses: ['case_witnesses', 'case_id'], custody_transfers: ['custody_transfers', 'transfer_id'], case_tasks: ['case_tasks', 'task_id'], case_notes: ['case_notes', 'note_id'], case_relationships: ['case_relationships', 'relationship_id'], audit_logs: ['audit_logs', 'audit_id'],
};
const fkChecks = {
  cases_without_investigator: 'SELECT COUNT(*) AS total FROM cases c LEFT JOIN users u ON u.user_id=c.lead_investigator_id WHERE c.case_id LIKE ? AND u.user_id IS NULL',
  evidence_without_case: 'SELECT COUNT(*) AS total FROM evidence e LEFT JOIN cases c ON c.case_id=e.case_id WHERE e.evidence_id LIKE ? AND c.case_id IS NULL',
  suspects_without_case_link: 'SELECT COUNT(*) AS total FROM suspects s LEFT JOIN case_suspects cs ON cs.suspect_id=s.suspect_id WHERE s.suspect_id LIKE ? AND cs.suspect_id IS NULL',
  witnesses_without_case_link: 'SELECT COUNT(*) AS total FROM witnesses w LEFT JOIN case_witnesses cw ON cw.witness_id=w.witness_id WHERE w.witness_id LIKE ? AND cw.witness_id IS NULL',
  transfers_with_missing_refs: 'SELECT COUNT(*) AS total FROM custody_transfers t LEFT JOIN evidence e ON e.evidence_id=t.evidence_id LEFT JOIN users a ON a.user_id=t.transferred_by_user_id LEFT JOIN users b ON b.user_id=t.received_by_user_id WHERE t.transfer_id LIKE ? AND (e.evidence_id IS NULL OR a.user_id IS NULL OR b.user_id IS NULL)',
  tasks_with_missing_refs: 'SELECT COUNT(*) AS total FROM case_tasks t LEFT JOIN cases c ON c.case_id=t.case_id LEFT JOIN users u ON u.user_id=t.assigned_to_user_id WHERE t.task_id LIKE ? AND (c.case_id IS NULL OR u.user_id IS NULL)',
  notes_with_missing_refs: 'SELECT COUNT(*) AS total FROM case_notes n LEFT JOIN cases c ON c.case_id=n.case_id LEFT JOIN users u ON u.user_id=n.author_user_id WHERE n.note_id LIKE ? AND (c.case_id IS NULL OR u.user_id IS NULL)',
  relationships_with_missing_refs: 'SELECT COUNT(*) AS total FROM case_relationships r LEFT JOIN cases c ON c.case_id=r.case_id LEFT JOIN users u ON u.user_id=r.created_by_user_id WHERE r.relationship_id LIKE ? AND (c.case_id IS NULL OR u.user_id IS NULL)',
  audit_with_missing_refs: 'SELECT COUNT(*) AS total FROM audit_logs a LEFT JOIN users u ON u.user_id=a.user_id LEFT JOIN cases c ON c.case_id=a.case_id WHERE a.audit_id LIKE ? AND (u.user_id IS NULL OR c.case_id IS NULL)',
};

try {
  const connection = await databasePool.getConnection();
  let counts = {};
  let violations = {};
  try {
    await connection.beginTransaction();
    await insertRows(connection, 'users', ['user_id', 'email', 'full_name', 'badge_number', 'department', 'role'], users);
    const caseRows = cases.map((c, index) => ({ case_id: c.id, title: c.title, case_type: c.type, status: c.status, priority: c.priority, location: c.location, incident_date: c.incidentDate, lead_investigator_id: users[index % users.length].user_id, short_description: c.shortDescription, full_briefing: c.fullBriefing, progress: 0, is_archived: false, record_json: JSON.stringify(c) }));
    await insertRows(connection, 'cases', ['case_id', 'title', 'case_type', 'status', 'priority', 'location', 'incident_date', 'lead_investigator_id', 'short_description', 'full_briefing', 'progress', 'is_archived', 'record_json'], caseRows);
    await insertRows(connection, 'suspects', ['suspect_id', 'full_name', 'status', 'occupation', 'alibi_status', 'notes', 'record_json'], cases.map(c => ({ suspect_id: c.suspects[0].id, full_name: c.suspects[0].name, status: c.suspects[0].status, occupation: c.suspects[0].occupation, alibi_status: c.suspects[0].alibiStatus, notes: c.suspects[0].notes, record_json: JSON.stringify(c.suspects[0]) })));
    await insertRows(connection, 'witnesses', ['witness_id', 'full_name', 'role', 'verification_status', 'statement', 'record_json'], cases.map(c => ({ witness_id: c.witnesses[0].id, full_name: c.witnesses[0].name, role: c.witnesses[0].role, verification_status: c.witnesses[0].verificationStatus, statement: c.witnesses[0].statement, record_json: JSON.stringify(c.witnesses[0]) })));
    await insertRows(connection, 'crime_scenes', ['scene_id', 'case_id', 'scene_name', 'environment_description', 'dimensions', 'hotspots_json', 'record_json'], scenes.map(scene => ({ scene_id: scene.id, case_id: scene.caseId, scene_name: scene.name, environment_description: scene.environmentDescription, dimensions: scene.dimensions, hotspots_json: JSON.stringify(scene.hotspots), record_json: JSON.stringify(scene) })));
    await insertRows(connection, 'evidence', ['evidence_id', 'case_id', 'evidence_code', 'title', 'category', 'description', 'location_found', 'collected_at', 'collected_by', 'review_status', 'current_custodian', 'storage_location', 'record_json'], evidence.map(item => ({ evidence_id: item.id, case_id: item.caseId, evidence_code: item.code, title: item.title, category: item.category, description: item.description, location_found: item.locationFound, collected_at: item.timestamp, collected_by: item.collectedBy, review_status: item.reviewStatus, current_custodian: item.currentCustodian, storage_location: item.storageLocation, record_json: JSON.stringify(item) })));
    await insertRows(connection, 'case_suspects', ['case_id', 'suspect_id', 'association_type'], suspectLinks.map(([case_id, suspect_id]) => ({ case_id, suspect_id, association_type: 'FICTIONAL TRAINING LINK — UNVERIFIED' })));
    await insertRows(connection, 'case_witnesses', ['case_id', 'witness_id', 'association_type'], witnessLinks.map(([case_id, witness_id]) => ({ case_id, witness_id, association_type: 'FICTIONAL TRAINING WITNESS' })));
    await insertRows(connection, 'custody_transfers', ['transfer_id', 'evidence_id', 'transferred_by_user_id', 'received_by_user_id', 'transfer_date', 'storage_location', 'notes', 'record_json'], custody.map(item => ({ transfer_id: item.id, evidence_id: item.evidenceId, transferred_by_user_id: item.transferredByUserId, received_by_user_id: item.receivedByUserId, transfer_date: item.transferDate, storage_location: item.storageLocation, notes: item.notes, record_json: JSON.stringify(item) })), true);
    await insertRows(connection, 'case_tasks', ['task_id', 'case_id', 'title', 'description', 'priority', 'status', 'assigned_to_user_id', 'due_at', 'record_json', 'completed_at'], tasks.map(item => ({ task_id: item.id, case_id: item.caseId, title: item.title, description: item.description, priority: item.priority, status: item.status, assigned_to_user_id: item.assignedToUserId, due_at: item.dueDate, record_json: JSON.stringify(item), completed_at: item.status === 'COMPLETED' ? new Date(`${item.dueDate}T12:00:00Z`) : null })));
    await insertRows(connection, 'case_notes', ['note_id', 'case_id', 'author_user_id', 'title', 'content', 'category', 'associated_evidence_ids_json', 'associated_suspect_ids_json', 'record_json'], notes.map(item => ({ note_id: item.id, case_id: item.caseId, author_user_id: item.authorUserId, title: item.title, content: item.content, category: item.category, associated_evidence_ids_json: JSON.stringify(item.associatedEvidenceIds), associated_suspect_ids_json: JSON.stringify(item.associatedSuspectIds), record_json: JSON.stringify(item) })));
    await connection.execute('UPDATE case_tasks SET assigned_to_user_id=? WHERE task_id=? AND assigned_to_user_id IS NULL', [users[0].user_id, `${prefix}T-001`]);
    await connection.execute('UPDATE case_notes SET author_user_id=? WHERE note_id=? AND author_user_id IS NULL', [users[0].user_id, `${prefix}N-001`]);
    await insertRows(connection, 'case_relationships', ['relationship_id', 'case_id', 'source_record_type', 'source_record_id', 'target_record_type', 'target_record_id', 'relationship_label', 'verification_status', 'created_by_user_id', 'record_json'], relations.map(item => ({ relationship_id: `${item.caseId}:${item.id}`, case_id: item.caseId, source_record_type: item.sourceType, source_record_id: item.sourceId, target_record_type: item.targetType, target_record_id: item.targetId, relationship_label: item.label, verification_status: item.verificationStatus, created_by_user_id: item.createdByUserId, record_json: JSON.stringify(item.record) })));
    await insertRows(connection, 'audit_logs', ['audit_id', 'user_id', 'case_id', 'action', 'entity_type', 'record_id', 'summary', 'record_json', 'created_at'], audits.map(item => ({ audit_id: item.id, user_id: item.userId, case_id: item.caseId, action: item.action, entity_type: item.entityType, record_id: item.recordId, summary: item.summary, record_json: JSON.stringify({ id: item.id, actionType: item.action, entityType: item.entityType, caseId: item.caseId, relatedRecordId: item.recordId, description: item.summary, timestamp: item.timestamp, fictional: true }), created_at: new Date(item.timestamp) })));
    await connection.commit();

    counts = {};
    for (const [table, [tableName, keyColumn]] of Object.entries(demoCountQueries)) {
      const linkColumn = tableName === 'case_suspects' ? 'suspect_id' : tableName === 'case_witnesses' ? 'witness_id' : null;
      const where = linkColumn ? '`case_id` LIKE ? AND `' + linkColumn + '` LIKE ?' : `\`${keyColumn}\` LIKE ?`;
      const params = linkColumn ? [`${prefix}%`, `${prefix}%`] : [`${prefix}%`];
      const [[row]] = await connection.execute(`SELECT COUNT(*) AS total FROM \`${tableName}\` WHERE ${where}`, params);
      counts[table] = Number(row.total);
    }

    violations = {};
    for (const [name, sql] of Object.entries(fkChecks)) {
      const [[row]] = await connection.execute(sql, [`${prefix}%`]);
      violations[name] = Number(row.total);
    }
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  console.log('Fictional CaseX demo seed verification (counts are current rows in MySQL; seed is repeatable):');
  for (const [table, expectedCount] of Object.entries(expected)) {
    console.log(`${table}: expected ${expectedCount}, actual ${counts[table]}, ${counts[table] >= expectedCount ? 'OK' : 'CHECK'}`);
  }
  if (Object.entries(expected).some(([table, expectedCount]) => counts[table] < expectedCount)) {
    process.exitCode = 2;
  }
  console.log('Foreign-key consistency checks (expected 0 missing references):');
  for (const [name, count] of Object.entries(violations)) {
    console.log(`${name}: ${count} ${count === 0 ? 'OK' : 'CHECK'}`);
  }
  if (Object.values(violations).some(count => count !== 0)) {
    process.exitCode = 2;
  }
} catch (error) {
  console.error(`Database seed failed (${error.code || error.name || 'DATABASE_ERROR'}): ${error.message}`);
  if (error.stack) console.error(error.stack);
  process.exitCode = 1;
} finally {
  await databasePool.end();
}