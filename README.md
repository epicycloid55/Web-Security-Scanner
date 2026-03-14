# Web Security Scanner

A lightweight educational web security scanner built for learning, portfolio, and CV projects.

This project provides a simple web interface where users can enter a target URL and receive a basic security report. The scanner checks HTTPS/TLS, common HTTP security headers, and heuristic indicators for SQL Injection and Reflected XSS. It also stores scan history locally.

> This project is designed for **educational and demo purposes only**.  
> It is **not a replacement** for professional tools such as **OWASP ZAP**, **Burp Suite**, or a full penetration test.

---

## Features

- **TLS / SSL inspection**
  - HTTPS availability
  - Certificate validity
  - Expiry date
  - Issuer / subject
  - Protocol and cipher

- **HTTP security headers audit**
  - Content-Security-Policy
  - Strict-Transport-Security
  - X-Frame-Options
  - X-Content-Type-Options
  - Referrer-Policy
  - Permissions-Policy
  - Cross-Origin-* headers
  - Cache-Control

- **Heuristic vulnerability checks**
  - SQL Injection (basic error-based detection)
  - Reflected XSS

- **Internal link crawling**
  - Crawls a limited number of internal links
  - Helps discover additional endpoints with query parameters

- **Security report**
  - Security score
  - Deductions
  - Findings
  - Recommendations

- **Scan history**
  - Stores previous scan results locally in JSON format

---

## Tech Stack

### Backend
- Node.js
- Express
- EJS
- Tailwind CSS
- Axios

### Scanner
- Python
- Requests
- BeautifulSoup

### Optional integration
- OWASP ZAP (prepared, not enabled by default)

---

## Project Structure

```text
backend/    Express server, API, services, storage logic
dashboard/  EJS views, CSS, frontend JS
scanner/    Python scripts for crawling and heuristic checks
zap/        Optional OWASP ZAP integration
```

---

## Installation

1. Clone the project from github
2. Install backend dependencies
```bash
cd backend
npm install
```
3. Install Python dependencies
```bash
cd ../scanner
pip install -r requirements.txt
```
---

## Run the Project

Start the backend server
```bash
cd ../backend
npm start
```
Then open your browser and go to:
http://localhost:3000