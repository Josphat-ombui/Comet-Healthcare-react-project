-- Staff email in the portal: mailbox sign-in details and files waiting to be sent.

-- CreateTable
CREATE TABLE "MailAccount" (
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL DEFAULT 'cmp_comet',
    "address" TEXT NOT NULL,
    "passwordEncrypted" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "signature" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MailAccount_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "MailUpload" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL DEFAULT 'cmp_comet',
    "userId" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "bytes" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MailUpload_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MailAccount_companyId_idx" ON "MailAccount"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "MailUpload_fileId_position_key" ON "MailUpload"("fileId", "position");

-- CreateIndex
CREATE INDEX "MailUpload_companyId_userId_idx" ON "MailUpload"("companyId", "userId");

-- CreateIndex
CREATE INDEX "MailUpload_createdAt_idx" ON "MailUpload"("createdAt");

-- AddForeignKey
ALTER TABLE "MailAccount" ADD CONSTRAINT "MailAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MailAccount" ADD CONSTRAINT "MailAccount_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MailUpload" ADD CONSTRAINT "MailUpload_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MailUpload" ADD CONSTRAINT "MailUpload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Tenant isolation for the new tables.
ALTER TABLE "MailAccount" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON "MailAccount"
  USING ("companyId" = app_company_id()) WITH CHECK ("companyId" = app_company_id());
ALTER TABLE "MailUpload" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON "MailUpload"
  USING ("companyId" = app_company_id()) WITH CHECK ("companyId" = app_company_id());
GRANT SELECT, INSERT, UPDATE, DELETE ON "MailAccount", "MailUpload" TO comet_app;
