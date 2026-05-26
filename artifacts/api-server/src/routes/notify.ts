import { Router } from "express";
import { db } from "@workspace/db";
import { contactsTable, alertsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

router.post("/:id/notify-whatsapp", requireAuth, async (req, res) => {
  const alertId = parseInt(req.params.id);
  const userId = req.user!.id;
  const { latitude, longitude } = req.body;

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_WHATSAPP_FROM;

  if (!accountSid || !authToken || !fromNumber) {
    res.status(503).json({ error: "Twilio credentials not configured" });
    return;
  }

  const [alert] = await db.select().from(alertsTable).where(eq(alertsTable.id, alertId)).limit(1);
  if (!alert) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  const contacts = await db.select().from(contactsTable).where(eq(contactsTable.userId, userId));

  if (contacts.length === 0) {
    res.json({ sent: 0, message: "No contacts to notify" });
    return;
  }

  const locationText =
    latitude && longitude
      ? `\nLocation: https://maps.google.com/?q=${latitude},${longitude}`
      : "";

  const body =
    `EMERGENCY ALERT! ${user.name} needs immediate help. ` +
    `They triggered their SOS panic button on SafeGuard.${locationText}\n` +
    `Please respond or call emergency services immediately.`;

  const twilio = await import("twilio");
  const client = twilio.default(accountSid, authToken);

  const results = await Promise.allSettled(
    contacts.map((contact) => {
      const toPhone = `whatsapp:+${contact.phone.replace(/[\s\-().+]/g, "")}`;
      return client.messages.create({
        from: `whatsapp:${fromNumber}`,
        to: toPhone,
        body,
      });
    })
  );

  const sent = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.filter((r) => r.status === "rejected").length;

  logger.info({ sent, failed, alertId }, "WhatsApp notifications sent");
  res.json({ sent, failed, total: contacts.length });
});

export default router;
