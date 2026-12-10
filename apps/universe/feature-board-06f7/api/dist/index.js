import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { db } from "./db.js";
const app = new Hono();
// The storefront is a static site on a different onrender.com host, so every
// browser request to this API is cross-origin. Without this the response is
// dropped by the browser even though the server answered.
app.use("/*", cors());
/**
 * Render calls this before Postgres is reachable, so it must not query. A
 * health check that touches the database fails the deploy.
 */
app.get("/health", (c) => c.json({ status: "ok" }));
app.get("/api/requests", async (c) => {
    const { rows } = await db().query(`select id, title, description, votes, created_at
		   from feature_requests
		  order by votes desc, created_at desc`);
    return c.json({ requests: rows });
});
app.get("/api/features", async (c) => {
    const { rows } = await db().query(`select id, title, description, votes, created_at
		   from feature_requests
		  order by votes desc, created_at desc`);
    return c.json({ requests: rows });
});
app.post("/api/requests", async (c) => {
    const body = await c.req.json();
    const title = (body.title ?? "").trim().slice(0, 80);
    const description = (body.description ?? "").trim().slice(0, 280);
    if (!title || !description) {
        return c.json({ error: "title and description are required" }, 400);
    }
    const { rows } = await db().query(`insert into feature_requests (title, description, votes)
		 values ($1, $2, 0)
		 returning id, title, description, votes, created_at`, [title, description]);
    return c.json({ request: rows[0] }, 201);
});
app.post("/api/requests/:id/upvote", async (c) => {
    const id = Number(c.req.param("id"));
    if (!Number.isInteger(id))
        return c.json({ error: "invalid id" }, 400);
    const { rows } = await db().query(`update feature_requests set votes = votes + 1
		  where id = $1
		 returning id, title, description, votes, created_at`, [id]);
    if (rows.length === 0)
        return c.json({ error: "not found" }, 404);
    return c.json({ request: rows[0] });
});
serve({
    fetch: app.fetch,
    hostname: "0.0.0.0",
    port: Number(process.env.PORT ?? 3000),
});
