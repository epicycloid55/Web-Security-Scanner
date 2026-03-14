const path = require("path");
const crypto = require("crypto");

const { checkSSL } = require("./sslChecker");
const { checkHeaders } = require("./headerChecker");
const { runPython } = require("../utils/runPython");
const { addScan } = require("../db/historyStore");
const { normalizeUrl } = require("../utils/validateUrl");

function projectRoot() {
  return path.resolve(__dirname, "..", "..");
}

function computeScore({ ssl, headerReport, sqli, xss }) {
  let score = 100;
  const deductions = [];

  // SSL
  if (!ssl.enabled) {
    score -= 10;
    deductions.push({ item: "HTTPS", points: -10, reason: "Site is not using HTTPS" });
  } else if (!ssl.valid) {
    score -= 20;
    deductions.push({ item: "TLS Certificate", points: -20, reason: ssl.error || "Certificate expired/invalid" });
  }

  // Headers
  const headers = headerReport.headers || {};
  const missing = Object.entries(headers).filter(([, v]) => v.status === "missing");
  for (const [name] of missing) {
    const pts = ["content-security-policy", "strict-transport-security"].includes(name) ? -10 : -5;
    score += pts;
    deductions.push({ item: `Header: ${name}`, points: pts, reason: "Missing security header" });
  }

  // Vulns
  if (sqli.vulnerable) {
    score -= 35;
    deductions.push({ item: "SQL Injection", points: -35, reason: "Potential SQL injection indicators detected" });
  }
  if (xss.vulnerable) {
    score -= 25;
    deductions.push({ item: "Reflected XSS", points: -25, reason: "Potential reflected XSS detected" });
  }

  score = Math.max(0, Math.min(100, score));
  return { score, deductions };
}

function buildRecommendations({ ssl, headerReport, sqli, xss }) {
  const rec = [];

  if (!ssl.enabled) {
    rec.push({
      severity: "high",
      title: "Enable HTTPS",
      detail: "Serve the website over HTTPS and redirect HTTP → HTTPS.",
    });
  } else if (!ssl.valid) {
    rec.push({
      severity: "high",
      title: "Fix TLS certificate",
      detail: "Renew/replace the certificate and ensure the chain is valid.",
    });
  }

  const headers = headerReport.headers || {};
  for (const [name, v] of Object.entries(headers)) {
    if (v.status === "missing") {
      rec.push({
        severity: ["content-security-policy", "strict-transport-security"].includes(name) ? "high" : "medium",
        title: `Add security header: ${name}`,
        detail: "Configure the web server/framework to include this header with safe values.",
      });
    }
  }

  if (sqli.vulnerable) {
    rec.push({
      severity: "high",
      title: "Mitigate SQL Injection",
      detail: "Use parameterized queries/ORM, validate input, and apply least-privilege DB accounts.",
    });
  }
  if (xss.vulnerable) {
    rec.push({
      severity: "high",
      title: "Mitigate XSS",
      detail: "Output encode, validate input, use templating auto-escape, and adopt a strict CSP.",
    });
  }

  return rec;
}

async function scanOnce(inputUrl, { allowPrivate = false } = {}) {
  const url = normalizeUrl(inputUrl, { allowPrivate });

  const ssl = await checkSSL(url);
  const headerReport = await checkHeaders(url);

  const root = projectRoot();
  const crawlerPath = path.join(root, "scanner", "crawler.py");
  const sqliPath = path.join(root, "scanner", "sql_injection_check.py");
  const xssPath = path.join(root, "scanner", "xss_check.py");

  let links = [];
  try {
    const { stdout } = await runPython(crawlerPath, [url, "20"], { timeoutMs: 20000 });
    const parsed = JSON.parse(stdout);
    links = Array.isArray(parsed.links) ? parsed.links : [];
  } catch {
    links = [];
  }

  const candidates = [url, ...links].slice(0, 20);

  const sqliFindings = [];
  const xssFindings = [];

  for (const candidate of candidates) {
    try {
      const { stdout } = await runPython(sqliPath, [candidate], { timeoutMs: 20000 });
      const out = JSON.parse(stdout);
      if (out && out.vulnerable) {
        sqliFindings.push(...(out.findings || []));
      }
    } catch {}
    try {
      const { stdout } = await runPython(xssPath, [candidate], { timeoutMs: 20000 });
      const out = JSON.parse(stdout);
      if (out && out.vulnerable) {
        xssFindings.push(...(out.findings || []));
      }
    } catch {}
  }

  const sqli = { vulnerable: sqliFindings.length > 0, findings: sqliFindings };
  const xss = { vulnerable: xssFindings.length > 0, findings: xssFindings };

  const scoring = computeScore({ ssl, headerReport, sqli, xss });
  const recommendations = buildRecommendations({ ssl, headerReport, sqli, xss });

  const result = {
    id: crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex"),
    createdAt: new Date().toISOString(),
    url,
    score: scoring.score,
    deductions: scoring.deductions,
    ssl,
    http: headerReport,
    vulns: { sqli, xss },
    recommendations,
    meta: {
      crawledLinks: links.length,
      testedTargets: candidates.length,
    },
  };

  addScan(result);
  return result;
}

module.exports = { scanOnce };