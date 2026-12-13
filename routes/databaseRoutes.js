import { Router } from 'express';
import crypto from 'node:crypto';
import {
  databaseConfiguration,
  databasePool,
  queryDatabase,
  safeDatabaseError,
  withDatabaseTransaction,
} from '../config/db.js';

const TABLES = [
  'users',
  'cases',
  'suspects',
  'witnesses',
  'crime_scenes',
  'evidence',
  'case_suspects',
  'case_witnesses',
  'custody_transfers',
  'case_tasks',
  'case_notes',
  'case_relationships',
  'audit_logs',
];

const resourceDefinitions = {
  cases: {
    table: 'cases',
    idColumn: 'case_id',
    case: true,
    columns: [
      'title',
      'case_type',
      'status',
      'priority',
      'location',
      'incident_date',
      'lead_investigator_id',
      'short_description',
      'full_briefing',
      'progress',
      'is_archived',
      'record_json',
    ],
    row: value => ({
      title: value.title,
      case_type: value.case_type || value.type || 'GENERAL',
      status: value.status || 'ACTIVE',
      priority: value.priority || 'MEDIUM',
      location: value.location || null,
      incident_date: value.incident_date || value.incidentDate || null,
      lead_investigator_id: value.leadInvestigatorId || null,
      short_description: value.short_description || value.shortDescription || null,
      full_briefing: value.full_briefing || value.fullBriefing || null,
      progress: Number(value.progress) || 0,
      is_archived: Boolean(value.is_archived ?? value.isArchived),
      record_json: JSON.stringify(value),
    }),
  },
  suspects: {
    table: 'suspects',
    idColumn: 'suspect_id',
    junctionTable: 'case_suspects',
    junctionColumn: 'suspect_id',
    columns: ['full_name', 'status', 'occupation', 'alibi_status', 'notes', 'record_json'],
    row: value => ({
      full_name: value.full_name || value.name,
      status: value.status || 'PERSON OF INTEREST',
      occupation: value.occupation || null,
      alibi_status: value.alibi_status || value.alibiStatus || null,
      notes: value.notes || value.interrogationNotes || null,
      record_json: JSON.stringify(value),
    }),
  },
  witnesses: {
    table: 'witnesses',
    idColumn: 'witness_id',
    junctionTable: 'case_witnesses',
    junctionColumn: 'witness_id',
    columns: ['full_name', 'role', 'verification_status', 'statement', 'record_json'],
    row: value => ({
      full_name: value.full_name || value.name,
      role: value.role || value.occupation || null,
      verification_status: value.verification_status || value.verificationStatus || 'UNVERIFIED',
      statement: value.statement || null,
      record_json: JSON.stringify(value),
    }),
  },
  crimeScenes: {
    table: 'crime_scenes',
    idColumn: 'scene_id',
    columns: [
      'case_id',
      'scene_name',
      'environment_description',
      'dimensions',
      'hotspots_json',
      'record_json',
    ],
    row: value => ({
      case_id: value.case_id || value.caseId,
      scene_name: value.scene_name || value.name,
      environment_description: value.environment_description || value.environmentDescription || null,
      dimensions: value.dimensions || null,
      hotspots_json: JSON.stringify(value.hotspots || []),
      record_json: JSON.stringify(value),
    }),
  },
  evidence: {
    table: 'evidence',
    idColumn: 'evidence_id',
    case: true,
    columns: [
      'case_id',
      'evidence_code',
      'title',
      'category',
      'description',
      'location_found',
      'collected_at',
      'collected_by',
      'review_status',
      'current_custodian',
      'storage_location',
      'sha256',
      'record_json',
    ],
    row: value => ({
      case_id: value.case_id || value.caseId,
      evidence_code: value.evidence_code || value.code || value.id,
      title: value.title,
      category: value.category || null,
      description: value.description || null,
      location_found: value.location_found || value.locationFound || null,
      collected_at: value.collected_at || value.timestamp || value.collectedAt || null,
      collected_by: value.collected_by || value.collectedBy || value.collector || null,
      review_status: value.review_status || value.reviewStatus || 'PENDING_REVIEW',
      current_custodian: value.current_custodian || value.currentCustodian || null,
      storage_location: value.storage_location || value.storageLocation || null,
      sha256: value.sha256 || null,
      record_json: JSON.stringify(value),
    }),
  },
  custodyTransfers: {
    table: 'custody_transfers',
    idColumn: 'transfer_id',
    columns: [
      'evidence_id',
      'transferred_by_user_id',
      'received_by_user_id',
      'transfer_date',
      'storage_location',
      'notes',
      'record_json',
    ],
    row: value => ({
      evidence_id: value.evidence_id || value.evidenceId,
      transferred_by_user_id: value.transferredByUserId || null,
      received_by_user_id: value.receivedByUserId || null,
      transfer_date: value.transfer_date || value.transferDate || new Date().toISOString(),
      storage_location: value.storage_location || value.storageLocation,
      notes: value.notes || null,
      record_json: JSON.stringify(value),
    }),
  },
  tasks: {
    table: 'case_tasks',
    idColumn: 'task_id',
    case: true,
    columns: [
      'case_id',
      'title',
      'description',
      'priority',
      'status',
      'assigned_to_user_id',
      'due_at',
      'record_json',
      'completed_at',
    ],
    row: value => ({
      case_id: value.case_id || value.caseId,
      title: value.title,
      description: value.description || null,
      priority: value.priority || 'MEDIUM',
      status: value.status || 'TODO',
      assigned_to_user_id: value.assignedToUserId || null,
      due_at: value.due_at || value.dueDate || null,
      record_json: JSON.stringify(value),
      completed_at: value.status === 'COMPLETED' ? (value.completedAt || new Date()) : null,
    }),
  },
  notes: {
    table: 'case_notes',
    idColumn: 'note_id',
    case: true,
    columns: [
      'case_id',
      'author_user_id',
      'title',
      'content',
      'category',
      'associated_evidence_ids_json',
      'associated_suspect_ids_json',
      'record_json',
    ],
    row: (value, userId) => ({
      case_id: value.case_id || value.caseId,
      author_user_id: value.author_user_id || userId,
      title: value.title,
      content: value.content,
      category: value.category || 'GENERAL',
      associated_evidence_ids_json: JSON.stringify(value.associatedEvidenceIds || []),
      associated_suspect_ids_json: JSON.stringify(value.associatedSuspectIds || []),
      record_json: JSON.stringify(value),
    }),
  },
  relationships: {
    table: 'case_relationships',
    idColumn: 'relationship_id',
    case: true,
    columns: [
      'case_id',
      'source_record_type',
      'source_record_id',
      'target_record_type',
      'target_record_id',
      'relationship_label',
      'verification_status',
      'created_by_user_id',
      'record_json',
    ],
    row: (value, userId) => ({
      case_id: value.case_id || value.caseId,
      source_record_type: value.source_record_type || value.sourceRecordType || 'RECORD',
      source_record_id: value.source_record_id || value.sourceRecordId,
      target_record_type: value.target_record_type || value.targetRecordType || 'RECORD',
      target_record_id: value.target_record_id || value.targetRecordId,
      relationship_label: value.relationship_label || value.label || null,
      verification_status: value.verification_status || value.verificationStatus || 'UNVERIFIED',
      created_by_user_id: value.created_by_user_id || userId,
      record_json: JSON.stringify(value),
    }),
  },
};

