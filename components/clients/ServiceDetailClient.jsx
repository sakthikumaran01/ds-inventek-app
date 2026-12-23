"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const load = () => import("@/components/modals/QuotationModal");
const prepare = () => { load().catch(() => {}); };
const QuotationModal = dynamic(load, { ssr: false });

export default function ServiceDetailClient({ serviceName, serviceOptions }) {
  const [modalOpen, setModalOpen] = useState(false);
  // The window's code is fetched when someone reaches for the button, not on
  // every visit. Once opened it stays, so that nothing typed is lost.
  const [opened, setOpened] = useState(false);

  return (
    <>
      <button
        className="btn-primary"
        onPointerEnter={prepare}
        onFocus={prepare}
        onClick={(e) => {
          // Safari does not focus a clicked button; the window gives focus back to it.
          e.currentTarget.focus({ preventScroll: true });
          setOpened(true);
          setModalOpen(true);
        }}
        style={{ fontSize: "1.05rem", padding: "0.9rem 2.25rem" }}
      >
        Get a quotation →
      </button>

      {opened && (
        <QuotationModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          selectedService={serviceName}
          serviceOptions={serviceOptions}
        />
      )}
    </>
  );
}
