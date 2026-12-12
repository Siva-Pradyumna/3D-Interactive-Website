import { cors } from "@elysiajs/cors";
import { Elysia, t } from "elysia";
import { isSmtpConfigured, sendViewingEmails } from "./email";

const port = Number(process.env.PORT || "4000");

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const viewingBodySchema = t.Object({
  name: t.String({ minLength: 2, maxLength: 120 }),
  email: t.String({ format: "email", maxLength: 160 }),
  phone: t.String({ minLength: 6, maxLength: 40 }),
  preferredDate: t.String({ minLength: 4, maxLength: 64 }),
  message: t.String({ minLength: 3, maxLength: 2000 }),
  residence: t.Optional(t.String({ maxLength: 120 })),
});

async function handleViewingRequest({
  body,
  set,
}: {
  body: typeof viewingBodySchema.static;
  set: { status?: number | string };
}) {
  if (!isSmtpConfigured()) {
    set.status = 503;
    return {
      success: false,
      error:
        "Email service is not configured yet. Please set SMTP_USER, SMTP_PASS, and CONTACT_RECIPIENT_EMAIL on the backend.",
    };
  }

  try {
    const result = await sendViewingEmails({
      name: body.name.trim(),
      email: body.email.trim(),
      phone: body.phone.trim(),
      preferredDate: body.preferredDate.trim(),
      message: body.message.trim(),
      residence: body.residence?.trim() || undefined,
    });

    return {
      success: true,
      message:
        "Your private viewing request has been sent. Our concierge will be in touch shortly.",
      referenceId: result.referenceId,
      confirmationSent: result.confirmationSent,
    };
  } catch (error) {
    console.error("Failed to dispatch viewing email:", error);
    set.status = 500;
    return {
      success: false,
      error:
        "We could not deliver your request via SMTP right now. Please verify SMTP settings or try again.",
    };
  }
}

const app = new Elysia()
  .use(
    cors({
      origin: allowedOrigins.length > 0 ? allowedOrigins : true,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
    })
  )
  .get("/", () => ({
    status: "ok",
    service: "aurelia-residences-api",
    endpoints: ["GET /health", "POST /api/contact", "POST /api/viewings"],
  }))
  .get("/health", () => ({
    status: "ok",
    service: "aurelia-residences-api",
    smtpConfigured: isSmtpConfigured(),
    timestamp: new Date().toISOString(),
  }))
  .post("/api/contact", handleViewingRequest, { body: viewingBodySchema })
  .post("/api/viewings", handleViewingRequest, { body: viewingBodySchema })
  .listen({
    port,
    hostname: "0.0.0.0",
  });

console.log(
  `Aurelia Residences Elysia API running at http://localhost:${app.server?.port ?? port}`
);
