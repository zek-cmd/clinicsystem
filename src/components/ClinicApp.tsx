"use client";

import { useCallback, useEffect, useState } from "react";
import Header from "@/components/Header";
import RecordsPanel from "@/components/RecordsPanel";
import ReportPanel from "@/components/ReportPanel";
import AccountsPanel from "@/components/AccountsPanel";
import PatientForm, { toFormData } from "@/components/PatientForm";
import type { Patient, PatientFormData, WeeklyRow } from "@/lib/types";

type Props = {
  initialPatients: Patient[];
  initialWeeklyReport: WeeklyRow[];
  initialTotalRecords: number;
};

export default function ClinicApp({
  initialPatients,
  initialWeeklyReport,
  initialTotalRecords,
}: Props) {
  const [patients, setPatients] = useState(initialPatients);
  const [weeklyReport, setWeeklyReport] = useState(initialWeeklyReport);
  const [totalRecords, setTotalRecords] = useState(initialTotalRecords);
  const [search, setSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<"records" | "report" | "accounts">("records");

  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<PatientFormData>(() => toFormData(null));

  // The old app remembered the active tab in sessionStorage.
  useEffect(() => {
    const saved = sessionStorage.getItem("activeTab");
    if (saved === "report" || saved === "records" || saved === "accounts") setActiveTab(saved);
  }, []);

  function switchTab(tab: "records" | "report" | "accounts") {
    setActiveTab(tab);
    sessionStorage.setItem("activeTab", tab);
  }

  const loadPatients = useCallback(async (term: string) => {
    setSearching(true);
    try {
      const url = term
        ? `/api/patients?search=${encodeURIComponent(term)}`
        : "/api/patients";
      const response = await fetch(url);
      const data = await response.json();
      setPatients(data.patients ?? []);
    } finally {
      setSearching(false);
    }
  }, []);

  function handleSearch(value: string) {
    setSearch(value);
    loadPatients(value);
  }

  const refreshAll = useCallback(async () => {
    const response = await fetch("/api/patients");
    const data = await response.json();
    setPatients(data.patients ?? []);

    const reportResponse = await fetch("/api/weekly-report");
    const reportData = await reportResponse.json();
    setWeeklyReport(reportData.weeklyReport ?? []);
    setTotalRecords(reportData.totalRecords ?? 0);
  }, []);

  function openAdd() {
    setEditMode(false);
    setFormData(toFormData(null));
    setModalOpen(true);
  }

  function openEdit(patient: Patient) {
    if (patient.id === 0) {
      openAdd();
      return;
    }
    setEditMode(true);
    setFormData(toFormData(patient));
    setModalOpen(true);
  }

  // Escape closes the modal, same as ModalManager did.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setModalOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", modalOpen);
    return () => document.body.classList.remove("overflow-hidden");
  }, [modalOpen]);

  return (
    <>
      <Header />

      <main className="px-4 sm:px-6 lg:px-8 py-6 w-full">
        {/* Patient Modal */}
        {modalOpen && (
          <>
            <div
              id="modal-overlay"
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
            />
            <div id="patient-modal" className="fixed inset-0 z-50 overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <div
                  id="modal-content"
                  className="relative w-full max-w-5xl bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-center justify-between px-6 py-4 bg-teal-600 dark:bg-teal-700 rounded-t-xl border-b border-teal-500 dark:border-teal-600">
                    <h2 id="modal-title" className="text-lg font-bold text-white">
                      {editMode ? "Edit Patient Record" : "Add Patient Record"}
                    </h2>
                    <button
                      id="modal-close-btn"
                      onClick={() => setModalOpen(false)}
                      className="text-white hover:text-teal-100 focus:outline-none p-1"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                  <div id="modal-form-container" className="p-6">
                    <PatientForm
                      initial={formData}
                      editMode={editMode}
                      onClose={() => setModalOpen(false)}
                      onSaved={() => {
                        loadPatients(search);
                        refreshAll();
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="w-full">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <nav className="flex gap-4 md:gap-6 overflow-x-auto" aria-label="Tabs">
              <button
                id="tab-records"
                onClick={() => switchTab("records")}
                className={`tab-button inline-flex items-center gap-2 px-1 py-4 text-sm font-medium border-b-2 transition-colors duration-200 whitespace-nowrap ${
                  activeTab === "records"
                    ? "text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400"
                    : "text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Patient Records
              </button>

              <button
                id="tab-report"
                onClick={() => switchTab("report")}
                className={`tab-button inline-flex items-center gap-2 px-1 py-4 text-sm font-medium border-b-2 transition-colors duration-200 whitespace-nowrap ${
                  activeTab === "report"
                    ? "text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400"
                    : "text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                Weekly Report
              </button>

              <button
                id="tab-accounts"
                onClick={() => switchTab("accounts")}
                className={`tab-button inline-flex items-center gap-2 px-1 py-4 text-sm font-medium border-b-2 transition-colors duration-200 whitespace-nowrap ${
                  activeTab === "accounts"
                    ? "text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400"
                    : "text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Accounts
              </button>
            </nav>
          </div>

          {/* Tab Panels */}
          <div className="w-full">
            <div id="panel-records" className={`tab-panel ${activeTab === "records" ? "" : "hidden"}`}>
              <RecordsPanel
                patients={patients}
                onEdit={openEdit}
                onChanged={refreshAll}
                search={search}
                onSearch={handleSearch}
                searching={searching}
              />
            </div>

            <div id="panel-report" className={`tab-panel ${activeTab === "report" ? "" : "hidden"}`}>
              <ReportPanel weeklyReport={weeklyReport} />
            </div>

            <div id="panel-accounts" className={`tab-panel ${activeTab === "accounts" ? "" : "hidden"}`}>
              <AccountsPanel />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
