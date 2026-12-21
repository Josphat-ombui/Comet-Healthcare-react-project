-- Website editor: published versions to go back to, and uploaded photos.

-- CreateTable
CREATE TABLE "SiteVersion" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL DEFAULT 'cmp_comet',
    "number" INTEGER NOT NULL,
    "changes" JSONB NOT NULL,
    "summary" TEXT[],
    "publishedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SitePhoto" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL DEFAULT 'cmp_comet',
    "name" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "bytes" INTEGER NOT NULL,
    "full" BYTEA NOT NULL,
    "small" BYTEA,
    "smallType" TEXT,
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SitePhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SiteVersion_companyId_number_key" ON "SiteVersion"("companyId", "number");

-- CreateIndex
CREATE INDEX "SitePhoto_companyId_createdAt_idx" ON "SitePhoto"("companyId", "createdAt");

-- AddForeignKey
ALTER TABLE "SiteVersion" ADD CONSTRAINT "SiteVersion_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVersion" ADD CONSTRAINT "SiteVersion_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SitePhoto" ADD CONSTRAINT "SitePhoto_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SitePhoto" ADD CONSTRAINT "SitePhoto_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Tenant isolation for the new tables.
ALTER TABLE "SiteVersion" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON "SiteVersion"
  USING ("companyId" = app_company_id()) WITH CHECK ("companyId" = app_company_id());
ALTER TABLE "SitePhoto" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON "SitePhoto"
  USING ("companyId" = app_company_id()) WITH CHECK ("companyId" = app_company_id());

-- A published version cannot be rewritten by the running application.
REVOKE UPDATE ON "SiteVersion" FROM comet_app;
GRANT SELECT, INSERT, DELETE ON "SiteVersion" TO comet_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON "SitePhoto" TO comet_app;
