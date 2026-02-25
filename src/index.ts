#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const BASE = "https://api.resend.com";
const RATE_LIMIT_MS = 100;
let last = 0;

function getKey(): string {
  const k = process.env.RESEND_API_KEY;
  if (!k) throw new Error("RESEND_API_KEY required");
  return k;
}

async function rFetch(path: string, method = "GET", body?: any): Promise<any> {
  const now = Date.now(); if (now - last < RATE_LIMIT_MS) await new Promise((r) => setTimeout(r, RATE_LIMIT_MS - (now - last)));
  last = Date.now();
  const opts: RequestInit = { method, headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 500)}`);
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

const server = new McpServer({ name: "mcp-resend", version: "1.0.0" });

server.tool("send_email", "Send an email via Resend.", {
  from: z.string(), to: z.string().describe("Comma-separated recipients"),
  subject: z.string(), text: z.string().optional(), html: z.string().optional(),
  cc: z.string().optional(), bcc: z.string().optional(), replyTo: z.string().optional(),
}, async ({ from, to, subject, text, html, cc, bcc, replyTo }) => {
  const body: any = { from, to: to.split(",").map((s) => s.trim()), subject };
  if (text) body.text = text;
  if (html) body.html = html;
  if (cc) body.cc = cc.split(",").map((s) => s.trim());
  if (bcc) body.bcc = bcc.split(",").map((s) => s.trim());
  if (replyTo) body.reply_to = replyTo;
  const d = await rFetch("/emails", "POST", body);
  return { content: [{ type: "text" as const, text: JSON.stringify(d, null, 2) }] };
});

server.tool("get_email", "Get email delivery status.", {
  emailId: z.string(),
}, async ({ emailId }) => {
  const d = await rFetch(`/emails/${emailId}`);
  return { content: [{ type: "text" as const, text: JSON.stringify(d, null, 2) }] };
});

server.tool("list_domains", "List verified domains.", {}, async () => {
  const d = await rFetch("/domains");
  return { content: [{ type: "text" as const, text: JSON.stringify(d.data, null, 2) }] };
});

server.tool("add_domain", "Add a domain for sending.", {
  name: z.string().describe("Domain name (e.g. 'example.com')"),
}, async ({ name }) => {
  const d = await rFetch("/domains", "POST", { name });
  return { content: [{ type: "text" as const, text: JSON.stringify(d, null, 2) }] };
});

server.tool("list_api_keys", "List API keys.", {}, async () => {
  const d = await rFetch("/api-keys");
  return { content: [{ type: "text" as const, text: JSON.stringify(d.data, null, 2) }] };
});

async function main() { const t = new StdioServerTransport(); await server.connect(t); }
main().catch((e) => { console.error("Fatal:", e); process.exit(1); });
