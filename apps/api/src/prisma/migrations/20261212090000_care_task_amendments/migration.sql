-- Development databases created with db push already have the care_tasks table.
-- The earlier migration chain contains only the separate legacy tasks table.
CREATE TABLE IF NOT EXISTS "care_tasks" (
  "id" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "resident_id" TEXT NOT NULL REFERENCES "residents"("resident_id") ON UPDATE CASCADE,
  "description" TEXT NOT NULL,
  "assigned_staff_id" TEXT REFERENCES "staffs"("user_id") ON UPDATE CASCADE,
  "status" TEXT NOT NULL,
  "priority" TEXT NOT NULL,
  "due_at" TIMESTAMP(3) NOT NULL,
  "started_at" TIMESTAMP(3),
  "completed_at" TIMESTAMP(3),
  "completion_note" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL
);
CREATE INDEX IF NOT EXISTS "care_tasks_resident_id_idx" ON "care_tasks"("resident_id");
CREATE INDEX IF NOT EXISTS "care_tasks_status_idx" ON "care_tasks"("status");

ALTER TABLE "care_tasks" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "care_task_changes" (
  "task_id" TEXT NOT NULL REFERENCES "care_tasks"("id"),
  "version" INTEGER NOT NULL,
  "actor_id" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "before" JSONB NOT NULL,
  "after" JSONB NOT NULL,
  "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("task_id", "version")
);

-- Retain historical unassigned rows while enforcing assignment on future writes.
CREATE FUNCTION require_care_task_caregiver() RETURNS trigger LANGUAGE plpgsql AS $body$
BEGIN
  IF NEW.assigned_staff_id IS NULL THEN
    RAISE EXCEPTION 'A care task requires an assigned caregiver';
  END IF;
  RETURN NEW;
END;
$body$;

CREATE TRIGGER require_care_task_caregiver
  BEFORE INSERT OR UPDATE OF assigned_staff_id ON care_tasks
  FOR EACH ROW EXECUTE FUNCTION require_care_task_caregiver();
