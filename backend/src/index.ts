import { createApp } from "./app";

const port = Number(process.env.PORT || "4000");

const app = createApp().listen({
  port,
  hostname: "0.0.0.0",
});

console.log(
  `Aurelia Residences Elysia API running at http://localhost:${app.server?.port ?? port}`
);
