"use client";

import { useEffect, useRef, useState } from "react";
import type { Patient, SummaryRow, WeeklyRow } from "@/lib/types";
import { formatDateTime, getWeekDateRange } from "@/lib/dates";

type Props = {
  weeklyReport: WeeklyRow[];
};

type WeekDetailsState = {
  yearWeek: string;
  patients: Patient[];
  conditionSummary: SummaryRow[];
  sectionSummary: SummaryRow[];
} | null;

export default function ReportPanel({ weeklyReport }: Props) {
  const [exportOpen, setExportOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [details, setDetails] = useState<WeekDetailsState>(null);
  const [showAllConditions, setShowAllConditions] = useState(false);
  const [showAllSections, setShowAllSections] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
      if (printRef.current && !printRef.current.contains(e.target as Node)) {
        setPrintOpen(false);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const totalAllPatients = weeklyReport.reduce((sum, w) => sum + w.totalPatients, 0);
  const totalMale = weeklyReport.reduce((sum, w) => sum + w.maleCount, 0);
  const totalFemale = weeklyReport.reduce((sum, w) => sum + w.femaleCount, 0);
  const avgPerWeek =
    weeklyReport.length > 0 ? (totalAllPatients / weeklyReport.length).toFixed(1) : "0";

  const totalGender = totalMale + totalFemale;
  const malePercent = totalGender > 0 ? Math.round((totalMale / totalGender) * 100) : 0;
  const femalePercent = totalGender > 0 ? Math.round((totalFemale / totalGender) * 100) : 0;

  async function loadWeekDetails(yearWeek: string) {
    const response = await fetch(`/api/patients?week=${encodeURIComponent(yearWeek)}`);
    const data = await response.json();
    setDetails({
      yearWeek,
      patients: data.patients ?? [],
      conditionSummary: data.conditionSummary ?? [],
      sectionSummary: data.sectionSummary ?? [],
    });
    setShowAllConditions(false);
    setShowAllSections(false);
  }

  function exportCSV(url: string) {
    setExportOpen(false);
    setPrintOpen(false);
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.src = url;
    document.body.appendChild(iframe);
    setTimeout(() => {
      if (document.body.contains(iframe)) document.body.removeChild(iframe);
    }, 5000);
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Patients</p>
              <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                {totalAllPatients}
              </p>
            </div>
            <div className="bg-teal-100 dark:bg-teal-800 rounded-lg p-3">
              <svg
                className="w-6 h-6 text-teal-600 dark:text-teal-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Avg Patients/Week</p>
              <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                {avgPerWeek}
              </p>
            </div>
            <div className="bg-teal-100 dark:bg-teal-800 rounded-lg p-3">
              <svg
                className="w-6 h-6 text-teal-600 dark:text-teal-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Gender Distribution */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600">
          <h2 className="text-lg font-bold text-white">📊 Gender Distribution</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-teal-600 dark:text-teal-400">
                  Male ({malePercent}%)
                </span>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {totalMale} patients
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                <div
                  className="bg-teal-600 h-4 rounded-full transition-all duration-500"
                  style={{ width: `${malePercent}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-teal-600 dark:text-teal-400">
                  Female ({femalePercent}%)
                </span>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {totalFemale} patients
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                <div
                  className="bg-teal-600 h-4 rounded-full transition-all duration-500"
                  style={{ width: `${femalePercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Breakdown */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-lg font-bold text-white">📅 Weekly Breakdown</h2>
          <div className="flex gap-2">
            {/* Export Dropdown */}
            <div className="relative" id="export-dropdown-container" ref={exportRef}>
              <button
                id="export-toggle-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setExportOpen((v) => !v);
                  setPrintOpen(false);
                }}
                className="px-3 py-1.5 bg-white hover:bg-gray-100 dark:bg-gray-600 dark:hover:bg-gray-500 text-teal-700 dark:text-white text-xs font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Export CSV
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {exportOpen && (
                <div
                  id="export-menu"
                  className="absolute right-0 mt-1 w-72 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50 max-h-80 overflow-y-auto"
                >
                  <div className="py-1">
                    <button
                      onClick={() => exportCSV("/api/patients/export-csv")}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 font-medium"
                    >
                      📋 Export All Records
                    </button>
                    {weeklyReport.length > 0 && (
                      <>
                        <div className="border-t border-gray-200 dark:border-gray-600 my-1" />
                        <p className="px-4 py-1 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">
                          Export by Week
                        </p>
                        {weeklyReport.map((w) => {
                          const range = getWeekDateRange(w.yearWeek);
                          return (
                            <button
                              key={w.yearWeek}
                              onClick={() =>
                                exportCSV(`/api/patients/export-csv?week=${w.yearWeek}`)
                              }
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                            >
                              📅 {range.start} - {range.end}{" "}
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                ({w.totalPatients} patients)
                              </span>
                            </button>
                          );
                        })}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Print Dropdown */}
            <div className="relative" id="print-dropdown-container" ref={printRef}>
              <button
                id="print-toggle-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setPrintOpen((v) => !v);
                  setExportOpen(false);
                }}
                className="px-3 py-1.5 bg-white hover:bg-gray-100 dark:bg-gray-600 dark:hover:bg-gray-500 text-teal-700 dark:text-white text-xs font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                  />
                </svg>
                Print
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {printOpen && (
                <div
                  id="print-menu"
                  className="absolute right-0 mt-1 w-72 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50 max-h-80 overflow-y-auto"
                >
                  <div className="py-1">
                    <button
                      onClick={() => {
                        window.open("/api/patients/print-report", "_blank");
                        setPrintOpen(false);
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 font-medium"
                    >
                      🖨️ Print All Records
                    </button>
                    {weeklyReport.length > 0 && (
                      <>
                        <div className="border-t border-gray-200 dark:border-gray-600 my-1" />
                        <p className="px-4 py-1 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">
                          Print by Week
                        </p>
                        {weeklyReport.map((w) => {
                          const range = getWeekDateRange(w.yearWeek);
                          return (
                            <button
                              key={w.yearWeek}
                              onClick={() => {
                                window.open(
                                  `/api/patients/print-report?week=${w.yearWeek}`,
                                  "_blank"
                                );
                                setPrintOpen(false);
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                            >
                              🖨️ {range.start} - {range.end}{" "}
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                ({w.totalPatients} patients)
                              </span>
                            </button>
                          );
                        })}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Weekly Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                  Week
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                  Date Range
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                  Male
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                  Female
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                  Avg Age
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {weeklyReport.map((week, i) => {
                const range = getWeekDateRange(week.yearWeek);
                const isSelected = details?.yearWeek === week.yearWeek;
                return (
                  <tr
                    key={week.yearWeek}
                    className={`hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150 ${
                      isSelected ? "bg-teal-100 dark:bg-teal-800" : ""
                    }`}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                      Week {i + 1}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      {range.start} - {range.end}
                    </td>
                    <td className="px-4 py-3 text-sm text-center font-bold text-teal-600 dark:text-teal-400">
                      {week.totalPatients}
                    </td>
                    <td className="px-4 py-3 text-sm text-center text-teal-600 dark:text-teal-400">
                      {week.maleCount}
                    </td>
                    <td className="px-4 py-3 text-sm text-center text-teal-600 dark:text-teal-400">
                      {week.femaleCount}
                    </td>
                    <td className="px-4 py-3 text-sm text-center text-gray-900 dark:text-gray-100">
                      {week.avgAge.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => loadWeekDetails(week.yearWeek)}
                        className="inline-flex items-center px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600 text-white text-xs font-medium rounded-lg transition-colors duration-200"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {weeklyReport.length === 0 && (
            <div className="flex flex-col items-center py-10 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800">
              <svg
                className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              <p className="text-lg font-medium">No weekly data available</p>
              <p className="text-sm mt-1">Add patient records to generate weekly reports.</p>
            </div>
          )}
        </div>

        {/* Mobile Weekly Cards */}
        <div className="md:hidden space-y-3 p-4">
          {weeklyReport.map((week, i) => {
            const range = getWeekDateRange(week.yearWeek);
            const isSelected = details?.yearWeek === week.yearWeek;
            return (
              <div
                key={week.yearWeek}
                className={`bg-white dark:bg-gray-800 rounded-lg shadow border ${
                  isSelected
                    ? "border-teal-400 dark:border-teal-500 bg-teal-50 dark:bg-teal-900/30"
                    : "border-gray-200 dark:border-gray-700"
                } p-4`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    Week {i + 1}
                  </span>
                  <button
                    onClick={() => loadWeekDetails(week.yearWeek)}
                    className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600 text-white text-xs font-medium rounded-lg transition-colors duration-200"
                  >
                    View Details
                  </button>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  {range.start} - {range.end}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-teal-50 dark:bg-teal-900/30 rounded p-2 text-center">
                    <div className="text-lg font-bold text-teal-600 dark:text-teal-400">
                      {week.totalPatients}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400">Total</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded p-2 text-center">
                    <div className="text-lg font-bold text-gray-700 dark:text-gray-300">
                      {week.avgAge.toFixed(1)}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400">Avg Age</div>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded p-2 text-center">
                    <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                      {week.maleCount}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400">Male</div>
                  </div>
                  <div className="bg-pink-50 dark:bg-pink-900/30 rounded p-2 text-center">
                    <div className="text-lg font-bold text-pink-600 dark:text-pink-400">
                      {week.femaleCount}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400">Female</div>
                  </div>
                </div>
              </div>
            );
          })}
          {weeklyReport.length === 0 && (
            <div className="flex flex-col items-center py-10 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-lg">
              <svg
                className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              <p className="text-lg font-medium">No weekly data available</p>
              <p className="text-sm mt-1">Add patient records to generate weekly reports.</p>
            </div>
          )}
        </div>
      </div>

      {/* Week Detail Drill-Down */}
      {details && details.patients.length > 0 && (
        <div id="week-detail" className="space-y-6">
          <div className="bg-teal-100 dark:bg-teal-800 border border-teal-300 dark:border-teal-600 rounded-lg px-4 py-3">
            <p className="text-sm text-teal-800 dark:text-teal-200">
              <strong>Showing details for:</strong>{" "}
              {getWeekDateRange(details.yearWeek).start} -{" "}
              {getWeekDateRange(details.yearWeek).end}
            </p>
          </div>

          <Breakdown
            title="🏥 Health Condition Breakdown"
            allId="all-conditions"
            rows={details.conditionSummary}
            showAll={showAllConditions}
            onToggle={() => setShowAllConditions((v) => !v)}
          />

          <Breakdown
            title="📚 Section/Course Breakdown"
            allId="all-sections"
            rows={details.sectionSummary}
            showAll={showAllSections}
            onToggle={() => setShowAllSections((v) => !v)}
          />

          {/* Individual Patient Records */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600">
              <h2 className="text-lg font-bold text-white">
                📋 Patient Details - Selected Week
              </h2>
            </div>

            {/* Desktop Patient Table */}
            <div className="hidden md:block overflow-x-auto max-h-96 overflow-y-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="sticky top-0 bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      Patient
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      Section/Course
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      Condition
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      Remarks
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {details.patients.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150"
                    >
                      <td className="px-3 py-3">
                        <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                          {p.fullName}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {p.studentNo} | Age: {p.age} | {p.gender}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {p.sectionCourse}
                      </td>
                      <td className="px-3 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {p.healthCondition}
                      </td>
                      <td className="px-3 py-3 text-sm text-gray-600 dark:text-gray-400">
                        {p.remarks}
                      </td>
                      <td className="px-3 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
                        {formatDateTime(p.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Patient Cards */}
            <div className="md:hidden space-y-3 p-4 max-h-96 overflow-y-auto">
              {details.patients.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-3"
                >
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    {p.fullName}
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Student No:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{p.studentNo}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Age/Gender:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">
                        {p.age} / {p.gender}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Section/Course:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{p.sectionCourse}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Condition:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">
                        {p.healthCondition}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Remarks:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{p.remarks}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Date:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">
                        {formatDateTime(p.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Breakdown({
  title,
  allId,
  rows,
  showAll,
  onToggle,
}: {
  title: string;
  allId: string;
  rows: SummaryRow[];
  showAll: boolean;
  onToggle: () => void;
}) {
  const top = rows.slice(0, 10);
  const others = rows.slice(10);
  const otherCount = others.reduce((sum, r) => sum + r.count, 0);
  const total = rows.length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        {total > 10 && (
          <button
            onClick={onToggle}
            className="text-xs text-white hover:text-teal-100 underline font-medium"
          >
            {showAll ? "Show Top 10" : `Show All (${total})`}
          </button>
        )}
      </div>
      <div className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {top.map((row) => (
            <div
              key={row.label}
              className="border border-teal-300 dark:border-teal-600 rounded-lg p-4"
            >
              <p className="text-lg font-bold text-teal-600 dark:text-teal-400">{row.count}</p>
              <p
                className="text-sm text-gray-700 dark:text-gray-300 truncate"
                title={row.label}
              >
                {row.label}
              </p>
            </div>
          ))}
          {otherCount > 0 && (
            <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
              <p className="text-lg font-bold text-gray-600 dark:text-gray-400">{otherCount}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Others ({others.length} more)
              </p>
            </div>
          )}
        </div>
        {total > 10 && showAll && (
          <div
            id={allId}
            className="mt-4 max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg"
          >
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-100 dark:bg-gray-700 sticky top-0">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 dark:text-gray-200">
                    {title.includes("Condition") ? "Condition" : "Section/Course"}
                  </th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-700 dark:text-gray-200">
                    Count
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {rows.map((row) => (
                  <tr key={row.label} className="hover:bg-gray-100 dark:hover:bg-gray-700">
                    <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">
                      {row.label}
                    </td>
                    <td className="px-4 py-2 text-sm text-center font-medium text-teal-600 dark:text-teal-400">
                      {row.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
