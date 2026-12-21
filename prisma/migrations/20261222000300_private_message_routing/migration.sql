-- Private message routing: every website inquiry belongs to one inbox with one
-- confirmed address, transfers are recorded, and outgoing email is queued.

-- CreateEnum
CREATE TYPE "EmailStatus" AS ENUM ('PENDING', 'SENT', 'FAILED', 'CANCELLED');

-- AlterTable
ALTER TABLE "Inbox" ADD COLUMN     "email" TEXT,
ADD COLUMN     "emailCodeAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "emailCodeExpiresAt" TIMESTAMP(3),
ADD COLUMN     "emailCodeHash" TEXT,
ADD COLUMN     "emailConfirmedAt" TIMESTAMP(3),
ADD COLUMN     "historyFrom" TIMESTAMP(3),
ADD COLUMN     "isDefault" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "pendingEmail" TEXT,
ADD COLUMN     "providerId" TEXT,
ADD COLUMN     "receivesEnquiries" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "inboxId" TEXT,
ADD COLUMN     "reference" TEXT NOT NULL DEFAULT ('ENQ-'::text || upper(substr(md5((random())::text), 1, 10))),
ADD COLUMN     "submissionKey" TEXT,
ADD COLUMN     "topic" TEXT NOT NULL DEFAULT 'general';

-- CreateTable
CREATE TABLE "InquiryTransfer" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL DEFAULT 'cmp_comet',
    "inquiryId" TEXT NOT NULL,
    "fromInboxId" TEXT,
    "toInboxId" TEXT NOT NULL,
    "movedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InquiryTransfer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailDelivery" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL DEFAULT 'cmp_comet',
    "kind" TEXT NOT NULL,
    "inquiryId" TEXT,
    "appointmentId" TEXT,
    "inboxId" TEXT,
    "status" "EmailStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastError" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailDelivery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InquiryTransfer_inquiryId_createdAt_idx" ON "InquiryTransfer"("inquiryId", "createdAt");

-- CreateIndex
CREATE INDEX "EmailDelivery_companyId_status_nextAttemptAt_idx" ON "EmailDelivery"("companyId", "status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "EmailDelivery_inquiryId_idx" ON "EmailDelivery"("inquiryId");

-- CreateIndex
CREATE INDEX "EmailDelivery_appointmentId_idx" ON "EmailDelivery"("appointmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Inbox_providerId_key" ON "Inbox"("providerId");

-- CreateIndex
CREATE UNIQUE INDEX "Inquiry_reference_key" ON "Inquiry"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "Inquiry_submissionKey_key" ON "Inquiry"("submissionKey");

-- CreateIndex
CREATE INDEX "Inquiry_companyId_inboxId_createdAt_idx" ON "Inquiry"("companyId", "inboxId", "createdAt");

-- CreateIndex
CREATE INDEX "Inquiry_companyId_email_createdAt_idx" ON "Inquiry"("companyId", "email", "createdAt");

-- AddForeignKey
ALTER TABLE "Inbox" ADD CONSTRAINT "Inbox_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_inboxId_fkey" FOREIGN KEY ("inboxId") REFERENCES "Inbox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryTransfer" ADD CONSTRAINT "InquiryTransfer_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryTransfer" ADD CONSTRAINT "InquiryTransfer_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryTransfer" ADD CONSTRAINT "InquiryTransfer_fromInboxId_fkey" FOREIGN KEY ("fromInboxId") REFERENCES "Inbox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryTransfer" ADD CONSTRAINT "InquiryTransfer_toInboxId_fkey" FOREIGN KEY ("toInboxId") REFERENCES "Inbox"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryTransfer" ADD CONSTRAINT "InquiryTransfer_movedById_fkey" FOREIGN KEY ("movedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDelivery" ADD CONSTRAINT "EmailDelivery_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDelivery" ADD CONSTRAINT "EmailDelivery_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDelivery" ADD CONSTRAINT "EmailDelivery_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDelivery" ADD CONSTRAINT "EmailDelivery_inboxId_fkey" FOREIGN KEY ("inboxId") REFERENCES "Inbox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- One default inbox, one inbox per address and one owner per website topic.
CREATE UNIQUE INDEX "Inbox_one_default_key" ON "Inbox" ("companyId") WHERE "isDefault";
CREATE UNIQUE INDEX "Inbox_enquiry_email_key" ON "Inbox" ("companyId", lower("email")) WHERE "receivesEnquiries";
CREATE UNIQUE INDEX "RoutingRule_form_topic_key" ON "RoutingRule" ("companyId", "matchValue")
  WHERE "matchType" = 'FORM_TYPE';

-- An inbox can only take website messages once its address is confirmed.
ALTER TABLE "Inbox" ADD CONSTRAINT "Inbox_confirmed_email_check"
  CHECK (("email" IS NULL) = ("emailConfirmedAt" IS NULL));

-- Tenant isolation for the new tables.
ALTER TABLE "InquiryTransfer" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON "InquiryTransfer"
  USING ("companyId" = app_company_id()) WITH CHECK ("companyId" = app_company_id());
ALTER TABLE "EmailDelivery" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON "EmailDelivery"
  USING ("companyId" = app_company_id()) WITH CHECK ("companyId" = app_company_id());

-- Transfer history cannot be rewritten by the running application.
REVOKE UPDATE, DELETE ON "InquiryTransfer" FROM comet_app;
GRANT SELECT, INSERT ON "InquiryTransfer" TO comet_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON "EmailDelivery" TO comet_app;
