-- ============================================================
-- 04_seed.sql
-- Local development seed data for Quanta. Runs once, on an empty
-- database, after 01_migrate.sql and 03_vector.sql.
--
-- Runs inside one transaction: if any insert fails, nothing is
-- kept, so the database is never left half-seeded.
--
-- Insert order follows the foreign keys:
--   users -> companies -> workspaces / team / classes / categories
--   -> cost_centers -> materials / labour / overheads -> recipes
--   -> recipe line items and class links -> projects -> takeoffs
-- ============================================================

BEGIN;

TRUNCATE TABLE
  conversations,
  document_embeddings,
  documents,
  takeoff_items,
  recipe_site_classes,
  recipe_building_classes,
  recipe_wind_classes,
  site_classes,
  building_classes,
  wind_classes,
  cost_centers,
  recipe_overheads,
  recipe_labour,
  recipe_materials,
  recipes,
  overheads,
  labour,
  materials,
  categories,
  company_trade_codes,
  australian_trade_codes,
  company_team_members,
  projects,
  workspaces,
  companies,
  users
RESTART IDENTITY CASCADE;

-- ============================================================
-- USERS
-- Linked to a real Clerk account (clerkId set) so logging in
-- as this person immediately shows this seed data.
-- ============================================================

INSERT INTO users (id, "clerkId", email, "firstName", "lastName", phone, "createdAt", "updatedAt")
VALUES
  ('seed-user-001', 'user_3K3xuh2kmIlFegNzSlv5y6Qyyvs', 'john.smith@abcconstruction.com.au', 'John', 'Smith', '0412 345 678', NOW(), NOW());

-- ============================================================
-- COMPANIES
-- Phones are in international form (+61...), the way the API
-- stores them once Zod has checked them.
-- ============================================================

INSERT INTO companies (
  id, "userId", name, address, city, state, postcode, country,
  phone, email, "contactName", "contactPhone", "contactEmail",
  "companyType", "isArchived", "createdAt", "updatedAt"
)
VALUES
  ('seed-company-001', 'seed-user-001', 'ABC Construction', '123 Builder Street', 'Perth', 'WA', '6000', 'Australia', '+61890000000', 'info@abcconstruction.com.au', 'Jane Smith', '+61412000000', 'jane@abcconstruction.com.au', 'residential', false, NOW(), NOW());

-- ============================================================
-- WORKSPACES  (one workspace for this company -- Workspace
-- sits above Company only; nothing else references workspaceId)
-- ============================================================

INSERT INTO workspaces (id, "userId", "companyId", name, description, "isArchived", "createdAt", "updatedAt")
VALUES
  ('seed-ws-001', 'seed-user-001', 'seed-company-001', 'ABC Construction — Main Workspace', 'Default workspace for ABC Construction jobs', false, NOW(), NOW());

-- ============================================================
-- COMPANY TEAM MEMBERS
-- ============================================================

INSERT INTO company_team_members (
  id, "userId", "companyId", name, "lastName", email, "phoneNumber",
  position, "createdAt", "updatedAt"
)
VALUES
  ('seed-team-001', 'seed-user-001', 'seed-company-001', 'Jane', 'Smith',  'jane@abcconstruction.com.au', '0412 000 000', 'Office Manager',  NOW(), NOW()),
  ('seed-team-002', 'seed-user-001', 'seed-company-001', 'Mark', 'Taylor', 'mark@abcconstruction.com.au', '0412 111 333', 'Site Supervisor', NOW(), NOW());

-- ============================================================
-- AUSTRALIAN TRADE CODES  (global, shared master list)
-- ============================================================

