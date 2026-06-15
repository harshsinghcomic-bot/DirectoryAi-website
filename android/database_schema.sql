-- DirectoryAI: Database DDL Schema for Android (SQLite / SQLite Room Compatibility)

-- 1. Users Table: Secure Citizen Profiles
CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    email TEXT NOT NULL,
    profile_photo TEXT,
    location TEXT NOT NULL,
    date_joined TEXT NOT NULL, -- ISO-8601 string representation
    status TEXT NOT NULL DEFAULT 'ACTIVE', -- 'ACTIVE', 'INACTIVE'
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- 2. Professional Worker Table: Gig listings mapped to verified Citizens
CREATE TABLE IF NOT EXISTS professional_workers (
    worker_id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    profession TEXT NOT NULL,
    department TEXT NOT NULL,
    primary_skill TEXT NOT NULL,
    secondary_skills TEXT NOT NULL, -- Comma-separated or serialized JSON string representation
    experience INTEGER NOT NULL DEFAULT 0,
    languages TEXT NOT NULL, -- Comma-separated values
    description TEXT NOT NULL,
    work_area TEXT NOT NULL,
    portfolio_images TEXT, -- Comma-separated list of image URIs/URLs
    gov_id_photo TEXT, -- Optional Government ID Image URI
    verification_doc TEXT, -- Reference to verifying license / service award image
    verification_status TEXT NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'PENDING_VERIFICATION', 'APPROVED', 'REJECTED', 'SUSPENDED'
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 3. Profile Change Requests Table: Admin-curated buffer for sensitive qualifications edits
CREATE TABLE IF NOT EXISTS profile_change_requests (
    request_id TEXT PRIMARY KEY NOT NULL,
    worker_id TEXT NOT NULL,
    field_name TEXT NOT NULL, -- 'profession', 'department', 'primary_skill', 'secondary_skills'
    old_value TEXT NOT NULL,
    new_value TEXT NOT NULL,
    request_status TEXT NOT NULL DEFAULT 'PENDING_REVIEW', -- 'PENDING_REVIEW', 'APPROVED', 'REJECTED'
    admin_remark TEXT,
    submitted_at TEXT NOT NULL, -- ISO-8601 string
    reviewed_at TEXT, -- ISO-8601 string
    FOREIGN KEY (worker_id) REFERENCES professional_workers(worker_id) ON DELETE CASCADE
);

-- Indexes for lightning fast lookups
CREATE INDEX IF NOT EXISTS idx_users_mobile ON users(mobile);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_workers_user ON professional_workers(user_id);
CREATE INDEX IF NOT EXISTS idx_workers_status ON professional_workers(verification_status);
CREATE INDEX IF NOT EXISTS idx_requests_status ON profile_change_requests(request_status);
