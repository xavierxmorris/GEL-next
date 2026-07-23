# Penpot MCP — Setup & Availability

> Division 4 (Figma-like Visual Design) — GEL-next design system.
> This file documents exactly what is needed to enable the Penpot MCP integration
> (open-source Figma via [Penpot](https://penpot.app)) and records whether it was
> available in the environment where this spec was produced.

---

## TL;DR — Availability in this environment

| Check | Result |
| ----- | ------ |
| `penpot` entry in `~/.copilot/mcp-config.json` | ❌ **Not present** |
| `mcp__penpot__*` tools exposed to the agent | ❌ **Not available** |
| Penpot account / credentials configured | ❌ **Not provided** |
| `penpot/penpot-mcp` server running locally (ports 4400–4402) | ❌ **Not running** |

**Conclusion:** The Penpot MCP server was **NOT configured or available** in this
environment, so no design was pushed into Penpot directly. Instead, this division
delivered a **Penpot-ready spec** (`design-spec.md`) plus a **self-contained HTML
preview** (`design-system-preview.html`) so the work can be imported once Penpot MCP
is enabled.

The MCP config found here (`~/.copilot/mcp-config.json`) contained only:
`context7`, `microsoft-learn`, and `bluebird` — no `penpot` server.

---

## What the `penpot-uiux-design` skill requires

The skill drives the `penpot/penpot-mcp` MCP server and expects these four tools:

| Tool | Purpose |
| ---- | ------- |
| `mcp__penpot__execute_code` | Run JS in the Penpot plugin context to create/modify designs |
| `mcp__penpot__export_shape` | Export shapes as PNG/SVG for visual inspection |
| `mcp__penpot__import_image` | Import images (icons, photos, logos) into designs |
| `mcp__penpot__penpot_api_info` | Retrieve Penpot API documentation |

The skill's recommended detection flow: **call `mcp__penpot__penpot_api_info` first** —
if it succeeds the server is live; if it errors, the server is not connected.
In this environment the tool namespace does not exist at all, confirming "not installed".

---

## Requirements to enable Penpot MCP

### 1. A Penpot account + a design file
- A Penpot account (penpot.app cloud, or a self-hosted Penpot instance).
- At least one **open design file** — the MCP server operates on the file that has
  the plugin loaded and connected.

### 2. Local `penpot/penpot-mcp` server
```bash
# Clone and install
git clone https://github.com/penpot/penpot-mcp.git
cd penpot-mcp
npm install

# Build + start all servers (plugin host + MCP bridge + websocket)
npm run bootstrap
# (later, to restart) npm run start:all
```
This exposes three local ports:
- `4400` — plugin manifest / plugin host (`http://localhost:4400/manifest.json`)
- `4401` — MCP SSE endpoint (`http://localhost:4401/sse`)
- `4402` — websocket bridge between the plugin and the MCP server

### 3. Load the plugin inside Penpot
1. Open a design file in Penpot.
2. **Plugins → Load plugin from URL**.
3. Enter `http://localhost:4400/manifest.json`.
4. In the plugin UI, click **"Connect to MCP server"** — it should show **Connected**.

### 4. Register the MCP server with Copilot CLI

Add a `penpot` entry to `~/.copilot/mcp-config.json` (this is the file this agent
reads). It uses HTTP/SSE transport:

```jsonc
{
  "mcpServers": {
    // ...existing context7 / microsoft-learn / bluebird entries...
    "penpot": {
      "type": "http",
      "url": "http://localhost:4401/sse",
      "tools": [
        "execute_code",
        "export_shape",
        "import_image",
        "penpot_api_info"
      ]
    }
  }
}
```

> **VS Code equivalent** (if driving from the VS Code MCP client instead) — add to
> `settings.json`:
> ```json
> { "mcp": { "servers": { "penpot": { "url": "http://localhost:4401/sse" } } } }
> ```

After editing the config, **fully restart** the Copilot CLI / VS Code so the new
tools are picked up.

### 5. Verify
Ask the agent to call `mcp__penpot__penpot_api_info`. A successful response ⇒ ready.
Then the design in `design-spec.md` can be built programmatically via
`mcp__penpot__execute_code` (see the skill's Penpot API gotchas).

---

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| Plugin won't connect | Ensure servers are running (`npm run start:all` in `penpot-mcp/`) |
| Browser blocks localhost | Allow local-network prompt, disable shields, or try Firefox |
| Tools not appearing in client | Fully restart VS Code / Copilot CLI after editing config |
| Tool execution times out | Confirm the Penpot plugin UI is open and shows **Connected** |
| "WebSocket connection failed" | Open firewall for ports **4400, 4401, 4402** |

---

## Importing this division's output into Penpot

Two import paths are supported once Penpot MCP is live:

1. **Design tokens (recommended, lossless):** The repo already ships a Tokens-Studio
   compatible export at
   `packages/style-config/src/tokens/GEL-tokens-figma.json` (W3C DTCG format with
   `$type`/`$value`). Import it via the **Tokens** panel / a Tokens-Studio-style
   plugin to recreate all color, typography, spacing and border variables per brand.
   `design-spec.md` maps every token group to its Penpot variable collection.

2. **Programmatic build:** Feed `design-spec.md` to the agent with Penpot MCP active
   and have it run `mcp__penpot__execute_code` to build boards for the token sheets,
   type scale, component library, and the example page layouts.
