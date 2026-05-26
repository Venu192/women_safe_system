import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { TriggerSosBody } from "@workspace/api-zod";
import notifyRouter, { sendWhatsAppToContacts } from "./notify";
import { logger } from "../lib/logger";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const { id: userId, role } = req.user!;
  const rows = await db
    .select({ alert: alertsTable, userName: usersTable.name })
    .from(alertsTable)
    .leftJoin(usersTable, eq(alertsTable.userId, usersTable.id))
    .where(role === "admin" ? undefined : eq(alertsTable.userId, userId))
    .orderBy(desc(alertsTable.createdAt));
  res.json(rows.map(({ alert, userName }) => ({ ...alert, userName })));
});

router.post("/", requireAuth, async (req, res) => {
  const parse = TriggerSosBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }
  const userId = req.user!.id;
  const userName = req.user!.name;

  const [alert] = await db
    .insert(alertsTable)
    .values({ userId, status: "active", ...parse.data })
    .returning();

  // Automatically notify all contacts via WhatsApp in background
  setImmediate(async () => {
    try {
      const result = await sendWhatsAppToContacts(
        userId,
        alert.id,
        userName,
        parse.data.latitude ?? null,
        parse.data.longitude ?? null
      );
      logger.info({ alertId: alert.id, sent: result.sent, failed: result.failed }, "Auto WhatsApp notifications triggered");
    } catch (err) {
      logger.error({ err, alertId: alert.id }, "Auto WhatsApp notification failed");
    }
  });

  res.status(201).json({ ...alert, userName });
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const [row] = await db
    .select({ alert: alertsTable, userName: usersTable.name })
    .from(alertsTable)
    .leftJoin(usersTable, eq(alertsTable.userId, usersTable.id))
    .where(eq(alertsTable.id, id))
    .limit(1);
  if (!row) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }
  res.json({ ...row.alert, userName: row.userName });
});

router.patch("/:id/resolve", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const [alert] = await db
    .update(alertsTable)
    .set({ status: "resolved", resolvedAt: new Date() })
    .returning();
  res.json({ ...alert, userName: req.user!.name });
});

router.use(notifyRouter);

export default router;
