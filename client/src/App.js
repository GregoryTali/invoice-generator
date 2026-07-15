import React from "react";
import { InvoiceProvider } from "./context/InvoiceContext";
import InvoiceEditor from "./components/InvoiceEditor";
import InvoicePreview from "./components/InvoicePreview";
import TopBar from "./components/TopBar";
import "./App.css";

export default function App() {
  return (
    <InvoiceProvider>
      <div className="app">
        <TopBar />
        <div className="workspace">
          <div className="editorCol">
            <InvoiceEditor />
          </div>
          <div className="previewCol">
            <InvoicePreview />
          </div>
        </div>
      </div>
    </InvoiceProvider>
  );
}
