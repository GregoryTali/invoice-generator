import React from "react";
import { useInvoice } from "../context/InvoiceContext";
import styles from "./TopBar.module.css";

export default function TopBar() {
  const { downloadPDF, loading, error } = useInvoice();
  return (
    <header className={styles.bar}>
      <div className={styles.brand}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
        InvoiceKit
      </div>
      <div className={styles.right}>
        {error && <span className={styles.error}>{error}</span>}
        <button className={styles.dlBtn} onClick={downloadPDF} disabled={loading}>
          {loading ? (
            <><span className={styles.spin}/> Generating…</>
          ) : (
            <><DownloadIcon /> Download PDF</>
          )}
        </button>
      </div>
    </header>
  );
}

function DownloadIcon() {
  return (
    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"/>
    </svg>
  );
}
