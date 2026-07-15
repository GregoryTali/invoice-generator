import React, { createContext, useContext, useState } from "react";

const InvoiceContext = createContext(null);

const today = new Date().toISOString().split("T")[0];
const due = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];

const defaultInvoice = {
  logo: null,
  title: "INVOICE",
  invoiceNumber: "1",
  poNumber: "",
  issueDate: today,
  dueDate: due,
  currency: "USD",
  from: { name: "", email: "", address: "" },
  to: { name: "", email: "", address: "" },
  shipTo: { name: "", address: "" },
  showShipTo: false,
  items: [{ id: 1, description: "", qty: 1, rate: 0 }],
  notes: "Thank you for your business!",
  terms: "Payment due within 30 days.",
  taxRate: 0,
  taxLabel: "Tax",
  discountType: "percent", // "percent" | "flat" | "off"
  discountValue: 0,
  shipping: 0,
  amountPaid: 0,
};

export function InvoiceProvider({ children }) {
  const [invoice, setInvoice] = useState(defaultInvoice);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateField = (path, value) => {
    setInvoice((prev) => {
      const keys = path.split(".");
      if (keys.length === 1) return { ...prev, [path]: value };
      return { ...prev, [keys[0]]: { ...prev[keys[0]], [keys[1]]: value } };
    });
  };

  const addItem = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [...prev.items, { id: Date.now(), description: "", qty: 1, rate: 0 }],
    }));
  };

  const updateItem = (id, field, value) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeItem = (id) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const subtotal = invoice.items.reduce(
    (s, i) => s + Number(i.qty) * Number(i.rate), 0
  );

  const discountAmount =
    invoice.discountType === "percent"
      ? subtotal * (Number(invoice.discountValue) / 100)
      : invoice.discountType === "flat"
      ? Number(invoice.discountValue)
      : 0;

  const taxable = subtotal - discountAmount;
  const taxAmount = taxable * (Number(invoice.taxRate) / 100);
  const shipping = Number(invoice.shipping);
  const total = taxable + taxAmount + shipping;
  const amountDue = total - Number(invoice.amountPaid);

  const downloadPDF = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceData: invoice, totals: { subtotal, discountAmount, taxAmount, shipping, total, amountDue } }),
      });
      if (!res.ok) throw new Error("Failed to generate PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoice.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <InvoiceContext.Provider value={{
      invoice, updateField, addItem, updateItem, removeItem,
      subtotal, discountAmount, taxAmount, shipping, total, amountDue,
      downloadPDF, loading, error,
    }}>
      {children}
    </InvoiceContext.Provider>
  );
}

export const useInvoice = () => useContext(InvoiceContext);
