-- Safety reports: side effects and product problems, kept with the other
-- private messages. They hold structured details and can be urgent.

-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "priority" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "report" JSONB,
ALTER COLUMN "email" DROP NOT NULL;

-- Someone without an email address can still report a side effect; every other
-- message needs an address to reply to.
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_reply_address_check"
  CHECK ("email" IS NOT NULL OR ("topic" = 'safety' AND "phone" IS NOT NULL));
