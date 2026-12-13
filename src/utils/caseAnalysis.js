export const deriveCaseReadiness = (caseRecord, tasks = [], notes = [], interviews = []) => {
  if (!caseRecord) return { score: 0, completed: [], missing: [] };
  const caseTasks = tasks.filter(task => task.caseId === caseRecord.id);
  const evidence = caseRecord.evidenceList || [];
  const witnesses = caseRecord.witnesses || [];
  const checks = [
    ['Case and scene details recorded', Boolean(caseRecord.title && caseRecord.location && caseRecord.incidentDate)],
    ['At least one evidence item logged', evidence.length > 0],
    ['Evidence descriptions and collection locations recorded', evidence.length > 0 && evidence.every(item => Boolean(item.description?.trim() && item.locationFound?.trim()))],
    ['Custody history documented for every exhibit', evidence.length > 0 && evidence.every(item => Boolean(item.custodyHistory?.length || item.chainOfCustody?.length))],
    ['Forensic analysis recorded', (caseRecord.forensics || []).some(item => Boolean(item.result || item.findings || item.status === 'COMPLETED'))],
    ['Suspect or person-of-interest profiles recorded', (caseRecord.suspects || []).length > 0],
    ['Witness statements recorded', witnesses.length > 0 && witnesses.every(person => Boolean(person.statement?.trim()))],
    ['Witness interview documented', interviews.some(interview => interview.caseId === caseRecord.id) || witnesses.some(person => person.interviewHistory?.length)],
    ['Investigation timeline has entries', (caseRecord.timeline || []).length > 0],
    ['All assigned tasks completed', caseTasks.length > 0 && caseTasks.every(task => task.status === 'COMPLETED')],
    ['Investigation notes recorded', notes.some(note => note.caseId === caseRecord.id)],
    ['Final report preparation recorded', Boolean(caseRecord.report?.preparedAt || caseRecord.reportPreparedAt)],
  ];
  const completed = checks.filter(([, done]) => done).map(([label]) => label);
  const missing = checks.filter(([, done]) => !done).map(([label]) => label);
  return { score: Math.round((completed.length / checks.length) * 100), completed, missing, total: checks.length };
};

export const detectEvidenceConflicts = cases => {
  const seenIds = new Map();
  const seenCodes = new Map();
  const warnings = [];
  for (const caseRecord of cases || []) {
    for (const item of caseRecord.evidenceList || []) {
      const add = (priority, reason, action) => warnings.push({ id: `${caseRecord.id}-${item.id}-${warnings.length}`, priority, caseId: caseRecord.id, evidenceId: item.id, title: item.title || item.code || item.id, reason, action });
      if (!item.id || seenIds.has(item.id)) add('HIGH', `Duplicate or missing evidence record ID${item.id ? ` also seen in ${seenIds.get(item.id)}` : ''}.`, 'Confirm the source record and assign a unique identifier.');
      if (item.id) seenIds.set(item.id, caseRecord.id);
      if (!item.code || seenCodes.has(item.code)) add('HIGH', `Duplicate or missing evidence code${item.code ? ` also seen in ${seenCodes.get(item.code)}` : ''}.`, 'Check the evidence register and correct the code through a documented edit.');
      if (item.code) seenCodes.set(item.code, caseRecord.id);
      if (!item.locationFound?.trim()) add('MEDIUM', 'Collection location is missing.', 'Add the source location from the collection record.');
      if (!item.timestamp || Number.isNaN(Date.parse(item.timestamp))) add('MEDIUM', 'Collection date or time is missing or cannot be parsed.', 'Check and record the collection timestamp and its source.');
      if (!(item.custodyHistory?.length || item.chainOfCustody?.length || caseRecord.custodyTransfers?.some(transfer => transfer.evidenceId === item.id))) add('MEDIUM', 'No custody transfer entry is linked to this item.', 'Review the paper or digital custody log; do not infer a transfer.');
      if (!item.description?.trim()) add('LOW', 'Evidence description is missing.', 'Add a neutral description based on documented observations.');
      if (!item.caseId || item.caseId !== caseRecord.id) add('HIGH', 'Evidence record case association does not match its containing case.', 'Confirm the correct case association before editing the record.');
      if (!item.collectedBy && !item.collector) add('LOW', 'Collector information is not recorded.', 'Add the responsible collector from the intake record.');
      if (item.custodyHistory?.some(event => event.timestamp && item.timestamp && Date.parse(event.timestamp) < Date.parse(item.timestamp))) add('MEDIUM', 'A custody timestamp appears earlier than the recorded collection timestamp.', 'Compare original records and record a documented correction if needed.');
    }
  }
  return warnings;
};

