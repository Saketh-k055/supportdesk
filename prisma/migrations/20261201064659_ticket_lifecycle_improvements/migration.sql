-- CreateEnum
CREATE TYPE "TicketHistoryAction" AS ENUM ('STATUS_CHANGED', 'ASSIGNED', 'UNASSIGNED');

-- AlterEnum
ALTER TYPE "TicketStatus" ADD VALUE 'CANCELLED';

-- AlterTable
ALTER TABLE "TicketHistory" ADD COLUMN     "action" "TicketHistoryAction" NOT NULL DEFAULT 'STATUS_CHANGED',
ADD COLUMN     "newAssignedToId" TEXT,
ADD COLUMN     "oldAssignedToId" TEXT,
ALTER COLUMN "newStatus" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "TicketHistory_changedById_idx" ON "TicketHistory"("changedById");
