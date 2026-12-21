-- Comet's email domain is comethealthcares.com; earlier data used one without the "s".
UPDATE "Provider"
SET "email" = replace("email", '@comethealthcare.com', '@comethealthcares.com')
WHERE "email" LIKE '%@comethealthcare.com';
