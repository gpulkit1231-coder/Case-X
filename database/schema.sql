CREATE TABLE IF NOT EXISTS users (
  user_id VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  badge_number VARCHAR(40) NULL,
  department VARCHAR(120) NULL,
  role VARCHAR(80) NOT NULL DEFAULT 'INVESTIGATOR',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_badge (badge_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS cases (
  case_id VARCHAR(128) NOT NULL,
  title VARCHAR(255) NOT NULL,
  case_type VARCHAR(120) NOT NULL,
  status VARCHAR(60) NOT NULL DEFAULT 'ACTIVE',
  priority VARCHAR(40) NOT NULL DEFAULT 'MEDIUM',
  location VARCHAR(500) NULL,
  incident_date VARCHAR(80) NULL,
  lead_investigator_id VARCHAR(80) NULL,
  short_description TEXT NULL,
  full_briefing LONGTEXT NULL,
  progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  record_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (case_id),
  CONSTRAINT chk_cases_progress CHECK (progress BETWEEN 0 AND 100),
  CONSTRAINT fk_cases_lead_investigator FOREIGN KEY (lead_investigator_id) REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_cases_status_priority (status, priority),
  INDEX idx_cases_incident_date (incident_date),
  FULLTEXT KEY ft_cases_search (title, short_description, full_briefing)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS suspects (
  suspect_id VARCHAR(128) NOT NULL,
  full_name VARCHAR(180) NOT NULL,
  status VARCHAR(60) NOT NULL DEFAULT 'PERSON OF INTEREST',
  occupation VARCHAR(180) NULL,
  alibi_status VARCHAR(60) NULL,
  notes LONGTEXT NULL,
  record_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (suspect_id),
  INDEX idx_suspects_name (full_name),
  INDEX idx_suspects_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS witnesses (
  witness_id VARCHAR(128) NOT NULL,
  full_name VARCHAR(180) NOT NULL,
  role VARCHAR(120) NULL,
  verification_status VARCHAR(60) NOT NULL DEFAULT 'UNVERIFIED',
  statement LONGTEXT NULL,
  record_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (witness_id),
  INDEX idx_witnesses_name (full_name),
  INDEX idx_witnesses_verification (verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS crime_scenes (
  scene_id VARCHAR(128) NOT NULL,
  case_id VARCHAR(128) NOT NULL,
  scene_name VARCHAR(255) NOT NULL,
  environment_description LONGTEXT NULL,
  dimensions VARCHAR(120) NULL,
  hotspots_json JSON NULL,
  record_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (scene_id),
  UNIQUE KEY uq_crime_scenes_case (case_id),
  CONSTRAINT fk_crime_scenes_case FOREIGN KEY (case_id) REFERENCES cases(case_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS evidence (
  evidence_id VARCHAR(128) NOT NULL,
  case_id VARCHAR(128) NOT NULL,
  evidence_code VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NULL,
  description LONGTEXT NULL,
  location_found VARCHAR(500) NULL,
  collected_at VARCHAR(80) NULL,
  collected_by VARCHAR(180) NULL,
  review_status VARCHAR(60) NOT NULL DEFAULT 'PENDING_REVIEW',
  current_custodian VARCHAR(180) NULL,
  storage_location VARCHAR(255) NULL,
  sha256 CHAR(64) NULL,
  record_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (evidence_id),
  UNIQUE KEY uq_evidence_code (evidence_code),
  CONSTRAINT fk_evidence_case FOREIGN KEY (case_id) REFERENCES cases(case_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_evidence_case_review (case_id, review_status),
  INDEX idx_evidence_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS case_suspects (
  case_id VARCHAR(128) NOT NULL,
  suspect_id VARCHAR(128) NOT NULL,
  association_type VARCHAR(80) NOT NULL DEFAULT 'PERSON OF INTEREST',
  linked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (case_id, suspect_id),
  CONSTRAINT fk_case_suspects_case FOREIGN KEY (case_id) REFERENCES cases(case_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_case_suspects_suspect FOREIGN KEY (suspect_id) REFERENCES suspects(suspect_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_case_suspects_suspect (suspect_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS case_witnesses (
  case_id VARCHAR(128) NOT NULL,
  witness_id VARCHAR(128) NOT NULL,
  association_type VARCHAR(80) NOT NULL DEFAULT 'WITNESS',
  linked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (case_id, witness_id),
  CONSTRAINT fk_case_witnesses_case FOREIGN KEY (case_id) REFERENCES cases(case_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_case_witnesses_witness FOREIGN KEY (witness_id) REFERENCES witnesses(witness_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_case_witnesses_witness (witness_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS custody_transfers (
  transfer_id VARCHAR(128) NOT NULL,
  evidence_id VARCHAR(128) NOT NULL,
  transferred_by_user_id VARCHAR(80) NULL,
  received_by_user_id VARCHAR(80) NULL,
  transfer_date VARCHAR(80) NOT NULL,
  storage_location VARCHAR(255) NOT NULL,
  notes LONGTEXT NULL,
  record_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (transfer_id),
  CONSTRAINT fk_custody_evidence FOREIGN KEY (evidence_id) REFERENCES evidence(evidence_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_custody_transferred_user FOREIGN KEY (transferred_by_user_id) REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_custody_received_user FOREIGN KEY (received_by_user_id) REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_custody_evidence_date (evidence_id, transfer_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS case_tasks (
  task_id VARCHAR(128) NOT NULL,
  case_id VARCHAR(128) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description LONGTEXT NULL,
  priority VARCHAR(40) NOT NULL DEFAULT 'MEDIUM',
  status VARCHAR(40) NOT NULL DEFAULT 'TODO',
  assigned_to_user_id VARCHAR(80) NULL,
  due_at VARCHAR(80) NULL,
  record_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  PRIMARY KEY (task_id),
  CONSTRAINT fk_case_tasks_case FOREIGN KEY (case_id) REFERENCES cases(case_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_case_tasks_assignee FOREIGN KEY (assigned_to_user_id) REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_case_tasks_status_due (case_id, status, due_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS case_notes (
  note_id VARCHAR(128) NOT NULL,
  case_id VARCHAR(128) NOT NULL,
  author_user_id VARCHAR(80) NULL,
  title VARCHAR(255) NOT NULL,
  content LONGTEXT NOT NULL,
  category VARCHAR(60) NOT NULL DEFAULT 'GENERAL',
  associated_evidence_ids_json JSON NULL,
  associated_suspect_ids_json JSON NULL,
  record_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (note_id),
  CONSTRAINT fk_case_notes_case FOREIGN KEY (case_id) REFERENCES cases(case_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_case_notes_author FOREIGN KEY (author_user_id) REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_case_notes_case_updated (case_id, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS case_relationships (
  relationship_id VARCHAR(128) NOT NULL,
  case_id VARCHAR(128) NOT NULL,
  source_record_type VARCHAR(60) NOT NULL,
  source_record_id VARCHAR(128) NOT NULL,
  target_record_type VARCHAR(60) NOT NULL,
  target_record_id VARCHAR(128) NOT NULL,
  relationship_label VARCHAR(255) NULL,
  verification_status VARCHAR(40) NOT NULL DEFAULT 'UNVERIFIED',
  created_by_user_id VARCHAR(80) NULL,
  record_json JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (relationship_id),
  CONSTRAINT fk_case_relationships_case FOREIGN KEY (case_id) REFERENCES cases(case_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_case_relationships_author FOREIGN KEY (created_by_user_id) REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_case_relationships_source (source_record_type, source_record_id),
  INDEX idx_case_relationships_target (target_record_type, target_record_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  audit_id VARCHAR(128) NOT NULL,
  user_id VARCHAR(80) NULL,
  case_id VARCHAR(128) NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(60) NOT NULL,
  record_id VARCHAR(128) NULL,
  summary TEXT NOT NULL,
  record_json JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (audit_id),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_audit_case FOREIGN KEY (case_id) REFERENCES cases(case_id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_audit_created_at (created_at),
  INDEX idx_audit_case_created (case_id, created_at),
  INDEX idx_audit_entity_record (entity_type, record_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
