-- Digital customer signatures per printed document (Rentwin Saha). Additive.
CREATE TABLE "ContractSignature" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "docType" TEXT NOT NULL,
    "signerName" TEXT NOT NULL,
    "signaturePathname" TEXT NOT NULL,
    "documentPathname" TEXT NOT NULL,
    "collectedById" TEXT,
    "collectedByName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractSignature_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ContractSignature_contractId_idx" ON "ContractSignature"("contractId");

ALTER TABLE "ContractSignature" ADD CONSTRAINT "ContractSignature_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;
