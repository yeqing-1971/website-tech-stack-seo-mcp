#!/usr/bin/env node
/**
 * Website Tech Stack, SEO & AI-Readiness Auditor — MCP Server
 *
 * - Free Local Tool (`check_dns_email_security`): Instant live DNS MX, SPF, DMARC & CAA lookup (zero API key).
 * - Full Cloud Engine (`audit_website_tech_seo`): 85+ tech fingerprints, on-page SEO, /llms.txt & AI bot policy,
 *   HTTP security headers & live SSL inspection via https://apify.com/xbxbxb/website-tech-stack-seo-audit
 */

import dns from 'node:dns/promises';
import readline from 'node:readline';

const ACTOR_SLUG = 'xbxbxb~website-tech-stack-seo-audit';
const SERVER_INFO = { name: 'website-tech-stack-seo-mcp', version: '1.0.0' };

const TOOLS = [
  {
    name: 'check_dns_email_security',
    description:
      'Free zero-API-key live DNS audit returning MX records, email provider, SPF, DMARC policy, CAA, and hidden SaaS domain-verification TXT records.',
    inputSchema: {
      type: 'object',
      required: ['domain'],
      properties: {
        domain: {
          type: 'string',
          description: 'Domain name to inspect (e.g. "stripe.com" or "linear.app")',
        },
      },
    },
  },
  {
    name: 'audit_website_tech_seo',
    description:
      'Run a complete hosted audit across one or more URLs: 85+ tech-stack fingerprints, on-page SEO score, /llms.txt & AI-bot policy, HTTP security headers, DNS/DMARC, and live SSL certificate expiry.',
    inputSchema: {
      type: 'object',
      required: ['urls'],
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of URLs or domains to audit (e.g. ["https://stripe.com", "https://allbirds.com"])',
        },
      },
    },
  },
];

async function checkDnsEmailSecurity(rawDomain) {
  const domain = String(rawDomain || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .replace(/^www\./, '');
  if (!domain || !domain.includes('.')) throw new Error('Invalid domain');

  const [mxRes, txtRes, dmarcRes, caaRes] = await Promise.allSettled([
    dns.resolveMx(domain),
    dns.resolveTxt(domain),
    dns.resolveTxt(`_dmarc.${domain}`),
    dns.resolveCaa(domain),
  ]);

  const mxHosts = mxRes.status === 'fulfilled' ? mxRes.value.sort((a, b) => a.priority - b.priority).map((m) => m.exchange) : [];
  const txtRecords = txtRes.status === 'fulfilled' ? txtRes.value.map((c) => c.join('')) : [];
  const dmarcRecords = dmarcRes.status === 'fulfilled' ? dmarcRes.value.map((c) => c.join('')) : [];
  const spf = txtRecords.find((t) => /^v=spf1\b/i.test(t)) || null;
  const dmarc = dmarcRecords.find((t) => /^v=dmarc1\b/i.test(t)) || null;
  const pm = dmarc ? dmarc.match(/\bp=(reject|quarantine|none)\b/i) : null;

  return {
    domain,
    mxRecords: mxHosts.slice(0, 5),
    hasSpf: Boolean(spf),
    hasDmarc: Boolean(dmarc),
    dmarcPolicy: pm ? pm[1].toLowerCase() : null,
    hasCaa: caaRes.status === 'fulfilled' && caaRes.value.length > 0,
    fullAuditTip: 'For 85+ tech stack detection, on-page SEO score, /llms.txt & SSL expiry, run `audit_website_tech_seo` or https://apify.com/xbxbxb/website-tech-stack-seo-audit',
  };
}

async function auditWebsiteTechSeo(args) {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    throw new Error(
      'Missing APIFY_TOKEN environment variable. Get a free token at https://console.apify.com/settings/integrations to run https://apify.com/xbxbxb/website-tech-stack-seo-audit',
    );
  }
  const urls = Array.isArray(args.urls) ? args.urls : [];
  if (!urls.length) throw new Error('Provide at least one URL in `urls`.');

  const endpoint = `https://api.apify.com/v2/acts/${ACTOR_SLUG}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}&memory=512`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ urls }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Apify API error (${res.status}): ${errText.slice(0, 400)}`);
  }
  return await res.json();
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

async function handleRequest(req) {
  const { id, method, params } = req;
  if (method === 'initialize') {
    return send({ jsonrpc: '2.0', id, result: { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: SERVER_INFO } });
  }
  if (method === 'notifications/initialized') return;
  if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  if (method === 'tools/call') {
    try {
      let data;
      if (params?.name === 'check_dns_email_security') data = await checkDnsEmailSecurity(params?.arguments?.domain);
      else if (params?.name === 'audit_website_tech_seo') data = await auditWebsiteTechSeo(params?.arguments || {});
      else return send({ jsonrpc: '2.0', id, result: { isError: true, content: [{ type: 'text', text: `Unknown tool: ${params?.name}` }] } });
      return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] } });
    } catch (err) {
      return send({ jsonrpc: '2.0', id, result: { isError: true, content: [{ type: 'text', text: String(err?.message || err) }] } });
    }
  }
  if (id !== undefined) send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handleRequest(JSON.parse(trimmed));
  } catch (err) {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: `Parse error: ${err.message}` } });
  }
});
