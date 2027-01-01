export interface StudentFiltersPayload {
  search: string;
  branchId: string;
  isActive: string;
}

export interface GuardianInputPayload {
  fullName: string;
  phone: string;
  relationship?: string;
}

export interface StudentData {
  id: string;
  code: string;
  branchId: string;
  fullName: string;
  birthDate: string | null;
  isActive: boolean;
  guardians: {
    relationship: string | null;
    guardian: { fullName: string; phone: string };
  }[];
}

export interface StudentListData {
  items: StudentData[];
  total: number;
  totalPages: number;
}

export interface StudentPayload {
  code?: string;
  branchId: string;
  fullName: string;
  birthDate: string | null;
  isActive?: boolean;
  guardians: GuardianInputPayload[];
}

export interface ImportResultData {
  dryRun: boolean;
  valid: number;
  skipped: number;
  errors: { row: number; message: string }[];
}
