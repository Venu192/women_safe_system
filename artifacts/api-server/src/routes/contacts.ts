import { Router } from "express";
import { db } from "@workspace/db";
import { contactsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { CreateContactBody, UpdateContactBody } from "@workspace/api-zod";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const userId = req.user!.id;
  const contacts = await db.select().from(contactsTable).where(eq(contactsTable.userId, userId));
  res.json(contacts);
});

router.post("/", requireAuth, async (req, res) => {
  const parse = CreateContactBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }
  const userId = req.user!.id;
  const [contact] = await db
    .insert(contactsTable)
    .values({ userId, ...parse.data })
    .returning();
  res.status(201).json(contact);
});

router.patch("/:id", requireAuth, async (req, res) => {
  const parse = UpdateContactBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }
  const id = parseInt(req.params.id);
  const userId = req.user!.id;
  const [contact] = await db
    .update(contactsTable)
    .set(parse.data)
    .where(and(eq(contactsTable.id, id), eq(contactsTable.userId, userId)))
    .returning();
  if (!contact) {
    res.status(404).json({ error: "Contact not found" });
    return;
  }
  res.json(contact);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const userId = req.user!.id;
  await db.delete(contactsTable).where(and(eq(contactsTable.id, id), eq(contactsTable.userId, userId)));
  res.status(204).send();
});

export default router;
