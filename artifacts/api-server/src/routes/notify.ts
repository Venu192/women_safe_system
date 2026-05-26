import { Router } from "express";
import { db } from "@workspace/db";
import { contactsTable, alertsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

export async function sendWhatsAppToContacts(
  userId: number,
  alertId: number,
  userName: string,
  latitude?: number | null,
  longitude?: number | null
): Promise<{ sent: number; failed: number; total: number; perContact: Array<{ id: number; name: string; phone: string; relationship: string; status: "sent" | "failed"; error?: string }> }> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_WHATSAPP_FROM;

  const contacts = await db.select().from(contactsTable).where(eq(contactsTable.userId, userId));

  if (contacts.length === 0) {
    return { sent: 0, failed: 0, total: 0, perContact: [] };
  }

  const locationText =
    latitude && longitude
      ? `\n\n📍 Live Location: https://maps.google.com/?q=${latitude},${longitude}`
      : "\n\n📍 Location: Not available";

  const body =
    `🚨 *EMERGENCY SOS ALERT* 🚨\n\n` +
    `*${userName}* is in DANGER and needs immediate help!\n\n` +
    `She pressed the SOS panic button on SafeGuard.` +
    `${locationText}\n\n` +
    `⚠️ Please call her immediately or contact emergency services (100/112).\n\n` +
    `— SafeGuard Emergency System`;

  if (!accountSid || !authToken || !fromNumber) {
    return {
      sent: 0,
      failed: contacts.length,
      total: contacts.length,
      perContact: contacts.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        relationship: c.relationship,
        status: "failed" as const,
        error: "Twilio not configured",
      })),
    };
  }

  const twilio = await import("twilio");
  const client = twilio.default(accountSid, authToken);

  const perContact = await Promise.all(
    contacts.map(async (contact) => {
      const rawPhone = contact.phone.replace(/[\s\-().+]/g, "");
      const toPhone = `whatsapp:+${rawPhone}`;
      try {
        await client.messages.create({
          from: `whatsapp:${fromNumber}`,
          to: toPhone,
          body,
        });
        return { id: contact.id, name: contact.name, phone: contact.phone, relationship: contact.relationship, status: "sent" as const };
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : String(err);
        return { id: contact.id, name: contact.name, phone: contact.phone, relationship: contact.relationship, status: "failed" as const, error: errMsg };
      }
    })
  );

  const sent = perContact.filter((r) => r.status === "sent").length;
  const failed = perContact.filter((r) => r.status === "failed").length;

  logger.info({ sent, failed, alertId }, "WhatsApp notifications sent");
  return { sent, failed, total: contacts.length, perContact };
}

router.post("/:id/notify-whatsapp", requireAuth, async (req, res) => {
  const alertId = parseInt(req.params.id);
  const userId = req.user!.id;
  const userName = req.user!.name;
  const { latitude, longitude } = req.body;

  const [alert] = await db.select().from(alertsTable).where(eq(alertsTable.id, alertId)).limit(1);
  if (!alert) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }

  const result = await sendWhatsAppToContacts(
    userId,
    alertId,
    userName,
    latitude ?? alert.latitude,
    longitude ?? alert.longitude
  );

  res.json(result);
});

export default router;
