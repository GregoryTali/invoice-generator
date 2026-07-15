import React from "react";
import { useInvoice } from "../context/InvoiceContext";
import styles from "./InvoicePreview.module.css";

const SYMBOLS = { USD:"$", EUR:"€", GBP:"£", KES:"KSh", CAD:"CA$", AUD:"A$", JPY:"¥", INR:"₹", NGN:"₦", ZAR:"R" };

export default function InvoicePreview() {
  const { invoice, subtotal, discountAmount, taxAmount, total, amountDue } = useInvoice();
  const sym = SYMBOLS[invoice.currency] || invoice.currency + " ";

  const fmt = (n) => `${sym}${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.label}>Preview</div>
      <div className={styles.page}>

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.logoSide}>
            {invoice.logo
              ? <img src={invoice.logo} alt="logo" className={styles.logo} />
              : <div className={styles.logoEmpty} />
            }
            <div className={styles.fromBlock}>
              {invoice.from.name && <div className={styles.fromName}>{invoice.from.name}</div>}
              {invoice.from.email && <div className={styles.fromDetail}>{invoice.from.email}</div>}
              {invoice.from.address && invoice.from.address.split("\n").map((l, i) => (
                <div key={i} className={styles.fromDetail}>{l}</div>
              ))}
            </div>
          </div>

          <div className={styles.titleSide}>
            <div className={styles.invoiceTitle}>{invoice.title || "INVOICE"}</div>
            <div className={styles.invoiceNum}>#{invoice.invoiceNumber}</div>
          </div>
        </div>

        {/* Dates + Parties */}
        <div className={styles.metaRow}>
          <div className={styles.parties}>
            <div className={styles.partyBlock}>
              <div className={styles.partyLabel}>Bill To</div>
              {invoice.to.name && <div className={styles.partyName}>{invoice.to.name}</div>}
              {invoice.to.email && <div className={styles.partyDetail}>{invoice.to.email}</div>}
              {invoice.to.address && invoice.to.address.split("\n").map((l, i) => (
                <div key={i} className={styles.partyDetail}>{l}</div>
              ))}
            </div>
            {invoice.showShipTo && invoice.shipTo.name && (
              <div className={styles.partyBlock}>
                <div className={styles.partyLabel}>Ship To</div>
                <div className={styles.partyName}>{invoice.shipTo.name}</div>
                {invoice.shipTo.address && invoice.shipTo.address.split("\n").map((l, i) => (
                  <div key={i} className={styles.partyDetail}>{l}</div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.dates}>
            <div className={styles.dateRow}>
              <span className={styles.dateLabel}>Invoice Date</span>
              <span className={styles.dateVal}>{invoice.issueDate}</span>
            </div>
            <div className={styles.dateRow}>
              <span className={styles.dateLabel}>Payment Due</span>
              <span className={styles.dateVal}>{invoice.dueDate}</span>
            </div>
            {invoice.poNumber && (
              <div className={styles.dateRow}>
                <span className={styles.dateLabel}>PO Number</span>
                <span className={styles.dateVal}>{invoice.poNumber}</span>
              </div>
            )}
          </div>
        </div>

        {/* Line Items Table */}
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.thDesc}>Item</th>
              <th className={styles.thNum}>Qty</th>
              <th className={styles.thNum}>Rate</th>
              <th className={styles.thNum}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => {
              const amount = Number(item.qty) * Number(item.rate);
              return (
                <tr key={item.id} className={styles.row}>
                  <td className={styles.tdDesc}>{item.description || <span className={styles.placeholder}>—</span>}</td>
                  <td className={styles.tdNum}>{item.qty}</td>
                  <td className={styles.tdNum}>{fmt(item.rate)}</td>
                  <td className={styles.tdNum}>{fmt(amount)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Totals + Notes */}
        <div className={styles.bottomRow}>
          <div className={styles.notesSection}>
            {invoice.notes && (
              <>
                <div className={styles.notesLabel}>Notes</div>
                <div className={styles.notesText}>{invoice.notes}</div>
              </>
            )}
            {invoice.terms && (
              <>
                <div className={styles.notesLabel} style={{ marginTop: 12 }}>Terms</div>
                <div className={styles.notesText}>{invoice.terms}</div>
              </>
            )}
          </div>

          <div className={styles.totals}>
            <div className={styles.totRow}>
              <span>Subtotal</span><span>{fmt(subtotal)}</span>
            </div>
            {invoice.discountType !== "off" && discountAmount > 0 && (
              <div className={styles.totRow}>
                <span>Discount</span><span>-{fmt(discountAmount)}</span>
              </div>
            )}
            {Number(invoice.taxRate) > 0 && (
              <div className={styles.totRow}>
                <span>{invoice.taxLabel} ({invoice.taxRate}%)</span>
                <span>{fmt(taxAmount)}</span>
              </div>
            )}
            {Number(invoice.shipping) > 0 && (
              <div className={styles.totRow}>
                <span>Shipping</span><span>{fmt(Number(invoice.shipping))}</span>
              </div>
            )}
            <div className={styles.totDivider} />
            <div className={`${styles.totRow} ${styles.totTotal}`}>
              <span>Total</span><span>{fmt(total)}</span>
            </div>
            {Number(invoice.amountPaid) > 0 && (
              <div className={styles.totRow}>
                <span>Amount Paid</span><span>-{fmt(Number(invoice.amountPaid))}</span>
              </div>
            )}
            <div className={styles.amtDue}>
              <span>Amount Due ({invoice.currency})</span>
              <span>{fmt(amountDue)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
