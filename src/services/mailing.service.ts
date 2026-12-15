import sendgrid from "@sendgrid/mail";
import { MAIL_FROM, SENDGRID_API_KEY } from "../config/server.config.js";

export type TicketNotificationStatus = "sent" | "not_configured" | "failed";

class MailingService {
  async sendTicketCreatedEmail(
    to: string,
    ticketId: string,
  ): Promise<TicketNotificationStatus> {
    if (!SENDGRID_API_KEY || !MAIL_FROM) {
      return "not_configured";
    }

    sendgrid.setApiKey(SENDGRID_API_KEY);
    try {
      await sendgrid.send({
        to,
        from: MAIL_FROM,
        subject: `Successfully created your ticket ${ticketId}`,
        text: `Your ticket with ID ${ticketId} has been created.`,
      });
      return "sent";
    } catch (error) {
      console.error("Failed to send ticket creation email", error);
      return "failed";
    }
  }
}

export default MailingService;