INSERT INTO australian_trade_codes (id, code, name, level, unit, description, "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), '03000', 'Concrete',         'division', NULL, 'Concrete works',                      NOW(), NOW()),
  (gen_random_uuid(), '03100', 'Concrete Slab',    'section',  'm²', 'Reinforced concrete slabs on ground', NOW(), NOW()),
  (gen_random_uuid(), '04000', 'Masonry',          'division', NULL, 'Masonry works',                       NOW(), NOW()),
  (gen_random_uuid(), '04110', '110mm Brick Wall', 'item',     'm²', 'Single skin clay brick wall 110mm',   NOW(), NOW()),
  (gen_random_uuid(), '06000', 'Roofing',          'division', NULL, 'Roofing works',                       NOW(), NOW()),
  (gen_random_uuid(), '06100', 'Metal Roof Sheet', 'item',     'm²', 'Corrugated metal roof sheeting',      NOW(), NOW());

-- ============================================================
-- SITE CLASSES
-- Soil reactivity classes (AS 2870). Owned by the company
-- (companyId) and created by the user (userId). Names are unique
-- per company. Descriptions are kept short because the library's
-- site class pills show them after the name.
-- ============================================================

INSERT INTO site_classes (id, "userId", "companyId", name, description, "createdAt", "updatedAt")
VALUES
  ('seed-sc-a',  'seed-user-001', 'seed-company-001', 'Class A',  'Sand / rock',          NOW(), NOW()),
  ('seed-sc-s',  'seed-user-001', 'seed-company-001', 'Class S',  'Slightly reactive',    NOW(), NOW()),
  ('seed-sc-m',  'seed-user-001', 'seed-company-001', 'Class M',  'Moderately reactive',  NOW(), NOW()),
  ('seed-sc-h1', 'seed-user-001', 'seed-company-001', 'Class H1', 'Highly reactive',      NOW(), NOW()),
  ('seed-sc-h2', 'seed-user-001', 'seed-company-001', 'Class H2', 'Very highly reactive', NOW(), NOW()),
  ('seed-sc-e',  'seed-user-001', 'seed-company-001', 'Class E',  'Extremely reactive',   NOW(), NOW()),
  ('seed-sc-p',  'seed-user-001', 'seed-company-001', 'Class P',  'Problem site',         NOW(), NOW());

-- ============================================================
-- BUILDING CLASSES
-- Owned by the company (companyId) and created by the user
-- (userId). Names are unique per company. The names must match the
-- names in BUILDING_CLASSES (frontend recipeClassification) so the
-- tiles keep their glyphs. The library opens on 'Residential'.
-- ============================================================

INSERT INTO building_classes (id, "userId", "companyId", name, description, "createdAt", "updatedAt")
VALUES
  ('seed-bc-res', 'seed-user-001', 'seed-company-001', 'Residential',  'Houses, townhouses and apartments (NCC Class 1-4)',  NOW(), NOW()),
  ('seed-bc-com', 'seed-user-001', 'seed-company-001', 'Commercial',   'Offices, shops and public buildings (NCC Class 5, 6, 9)', NOW(), NOW()),
  ('seed-bc-ind', 'seed-user-001', 'seed-company-001', 'Industrial',   'Warehouses, factories and car parks (NCC Class 7-8)', NOW(), NOW()),
  ('seed-bc-out', 'seed-user-001', 'seed-company-001', 'Outbuildings', 'Garages, sheds and carports (NCC Class 10)',         NOW(), NOW());

-- ============================================================
-- WIND CLASSES
-- Wind classifications (AS 4055), with the design gust speed in
-- the description. Owned by the company (companyId) and created by
-- the user (userId). Names are unique per company.
-- ============================================================

INSERT INTO wind_classes (id, "userId", "companyId", name, description, "createdAt", "updatedAt")
VALUES
  ('seed-wc-n1', 'seed-user-001', 'seed-company-001', 'N1', 'Non-cyclonic, 34 m/s design gust',  NOW(), NOW()),
  ('seed-wc-n2', 'seed-user-001', 'seed-company-001', 'N2', 'Non-cyclonic, 40 m/s design gust',  NOW(), NOW()),
  ('seed-wc-n3', 'seed-user-001', 'seed-company-001', 'N3', 'Non-cyclonic, 50 m/s design gust',  NOW(), NOW()),
  ('seed-wc-n4', 'seed-user-001', 'seed-company-001', 'N4', 'Non-cyclonic, 61 m/s design gust',  NOW(), NOW()),
  ('seed-wc-n5', 'seed-user-001', 'seed-company-001', 'N5', 'Non-cyclonic, 74 m/s design gust',  NOW(), NOW()),
  ('seed-wc-n6', 'seed-user-001', 'seed-company-001', 'N6', 'Non-cyclonic, 86 m/s design gust',  NOW(), NOW());

-- ============================================================
-- CATEGORIES
-- ============================================================

INSERT INTO categories (id, "userId", "companyId", name, description, "isDefault", "createdAt", "updatedAt")
VALUES
  ('seed-cat-001', 'seed-user-001', 'seed-company-001', 'Masonry',  'Bricks, blocks and mortar',    true, NOW(), NOW()),
  ('seed-cat-002', 'seed-user-001', 'seed-company-001', 'Concrete', 'Concrete and reinforcement',   true, NOW(), NOW()),
  ('seed-cat-003', 'seed-user-001', 'seed-company-001', 'General',  'General labour and overheads', true, NOW(), NOW());

-- ============================================================
-- COST CENTERS
-- Every material, labour and overhead item belongs to one (the
-- costCenterId column is required). Codes are unique per company.
-- ============================================================

INSERT INTO cost_centers (id, "userId", "companyId", code, "subCode", name, description, "createdAt", "updatedAt")
VALUES
  ('seed-cc-001', 'seed-user-001', 'seed-company-001', '01', NULL, 'General',  'General labour and overheads', NOW(), NOW()),
  ('seed-cc-002', 'seed-user-001', 'seed-company-001', '03', NULL, 'Concrete', 'Concrete and reinforcement',   NOW(), NOW()),
  ('seed-cc-003', 'seed-user-001', 'seed-company-001', '04', NULL, 'Masonry',  'Bricks, blocks and mortar',    NOW(), NOW());

-- ============================================================
-- MATERIALS
-- ============================================================

INSERT INTO materials (id, "userId", "companyId", "categoryId", "siteClassId", "costCenterId", name, description, unit, "createdAt", "updatedAt")
VALUES
  ('seed-mat-001', 'seed-user-001', 'seed-company-001', 'seed-cat-001', NULL, 'seed-cc-003', 'Clay Brick',     'Standard clay brick 230x110x76mm', 'Nr', NOW(), NOW()),
  ('seed-mat-002', 'seed-user-001', 'seed-company-001', 'seed-cat-001', NULL, 'seed-cc-003', 'Cement Mix',     'General purpose mortar mix',       'm³', NOW(), NOW()),
  ('seed-mat-003', 'seed-user-001', 'seed-company-001', 'seed-cat-002', NULL, 'seed-cc-002', 'Concrete 25MPa', 'Ready mix concrete 25MPa',         'm³', NOW(), NOW());

-- ============================================================
-- LABOUR
-- ============================================================

INSERT INTO labour (id, "userId", "companyId", "categoryId", "siteClassId", "costCenterId", name, description, "labourType", unit, "createdAt", "updatedAt")
VALUES
  ('seed-lab-001', 'seed-user-001', 'seed-company-001', 'seed-cat-001', NULL, 'seed-cc-003', 'Bricklayer', 'Qualified bricklayer', 'trade',    'hr', NOW(), NOW()),
  ('seed-lab-002', 'seed-user-001', 'seed-company-001', 'seed-cat-003', NULL, 'seed-cc-001', 'Labourer',   'General labourer',     'labourer', 'hr', NOW(), NOW());

-- ============================================================
-- OVERHEADS
-- ============================================================

INSERT INTO overheads (id, "userId", "companyId", "categoryId", "siteClassId", "costCenterId", name, description, unit, "createdAt", "updatedAt")
VALUES
  ('seed-ovh-001', 'seed-user-001', 'seed-company-001', 'seed-cat-003', NULL, 'seed-cc-001', 'Scaffolding', 'External scaffolding hire', 'week', NOW(), NOW());

-- ============================================================
-- RECIPES
-- ============================================================

INSERT INTO recipes (id, "userId", "companyId", "categoryId", "siteClassId", name, description, unit, "isArchived", "createdAt", "updatedAt")
VALUES
  ('seed-rec-001', 'seed-user-001', 'seed-company-001', 'seed-cat-001', NULL, '110mm Brick Wall',        'Single skin clay brick wall 110mm thick',        'm²', false, NOW(), NOW()),
  ('seed-rec-002', 'seed-user-001', 'seed-company-001', 'seed-cat-002', NULL, 'Concrete Slab 150mm',     'Reinforced concrete slab 150mm thick on ground', 'm²', false, NOW(), NOW()),
  -- archived, so the "Show Archived" view and its count have something to show
  ('seed-rec-003', 'seed-user-001', 'seed-company-001', 'seed-cat-001', NULL, '230mm Double Brick Wall', 'Double skin clay brick wall 230mm thick',        'm²', true,  NOW(), NOW());

-- ── RECIPE MATERIALS ─────────────────────────────────────────

INSERT INTO recipe_materials (id, "userId", "recipeId", "materialId", quantity, unit, "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-001', 'seed-mat-001', 60,   'Nr', NOW(), NOW()),
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-001', 'seed-mat-002', 0.02, 'm³', NOW(), NOW()),
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-002', 'seed-mat-003', 0.15, 'm³', NOW(), NOW()),
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-003', 'seed-mat-001', 120,  'Nr', NOW(), NOW()),
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-003', 'seed-mat-002', 0.04, 'm³', NOW(), NOW());

-- ── RECIPE LABOUR ────────────────────────────────────────────

INSERT INTO recipe_labour (id, "userId", "recipeId", "labourId", quantity, unit, "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-001', 'seed-lab-001', 1,   'hr', NOW(), NOW()),
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-001', 'seed-lab-002', 0.5, 'hr', NOW(), NOW()),
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-002', 'seed-lab-002', 0.4, 'hr', NOW(), NOW());

-- ── RECIPE OVERHEADS ─────────────────────────────────────────

INSERT INTO recipe_overheads (id, "userId", "recipeId", "overheadId", quantity, unit, "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'seed-user-001', 'seed-rec-001', 'seed-ovh-001', 0.1, 'week', NOW(), NOW());

-- ── RECIPE BUILDING CLASSES ──────────────────────────────────
-- Which building classes each recipe suits. A recipe with no row
-- here won't show when the library is narrowed to a building class.
--   Brick wall:    Residential, Commercial
--   Slab:          Residential, Commercial, Industrial
--   Double brick:  Residential (archived)

INSERT INTO recipe_building_classes ("userId", "recipeId", "buildingClassId", "createdAt", "updatedAt")
VALUES
  ('seed-user-001', 'seed-rec-001', 'seed-bc-res', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-001', 'seed-bc-com', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-002', 'seed-bc-res', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-002', 'seed-bc-com', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-002', 'seed-bc-ind', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-003', 'seed-bc-res', NOW(), NOW());

-- ── RECIPE SITE CLASSES ──────────────────────────────────────
-- Which site classes each recipe suits.
--   Brick wall:    A, S, M
--   Slab:          A, S
--   Double brick:  A (archived)

INSERT INTO recipe_site_classes ("userId", "recipeId", "siteClassId", "createdAt", "updatedAt")
VALUES
  ('seed-user-001', 'seed-rec-001', 'seed-sc-a', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-001', 'seed-sc-s', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-001', 'seed-sc-m', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-002', 'seed-sc-a', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-002', 'seed-sc-s', NOW(), NOW()),
  ('seed-user-001', 'seed-rec-003', 'seed-sc-a', NOW(), NOW());

-- ============================================================
-- PROJECTS
-- One COMPLETED project + one INCOMPLETE project.
-- ============================================================

INSERT INTO projects (
  id, "userId", "companyId", "projectNumber", name, description,
  type, status, stage, "clientName", "clientEmail", "clientPhone",
  "siteContactName", "siteContactPhone", address, city, state,
  postcode, "startDate", "endDate", completed, "completedAt",
  "createdAt", "updatedAt"
)
VALUES
  -- incomplete
  (
    'seed-proj-001', 'seed-user-001', 'seed-company-001', 'ABC-2026-001', 'Smith Residence',
    'Single storey residential dwelling', 'single_storey', 'in_progress', 'superstructure',
    'Mr & Mrs Smith', 'smith@email.com.au', '0412 111 222',
    'Bob Smith', '0412 333 444', '45 Riverside Drive', 'Subiaco', 'WA', '6008',
    '2026-01-15', '2026-08-30', false, NULL, NOW(), NOW()
  ),
  -- completed
  (
    'seed-proj-002', 'seed-user-001', 'seed-company-001', 'ABC-2025-014', 'Turner Extension',
    'Rear extension and renovation', 'renovation', 'completed', 'closed',
    'Mrs Turner', 'turner@email.com.au', '0412 555 111',
    'Bob Smith', '0412 333 444', '7 Hawthorn Street', 'Nedlands', 'WA', '6009',
    '2025-05-01', '2025-10-12', true, '2025-10-12T15:30:00.000Z', NOW(), NOW()
  );

-- ============================================================
-- TAKEOFF ITEMS  (link recipes to projects)
-- Deterministic IDs (instead of gen_random_uuid()) so e2e tests
-- can reference specific rows directly.
-- ============================================================

INSERT INTO takeoff_items (
  id, "userId", "companyId", "projectId", "recipeId",
  description, measurement, unit, notes, "createdAt", "updatedAt"
)
VALUES
  ('seed-takeoff-101', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-001', 'North elevation brick wall',    40.8, 'm²', 'Window openings deducted',                         NOW(), NOW()),
  ('seed-takeoff-102', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-001', 'South elevation brick wall',    35.2, 'm²', NULL,                                               NOW(), NOW()),
  ('seed-takeoff-103', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-001', 'East elevation brick wall',     41.5, 'm²', 'Door opening deducted',                            NOW(), NOW()),
  ('seed-takeoff-104', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-001', 'West elevation brick wall',     38.2, 'm²', NULL,                                               NOW(), NOW()),
  ('seed-takeoff-105', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-001', 'North elevation brick wall',    40.8, 'm²', 'Window openings deducted',                         NOW(), NOW()),
  ('seed-takeoff-106', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-002', 'Ground floor concrete slab',    85.0, 'm²', 'Including garage slab',                            NOW(), NOW()),
  ('seed-takeoff-107', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-002', 'Garage slab',                   24.0, 'm²', NULL,                                               NOW(), NOW()),
  ('seed-takeoff-108', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-002', 'Front porch slab',               9.8, 'm²', 'Includes step-down to path',                       NOW(), NOW()),
  ('seed-takeoff-109', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-002', 'Ground floor concrete slab',    85.0, 'm²', 'Including garage slab',                            NOW(), NOW()),
  ('seed-takeoff-110', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-001', 'Rear boundary wall',            52.0, 'm²', NULL,                                               NOW(), NOW()),
  ('seed-takeoff-111', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-002', 'Rear patio slab',               33.5, 'm²', 'Slight fall to garden for drainage',               NOW(), NOW()),
  ('seed-takeoff-112', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-001', 'Side boundary wall',            29.0, 'm²', NULL,                                               NOW(), NOW()),
  ('seed-takeoff-113', 'seed-user-001', 'seed-company-001', 'seed-proj-001', NULL,           'Site clearance and levelling', 120.0, 'm²', 'No recipe assigned yet — pending scope confirmation', NOW(), NOW()),
  ('seed-takeoff-114', 'seed-user-001', 'seed-company-001', 'seed-proj-001', NULL,           'Fence removal and disposal',    18.0, 'm',  'No recipe assigned yet',                           NOW(), NOW()),
  ('seed-takeoff-115', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'seed-rec-002', 'Ground floor concrete slab',    85.0, 'm²', 'Including garage slab',                            NOW(), NOW());

-- ============================================================
-- DOCUMENTS + DOCUMENT EMBEDDINGS  (one specification, 3 pages)
-- Lets the assistant be tried locally without uploading a PDF.
-- document_embeddings holds one row per PDF page: chunkText = the
-- page text, chunkIndex = page order (starting at 0), pageNumber =
-- the PDF page (starting at 1). All three are required.
-- Note: the file list reads each file back from S3 by name, so
-- upload a PDF called Smith-Residence-Specification.pdf to the
-- bucket, or delete this document row, or the file list will fail.
-- ============================================================

INSERT INTO documents (id, "userId", "companyId", "projectId", name, "fileUrl", "fileType", "isArchived", "createdAt", "updatedAt")
VALUES
  ('seed-doc-001', 'seed-user-001', 'seed-company-001', 'seed-proj-001', 'Smith-Residence-Specification.pdf', 'Smith-Residence-Specification.pdf', 'application/pdf', false, NOW(), NOW());

INSERT INTO document_embeddings (id, "userId", "documentId", "chunkText", "chunkIndex", "pageNumber", "isArchived", "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'seed-user-001', 'seed-doc-001',
   E'SMITH RESIDENCE - SPECIFICATION\n1. GENERAL\n1.1 Single storey residential dwelling, 45 Riverside Drive, Subiaco WA.\n1.2 All work to comply with the National Construction Code and the referenced Australian Standards.\n1.3 Site classification and wind classification are to be confirmed on site by the engineer.',
   0, 1, false, NOW(), NOW()),
  (gen_random_uuid(), 'seed-user-001', 'seed-doc-001',
   E'3. CONCRETE\n3.1 Ground floor slab: 150 mm thick reinforced concrete slab on ground, 25 MPa.\n3.2 Minimum concrete cover to reinforcement: 40 mm for slabs on ground, 50 mm for edge beams and footings.\n3.3 Reinforcement to comply with AS/NZS 4671.',
   1, 2, false, NOW(), NOW()),
  (gen_random_uuid(), 'seed-user-001', 'seed-doc-001',
   E'4. MASONRY AND OPENINGS\n4.1 External walls: single skin 110 mm clay brick, mortar 1:1:6.\n4.2 Windows: six (6) aluminium framed windows, sizes as per the window schedule.\n4.3 Doors: three (3) external doors and seven (7) internal doors. Lintels to all openings in masonry to comply with AS 4773.',
   2, 3, false, NOW(), NOW());

COMMIT;

SELECT 'Quanta seed complete!' AS status;