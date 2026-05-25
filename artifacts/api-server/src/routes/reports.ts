import { Router } from "express";
import { db } from "@workspace/db";
import { reportsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { CreateReportBody, ListReportsQueryParams, VerifyReportBody } from "@workspace/api-zod";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const qParse = ListReportsQueryParams.safeParse(req.query);
  const statusFilter = qParse.success ? qParse.data.status : undefined;

  const rows = await db
    .select({ report: reportsTable, userName: usersTable.name })
    .from(reportsTable)
    .leftJoin(usersTable, eq(reportsTable.userId, usersTable.id))
    .orderBy(desc(reportsTable.createdAt));

  const filtered = statusFilter
    ? rows.filter(({ report }) => report.status === statusFilter)
    : rows;

  res.json(filtered.map(({ report, userName }) => ({ ...report, userName })));
});

router.post("/", requireAuth, async (req, res) => {
  const parse = CreateReportBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }
  const userId = req.user!.id;
  const [report] = await db
    .insert(reportsTable)
    .values({ userId, status: "pending", ...parse.data })
    .returning();
  res.status(201).json({ ...report, userName: req.user!.name });
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const [row] = await db
    .select({ report: reportsTable, userName: usersTable.name })
    .from(reportsTable)
    .leftJoin(usersTable, eq(reportsTable.userId, usersTable.id))
    .where(eq(reportsTable.id, id))
    .limit(1);
  if (!row) {
    res.status(404).json({ error: "Report not found" });
    return;
  }
  res.json({ ...row.report, userName: row.userName });
});

router.patch("/:id/verify", requireAdmin, async (req, res) => {
  const parse = VerifyReportBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }
  const id = parseInt(req.params.id);
  const [report] = await db
    .update(reportsTable)
    .set({ status: parse.data.status })
    .where(eq(reportsTable.id, id))
    .returning();
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, report.userId)).limit(1);
  res.json({ ...report, userName: user?.name ?? null });
});

export default router;
