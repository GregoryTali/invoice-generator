import React from "react";
import { useInvoice } from "../context/InvoiceContext";
import styles from "./InvoiceForm.module.css";

function Field({ label, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      {children}
    </div>
  );
}

export default function InvoiceForm() {
  const { invoice, updateField, addItem, updateItem, removeItem } = useInvoice();

  return (
    <div className={styles.form}>

      {/* Meta */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Invoice Details</h2>
        <div className={styles.grid4}>
          <Field label="Invoice Number">
            <input
              className={styles.input}
              value={invoice.invoiceNumber}
              onChange={(e) => updateField("invoiceNumber", e.target.value)}
            />
          </Field>
          <Field label="Issue Date">
            <input
              type="date"
              className={styles.input}
              value={invoice.issueDate}
              onChange={(e) => updateField("issueDate", e.target.value)}
            />
          </Field>
          <Field label="Due Date">
            <input
              type="date"
              className={styles.input}
              value={invoice.dueDate}
              onChange={(e) => updateField("dueDate", e.target.value)}
            />
          </Field>
          <Field label="Currency">
            <select
              className={styles.input}
              value={invoice.currency}
              onChange={(e) => updateField("currency", e.target.value)}
            >
              <option value="USD">USD — US Dollar</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — British Pound</option>
              <option value="KES">KES — Kenyan Shilling</option>
            </select>
          </Field>
        </div>
      </section>

      {/* Parties */}
      <section className={styles.section}>
        <div className={styles.grid2}>
          <div>
            <h2 className={styles.sectionTitle}>From (You)</h2>
            <div className={styles.stack}>
              <Field label="Name / Business">
                <input className={styles.input} value={invoice.from.name}
                  onChange={(e) => updateField("from.name", e.target.value)} placeholder="Your Name or Company" />
              </Field>
              <Field label="Email">
                <input type="email" className={styles.input} value={invoice.from.email}
                  onChange={(e) => updateField("from.email", e.target.value)} placeholder="you@email.com" />
              </Field>
              <Field label="Address">
                <textarea className={styles.textarea} value={invoice.from.address}
                  onChange={(e) => updateField("from.address", e.target.value)} placeholder="Street, City, Country" rows={3} />
              </Field>
            </div>
          </div>

          <div>
            <h2 className={styles.sectionTitle}>Bill To (Client)</h2>
            <div className={styles.stack}>
              <Field label="Name / Business">
                <input className={styles.input} value={invoice.to.name}
                  onChange={(e) => updateField("to.name", e.target.value)} placeholder="Client Name or Company" />
              </Field>
              <Field label="Email">
                <input type="email" className={styles.input} value={invoice.to.email}
                  onChange={(e) => updateField("to.email", e.target.value)} placeholder="client@email.com" />
              </Field>
              <Field label="Address">
                <textarea className={styles.textarea} value={invoice.to.address}
                  onChange={(e) => updateField("to.address", e.target.value)} placeholder="Street, City, Country" rows={3} />
              </Field>
            </div>
          </div>
        </div>
      </section>

      {/* Line Items */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Line Items</h2>
        <div className={styles.itemsHeader}>
          <span className={styles.colDesc}>Description</span>
          <span className={styles.colNum}>Qty</span>
          <span className={styles.colNum}>Rate</span>
          <span className={styles.colNum}>Amount</span>
          <span className={styles.colAction} />
        </div>

        {invoice.items.map((item) => {
          const amount = Number(item.qty) * Number(item.rate);
          return (
            <div key={item.id} className={styles.itemRow}>
              <input
                className={`${styles.input} ${styles.colDesc}`}
                value={item.description}
                onChange={(e) => updateItem(item.id, "description", e.target.value)}
                placeholder="Service or product description"
              />
              <input
                type="number"
                className={`${styles.input} ${styles.colNum}`}
                value={item.qty}
                min="1"
                onChange={(e) => updateItem(item.id, "qty", e.target.value)}
              />
              <input
                type="number"
                className={`${styles.input} ${styles.colNum}`}
                value={item.rate}
                min="0"
                step="0.01"
                onChange={(e) => updateItem(item.id, "rate", e.target.value)}
              />
              <span className={`${styles.amountCell} ${styles.colNum}`}>
                {amount.toFixed(2)}
              </span>
              <button
                className={styles.removeBtn}
                onClick={() => removeItem(item.id)}
                disabled={invoice.items.length === 1}
                title="Remove item"
              >✕</button>
            </div>
          );
        })}

        <button className={styles.addBtn} onClick={addItem}>
          + Add Line Item
        </button>
      </section>

      {/* Tax & Notes */}
      <section className={styles.section}>
        <div className={styles.grid2}>
          <Field label="Notes / Payment Instructions">
            <textarea
              className={styles.textarea}
              value={invoice.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Bank details, payment terms, thank you message…"
              rows={4}
            />
          </Field>
          <Field label="Tax Rate (%)">
            <input
              type="number"
              className={styles.input}
              value={invoice.taxRate}
              min="0"
              max="100"
              step="0.5"
              onChange={(e) => updateField("taxRate", e.target.value)}
            />
          </Field>
        </div>
      </section>

    </div>
  );
}