const errorHistory = [];
const pushError = (source, error) => {
  const safe = safeDatabaseError(error);
  errorHistory.unshift({
    id: crypto.randomUUID(),
    source,
    code: safe.code,
    message: safe.message,
    timestamp: new Date().toISOString(),
  });
  if (errorHistory.length > 50) errorHistory.length = 50;
};

const unavailable = (res, error) => {
  pushError('Database API', error);
  const safe = safeDatabaseError(error);
  const status = error?.code === 'DB_NOT_CONFIGURED' ? 503 : error?.code === 'ER_NO_REFERENCED_ROW_2' ? 400 : 503;
  return res.status(status).json({
    status: error?.code === 'DB_NOT_CONFIGURED' ? 'not_configured' : 'disconnected',
    error: safe,
  });
};

const rowRecord = row => {
  if (!row) return null;
  try {
    return typeof row.record_json === 'string' ? JSON.parse(row.record_json) : row.record_json;
  } catch {
    return null;
  }
};

const toPublicStatus = error => {
  const safe = safeDatabaseError(error);
  return {
    status: error?.code === 'DB_NOT_CONFIGURED' ? 'not_configured' : 'disconnected',
    configured: Boolean(databaseConfiguration.configured),
    connected: false,
    databaseName: databaseConfiguration.databaseName,
    checkedAt: new Date().toISOString(),
    error: safe,
  };
};

