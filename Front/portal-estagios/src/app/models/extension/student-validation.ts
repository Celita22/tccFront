export interface StudentValidation {
}

export type ProfileStatus =
  | 'INCOMPLETE'
  | 'PENDING_REVIEW'
  | 'CORRECTION_REQUIRED'
  | 'APPROVED'
  | 'REJECTED';

export interface StudentValidationResponse {
  studentId: number;
  name: string;
  email: string;

  studentNumber: string | null;
  course: string | null;
  department: string | null;
  academicYear: number | null;
  academicPeriod: string | null;

  phone: string | null;
  skills: string | null;
  areasOfInterest: string | null;

  hasProfileImage: boolean;
  hasCv: boolean;
  hasEnrollmentProof: boolean;

  status: ProfileStatus;
  rejectionReason: string | null;

  submittedAt: string | null;
  reviewedAt: string | null;

  reviewedById: number | null;
  reviewedByName: string | null;
}

export interface ValidationHistoryResponse {
  id: number;
  studentId: number;

  previousStatus: ProfileStatus;
  newStatus: ProfileStatus;

  reason: string | null;

  reviewedById: number | null;
  reviewedByName: string | null;

  createdAt: string;
}

export interface ValidationDecisionRequest {
  reason: string;
}

export type StudentDecisionType =
  | 'approve'
  | 'corrections'
  | 'reject';
