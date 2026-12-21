"use client";

import { useState } from "react";
import type { PatientFormData } from "@/lib/types";

const EMPTY: PatientFormData = {
  id: "",
  studentNo: "",
  fullName: "",
  age: "",
  gender: "",
  contactNo: "",
  address: "",
  guardianName: "",
  sectionCourse: "",
  healthCondition: "",
  remarks: "",
};

export function toFormData(patient?: {
  id: number;
  studentNo: string | null;
  fullName: string;
  age: number | null;
  gender: string | null;
  contactNo: string | null;
  address: string | null;
  guardianName: string | null;
  sectionCourse: string | null;
  healthCondition: string | null;
  remarks: string | null;
} | null): PatientFormData {
  if (!patient) return { ...EMPTY };
  return {
    id: String(patient.id),
    studentNo: patient.studentNo ?? "",
    fullName: patient.fullName ?? "",
    age: patient.age === null ? "" : String(patient.age),
    gender: patient.gender ?? "",
    contactNo: patient.contactNo ?? "",
    address: patient.address ?? "",
    guardianName: patient.guardianName ?? "",
    sectionCourse: patient.sectionCourse ?? "",
    healthCondition: patient.healthCondition ?? "",
    remarks: patient.remarks ?? "",
  };
}

type Props = {
  initial: PatientFormData;
  editMode: boolean;
  onClose: () => void;
  onSaved: () => void;
};

const inputClass =
  "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200";
const labelClass =
  "block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1";

export default function PatientForm({ initial, editMode, onClose, onSaved }: Props) {
  const [form, setForm] = useState<PatientFormData>(initial);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof PatientFormData, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    const errors: string[] = [];
    if (!form.fullName.trim()) errors.push("Full Name is required.");
    if (!form.sectionCourse.trim()) errors.push("Section/Course is required.");
    if (form.age && (Number(form.age) < 0 || Number(form.age) > 150)) {
      errors.push("Please enter a valid age between 0 and 150.");
    }
    if (errors.length > 0) {
      alert(errors.join("\n"));
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(
        editMode ? "/api/patients/update" : "/api/patients/save",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: form.id,
            student_no: form.studentNo,
            full_name: form.fullName,
            age: form.age,
            gender: form.gender,
            contact_no: form.contactNo,
            address: form.address,
            guardian_name: form.guardianName,
            section_course: form.sectionCourse,
            health_condition: form.healthCondition,
            remarks: form.remarks,
          }),
        }
      );
      const data = await response.json();
      if (data.success) {
        onClose();
        onSaved();
      } else {
        alert(data.message || "An error occurred.");
      }
    } catch {
      alert("An error occurred while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form id="patient-form" onSubmit={submit}>
      {editMode && <input type="hidden" name="id" value={form.id} />}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-3">
        <div>
          <label className={labelClass}>
            Student/Patient No. <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="student_no"
            autoComplete="off"
            required
            value={form.studentNo}
            onChange={(e) => set("studentNo", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="full_name"
            autoComplete="off"
            required
            value={form.fullName}
            onChange={(e) => set("fullName", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Age <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="age"
            autoComplete="off"
            required
            min={0}
            max={150}
            value={form.age}
            onChange={(e) => set("age", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Gender <span className="text-red-500">*</span>
          </label>
          <select
            name="gender"
            required
            value={form.gender}
            onChange={(e) => set("gender", e.target.value)}
            className={inputClass}
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-3">
        <div>
          <label className={labelClass}>
            Section/Course <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="section_course"
            autoComplete="off"
            required
            value={form.sectionCourse}
            onChange={(e) => set("sectionCourse", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Contact No. <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="contact_no"
            autoComplete="off"
            required
            value={form.contactNo}
            onChange={(e) => set("contactNo", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Guardian Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="guardian_name"
            autoComplete="off"
            required
            value={form.guardianName}
            onChange={(e) => set("guardianName", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="address"
            autoComplete="off"
            required
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div>
          <label className={labelClass}>
            Health Condition <span className="text-red-500">*</span>
          </label>
          <textarea
            name="health_condition"
            autoComplete="off"
            required
            rows={2}
            placeholder="Example: Asthma, Fever, Headache, Allergy, etc."
            value={form.healthCondition}
            onChange={(e) => set("healthCondition", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Remarks <span className="text-red-500">*</span>
          </label>
          <textarea
            name="remarks"
            autoComplete="off"
            required
            rows={2}
            placeholder="Example: Given first aid, referred to nurse, sent home, etc."
            value={form.remarks}
            onChange={(e) => set("remarks", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
        {editMode ? (
          <button type="submit" name="update" disabled={saving} className="btn-primary text-sm">
            Update Record
          </button>
        ) : (
          <button type="submit" name="save" disabled={saving} className="btn-primary text-sm">
            Save Record
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="btn-secondary text-sm inline-flex items-center"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