export const buildCaseRelationships = caseRecord => {
  if (!caseRecord) return { nodes: [], edges: [] };
  const rootId = `case:${caseRecord.id}`;
  const nodes = [{ id: rootId, label: caseRecord.title, kind: 'case', route: `/cases/${caseRecord.id}`, record: caseRecord }];
  const edges = [];
  const addRecord = (record, kind, route, label) => {
    if (!record?.id) return;
    const id = `${kind}:${record.id}`;
    nodes.push({ id, label: label || record.title || record.name || record.code || record.id, kind, route, record });
    if (record.caseId === caseRecord.id || ['evidence', 'suspect', 'witness', 'event', 'task'].includes(kind)) edges.push({ from: id, to: rootId, kind: 'case record' });
  };
  (caseRecord.evidenceList || []).forEach(item => addRecord(item, 'evidence', `/cases/${caseRecord.id}/evidence/${item.id}`, item.code ? `${item.code} · ${item.title}` : item.title));
  (caseRecord.suspects || []).forEach(person => addRecord(person, 'suspect', `/cases/${caseRecord.id}/suspects/${person.id}`));
  (caseRecord.witnesses || []).forEach(person => addRecord(person, 'witness', `/cases/${caseRecord.id}/witnesses`));
  (caseRecord.timeline || []).forEach(event => addRecord(event, 'event', `/cases/${caseRecord.id}/timeline`));
  const idSet = new Set(nodes.map(node => node.id));
  for (const person of caseRecord.suspects || []) {
    const from = `suspect:${person.id}`;
    for (const evidenceId of person.evidenceLinks || person.linkedEvidence || []) {
      const to = `evidence:${evidenceId}`;
      if (idSet.has(from) && idSet.has(to)) edges.push({ from, to, kind: 'documented evidence association' });
    }
  }
  for (const event of caseRecord.timeline || []) {
    const from = `event:${event.id}`;
    const relatedIds = [...(event.relatedRecordIds || []), ...(event.relatedEvidenceIds || []), ...(event.evidenceId ? [event.evidenceId] : [])];
    for (const recordId of relatedIds) {
      const targets = [`evidence:${recordId}`, `suspect:${recordId}`, `witness:${recordId}`].filter(id => idSet.has(id));
      for (const to of targets) edges.push({ from, to, kind: 'documented event reference' });
    }
  }
  const locationMap = new Map();
  const locationSources = [
    { owner: rootId, value: caseRecord.location },
    { owner: rootId, value: caseRecord.crimeScene?.name || caseRecord.crimeScene?.location },
    ...(caseRecord.evidenceList || []).map(record => ({ owner: `evidence:${record.id}`, value: record.locationFound })),
    ...(caseRecord.timeline || []).map(record => ({ owner: `event:${record.id}`, value: record.location })),
  ];
  for (const source of locationSources) {
    const name = String(source.value || '').trim();
    if (!name) continue;
    const key = name.toLocaleLowerCase();
    let locationId = locationMap.get(key);
    if (!locationId) {
      locationId = `location:${key}`;
      locationMap.set(key, locationId);
      nodes.push({ id: locationId, label: name, kind: 'location', route: '/map', record: { location: name } });
    }
    if (source.owner !== locationId) edges.push({ from: source.owner, to: locationId, kind: 'same recorded location' });
  }
  return { nodes, edges };
};

