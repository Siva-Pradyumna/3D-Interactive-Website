import nodemailer from "nodemailer";

export interface ViewingRequestPayload {
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  message: string;
  residence?: string;
}

export interface EmailSendResult {
  referenceId: string;
  confirmationSent: boolean;
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "465");
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE.toLowerCase() === "true"
      : port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "").trim();
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL?.trim() || user;
  const brandName = process.env.BRAND_NAME?.trim() || "Aurelia Residences";
  const sendConfirmation =
    (process.env.SEND_CONFIRMATION_EMAIL ?? "true").toLowerCase() !== "false";

  return {
    host,
    port,
    secure,
    user,
    pass,
    recipient,
    brandName,
    sendConfirmation,
  };
}

export function isSmtpConfigured(): boolean {
  const { user, pass, recipient } = getSmtpConfig();
  return Boolean(user && pass && recipient);
}

export async function sendViewingEmails(
  payload: ViewingRequestPayload
): Promise<EmailSendResult> {
  const config = getSmtpConfig();

  if (!config.user || !config.pass || !config.recipient) {
    throw new Error(
      "SMTP credentials are not configured. Set SMTP_USER, SMTP_PASS, and CONTACT_RECIPIENT_EMAIL in backend environment variables."
    );
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const referenceId = `AUR-${Date.now().toString(36).toUpperCase()}`;
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safePhone = escapeHtml(payload.phone);
  const safeDate = escapeHtml(payload.preferredDate);
  const safeMessage = escapeHtml(payload.message).replaceAll("\n", "<br />");
  const safeResidence = payload.residence
    ? escapeHtml(payload.residence)
    : "General Portfolio / Private Gallery";

  await transporter.sendMail({
    from: `"${config.brandName} Concierge" <${config.user}>`,
    to: config.recipient,
    replyTo: payload.email,
    subject: `[${referenceId}] Private Viewing Request — ${payload.name}${
      payload.residence ? ` (${payload.residence})` : ""
    }`,
    text: [
      `${config.brandName} — New Private Viewing Inquiry`,
      `Reference: ${referenceId}`,
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Phone: ${payload.phone}`,
      `Preferred Date: ${payload.preferredDate}`,
      `Residence of Interest: ${payload.residence || "General Portfolio"}`,
      "",
      "Message:",
      payload.message,
    ].join("\n"),
    html: `
      <div style="font-family: Georgia, 'Times New Roman', serif; background:#0d0f12; color:#f4efe6; padding:32px;">
        <div style="max-width:600px; margin:0 auto; border:1px solid #2a2620; background:#14171c; padding:32px;">
          <p style="margin:0 0 6px; font-family: Arial, sans-serif; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#c8a46b;">
            ${escapeHtml(config.brandName)} · Private Sales Concierge
          </p>
          <h1 style="margin:0 0 24px; font-size:24px; font-weight:400; color:#f4efe6;">
            New Viewing Request (${referenceId})
          </h1>
          <table style="width:100%; border-collapse:collapse; font-family: Arial, sans-serif; font-size:14px;">
            <tr>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#9da3ae; width:160px;">Visitor Name</td>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#f4efe6;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#9da3ae;">Email</td>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#f4efe6;">${safeEmail}</td>
            </tr>
            <tr>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#9da3ae;">Phone</td>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#f4efe6;">${safePhone}</td>
            </tr>
            <tr>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#9da3ae;">Preferred Date</td>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#c8a46b;">${safeDate}</td>
            </tr>
            <tr>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#9da3ae;">Residence</td>
              <td style="padding:10px 0; border-bottom:1px solid #252930; color:#f4efe6;">${safeResidence}</td>
            </tr>
          </table>
          <div style="margin-top:24px; padding:18px; background:#0d0f12; border-left:2px solid #c8a46b; font-family: Arial, sans-serif; font-size:14px; line-height:1.6; color:#e2ddd3;">
            ${safeMessage}
          </div>
        </div>
      </div>
    `,
  });

  let confirmationSent = false;
  if (config.sendConfirmation) {
    try {
      await transporter.sendMail({
        from: `"${config.brandName}" <${config.user}>`,
        to: payload.email,
        subject: `Your Private Viewing Request at ${config.brandName} (${referenceId})`,
        text: [
          `Dear ${payload.name},`,
          "",
          `Thank you for your interest in ${config.brandName}.`,
          `Our private sales director has received your viewing request (${referenceId}) for ${payload.preferredDate}.`,
          payload.residence ? `Selected Residence: ${payload.residence}` : "",
          "",
          "A dedicated residential advisor will confirm your appointment and share private gallery arrival details shortly.",
          "",
          `Warm regards,`,
          `${config.brandName} Private Sales Gallery`,
        ]
          .filter(Boolean)
          .join("\n"),
        html: `
          <div style="font-family: Georgia, 'Times New Roman', serif; background:#0d0f12; color:#f4efe6; padding:32px;">
            <div style="max-width:600px; margin:0 auto; border:1px solid #2a2620; background:#14171c; padding:32px;">
              <p style="margin:0 0 8px; font-family: Arial, sans-serif; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#c8a46b;">
                ${escapeHtml(config.brandName)}
              </p>
              <h1 style="margin:0 0 18px; font-size:24px; font-weight:400; color:#f4efe6;">
                Your Private Viewing Request is Confirmed
              </h1>
              <p style="font-family: Arial, sans-serif; font-size:14px; line-height:1.7; color:#d2ccc2;">
                Dear ${safeName},<br /><br />
                Thank you for requesting a private preview of ${escapeHtml(config.brandName)}. Our concierge team has logged your inquiry under reference <strong style="color:#c8a46b;">${referenceId}</strong>.
              </p>
              <div style="margin:24px 0; padding:18px; background:#0d0f12; border:1px solid #252930; font-family: Arial, sans-serif; font-size:13px; line-height:1.8; color:#e2ddd3;">
                <div><span style="color:#9da3ae;">Preferred Date:</span> <strong style="color:#f4efe6;">${safeDate}</strong></div>
                <div><span style="color:#9da3ae;">Residence:</span> <strong style="color:#f4efe6;">${safeResidence}</strong></div>
                <div><span style="color:#9da3ae;">Contact Number:</span> <strong style="color:#f4efe6;">${safePhone}</strong></div>
              </div>
              <p style="font-family: Arial, sans-serif; font-size:13px; line-height:1.7; color:#9da3ae;">
                A senior residential advisor will reach out within one business day to finalize your private architectural model tour and gallery arrival.
              </p>
            </div>
          </div>
        `,
      });
      confirmationSent = true;
    } catch (confirmationError) {
      console.warn(
        "Primary viewing email delivered, but visitor confirmation email failed:",
        confirmationError
      );
    }
  }

  return { referenceId, confirmationSent };
}
