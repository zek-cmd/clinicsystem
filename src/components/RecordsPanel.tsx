"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Patient } from "@/lib/types";
import { formatDateTime } from "@/lib/dates";

const ROWS_PER_PAGE = 10;

type Props = {
  patients: Patient[];
  onEdit: (patient: Patient) => void;
  onChanged: () => void;
  search: string;
  onSearch: (value: string) => void;
  searching: boolean;
};

export default function RecordsPanel({
  patients,
  onEdit,
  onChanged,
  search,
  onSearch,
  searching,
}: Props) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [input, setInput] = useState(search);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalRows = patients.length;
  const totalPages = Math.ceil(totalRows / ROWS_PER_PAGE);

  const pageRows = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return patients.slice(start, start + ROWS_PER_PAGE);
  }, [patients, page]);

  // Start again on page 1 when the list changes, like the PHP reload did.
  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    if (page > totalPages && totalPages > 0) setPage(totalPages);
  }, [page, totalPages]);

  // Restore the ticked boxes after a refresh, same as SelectionManager did.
  useEffect(() => {
    const saved = sessionStorage.getItem("selectedPatientIds");
    if (!saved) return;
    try {
      const ids = JSON.parse(saved) as string[];
      setSelected(new Set(ids));
    } catch {
      sessionStorage.removeItem("selectedPatientIds");
    }
    sessionStorage.removeItem("shouldRestoreSelection");
  }, []);

  useEffect(() => {
    if (selected.size > 0) {
      sessionStorage.setItem("selectedPatientIds", JSON.stringify([...selected]));
    } else {
      sessionStorage.removeItem("selectedPatientIds");
    }
  }, [selected]);

  function toggleItem(id: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleAll(checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const p of patients) {
        if (checked) next.add(String(p.id));
        else next.delete(String(p.id));
      }
      return next;
    });
  }

  const allChecked = patients.length > 0 && patients.every((p) => selected.has(String(p.id)));
  const someChecked = patients.some((p) => selected.has(String(p.id))) && !allChecked;

  async function bulkDelete() {
    if (selected.size === 0) {
      alert("Please select at least one record to delete.");
      return;
    }
    if (
      !confirm(
        `Are you sure you want to delete ${selected.size} selected record(s)? This action cannot be undone.`
      )
    ) {
      return;
    }
    await fetch("/api/patients/bulk-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selected_ids: [...selected] }),
    });
    setSelected(new Set());
    sessionStorage.removeItem("selectedPatientIds");
    onChanged();
  }

  async function clearAll() {
    if (
      !confirm(
        "⚠️ WARNING: This will permanently delete ALL patient records. This action cannot be undone. Are you absolutely sure?"
      )
    ) {
      return;
    }
    if (
      !confirm(
        "FINAL CONFIRMATION: All records will be lost forever. Click OK to proceed."
      )
    ) {
      return;
    }
    const typed = prompt("Type DELETE to confirm:");
    if (typed !== "DELETE") {
      alert("Clear all cancelled.");
      return;
    }
    await fetch("/api/patients/clear-all", { method: "POST" });
    setSelected(new Set());
    sessionStorage.removeItem("selectedPatientIds");
    onChanged();
  }

  async function removeOne(id: number) {
    if (!confirm("Are you sure you want to delete this record? This action cannot be undone.")) {
      return;
    }
    await fetch(`/api/patients/${id}`, { method: "DELETE" });
    onChanged();
  }

  function handleInput(value: string) {
    setInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onSearch(value), 500);
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    onSearch(input);
  }

  function resetSearch(e: React.MouseEvent) {
    e.preventDefault();
    setInput("");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    onSearch("");
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const startRow = totalRows === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1;
  const endRow = Math.min(page * ROWS_PER_PAGE, totalRows);

  return (
    <>
      {/* Patient Records Panel */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-lg font-bold text-white">📋 Patient Records</h2>

          <form
            id="search-form"
            onSubmit={submitSearch}
            className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto"
          >
            <div className="relative flex-1 sm:flex-initial">
              <input
                type="text"
                id="search-input"
                name="search"
                value={input}
                onChange={(e) => handleInput(e.target.value)}
                placeholder="🔍 Search records..."
                className="w-full sm:w-64 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200"
              />
              {searching && (
                <div
                  id="search-loading"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  <svg
                    className="animate-spin h-4 w-4 text-teal-500"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-white hover:bg-gray-100 dark:bg-gray-600 dark:hover:bg-gray-500 text-teal-700 dark:text-white text-sm font-medium rounded-lg transition-colors duration-200"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => onEdit({ ...emptyPatient })}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                Add Patient
              </button>
              <a
                href="#"
                id="reset-search"
                onClick={resetSearch}
                className="px-4 py-2 bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 text-white text-sm font-medium rounded-lg transition-colors duration-200 inline-flex items-center"
              >
                Reset
              </a>
            </div>
          </form>
        </div>

        <div className="p-4 md:p-6">
          <div id="search-results">
            {/* Selection Action Bar */}
            {selected.size > 0 && (
              <div
                id="selection-bar"
                className="mb-4 bg-teal-100 dark:bg-teal-900 border border-teal-300 dark:border-teal-700 rounded-lg px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-teal-700 dark:text-teal-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <span className="text-sm font-medium text-teal-800 dark:text-teal-200">
                    <span id="selected-count">{selected.size}</span> record(s) selected
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    id="bulk-delete-btn"
                    onClick={bulkDelete}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    Delete Selected
                  </button>
                  <button
                    id="clear-all-btn"
                    onClick={clearAll}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 dark:bg-gray-500 dark:hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    Clear All Records
                  </button>
                </div>
              </div>
            )}

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table id="patients-table" className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead>
                  <tr className="bg-teal-600 dark:bg-teal-700">
                    <th className="px-3 py-3 text-center text-xs font-medium text-white uppercase tracking-wider w-12">
                      <input
                        type="checkbox"
                        id="select-all"
                        checked={allChecked}
                        ref={(el) => {
                          if (el) el.indeterminate = someChecked;
                        }}
                        onChange={(e) => toggleAll(e.target.checked)}
                        className="rounded border-gray-300 dark:border-gray-400 text-teal-600 focus:ring-teal-500 dark:focus:ring-teal-400 bg-white dark:bg-gray-200 cursor-pointer w-4 h-4"
                      />
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">
                      No.
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Patient Info
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">
                      Section/Course
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">
                      Contact No.
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Health Condition
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Remarks
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">
                      Date Added
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {pageRows.map((row, index) => (
                    <tr
                      key={row.id}
                      className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150"
                      data-id={row.id}
                    >
                      <td className="px-3 py-4 text-center">
                        <input
                          type="checkbox"
                          className="select-item rounded border-gray-300 dark:border-gray-600 text-teal-600 focus:ring-teal-500 dark:focus:ring-teal-400 bg-white dark:bg-gray-200 cursor-pointer w-4 h-4"
                          data-id={row.id}
                          checked={selected.has(String(row.id))}
                          onChange={(e) => toggleItem(String(row.id), e.target.checked)}
                        />
                      </td>
                      <td className="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 font-medium">
                        {startRow + index}
                      </td>
                      <td className="px-3 py-4">
                        <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                          {row.fullName}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400 mt-1 space-y-0.5">
                          <div>Patient No: {row.studentNo}</div>
                          <div>
                            Age: {row.age} | Gender: {row.gender}
                          </div>
                          <div>Guardian: {row.guardianName}</div>
                          <div className="truncate max-w-xs">Address: {row.address}</div>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 font-medium whitespace-nowrap">
                        {row.sectionCourse}
                      </td>
                      <td className="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                        {row.contactNo}
                      </td>
                      <td className="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 max-w-xs">
                        <Multiline text={row.healthCondition} />
                      </td>
                      <td className="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 max-w-xs">
                        <Multiline text={row.remarks} />
                      </td>
                      <td className="px-3 py-4 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
                        {formatDateTime(row.createdAt)}
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onEdit(row)}
                            className="inline-flex items-center justify-center px-2.5 py-1.5 bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-500 text-white text-xs font-medium rounded-lg transition-colors duration-200 whitespace-nowrap"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => removeOne(row.id)}
                            className="delete-btn inline-flex items-center justify-center px-2.5 py-1.5 bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 text-white text-xs font-medium rounded-lg transition-colors duration-200 whitespace-nowrap"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {totalRows === 0 && (
                <div className="hidden md:flex flex-col items-center py-10 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800">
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
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                  </svg>
                  <p className="text-lg font-medium">No patient records found</p>
                  <p className="text-sm mt-1">
                    Click &quot;Add Patient&quot; button to create a new record.
                  </p>
                </div>
              )}
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
              {pageRows.map((row, index) => (
                <div
                  key={row.id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-4"
                  data-id={row.id}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        className="select-item rounded border-gray-300 dark:border-gray-600 text-teal-600 focus:ring-teal-500 dark:focus:ring-teal-400 bg-white dark:bg-gray-200 cursor-pointer w-4 h-4"
                        data-id={row.id}
                        checked={selected.has(String(row.id))}
                        onChange={(e) => toggleItem(String(row.id), e.target.checked)}
                      />
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        #{startRow + index}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onEdit(row)}
                        className="px-2.5 py-1.5 bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-500 text-white text-xs font-medium rounded-lg transition-colors duration-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => removeOne(row.id)}
                        className="delete-btn px-2.5 py-1.5 bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 text-white text-xs font-medium rounded-lg transition-colors duration-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    {row.fullName}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Patient No:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{row.studentNo}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Age/Gender:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">
                        {row.age} / {row.gender}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Contact:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{row.contactNo}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Section/Course:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300 font-medium">
                        {row.sectionCourse}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Guardian:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{row.guardianName}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Address:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{row.address}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Condition:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{row.healthCondition}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Remarks:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">{row.remarks}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500 dark:text-gray-400">Date:</span>{" "}
                      <span className="text-gray-700 dark:text-gray-300">
                        {formatDateTime(row.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {totalRows === 0 && (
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
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                  </svg>
                  <p className="text-lg font-medium">No patient records found</p>
                  <p className="text-sm mt-1">
                    Click &quot;Add Patient&quot; button to create a new record.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Pagination */}
          <div id="pagination-container">
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className={`relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      page === 1 ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      page === totalPages ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    Next
                  </button>
                </div>

                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div id="page-info" className="text-sm text-gray-700 dark:text-gray-300">
                    Showing {startRow} to {endRow} of {totalRows} results
                  </div>
                  <nav
                    className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                    aria-label="Pagination"
                  >
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 ${
                        page === 1 ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        onClick={() => setPage(n)}
                        className={`relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium ${
                          page === n
                            ? "text-white bg-gray-600 dark:bg-gray-500 border-gray-600 dark:border-gray-400"
                            : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
                        }`}
                      >
                        {n}
                      </button>
                    ))}

                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 ${
                        page === totalPages ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Multiline({ text }: { text: string | null }) {
  const value = text ?? "";
  const lines = value.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <span key={i}>
          {line}
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  );
}

const emptyPatient: Patient = {
  id: 0,
  studentNo: "",
  fullName: "",
  age: null,
  gender: "",
  contactNo: "",
  address: "",
  guardianName: "",
  sectionCourse: "",
  healthCondition: "",
  remarks: "",
  createdAt: new Date().toISOString(),
};
