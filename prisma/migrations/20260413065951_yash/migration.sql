-- AlterTable
ALTER TABLE "ContestParticipant" ADD COLUMN     "ratingDelta" INTEGER;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isAdmin" BOOLEAN NOT NULL DEFAULT false;
