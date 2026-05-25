import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable, contactsTable, reportsTable, usersTable } from "@workspace/db";
import { eq, count, desc } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router = Router();

router.get("/summary", requireAuth, async (req, res) => {
  const userId = req.user!.id;

  const [contactCount] = await db.select({ count: count() }).from(contactsTable).where(eq(contactsTable.userId, userId));
  const [alertCount] = await db.select({ count: count() }).from(alertsTable).where(eq(alertsTable.userId, userId));
  const [activeAlertCount] = await db
    .select({ count: count() })
    .from(alertsTable)
    .where(eq(alertsTable.userId, userId));
  const [reportCount] = await db.select({ count: count() }).from(reportsTable).where(eq(reportsTable.userId, userId));

  const totalContacts = Number(contactCount?.count ?? 0);
  const totalAlerts = Number(alertCount?.count ?? 0);
  const activeAlerts = Number(activeAlertCount?.count ?? 0);
  const totalReports = Number(reportCount?.count ?? 0);

  const safetyScore = Math.max(0, Math.min(100, 100 - activeAlerts * 20));

  res.json({ totalContacts, totalAlerts, activeAlerts, totalReports, safetyScore });
});

router.get("/recent-alerts", requireAuth, async (req, res) => {
  const userId = req.user!.id;
  const alerts = await db
    .select()
    .from(alertsTable)
    .where(eq(alertsTable.userId, userId))
    .orderBy(desc(alertsTable.createdAt))
    .limit(5);
  res.json(alerts.map((a) => ({ ...a, userName: req.user!.name })));
});

router.get("/admin-stats", requireAdmin, async (_req, res) => {
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [alertCount] = await db.select({ count: count() }).from(alertsTable);
  const allAlerts = await db.select().from(alertsTable).orderBy(desc(alertsTable.createdAt));
  const activeAlerts = allAlerts.filter((a) => a.status === "active").length;

  const [reportCount] = await db.select({ count: count() }).from(reportsTable);
  const allReports = await db.select().from(reportsTable);
  const pendingReports = allReports.filter((r) => r.status === "pending").length;
  const verifiedReports = allReports.filter((r) => r.status === "verified").length;

  // Group alerts by day (last 7 days)
  const dayCounts: Record<string, number> = {};
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayCounts[key] = 0;
  }
  for (const alert of allAlerts) {
    const key = alert.createdAt.toISOString().slice(0, 10);
    if (key in dayCounts) dayCounts[key]++;
  }
  const alertsByDay = Object.entries(dayCounts).map(([date, c]) => ({ date, count: c }));

  res.json({
    totalUsers: Number(userCount?.count ?? 0),
    totalAlerts: Number(alertCount?.count ?? 0),
    activeAlerts,
    totalReports: Number(reportCount?.count ?? 0),
    pendingReports,
    verifiedReports,
    alertsByDay,
  });
});

export default router;
