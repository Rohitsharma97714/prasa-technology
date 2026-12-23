-- Add bounded email-lease lookup and reset-token lifecycle indexes.
CREATE INDEX "email_jobs_status_locked_at_idx"
ON "email_jobs"("status", "locked_at");

CREATE INDEX "password_reset_tokens_expires_at_used_at_idx"
ON "password_reset_tokens"("expires_at", "used_at");
