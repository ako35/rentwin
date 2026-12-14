-- Araç sahibi alanı kaldırıldı: sahibi asıl istenenin şube olduğunu söyledi.

-- AlterTable
ALTER TABLE "Vehicle" DROP COLUMN IF EXISTS "ownerName";
