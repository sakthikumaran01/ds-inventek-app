"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const load = () => import("@/components/modals/EnrollmentModal");
const prepare = () => { load().catch(() => {}); };
const EnrollmentModal = dynamic(load, { ssr: false });

export default function CourseDetailClient({ courseName }) {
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
        style={{ fontSize: "1.05rem", padding: "0.9rem 2.25rem", border: "none", cursor: "pointer" }}
      >
        Enrol now →
      </button>

      {opened && (
        <EnrollmentModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          course={{ name: courseName }}
        />
      )}
    </>
  );
}
