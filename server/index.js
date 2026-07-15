const express = require("express");
const cors = require("cors");
const puppeteer = require("puppeteer");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" })); // allow base64 logos

app.post("/api/generate-pdf", async (req, res) => {
  const { invoiceData, totals } = req.body;
  if (!invoiceData) return res.status(400).json({ error: "Invoice data required" });

  try {
    const html = buildHTML(invoiceData, totals);
    const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox", "--disable-setuid-sandbox"] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdf = await page.pdf({ format: "A4", printBackground: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } });
    await browser.close();

    res.set({ "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="invoice-${invoiceData.invoiceNumber}.pdf"` });
    res.end(pdf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "PDF generation failed" });
  }
});

function buildHTML(d, t) {
  const SYMBOLS = { USD:"$", EUR:"€", GBP:"£", KES:"KSh", CAD:"CA$", AUD:"A$", JPY:"¥", INR:"₹", NGN:"₦", ZAR:"R" };
  const sym = SYMBOLS[d.currency] || d.currency + " ";
  const fmt = (n) => `${sym}${Number(n).toLocaleString("en-US", { minimumFractionDigits:2, maximumFractionDigits:2 })}`;
  const fmtPlain = (n) => Number(n).toFixed(2);

  const itemRows = d.items.map(item => {
    const amt = Number(item.qty) * Number(item.rate);
    return `<tr>
      <td class="td-desc">${item.description || ""}</td>
      <td class="td-num">${item.qty}</td>
      <td class="td-num">${fmt(item.rate)}</td>
      <td class="td-num">${fmt(amt)}</td>
    </tr>`;
  }).join("");

  const fromLines = [d.from.name, d.from.email, d.from.address].filter(Boolean).join("<br/>");
  const toLines = [d.to.name, d.to.email, d.to.address].filter(Boolean).join("<br/>");
  const shipLines = d.showShipTo ? [d.shipTo.name, d.shipTo.address].filter(Boolean).join("<br/>") : "";

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #2c3e50; background: #fff; }
  .page { width: 210mm; min-height: 297mm; padding: 14mm 16mm; }

  /* Header */
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 36px; }
  .logo-side { display: flex; flex-direction: column; gap: 14px; }
  .logo { max-width: 150px; max-height: 65px; object-fit: contain; }
  .from-name { font-size: 13px; font-weight: 700; margin-bottom: 2px; }
  .from-detail { font-size: 11px; color: #666; line-height: 1.6; }
  .title-side { text-align: right; }
  .invoice-title { font-size: 32px; font-weight: 800; letter-spacing: 3px; text-transform: uppercase; color: #2c3e50; margin-bottom: 6px; }
  .invoice-num { font-size: 13px; color: #888; }

  /* Meta row */
  .meta-row { display: flex; justify-content: space-between; margin-bottom: 32px; gap: 24px; }
  .parties { display: flex; gap: 32px; }
  .party-label { font-size: 9px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #aaa; margin-bottom: 5px; }
  .party-name { font-size: 13px; font-weight: 700; margin-bottom: 2px; }
  .party-detail { font-size: 11px; color: #666; line-height: 1.6; }
  .dates { text-align: right; }
  .date-row { display: flex; gap: 20px; justify-content: flex-end; margin-bottom: 4px; }
  .date-label { font-size: 11px; color: #888; }
  .date-val { font-size: 11px; font-weight: 600; min-width: 100px; text-align: right; }

  /* Table */
  table { width: 100%; border-collapse: collapse; margin-bottom: 28px; }
  thead tr { background: #f8f9fa; border-top: 2px solid #e2e5ea; border-bottom: 2px solid #e2e5ea; }
  th { padding: 10px 12px; font-size: 9px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #888; }
  th:first-child { text-align: left; }
  th:not(:first-child) { text-align: right; }
  tr { border-bottom: 1px solid #f0f2f5; }
  tr:last-child { border-bottom: none; }
  .td-desc { padding: 11px 12px; font-size: 12px; }
  .td-num { padding: 11px 12px; font-size: 12px; text-align: right; }

  /* Bottom */
  .bottom { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; }
  .notes-section { flex: 1; }
  .notes-label { font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #aaa; margin-bottom: 5px; }
  .notes-text { font-size: 11px; color: #666; line-height: 1.6; }
  .totals { min-width: 220px; }
  .tot-row { display: flex; justify-content: space-between; gap: 20px; padding: 4px 0; font-size: 12px; color: #555; }
  .tot-divider { border: none; border-top: 1px solid #e2e5ea; margin: 7px 0; }
  .tot-total { font-size: 14px; font-weight: 700; color: #2c3e50; padding: 6px 0; }
  .amt-due { display: flex; justify-content: space-between; gap: 20px; background: #2c3e50; color: #fff; font-size: 13px; font-weight: 700; padding: 11px 13px; border-radius: 5px; margin-top: 8px; }
</style></head><body>
<div class="page">

  <div class="header">
    <div class="logo-side">
      ${d.logo ? `<img src="${d.logo}" class="logo" alt="logo"/>` : ""}
      <div>
        ${d.from.name ? `<div class="from-name">${d.from.name}</div>` : ""}
        <div class="from-detail">${[d.from.email, d.from.address].filter(Boolean).join("<br/>")}</div>
      </div>
    </div>
    <div class="title-side">
      <div class="invoice-title">${d.title || "INVOICE"}</div>
      <div class="invoice-num">#${d.invoiceNumber}</div>
    </div>
  </div>

  <div class="meta-row">
    <div class="parties">
      <div>
        <div class="party-label">Bill To</div>
        ${d.to.name ? `<div class="party-name">${d.to.name}</div>` : ""}
        <div class="party-detail">${[d.to.email, d.to.address].filter(Boolean).join("<br/>")}</div>
      </div>
      ${shipLines ? `<div>
        <div class="party-label">Ship To</div>
        <div class="party-detail">${shipLines}</div>
      </div>` : ""}
    </div>
    <div class="dates">
      <div class="date-row"><span class="date-label">Invoice Date</span><span class="date-val">${d.issueDate}</span></div>
      <div class="date-row"><span class="date-label">Payment Due</span><span class="date-val">${d.dueDate}</span></div>
      ${d.poNumber ? `<div class="date-row"><span class="date-label">PO Number</span><span class="date-val">${d.poNumber}</span></div>` : ""}
    </div>
  </div>

  <table>
    <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
    <tbody>${itemRows}</tbody>
  </table>

  <div class="bottom">
    <div class="notes-section">
      ${d.notes ? `<div class="notes-label">Notes</div><div class="notes-text">${d.notes}</div>` : ""}
      ${d.terms ? `<div class="notes-label" style="margin-top:12px">Terms</div><div class="notes-text">${d.terms}</div>` : ""}
    </div>
    <div class="totals">
      <div class="tot-row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div>
      ${t.discountAmount > 0 ? `<div class="tot-row"><span>Discount</span><span>-${fmt(t.discountAmount)}</span></div>` : ""}
      ${Number(d.taxRate) > 0 ? `<div class="tot-row"><span>${d.taxLabel} (${d.taxRate}%)</span><span>${fmt(t.taxAmount)}</span></div>` : ""}
      ${Number(d.shipping) > 0 ? `<div class="tot-row"><span>Shipping</span><span>${fmt(d.shipping)}</span></div>` : ""}
      <div class="tot-divider"></div>
      <div class="tot-row tot-total"><span>Total</span><span>${fmt(t.total)}</span></div>
      ${Number(d.amountPaid) > 0 ? `<div class="tot-row"><span>Amount Paid</span><span>-${fmt(d.amountPaid)}</span></div>` : ""}
      <div class="amt-due"><span>Amount Due (${d.currency})</span><span>${fmt(t.amountDue)}</span></div>
    </div>
  </div>

</div>
</body></html>`;
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
