import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type { Patient, SummaryRow, WeeklyRow } from "./types";

function mapPatient(row: {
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
  createdAt: Date;
}): Patient {
  return {
    id: row.id,
    studentNo: row.studentNo,
    fullName: row.fullName,
    age: row.age,
    gender: row.gender,
    contactNo: row.contactNo,
    address: row.address,
    guardianName: row.guardianName,
    sectionCourse: row.sectionCourse,
    healthCondition: row.healthCondition,
    remarks: row.remarks,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getTotalCount() {
  return prisma.patient.count();
}

export async function getAllPatients(): Promise<Patient[]> {
  const rows = await prisma.patient.findMany({ orderBy: { id: "desc" } });
  return rows.map(mapPatient);
}

export async function searchPatients(search: string): Promise<Patient[]> {
  const rows = await prisma.patient.findMany({
    where: {
      OR: [
        { fullName: { contains: search } },
        { studentNo: { contains: search } },
        { sectionCourse: { contains: search } },
      ],
    },
    orderBy: { id: "desc" },
  });
  return rows.map(mapPatient);
}

export async function getPatientById(id: number): Promise<Patient | null> {
  const row = await prisma.patient.findUnique({ where: { id } });
  return row ? mapPatient(row) : null;
}

// The weekly report is built with the same MySQL YEARWEEK(created_at, 1)
// grouping the PHP model used, so week numbers match the old system.
export async function getWeeklyReport(): Promise<WeeklyRow[]> {
  const rows = await prisma.$queryRaw<
    {
      year_week: string | number;
      total_patients: bigint;
      male_count: bigint;
      female_count: bigint;
      avg_age: number | null;
      total_sections: bigint;
      total_conditions: bigint;
    }[]
  >(Prisma.sql`
    SELECT
      YEARWEEK(created_at, 1) as year_week,
      COUNT(*) as total_patients,
      SUM(CASE WHEN gender = 'Male' THEN 1 ELSE 0 END) as male_count,
      SUM(CASE WHEN gender = 'Female' THEN 1 ELSE 0 END) as female_count,
      AVG(age) as avg_age,
      COUNT(DISTINCT section_course) as total_sections,
      COUNT(DISTINCT health_condition) as total_conditions
    FROM patients
    GROUP BY YEARWEEK(created_at, 1)
    ORDER BY year_week DESC
    LIMIT 12
  `);

  return rows.map((r) => ({
    yearWeek: String(r.year_week),
    totalPatients: Number(r.total_patients),
    maleCount: Number(r.male_count),
    femaleCount: Number(r.female_count),
    avgAge: r.avg_age === null ? 0 : Number(r.avg_age),
    totalSections: Number(r.total_sections),
    totalConditions: Number(r.total_conditions),
  }));
}

export async function getWeeklyDetails(yearWeek: string): Promise<Patient[]> {
  const rows = await prisma.$queryRaw<
    {
      id: number;
      full_name: string;
      student_no: string | null;
      age: number | null;
      gender: string | null;
      contact_no: string | null;
      address: string | null;
      guardian_name: string | null;
      section_course: string | null;
      health_condition: string | null;
      remarks: string | null;
      created_at: Date;
    }[]
  >(Prisma.sql`
    SELECT id, full_name, student_no, age, gender, contact_no, address,
           guardian_name, section_course, health_condition, remarks, created_at
    FROM patients
    WHERE YEARWEEK(created_at, 1) = ${yearWeek}
    ORDER BY created_at DESC
  `);

  return rows.map((r) => ({
    id: r.id,
    studentNo: r.student_no,
    fullName: r.full_name,
    age: r.age,
    gender: r.gender,
    contactNo: r.contact_no,
    address: r.address,
    guardianName: r.guardian_name,
    sectionCourse: r.section_course,
    healthCondition: r.health_condition,
    remarks: r.remarks,
    createdAt: r.created_at.toISOString(),
  }));
}

export async function getWeeklyCount(yearWeek: string): Promise<number> {
  const rows = await prisma.$queryRaw<{ total: bigint }[]>(Prisma.sql`
    SELECT COUNT(*) as total FROM patients WHERE YEARWEEK(created_at, 1) = ${yearWeek}
  `);
  return Number(rows[0]?.total ?? 0);
}

export async function getConditionSummary(yearWeek: string): Promise<SummaryRow[]> {
  const rows = await prisma.$queryRaw<{ health_condition: string; count: bigint }[]>(Prisma.sql`
    SELECT health_condition, COUNT(*) as count
    FROM patients
    WHERE YEARWEEK(created_at, 1) = ${yearWeek} AND health_condition != ''
    GROUP BY health_condition
    ORDER BY count DESC
  `);
  return rows.map((r) => ({ label: r.health_condition, count: Number(r.count) }));
}

export async function getSectionSummary(yearWeek: string): Promise<SummaryRow[]> {
  const rows = await prisma.$queryRaw<{ section_course: string; count: bigint }[]>(Prisma.sql`
    SELECT section_course, COUNT(*) as count
    FROM patients
    WHERE YEARWEEK(created_at, 1) = ${yearWeek} AND section_course != ''
    GROUP BY section_course
    ORDER BY count DESC
  `);
  return rows.map((r) => ({ label: r.section_course, count: Number(r.count) }));
}

export type PatientInput = {
  studentNo: string;
  fullName: string;
  age: number;
  gender: string;
  contactNo: string;
  address: string;
  guardianName: string;
  sectionCourse: string;
  healthCondition: string;
  remarks: string;
};

export async function insertPatient(data: PatientInput) {
  return prisma.patient.create({ data });
}

export async function updatePatient(id: number, data: PatientInput) {
  return prisma.patient.update({ where: { id }, data });
}

export async function deletePatient(id: number) {
  return prisma.patient.delete({ where: { id } });
}

export async function deletePatients(ids: number[]) {
  return prisma.patient.deleteMany({ where: { id: { in: ids } } });
}

// TRUNCATE in the PHP controller: clears the table and resets the id counter.
export async function clearAllPatients() {
  await prisma.$executeRawUnsafe("TRUNCATE TABLE patients");
}
