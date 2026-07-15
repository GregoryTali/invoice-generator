# InvoiceKit — Invoice Generator

A full-stack invoice generator built with **React + Node/Express**. Fill in your details, add line items, and download a clean PDF invoice.

---

## Project Structure

```
invoice-generator/
├── client/          # React frontend
│   └── src/
│       ├── components/
│       │   ├── Header.js          # Top nav + download button
│       │   ├── InvoiceForm.js     # All input fields
│       │   └── InvoiceSummary.js  # Live totals sidebar
│       ├── context/
│       │   └── InvoiceContext.js  # Global state + PDF logic
│       └── App.js
└── server/
    └── index.js     # Express API + Puppeteer PDF generation
```

---

## Tech Stack

| Layer    | Tech                          |
|----------|-------------------------------|
| Frontend | React 18, CSS Modules         |
| Backend  | Node.js, Express              |
| PDF      | Puppeteer (headless Chrome)   |
| State    | React Context API             |

---

## Getting Started

### 1. Start the Server

```bash
cd server
npm install
npm run dev
# Runs on http://localhost:4000
```

### 2. Start the Client

```bash
cd client
npm install
npm start
# Runs on http://localhost:3000
```

> The client proxies `/api/*` requests to the server automatically (configured in `client/package.json`).

---

## Features

- ✅ Sender & recipient details
- ✅ Dynamic line items (add/remove)
- ✅ Tax rate support
- ✅ Multi-currency (USD, EUR, GBP, KES)
- ✅ Notes/payment instructions field
- ✅ Live totals sidebar
- ✅ One-click PDF download via Puppeteer

---

## Skills Demonstrated

- React functional components & hooks
- React Context API for state management
- CSS Modules for scoped styling
- RESTful API with Express
- PDF generation with Puppeteer
- Component composition
- Responsive layout

---

## Possible Extensions

- [ ] Save/load invoices (localStorage or database)
- [ ] Send invoice via email (Nodemailer)
- [ ] Invoice history dashboard
- [ ] Client login & multi-user support
- [ ] Custom logo upload
