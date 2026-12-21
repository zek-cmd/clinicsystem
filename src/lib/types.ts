export type Patient = {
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
  createdAt: string;
};

export type WeeklyRow = {
  yearWeek: string;
  totalPatients: number;
  maleCount: number;
  femaleCount: number;
  avgAge: number;
  totalSections: number;
  totalConditions: number;
};

export type SummaryRow = {
  label: string;
  count: number;
};

export type WeekDetails = {
  yearWeek: string;
  patients: Patient[];
  conditionSummary: SummaryRow[];
  sectionSummary: SummaryRow[];
};

export type PatientFormData = {
  id?: string;
  studentNo: string;
  fullName: string;
  age: string;
  gender: string;
  contactNo: string;
  address: string;
  guardianName: string;
  sectionCourse: string;
  healthCondition: string;
  remarks: string;
};
