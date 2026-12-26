ALTER TABLE "email_jobs"
ADD COLUMN "locked_by" VARCHAR(64);

CREATE INDEX "email_jobs_status_locked_by_idx"
ON "email_jobs"("status", "locked_by");
