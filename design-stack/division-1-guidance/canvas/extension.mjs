// Extension: gel-guidance
// Interactive GEL-next Division 1 design-guidance dashboard.
//
// Renders the Division 1 (Guidance & Taste) audit as a live, brand-morphing
// canvas: switch brand (wbc/stg/bom/bsa) and light/dark theme to watch the
// token layer, palette ramps, and typography re-skin — the "signature moment"
// recommended in frontend-direction.md. Wiring only; the HTML/CSS/client JS
// lives in renderer.mjs and the audit content in data.mjs.

import { createServer } from "node:http";
import { joinSession, createCanvas, CanvasError } from "@github/copilot-sdk/extension";
import { renderHtml } from "./renderer.mjs";
import {
    brands,
    reserved,
    topRecommendations,
    auditGroups,
    tokenGuidance,
    meta,
} from "./data.mjs";

// One loopback HTTP server per open canvas instance (ephemeral port each).
const servers = new Map();

async function startServer(instanceId) {
    const html = renderHtml(instanceId);
    const server = createServer((req, res) => {
        const url = (req.url || "/").split("?")[0];
        if (url === "/state.json") {
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(JSON.stringify({ brands, reserved, topRecommendations, auditGroups, tokenGuidance, meta }));
            return;
        }
        if (url === "/health") {
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(JSON.stringify({ ok: true, instanceId }));
            return;
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    return { server, url: `http://127.0.0.1:${port}/` };
}

const session = await joinSession({
    canvases: [
        createCanvas({
            id: "gel-guidance",
            displayName: "GEL-next Design Guidance",
            description:
                "Interactive Division 1 design-audit dashboard for the Westpac GEL-next system — brand/theme-morphing palette lab, top recommendations, and token guidance.",
            actions: [
                {
                    name: "get_summary",
                    description:
                        "Return the Division 1 headline: top-5 recommendations (with priority), audit verdicts, and where the docs live.",
                    handler: async () => ({
                        title: meta.title,
                        docs: meta.docs,
                        pr: meta.pr,
                        topRecommendations: topRecommendations.map((r) => ({
                            priority: r.priority,
                            title: r.title,
                            evidence: r.evidence,
                        })),
                        auditVerdicts: auditGroups.map((g) => ({ area: g.title, verdict: g.verdict })),
                    }),
                },
                {
                    name: "get_brand",
                    description:
                        "Return one brand's identity + full 50-950 role ramps. Input: { brand: 'wbc'|'stg'|'bom'|'bsa' }.",
                    inputSchema: {
                        type: "object",
                        properties: {
                            brand: { type: "string", enum: Object.keys(brands) },
                        },
                        required: ["brand"],
                    },
                    handler: async (ctx) => {
                        const key = ctx.input?.brand;
                        const b = brands[key];
                        if (!b) {
                            throw new CanvasError(
                                "unknown_brand",
                                `No such brand: ${key}. Expected one of ${Object.keys(brands).join(", ")}.`,
                            );
                        }
                        return b;
                    },
                },
            ],
            open: async (ctx) => {
                let entry = servers.get(ctx.instanceId);
                if (!entry) {
                    entry = await startServer(ctx.instanceId);
                    servers.set(ctx.instanceId, entry);
                }
                return { title: "GEL-next Design Guidance", url: entry.url };
            },
            onClose: async (ctx) => {
                const entry = servers.get(ctx.instanceId);
                if (entry) {
                    servers.delete(ctx.instanceId);
                    await new Promise((resolve) => entry.server.close(() => resolve()));
                }
            },
        }),
    ],
});

session.log?.("gel-guidance canvas ready — open it to explore the Division 1 audit.", {
    level: "info",
    ephemeral: true,
});
