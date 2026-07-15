import React from "react";
import { useInvoice } from "../context/InvoiceContext";
import styles from "./InvoiceSummary.module.css";

const SYMBOLS = { USD: "$", EUR: "€", GBP: "£", KES: "KSh" };

export default function InvoiceSummary() {
  const { invoice, subtotal, tax, total, downloadPDF, loading } = useInvoice();
  const sym = SYMBOLS[invoice.currency] || "$";
  const fmt = (n) =>
    `${sym}${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <aside className={styles.aside}>
      <div className={styles.card}>
        <div className={styles.cardTitle}>Summary</div>

        <div className={styles.invoiceMeta}>
          <span className={styles.badge}>#{invoice.invoiceNumber}</span>
          {invoice.dueDate && (
            <span className={styles.due}>Due {invoice.dueDate}</span>
          )}
        </div>

        <div className={styles.divider} />

        <div className={styles.rows}>
          <div className={styles.row}>
            <span>Subtotal</span>
            <span>{fmt(subtotal)}</span>
          </div>
          {Number(invoice.taxRate) > 0 && (
            <div className={styles.row}>
              <span>Tax ({invoice.taxRate}%)</span>
              <span>{fmt(tax)}</span>
            </div>
          )}
        </div>

        <div className={styles.totalRow}>
          <span>Total</span>
          <span className={styles.totalAmt}>{fmt(total)}</span>
        </div>

        <div className={styles.divider} />

        <div className={styles.itemCount}>
          {invoice.items.length} line item{invoice.items.length !== 1 ? "s" : ""}
        </div>

        <button
          className={styles.downloadBtn}
          onClick={downloadPDF}
          disabled={loading}
        >
          {loading ? "Generating…" : "⬇ Download PDF"}
        </button>
      </div>

      <div className={styles.tip}>
        <span className={styles.tipIcon}>💡</span>
        Fill in both <strong>From</strong> and <strong>Bill To</strong> sections before downloading.
      </div>
    </aside>
  );
}