const ensureSessionUser = async (connection, user) => {
  const userId = String(
    user?.id || `user-${crypto.createHash('sha256').update(String(user?.email || '')).digest('hex').slice(0, 24)}`
  ).slice(0, 80);
  const email = String(user?.email || `${userId}@local.casex`).slice(0, 254);
  const name = String(user?.name || 'CaseX Investigator').slice(0, 120);
  await connection.execute(
    'INSERT INTO users (user_id,email,full_name,badge_number,department,role) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE user_id=user_id',
    [userId, email, name, user?.badgeNumber || null, user?.department || null, user?.role || 'INVESTIGATOR']
  );
  const [rows] = await connection.execute('SELECT user_id FROM users WHERE email = ? LIMIT 1', [email]);
  return rows[0].user_id;
};

export const createDatabaseRouter = requireSession => {
  const router = Router();

  router.get('/data/snapshot', requireSession, async (_req, res) => {
    try {
      const [caseRows] = await queryDatabase('SELECT record_json FROM cases ORDER BY case_id');
      const [suspectRows] = await queryDatabase('SELECT cs.case_id AS caseId, s.record_json FROM case_suspects cs JOIN suspects s ON s.suspect_id=cs.suspect_id ORDER BY cs.case_id,s.suspect_id');
      const [witnessRows] = await queryDatabase('SELECT cw.case_id AS caseId, w.record_json FROM case_witnesses cw JOIN witnesses w ON w.witness_id=cw.witness_id ORDER BY cw.case_id,w.witness_id');
      const [evidenceRows] = await queryDatabase('SELECT case_id AS caseId, record_json FROM evidence ORDER BY case_id,evidence_id');
      const [sceneRows] = await queryDatabase('SELECT case_id AS caseId, record_json FROM crime_scenes ORDER BY case_id');
      const [relationshipRows] = await queryDatabase('SELECT relationship_id AS relationshipId, case_id AS caseId, source_record_type AS sourceType, source_record_id AS sourceId, target_record_type AS targetType, target_record_id AS targetId, relationship_label AS label, verification_status AS verificationStatus, record_json FROM case_relationships ORDER BY case_id,relationship_id');
      const [taskRows] = await queryDatabase('SELECT record_json FROM case_tasks ORDER BY task_id');
      const [noteRows] = await queryDatabase('SELECT record_json FROM case_notes ORDER BY note_id');
      const [transferRows] = await queryDatabase('SELECT record_json FROM custody_transfers ORDER BY transfer_id');
      const [activityRows] = await queryDatabase('SELECT record_json FROM audit_logs ORDER BY created_at DESC LIMIT 1000');

      const cases = caseRows.map(rowRecord).filter(Boolean);
      const caseById = new Map(cases.map(item => [item.id, item]));
      const appendById = (list, item) => {
        if (item?.id && !list.some(existing => existing?.id === item.id)) list.push(item);
      };

      for (const row of suspectRows) {
        const item = rowRecord(row);
        const record = caseById.get(row.caseId);
        if (record && item) {
          record.suspects ||= [];
          appendById(record.suspects, item);
        }
      }
      for (const row of witnessRows) {
        const item = rowRecord(row);
        const record = caseById.get(row.caseId);
        if (record && item) {
          record.witnesses ||= [];
          appendById(record.witnesses, item);
        }
      }
      for (const row of evidenceRows) {
        const item = rowRecord(row);
        const record = caseById.get(row.caseId);
        if (record && item) {
          record.evidenceList ||= [];
          appendById(record.evidenceList, item);
        }
      }
      for (const row of sceneRows) {
        const record = caseById.get(row.caseId);
        const scene = rowRecord(row);
        if (record && scene) record.crimeScene = scene;
      }

      const titleById = new Map();
      for (const record of cases) {
        for (const item of [...(record.suspects || []), ...(record.witnesses || []), ...(record.evidenceList || [])]) {
          titleById.set(item.id, item.name || item.full_name || item.title || item.id);
        }
        record.boardNodes ||= [];
        record.boardConnections ||= [];
      }

      for (const row of relationshipRows) {
        const record = caseById.get(row.caseId);
        if (!record) continue;
        const sourceNodeId = `${row.caseId}:node:${row.sourceType}:${row.sourceId}`;
        const targetNodeId = `${row.caseId}:node:${row.targetType}:${row.targetId}`;
        for (const [id, type, refId] of [[sourceNodeId, row.sourceType, row.sourceId], [targetNodeId, row.targetType, row.targetId]]) {
          if (!record.boardNodes.some(node => node.id === id)) {
            record.boardNodes.push({
              id,
              type,
              title: titleById.get(refId) || refId,
              subtitle: `${type} · recorded association`,
              x: record.boardNodes.length * 190 + 120,
              y: 160,
              refId,
            });
          }
        }
        const saved = rowRecord(row) || {};
        const connection = {
          id: saved.id || row.relationshipId,
          databaseRelationshipId: row.relationshipId,
          fromId: sourceNodeId,
          toId: targetNodeId,
          label: row.label || 'Recorded association',
          verificationStatus: row.verificationStatus,
        };
        const previousIndex = record.boardConnections.findIndex(item => item.id === connection.id);
        if (previousIndex < 0) record.boardConnections.push(connection);
        else record.boardConnections[previousIndex] = connection;
      }

      return res.json({
        cases,
        tasks: taskRows.map(rowRecord).filter(Boolean),
        notes: noteRows.map(rowRecord).filter(Boolean),
        custodyTransfers: transferRows.map(rowRecord).filter(Boolean),
        activities: activityRows.map(rowRecord).filter(item => item && item.id && item.actionType),
      });
    } catch (error) {
      return unavailable(res, error);
    }
  });

  router.post('/data/snapshot', requireSession, async (req, res) => {
    const payload = req.body || {};
    const cases = Array.isArray(payload.cases) ? payload.cases : [];
    const tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
    const notes = Array.isArray(payload.notes) ? payload.notes : [];
    const transfers = Array.isArray(payload.custodyTransfers) ? payload.custodyTransfers : [];
    const activities = Array.isArray(payload.activities) ? payload.activities : [];
    if (cases.length > 500 || tasks.length > 5000 || notes.length > 5000 || transfers.length > 10000 || activities.length > 10000) {
      return res.status(413).json({ error: 'Snapshot exceeds the supported record limits.' });
    }
    try {
      const result = await withDatabaseTransaction(async connection => {
        const userId = await ensureSessionUser(connection, req.user);
        const upsert = async (table, idColumn, id, values) => {
          const columns = Object.keys(values);
          const fields = [idColumn, ...columns];
          const parameters = [id, ...columns.map(column => values[column] ?? null)];
          const updates = columns.map(column => `\`${column}\`=VALUES(\`${column}\`)`).join(',');
          await connection.execute(
            `INSERT INTO \`${table}\` (${fields.map(field => `\`${field}\``).join(',')}) VALUES (${fields.map(() => '?').join(',')}) ON DUPLICATE KEY UPDATE ${updates}`,
            parameters
          );
        };
        const link = async (table, caseId, recordId, label) => {
          await connection.execute(
            `INSERT INTO \`${table}\` (case_id,${table === 'case_suspects' ? 'suspect_id' : 'witness_id'},association_type) VALUES (?,?,?) ON DUPLICATE KEY UPDATE association_type=VALUES(association_type)`,
            [caseId, recordId, label]
          );
        };

        for (const caseRecord of cases) {
          const caseId = String(caseRecord?.id || '').trim();
          if (!caseId) continue;
          await upsert('cases', 'case_id', caseId, {
            title: caseRecord.title || caseId,
            case_type: caseRecord.type || 'GENERAL',
            status: caseRecord.status || 'ACTIVE',
            priority: caseRecord.priority || 'MEDIUM',
            location: caseRecord.location || null,
            incident_date: caseRecord.incidentDate || null,
            lead_investigator_id: caseRecord.leadInvestigatorId || userId,
            short_description: caseRecord.shortDescription || null,
            full_briefing: caseRecord.fullBriefing || null,
            progress: Math.max(0, Math.min(100, Number(caseRecord.progress) || 0)),
            is_archived: Boolean(caseRecord.isArchived),
            record_json: JSON.stringify(caseRecord),
          });
          for (const person of caseRecord.suspects || []) {
            if (!person?.id) continue;
            await upsert('suspects', 'suspect_id', String(person.id), {
              full_name: person.name || person.full_name || 'Unnamed suspect',
              status: person.status || 'PERSON OF INTEREST',
              occupation: person.occupation || null,
              alibi_status: person.alibiStatus || null,
              notes: person.notes || person.interrogationNotes || null,
              record_json: JSON.stringify(person),
            });
            await link('case_suspects', caseId, String(person.id), person.status || 'PERSON OF INTEREST');
          }
          for (const person of caseRecord.witnesses || []) {
            if (!person?.id) continue;
            await upsert('witnesses', 'witness_id', String(person.id), {
              full_name: person.name || person.full_name || 'Unnamed witness',
              role: person.role || person.occupation || null,
              verification_status: person.verificationStatus || 'UNVERIFIED',
              statement: person.statement || null,
              record_json: JSON.stringify(person),
            });
            await link('case_witnesses', caseId, String(person.id), 'WITNESS');
          }
          if (caseRecord.crimeScene) {
            const scene = caseRecord.crimeScene;
            await upsert('crime_scenes', 'scene_id', String(scene.id || `scene-${caseId}`), {
              case_id: caseId,
              scene_name: scene.name || 'Recorded scene',
              environment_description: scene.environmentDescription || null,
              dimensions: scene.dimensions || null,
              hotspots_json: JSON.stringify(scene.hotspots || []),
              record_json: JSON.stringify(scene),
            });
          }
          for (const item of caseRecord.evidenceList || []) {
            if (!item?.id) continue;
            await upsert('evidence', 'evidence_id', String(item.id), {
              case_id: caseId,
              evidence_code: String(item.code || item.id),
              title: item.title || 'Untitled evidence',
              category: item.category || null,
              description: item.description || null,
              location_found: item.locationFound || null,
              collected_at: item.timestamp || item.collectedAt || null,
              collected_by: item.collectedBy || item.collector || null,
              review_status: item.reviewStatus || 'PENDING_REVIEW',
              current_custodian: item.currentCustodian || null,
              storage_location: item.storageLocation || null,
              sha256: item.sha256 || null,
              record_json: JSON.stringify(item),
            });
          }
          const boardNodes = new Map((caseRecord.boardNodes || []).map(node => [node.id, node]));
          for (const conn of caseRecord.boardConnections || []) {
            const from = boardNodes.get(conn.fromNodeId || conn.fromId);
            const to = boardNodes.get(conn.toNodeId || conn.toId);
            if (!from || !to) continue;
            const relationshipId = String(conn.databaseRelationshipId || `${caseId}:${conn.id || crypto.randomUUID()}`).slice(0, 128);
            await upsert('case_relationships', 'relationship_id', relationshipId, {
              case_id: caseId,
              source_record_type: from.type || 'BOARD_NODE',
              source_record_id: String(from.refId || from.id),
              target_record_type: to.type || 'BOARD_NODE',
              target_record_id: String(to.refId || to.id),
              relationship_label: conn.label || null,
              verification_status: 'UNVERIFIED',
              created_by_user_id: userId,
              record_json: JSON.stringify(conn),
            });
          }
        }

        for (const item of transfers) {
          if (!item?.id || !item.evidenceId) continue;
          await upsert('custody_transfers', 'transfer_id', String(item.id), {
            evidence_id: String(item.evidenceId),
            transferred_by_user_id: item.transferredByUserId || null,
            received_by_user_id: item.receivedByUserId || null,
            transfer_date: String(item.transferDate || new Date().toISOString()),
            storage_location: String(item.storageLocation || 'Not recorded'),
            notes: item.notes || null,
            record_json: JSON.stringify(item),
          });
        }
        for (const item of tasks) {
          if (!item?.id || !item.caseId) continue;
          await upsert('case_tasks', 'task_id', String(item.id), {
            case_id: String(item.caseId),
            title: item.title || item.id,
            description: item.description || null,
            priority: item.priority || 'MEDIUM',
            status: item.status || 'TODO',
            assigned_to_user_id: item.assignedToUserId || null,
            due_at: item.dueDate || null,
            record_json: JSON.stringify(item),
            completed_at: item.status === 'COMPLETED' ? new Date() : null,
          });
        }
        for (const item of notes) {
          if (!item?.id || !item.caseId) continue;
          await upsert('case_notes', 'note_id', String(item.id), {
            case_id: String(item.caseId),
            author_user_id: item.authorUserId || userId,
            title: item.title || item.id,
            content: item.content || '',
            category: item.category || 'GENERAL',
            associated_evidence_ids_json: JSON.stringify(item.associatedEvidenceIds || []),
            associated_suspect_ids_json: JSON.stringify(item.associatedSuspectIds || []),
            record_json: JSON.stringify(item),
          });
        }
        for (const activity of activities) {
          if (!activity?.id || !activity.actionType) continue;
          const validCaseId = cases.some(caseRecord => caseRecord.id === activity.caseId) ? activity.caseId : null;
          await connection.execute(
            'INSERT IGNORE INTO audit_logs (audit_id,user_id,case_id,action,entity_type,record_id,summary,record_json,created_at) VALUES (?,?,?,?,?,?,?,?,COALESCE(?,CURRENT_TIMESTAMP))',
            [
              String(activity.id).slice(0, 128),
              userId,
              validCaseId,
              activity.actionType,
              activity.entityType || 'CASE',
              activity.relatedRecordId || null,
              activity.description || activity.actionType,
              JSON.stringify(activity),
              activity.timestamp && !Number.isNaN(Date.parse(activity.timestamp)) ? new Date(activity.timestamp) : null,
            ]
          );
        }

        const removed = payload.deletedRecords || {};
        for (const id of removed.caseRelationships || []) await connection.execute('DELETE FROM case_relationships WHERE relationship_id=?', [id]);
        for (const id of removed.custodyTransfers || []) await connection.execute('DELETE FROM custody_transfers WHERE transfer_id=?', [id]);
        for (const id of removed.tasks || []) await connection.execute('DELETE FROM case_tasks WHERE task_id=?', [id]);
        for (const id of removed.notes || []) await connection.execute('DELETE FROM case_notes WHERE note_id=?', [id]);
        for (const id of removed.crimeScenes || []) await connection.execute('DELETE FROM crime_scenes WHERE scene_id=?', [id]);
        for (const id of removed.evidence || []) await connection.execute('DELETE FROM evidence WHERE evidence_id=?', [id]);
        for (const pair of removed.caseSuspects || []) {
          const [caseId, suspectId] = String(pair).split('|');
          if (caseId && suspectId) await connection.execute('DELETE FROM case_suspects WHERE case_id=? AND suspect_id=?', [caseId, suspectId]);
        }
        for (const pair of removed.caseWitnesses || []) {
          const [caseId, witnessId] = String(pair).split('|');
          if (caseId && witnessId) await connection.execute('DELETE FROM case_witnesses WHERE case_id=? AND witness_id=?', [caseId, witnessId]);
        }
        for (const id of removed.suspects || []) await connection.execute('DELETE FROM suspects WHERE suspect_id=?', [id]);
        for (const id of removed.witnesses || []) await connection.execute('DELETE FROM witnesses WHERE witness_id=?', [id]);
        for (const id of removed.cases || []) await connection.execute('DELETE FROM cases WHERE case_id=?', [id]);

        return {
          cases: cases.length,
          tasks: tasks.length,
          notes: notes.length,
          custodyTransfers: transfers.length,
          activityItems: activities.length,
        };
      });
      return res.json({ success: true, synchronizedAt: new Date().toISOString(), counts: result });
    } catch (error) {
      return unavailable(res, error);
    }
  });

  router.get('/system/database-health', requireSession, async (_req, res) => {
    if (!databasePool) {
      return res.status(503).json(toPublicStatus(Object.assign(new Error(), { code: 'DB_NOT_CONFIGURED' })));
    }
    try {
      await queryDatabase('SELECT 1 AS connection_check');
      const [availableRows] = await queryDatabase(
        "SELECT TABLE_NAME AS tableName FROM information_schema.tables WHERE table_schema = ? AND table_type = 'BASE TABLE'",
        [databaseConfiguration.databaseName]
      );
      const availableTables = new Set(availableRows.map(row => row.tableName));
      const statistics = {};
      for (const table of TABLES.filter(name => availableTables.has(name))) {
        const [[count]] = await queryDatabase(`SELECT COUNT(*) AS total FROM \`${table}\``);
        statistics[table] = Number(count.total);
      }
      const missingTables = TABLES.filter(table => !availableTables.has(table));
      return res.json({
        status: missingTables.length ? 'degraded' : 'connected',
        configured: true,
        connected: true,
        schemaInstalled: missingTables.length === 0,
        databaseName: databaseConfiguration.databaseName,
        totalTables: availableTables.size,
        recordCounts: statistics,
        missingTables,
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      return res.status(503).json(toPublicStatus(error));
    }
  });

  router.get('/system/database-explorer', requireSession, async (req, res) => {
    const requestedTable = String(req.query.table || '').trim();
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(10, Number.parseInt(req.query.pageSize, 10) || 25));
    const search = String(req.query.search || '').trim().slice(0, 120);
    if (requestedTable.length > 64) return res.status(400).json({ error: 'Unknown database table.' });
    try {
      const [presentRows] = await queryDatabase(
        "SELECT TABLE_NAME AS tableName FROM information_schema.tables WHERE table_schema=? AND table_type='BASE TABLE' ORDER BY TABLE_NAME",
        [databaseConfiguration.databaseName]
      );
      const available = new Set(presentRows.map(row => row.tableName));
      const tables = [];
      let totalRecords = 0;
      for (const table of available) {
        const [[countRow]] = await queryDatabase(`SELECT COUNT(*) AS total FROM \`${table}\``);
        const count = Number(countRow.total);
        totalRecords += count;
        tables.push({ name: table, count });
      }
      let selected = null;
      if (requestedTable) {
        if (!available.has(requestedTable)) {
          return res.status(404).json({ error: 'The requested table is not present in the configured database.' });
        }
        const [columnRows] = await queryDatabase(
          'SELECT COLUMN_NAME AS name, COLUMN_TYPE AS type, IS_NULLABLE AS isNullable, COLUMN_DEFAULT AS defaultValue, COLUMN_KEY AS columnKey, EXTRA AS extra FROM information_schema.columns WHERE TABLE_SCHEMA=? AND TABLE_NAME=? ORDER BY ORDINAL_POSITION',
          [databaseConfiguration.databaseName, requestedTable]
        );
        const [keyRows] = await queryDatabase(
          'SELECT COLUMN_NAME AS columnName, CONSTRAINT_NAME AS constraintName, REFERENCED_TABLE_NAME AS referencedTable, REFERENCED_COLUMN_NAME AS referencedColumn FROM information_schema.key_column_usage WHERE TABLE_SCHEMA=? AND TABLE_NAME=? AND REFERENCED_TABLE_NAME IS NOT NULL',
          [databaseConfiguration.databaseName, requestedTable]
        );
        const foreignKeys = new Map(
          keyRows.map(row => [
            row.columnName,
            { table: row.referencedTable, column: row.referencedColumn, constraint: row.constraintName },
          ])
        );
        const hidden = /password|passwd|otp|token|secret|api.?key|credential/i;
        const columns = columnRows.filter(column => !hidden.test(column.name));
        const safeTable = requestedTable.replaceAll('`', '``');
        const searchable = columns.filter(column => !/blob|binary|geometry/i.test(column.type));
        const where =
          search && searchable.length
            ? ` WHERE (${searchable.map(column => `CAST(\`${column.name.replaceAll('`', '``')}\` AS CHAR) LIKE ?`).join(' OR ')})`
            : '';
        const params = search && searchable.length ? searchable.map(() => `%${search}%`) : [];
        const [[filteredCount]] = await queryDatabase(`SELECT COUNT(*) AS total FROM \`${safeTable}\`${where}`, params);
        const orderColumn = columns.find(column => column.columnKey === 'PRI')?.name || columns[0]?.name;
        const safeOrder = String(orderColumn || '').replaceAll('`', '``');
        const selectColumns = columns.map(column => `\`${column.name.replaceAll('`', '``')}\``).join(',');
        const limitValue = Number(pageSize);
        const offsetValue = Number((page - 1) * pageSize);
        const [records] = await queryDatabase(
          `SELECT ${selectColumns} FROM \`${safeTable}\`${where}${safeOrder ? ` ORDER BY \`${safeOrder}\`` : ''} LIMIT ${limitValue} OFFSET ${offsetValue}`,
          params
        );
        selected = {
          name: requestedTable,
          columns: columns.map(column => ({
            ...column,
            pk: column.columnKey === 'PRI',
            fk: foreignKeys.get(column.name) || null,
          })),
          records,
          page,
          pageSize,
          total: Number(filteredCount.total),
          pages: Math.max(1, Math.ceil(Number(filteredCount.total) / pageSize)),
        };
      }
      return res.json({
        connected: true,
        databaseName: databaseConfiguration.databaseName,
        totalTables: tables.length,
        totalRecords,
        tables,
        selected,
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      return unavailable(res, error);
    }
  });

  router.get('/system/schema', requireSession, async (_req, res) => {
    try {
      const [columnRows] = await queryDatabase(
        `SELECT c.TABLE_NAME AS tableName, c.COLUMN_NAME AS columnName, c.COLUMN_TYPE AS columnType, c.IS_NULLABLE AS isNullable, c.COLUMN_DEFAULT AS columnDefault, c.COLUMN_KEY AS columnKey, c.EXTRA AS extra, c.ORDINAL_POSITION AS position, c.COLUMN_COMMENT AS columnComment, k.CONSTRAINT_NAME AS constraintName, k.REFERENCED_TABLE_NAME AS referencedTable, k.REFERENCED_COLUMN_NAME AS referencedColumn FROM information_schema.columns c LEFT JOIN information_schema.key_column_usage k ON k.TABLE_SCHEMA=c.TABLE_SCHEMA AND k.TABLE_NAME=c.TABLE_NAME AND k.COLUMN_NAME=c.COLUMN_NAME AND k.REFERENCED_TABLE_NAME IS NOT NULL WHERE c.TABLE_SCHEMA=? ORDER BY c.TABLE_NAME,c.ORDINAL_POSITION`,
        [databaseConfiguration.databaseName]
      );
      const [indexRows] = await queryDatabase(
        'SELECT TABLE_NAME AS tableName, INDEX_NAME AS indexName, COLUMN_NAME AS columnName, SEQ_IN_INDEX AS sequence, NON_UNIQUE AS nonUnique, COUNT(*) OVER (PARTITION BY TABLE_NAME,INDEX_NAME) AS indexColumns FROM information_schema.statistics WHERE TABLE_SCHEMA=?',
        [databaseConfiguration.databaseName]
      );
      const indexByColumn = new Set(
        indexRows
          .filter(row => Number(row.nonUnique) === 0 && Number(row.indexColumns) === 1)
          .map(row => `${row.tableName}.${row.columnName}`)
      );
      const tablesMap = new Map();
      const relationships = [];
      for (const row of columnRows) {
        if (!tablesMap.has(row.tableName)) {
          tablesMap.set(row.tableName, {
            name: row.tableName,
            category: 'Database',
            description: 'Live MySQL table metadata.',
            columns: [],
            createSql: '',
          });
        }
        const column = {
          name: row.columnName,
          type: row.columnType,
          pk: row.columnKey === 'PRI',
          fk: row.referencedTable ? { table: row.referencedTable, column: row.referencedColumn } : null,
          notNull: row.isNullable === 'NO',
          unique: indexByColumn.has(`${row.tableName}.${row.columnName}`) && row.columnKey !== 'PRI',
          default: row.columnDefault === null ? null : String(row.columnDefault),
          extra: row.extra,
          description: row.columnComment || '',
        };
        tablesMap.get(row.tableName).columns.push(column);
        if (column.fk) {
          relationships.push({
            kind: 'foreign-key',
            from: row.referencedTable,
            to: row.tableName,
            sourceColumn: row.referencedColumn,
            targetColumn: row.columnName,
            pk: row.referencedColumn,
            fk: row.columnName,
            constraint: row.constraintName,
            type: indexByColumn.has(`${row.tableName}.${row.columnName}`) ? 'One-to-One' : 'One-to-Many',
            cardinality: indexByColumn.has(`${row.tableName}.${row.columnName}`) ? '1 : 0..1' : '1 : 0..N',
          });
        }
      }
      let totalRecords = 0;
      for (const table of tablesMap.values()) {
        const primaryColumns = indexRows
          .filter(row => row.tableName === table.name && row.indexName === 'PRIMARY')
          .sort((a, b) => Number(a.sequence) - Number(b.sequence))
          .map(row => row.columnName);
        table.compositePrimaryKey = primaryColumns.length > 1 ? primaryColumns : [];
        const safeName = table.name.replaceAll('`', '``');
        const [showRows] = await queryDatabase(`SHOW CREATE TABLE \`${safeName}\``);
        table.createSql = showRows[0]?.['Create Table'] || '';
        const [[countRow]] = await queryDatabase(`SELECT COUNT(*) AS total FROM \`${safeName}\``);
        table.recordCount = Number(countRow.total);
        totalRecords += table.recordCount;
      }
      return res.json({
        connected: true,
        databaseName: databaseConfiguration.databaseName,
        totalTables: tablesMap.size,
        totalRecords,
        tables: Array.from(tablesMap.values()),
        relationships,
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      return unavailable(res, error);
    }
  });

  return router;
};