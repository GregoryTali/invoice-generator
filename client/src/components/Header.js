import React from "react";
import { useInvoice } from "../context/InvoiceContext";
import styles from "./Header.module.css";

export default function Header() {
  const { downloadPDF, loading, error } = useInvoice();

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        Invoice<span>Kit</span>
      </div>
      <div className={styles.right}>
        {error && <span className={styles.error}>{error}</span>}
        <button
          className={styles.btn}
          onClick={downloadPDF}
          disabled={loading}
        >
          {loading ? (
            <span className={styles.spinner} />
          ) : (
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
            </svg>
          )}
          {loading ? "Generating…" : "Download PDF"}
        </button>
      </div>
    </header>
  );
}