// Builds an overview only from records stored inside each case and explicit saved links.
// Case membership is labelled separately from direct investigative associations.
export const buildRelationshipOverview = cases => {
  const nodes = [];
  const edges = [];
  const add = (record, kind, route, label, caseRecord, metadata = {}) => {
    if (!record?.id) return null;
    const id = `${kind}:${record.id}`;
    if (!nodes.some(node => node.id === id)) nodes.push({ id, label: label || record.title || record.name || record.code || record.id, kind, route, record, caseId: caseRecord.id, ...metadata });
    return id;
  };
  for (const caseRecord of cases || []) {
    if (!caseRecord?.id) continue;
    const caseNode = add(caseRecord, 'case', `/cases/${encodeURIComponent(caseRecord.id)}`, caseRecord.title, caseRecord);
    const linkToCase = id => { if (id) edges.push({ from: id, to: caseNode, kind: 'recorded case membership', certainty: 'recorded' }); };
    for (const evidence of caseRecord.evidenceList || []) linkToCase(add(evidence, 'evidence', `/cases/${encodeURIComponent(caseRecord.id)}/evidence/${encodeURIComponent(evidence.id)}`, evidence.code ? `${evidence.code} · ${evidence.title || evidence.id}` : undefined, caseRecord));
    for (const suspect of caseRecord.suspects || []) linkToCase(add(suspect, 'suspect', `/cases/${encodeURIComponent(caseRecord.id)}/suspects/${encodeURIComponent(suspect.id)}`, undefined, caseRecord));
    for (const witness of caseRecord.witnesses || []) linkToCase(add(witness, 'witness', `/cases/${encodeURIComponent(caseRecord.id)}/witnesses`, undefined, caseRecord));
    for (const event of caseRecord.timeline || []) linkToCase(add(event, 'event', `/cases/${encodeURIComponent(caseRecord.id)}/timeline`, event.title || event.description || event.id, caseRecord));
    const scene = caseRecord.crimeScene;
    if (scene) {
      const sceneRecord = { ...scene, id: scene.id || `scene-${caseRecord.id}`, caseId: caseRecord.id };
      linkToCase(add(sceneRecord, 'crimeScene', `/cases/${encodeURIComponent(caseRecord.id)}/crime-scene`, scene.name || 'Crime scene', caseRecord));
    }
    const investigatorName = String(caseRecord.leadInvestigator || '').trim();
    if (investigatorName) {
      const investigator = { id: `${caseRecord.id}:${investigatorName}`, name: investigatorName, role: 'Lead investigator', caseId: caseRecord.id };
      linkToCase(add(investigator, 'investigator', '/profile', investigatorName, caseRecord));
    }
    const ids = new Set(nodes.map(node => node.id));
    for (const suspect of caseRecord.suspects || []) {
      const from = `suspect:${suspect.id}`;
      for (const evidenceId of suspect.evidenceLinks || suspect.linkedEvidence || []) {
        const to = `evidence:${evidenceId}`;
        if (ids.has(from) && ids.has(to)) edges.push({ from, to, kind: 'recorded evidence reference', certainty: 'recorded' });
      }
    }
    for (const event of caseRecord.timeline || []) {
      const from = `event:${event.id}`;
      const related = [...(event.relatedRecordIds || []), ...(event.relatedEvidenceIds || []), ...(event.evidenceId ? [event.evidenceId] : [])];
      for (const recordId of related) {
        for (const kind of ['evidence', 'suspect', 'witness']) {
          const to = `${kind}:${recordId}`;
          if (ids.has(from) && ids.has(to)) edges.push({ from, to, kind: 'recorded event reference', certainty: 'recorded' });
        }
      }
    }
    const boardNodes = caseRecord.boardNodes || [];
    const boardById = new Map(boardNodes.map(node => [node.id, node]));
    const idForRef = refId => ['case', 'evidence', 'suspect', 'witness', 'event', 'crimeScene'].map(kind => `${kind}:${refId}`).find(id => ids.has(id));
    for (const connection of caseRecord.boardConnections || []) {
      const fromNode = boardById.get(connection.fromNodeId || connection.fromId);
      const toNode = boardById.get(connection.toNodeId || connection.toId);
      const from = fromNode?.refId && idForRef(fromNode.refId);
      const to = toNode?.refId && idForRef(toNode.refId);
      if (from && to) edges.push({ from, to, kind: `unverified board note${connection.label ? `: ${connection.label}` : ''}`, certainty: 'unverified' });
    }
  }
  return { nodes, edges };
};
