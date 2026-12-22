"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const EnrollmentModal = dynamic(() => import("@/components/modals/EnrollmentModal"), {
  ssr: false,
});

export default function CourseDetailClient({ courseName }) {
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
        style={{ fontSize: "1.05rem", padding: "0.9rem 2.25rem", border: "none", cursor: "pointer" }}
      >
        Enrol now →
      </button>

      <EnrollmentModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        course={{ name: courseName }}
      />
    </>
  );
}
