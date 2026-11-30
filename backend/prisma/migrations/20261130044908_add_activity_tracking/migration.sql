-- CreateEnum
CREATE TYPE "activity_type" AS ENUM ('USER_REGISTERED', 'RESOURCE_SUBMITTED', 'RESOURCE_APPROVED', 'RESOURCE_REJECTED', 'REVIEW_SUBMITTED', 'REVIEW_APPROVED', 'REVIEW_REJECTED', 'REVIEW_UPDATED', 'TOPIC_PROGRESS_STARTED', 'TOPIC_COMPLETED', 'TOPIC_PROGRESS_RESET');

-- CreateTable
CREATE TABLE "activities" (
    "id" TEXT NOT NULL,
    "actor_id" TEXT,
    "type" "activity_type" NOT NULL,
    "message" VARCHAR(255) NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "activities_actor_id_created_at_idx" ON "activities"("actor_id", "created_at");

-- CreateIndex
CREATE INDEX "activities_type_created_at_idx" ON "activities"("type", "created_at");

-- CreateIndex
CREATE INDEX "activities_created_at_idx" ON "activities"("created_at");

-- AddForeignKey
ALTER TABLE "activities" ADD CONSTRAINT "activities_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
