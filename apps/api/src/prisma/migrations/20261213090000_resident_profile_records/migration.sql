-- Earlier migrations created these tables. Some development databases used db push
-- while the relations were absent from the Prisma schema.
DO $$ BEGIN
  CREATE TYPE "AllergySeverity" AS ENUM ('MILD', 'MODERATE', 'SEVERE');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "allergies" (
  "id" TEXT PRIMARY KEY, "residentId" TEXT NOT NULL REFERENCES "residents"("resident_id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" TEXT NOT NULL, "reaction" TEXT NOT NULL, "severity" "AllergySeverity" NOT NULL, "notes" TEXT
);
CREATE TABLE IF NOT EXISTS "medications" (
  "id" TEXT PRIMARY KEY, "residentId" TEXT NOT NULL REFERENCES "residents"("resident_id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" TEXT NOT NULL, "dosage" TEXT NOT NULL, "frequency" TEXT NOT NULL, "start_date" TIMESTAMP(3) NOT NULL,
  "end_date" TIMESTAMP(3), "prescribed_by" TEXT
);
CREATE TABLE IF NOT EXISTS "emergency_contacts" (
  "id" TEXT PRIMARY KEY, "residentId" TEXT NOT NULL REFERENCES "residents"("resident_id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" TEXT NOT NULL, "relation" TEXT NOT NULL, "phone" TEXT NOT NULL, "email" TEXT
);
ALTER TABLE "emergency_contacts" ALTER COLUMN "email" DROP NOT NULL, ALTER COLUMN "email" DROP DEFAULT;
