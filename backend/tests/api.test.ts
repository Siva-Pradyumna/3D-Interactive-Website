import { describe, expect, test } from "bun:test";
import { createApp } from "../src/app";

describe("Aurelia Residences Elysia API", () => {
  test("GET / returns service status and endpoint list", async () => {
    const app = createApp();
    const res = await app.handle(new Request("http://localhost/"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      status: string;
      service: string;
      endpoints: string[];
    };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("aurelia-residences-api");
    expect(body.endpoints).toContain("POST /api/contact");
  });

  test("GET /health returns ok status", async () => {
    const app = createApp();
    const res = await app.handle(new Request("http://localhost/health"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; timestamp: string };
    expect(body.status).toBe("ok");
    expect(typeof body.timestamp).toBe("string");
  });

  test("POST /api/contact rejects invalid payload", async () => {
    const app = createApp();
    const res = await app.handle(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "A", email: "not-an-email" }),
      })
    );
    expect(res.status).toBe(422);
  });

  test("OPTIONS /api/contact includes Access-Control-Allow-Origin for configured origin", async () => {
    const prevCors = process.env.CORS_ORIGIN;
    process.env.CORS_ORIGIN =
      "http://localhost:3000,https://3-d-interactive-website-dun.vercel.app/";
    try {
      const app = createApp();
      const res = await app.handle(
        new Request("http://localhost/api/contact", {
          method: "OPTIONS",
          headers: {
            Origin: "https://3-d-interactive-website-dun.vercel.app",
            "Access-Control-Request-Method": "POST",
          },
        })
      );
      expect(res.status).toBe(204);
      expect(res.headers.get("access-control-allow-origin")).toBe(
        "https://3-d-interactive-website-dun.vercel.app"
      );
    } finally {
      if (prevCors === undefined) {
        delete process.env.CORS_ORIGIN;
      } else {
        process.env.CORS_ORIGIN = prevCors;
      }
    }
  });
});
