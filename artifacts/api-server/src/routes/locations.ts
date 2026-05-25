import { Router } from "express";
import { db } from "@workspace/db";
import { locationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { UpdateLocationBody } from "@workspace/api-zod";

const router = Router();

router.post("/", requireAuth, async (req, res) => {
  const parse = UpdateLocationBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }
  const userId = req.user!.id;
  const existing = await db.select().from(locationsTable).where(eq(locationsTable.userId, userId)).limit(1);

  let location;
  if (existing.length > 0) {
    const [updated] = await db
      .update(locationsTable)
      .set({ ...parse.data, updatedAt: new Date() })
      .where(eq(locationsTable.userId, userId))
      .returning();
    location = updated;
  } else {
    const [created] = await db
      .insert(locationsTable)
      .values({ userId, ...parse.data })
      .returning();
    location = created;
  }

  res.json(location);
});

router.get("/current", requireAuth, async (req, res) => {
  const userId = req.user!.id;
  const [location] = await db.select().from(locationsTable).where(eq(locationsTable.userId, userId)).limit(1);
  if (!location) {
    res.json(null);
    return;
  }
  res.json(location);
});

export default router;
