CREATE TABLE "group_members" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "group_members_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "group_members_sortOrder_name_idx" ON "group_members"("sortOrder", "name");
