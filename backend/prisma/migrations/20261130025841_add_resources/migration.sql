/*
  Warnings:

  - A unique constraint covering the columns `[subject_id,id]` on the table `topics` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "resource_type" AS ENUM ('DOCUMENT', 'VIDEO', 'ARTICLE', 'WEBSITE', 'OTHER');

-- CreateEnum
CREATE TYPE "resource_status" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "resources" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "url" VARCHAR(2048) NOT NULL,
    "type" "resource_type" NOT NULL,
    "status" "resource_status" NOT NULL DEFAULT 'PENDING',
    "submitted_by_id" TEXT NOT NULL,
    "subject_id" TEXT NOT NULL,
    "topic_id" TEXT NOT NULL,
    "reviewed_by_id" TEXT,
    "review_note" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resources_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "resources_status_created_at_idx" ON "resources"("status", "created_at");

-- CreateIndex
CREATE INDEX "resources_subject_id_topic_id_idx" ON "resources"("subject_id", "topic_id");

-- CreateIndex
CREATE INDEX "resources_submitted_by_id_idx" ON "resources"("submitted_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "topics_subject_id_id_key" ON "topics"("subject_id", "id");

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_submitted_by_id_fkey" FOREIGN KEY ("submitted_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_subject_id_topic_id_fkey" FOREIGN KEY ("subject_id", "topic_id") REFERENCES "topics"("subject_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;
