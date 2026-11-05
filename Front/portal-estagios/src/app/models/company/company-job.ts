export type CompanyJobStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'PUBLISHED'
  | 'CORRECTION_REQUIRED'
  | 'REJECTED';

export interface CompanyJob {
  id: number;

  companyId: number;
  companyName: string | null;

  title: string;
  description: string | null;
  responsibilities: string | null;
  benefits: string | null;
  area: string | null;

  mandatoryRequirements: string | null;
  preferredRequirements: string | null;
  eligibleCourses: string | null;
  minimumAcademicYear: number | null;

  province: string | null;
  municipality: string | null;
  location: string | null;
  workMode: string | null;
  scheduleType: string | null;

  positions: number | null;
  durationMonths: number | null;
  paid: boolean | null;
  expectedStartDate: string | null;
  applicationDeadline: string | null;

  status: CompanyJobStatus;
  rejectionReason: string | null;

  submittedAt: string | null;
  reviewedAt: string | null;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}
