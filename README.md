# Website Tech Stack, SEO & AI-Readiness Auditor (MCP Server)

[![Apify Store](https://img.shields.io/badge/Apify_Store-Live_Actor-00C26B?style=flat-square)](https://apify.com/xbxbxb/website-tech-stack-seo-audit)
[![MCP Ready](https://img.shields.io/badge/MCP-Claude_%7C_Cursor_%7C_n8n-6366F1?style=flat-square)](https://modelcontextprotocol.io)
[![Zero Dependencies](https://img.shields.io/badge/Node.js-Zero_Dependencies-38BDF8?style=flat-square)](#quick-start)

A zero-dependency **Model Context Protocol (MCP) server** for auditing any website's **85+ tech-stack fingerprints**, **on-page SEO & AI-readiness (`/llms.txt`, `GPTBot`, `ClaudeBot`)**, **DNS/MX/SPF/DMARC email authentication**, and **live SSL/TLS certificate expiry**.

- **Free Zero-API-Key Tool (`check_dns_email_security`):** Real-time DNS MX, SPF, DMARC policy, and CAA inspection with zero external dependencies.
- **Full Cloud Auditor (`audit_website_tech_seo`):** Powered by [**Website Tech Stack, SEO & AI-Readiness Auditor**](https://apify.com/xbxbxb/website-tech-stack-seo-audit) on Apify Store (~1s per batch, 512 MB RAM, `A+`–`F` agency health grading).

## Quick Start (Claude Desktop / Cursor)

```json
{
  "mcpServers": {
    "website-tech-seo-audit": {
      "command": "node",
      "args": ["/path/to/website-tech-stack-seo-mcp/index.js"],
      "env": {
        "APIFY_TOKEN": "OPTIONAL_FOR_FULL_CLOUD_AUDIT"
      }
    }
  }
}
```

## Related Live Tools
- **B2B Email & Ad-Pixel Enricher:** https://apify.com/xbxbxb/b2b-website-contact-enricher
- **ATS & Remote Jobs Hiring Signals:** https://apify.com/xbxbxb/ats-jobs-hiring-signals-scraper
- **Custom Scrapers & Automation Pipelines:** https://www.fiverr.com/s/vb8xQlW

## License

MIT
