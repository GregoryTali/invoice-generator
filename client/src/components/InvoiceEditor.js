import React, { useRef } from "react";
import { useInvoice } from "../context/InvoiceContext";
import styles from "./InvoiceEditor.module.css";

function Field({ label, children, inline }) {
  return (
    <div className={inline ? styles.inlineField : styles.field}>
      {label && <label className={styles.label}>{label}</label>}
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text", className }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${styles.input} ${className || ""}`}
    />
  );
}

function Textarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={styles.textarea}
    />
  );
}

export default function InvoiceEditor() {
  const {
    invoice, updateField, addItem, updateItem, removeItem,
    subtotal, discountAmount, taxAmount, total, amountDue,
  } = useInvoice();

  const logoRef = useRef();

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => updateField("logo", ev.target.result);
    reader.readAsDataURL(file);
  };

  const CURRENCIES = ["USD","EUR","GBP","KES","CAD","AUD","JPY","INR","NGN","ZAR"];

  const fmt = (n) => Number(n).toFixed(2);

  return (
    <div className={styles.editor}>

      {/* ── Header row: Logo + Title + Invoice # ── */}
      <div className={styles.card}>
        <div className={styles.headerRow}>
          <div
            className={styles.logoBox}
            onClick={() => logoRef.current.click()}
            title="Click to upload logo"
          >
            {invoice.logo
              ? <img src={invoice.logo} alt="Logo" className={styles.logoImg} />
              : <div className={styles.logoPlaceholder}><span>+</span> Add Logo</div>
            }
            <input ref={logoRef} type="file" accept="image/*" hidden onChange={handleLogoUpload} />
          </div>

          <div className={styles.titleBlock}>
            <Input
              value={invoice.title}
              onChange={(v) => updateField("title", v)}
              placeholder="INVOICE"
              className={styles.titleInput}
            />
            <div className={styles.numberRow}>
              <span className={styles.numLabel}>#</span>
              <Input
                value={invoice.invoiceNumber}
                onChange={(v) => updateField("invoiceNumber", v)}
                placeholder="1"
                className={styles.numberInput}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── From / Bill To / Ship To ── */}
      <div className={styles.card}>
        <div className={styles.partiesGrid}>

          {/* FROM */}
          <div>
            <div className={styles.label} style={{ marginBottom: 8 }}>From</div>
            <div className={styles.fieldStack}>
              <Input value={invoice.from.name} onChange={(v) => updateField("from.name", v)} placeholder="Your Name or Company" />
              <Input value={invoice.from.email} onChange={(v) => updateField("from.email", v)} placeholder="you@email.com" type="email" />
              <Textarea value={invoice.from.address} onChange={(v) => updateField("from.address", v)} placeholder="Street, City, Country" rows={2} />
            </div>
          </div>

          {/* BILL TO */}
          <div>
            <div className={styles.label} style={{ marginBottom: 8 }}>Bill To</div>
            <div className={styles.fieldStack}>
              <Input value={invoice.to.name} onChange={(v) => updateField("to.name", v)} placeholder="Client Name or Company" />
              <Input value={invoice.to.email} onChange={(v) => updateField("to.email", v)} placeholder="client@email.com" type="email" />
              <Textarea value={invoice.to.address} onChange={(v) => updateField("to.address", v)} placeholder="Street, City, Country" rows={2} />
            </div>
          </div>

          {/* SHIP TO */}
          {invoice.showShipTo && (
            <div>
              <div className={styles.label} style={{ marginBottom: 8 }}>Ship To</div>
              <div className={styles.fieldStack}>
                <Input value={invoice.shipTo.name} onChange={(v) => updateField("shipTo.name", v)} placeholder="Recipient Name" />
                <Textarea value={invoice.shipTo.address} onChange={(v) => updateField("shipTo.address", v)} placeholder="Delivery Address" rows={2} />
              </div>
            </div>
          )}
        </div>

        <button
          className={styles.toggleBtn}
          onClick={() => updateField("showShipTo", !invoice.showShipTo)}
        >
          {invoice.showShipTo ? "− Remove Ship To" : "+ Add Ship To"}
        </button>
      </div>

      {/* ── Dates / PO / Currency ── */}
      <div className={styles.card}>
        <div className={styles.metaGrid}>
          <Field label="Invoice Date">
            <Input type="date" value={invoice.issueDate} onChange={(v) => updateField("issueDate", v)} />
          </Field>
          <Field label="Payment Due">
            <Input type="date" value={invoice.dueDate} onChange={(v) => updateField("dueDate", v)} />
          </Field>
          <Field label="PO Number">
            <Input value={invoice.poNumber} onChange={(v) => updateField("poNumber", v)} placeholder="Optional" />
          </Field>
          <Field label="Currency">
            <select
              className={styles.input}
              value={invoice.currency}
              onChange={(e) => updateField("currency", e.target.value)}
            >
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
        </div>
      </div>

      {/* ── Line Items ── */}
      <div className={styles.card}>
        <div className={styles.itemsHead}>
          <span className={styles.colDesc}>Item</span>
          <span className={styles.colQty}>Qty</span>
          <span className={styles.colRate}>Rate</span>
          <span className={styles.colAmt}>Amount</span>
          <span className={styles.colDel} />
        </div>

        {invoice.items.map((item) => {
          const amount = Number(item.qty) * Number(item.rate);
          return (
            <div key={item.id} className={styles.itemRow}>
              <input
                className={`${styles.input} ${styles.colDesc}`}
                value={item.description}
                onChange={(e) => updateItem(item.id, "description", e.target.value)}
                placeholder="Description of service or product"
              />
              <input
                type="number" min="1"
                className={`${styles.input} ${styles.colQty}`}
                value={item.qty}
                onChange={(e) => updateItem(item.id, "qty", e.target.value)}
              />
              <input
                type="number" min="0" step="0.01"
                className={`${styles.input} ${styles.colRate}`}
                value={item.rate}
                onChange={(e) => updateItem(item.id, "rate", e.target.value)}
              />
              <span className={`${styles.amount} ${styles.colAmt}`}>
                {fmt(amount)}
              </span>
              <button
                className={styles.delBtn}
                onClick={() => removeItem(item.id)}
                disabled={invoice.items.length === 1}
              >✕</button>
            </div>
          );
        })}

        <button className={styles.addLineBtn} onClick={addItem}>+ Add Line Item</button>
      </div>

      {/* ── Totals block ── */}
      <div className={styles.card}>
        <div className={styles.totalsLayout}>
          <div className={styles.notesBlock}>
            <Field label="Notes">
              <Textarea value={invoice.notes} onChange={(v) => updateField("notes", v)} placeholder="Thank you for your business!" rows={3} />
            </Field>
            <Field label="Terms">
              <Textarea value={invoice.terms} onChange={(v) => updateField("terms", v)} placeholder="Payment due within 30 days." rows={2} />
            </Field>
          </div>

          <div className={styles.totalsBlock}>
            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Subtotal</span>
              <span className={styles.totalVal}>{fmt(subtotal)}</span>
            </div>

            <div className={styles.totalRow}>
              <div className={styles.totalLabelGroup}>
                <span className={styles.totalLabel}>Discount</span>
                <select
                  className={styles.miniSelect}
                  value={invoice.discountType}
                  onChange={(e) => updateField("discountType", e.target.value)}
                >
                  <option value="percent">%</option>
                  <option value="flat">flat</option>
                  <option value="off">off</option>
                </select>
              </div>
              {invoice.discountType !== "off" && (
                <input
                  type="number" min="0"
                  className={styles.totalInput}
                  value={invoice.discountValue}
                  onChange={(e) => updateField("discountValue", e.target.value)}
                />
              )}
              <span className={styles.totalVal}>
                {invoice.discountType === "off" ? "—" : `-${fmt(discountAmount)}`}
              </span>
            </div>

            <div className={styles.totalRow}>
              <div className={styles.totalLabelGroup}>
                <input
                  className={styles.labelInput}
                  value={invoice.taxLabel}
                  onChange={(e) => updateField("taxLabel", e.target.value)}
                  placeholder="Tax"
                />
                <span className={styles.pctSign}>%</span>
                <input
                  type="number" min="0" max="100"
                  className={styles.totalInput}
                  value={invoice.taxRate}
                  onChange={(e) => updateField("taxRate", e.target.value)}
                />
              </div>
              <span className={styles.totalVal}>{fmt(taxAmount)}</span>
            </div>

            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Shipping</span>
              <input
                type="number" min="0"
                className={styles.totalInput}
                value={invoice.shipping}
                onChange={(e) => updateField("shipping", e.target.value)}
              />
              <span className={styles.totalVal}>{fmt(Number(invoice.shipping))}</span>
            </div>

            <div className={styles.divider} />

            <div className={`${styles.totalRow} ${styles.grandTotal}`}>
              <span>Total</span>
              <span>{invoice.currency} {fmt(total)}</span>
            </div>

            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Amount Paid</span>
              <input
                type="number" min="0"
                className={styles.totalInput}
                value={invoice.amountPaid}
                onChange={(e) => updateField("amountPaid", e.target.value)}
              />
              <span className={styles.totalVal}>{fmt(Number(invoice.amountPaid))}</span>
            </div>

            <div className={`${styles.totalRow} ${styles.amountDue}`}>
              <span>Amount Due</span>
              <span>{invoice.currency} {fmt(amountDue)}</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}