export interface StudentJob {

  id: number;

  // =====================================
  // EMPRESA
  // =====================================

  companyId: number;
  companyName: string;
  companyLogoUrl: string | null;

  // =====================================
  // INFORMAÇÕES DA VAGA
  // =====================================

  title: string;
  description: string | null;
  responsibilities: string | null;
  benefits: string | null;
  area: string | null;

  // =====================================
  // REQUISITOS
  // =====================================

  mandatoryRequirements: string | null;
  preferredRequirements: string | null;
  eligibleCourses: string | null;
  minimumAcademicYear: number | null;

  // =====================================
  // LOCALIZAÇÃO E MODALIDADE
  // =====================================

  province: string | null;
  municipality: string | null;
  location: string | null;
  workMode: string | null;
  scheduleType: string | null;

  // =====================================
  // CONDIÇÕES
  // =====================================

  positions: number | null;
  durationMonths: number | null;
  paid: boolean | null;
  expectedStartDate: string | null;
  applicationDeadline: string | null;

  // =====================================
  // ELEGIBILIDADE
  // =====================================

  eligible: boolean;
  eligibilityMessage: string | null;
  alreadyApplied: boolean;
  compatibilityScore: number | null;
  recommendationReason: string | null;
}

// =====================================
// FILTROS
// =====================================

export interface StudentJobFilters {
  search?: string;
  province?: string;
  workMode?: string;
  paid?: boolean;
  eligibleOnly?: boolean;
}

// =====================================
// CANDIDATURA
// =====================================

export interface CreateApplicationRequest {
  motivationLetter: string | null;
}
