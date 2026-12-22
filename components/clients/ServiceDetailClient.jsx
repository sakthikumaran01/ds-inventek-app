"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const QuotationModal = dynamic(() => import("@/components/modals/QuotationModal"), {
  ssr: false,
});

export default function ServiceDetailClient({ serviceName, serviceOptions }) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <button 
        className="btn-primary" 
        onClick={(e) => {
          // Safari does not focus a clicked button; the window gives focus back to it.
          e.currentTarget.focus({ preventScroll: true });
          setModalOpen(true);
        }}
        style={{ fontSize: "1.05rem", padding: "0.9rem 2.25rem" }}
      >
        Get a quotation →
      </button>

      <QuotationModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        selectedService={serviceName}
        serviceOptions={serviceOptions}
      />
    </>
  );
}
