export type ProfileStatus =
  | 'INCOMPLETE'
  | 'PENDING_REVIEW'
  | 'CORRECTION_REQUIRED'
  | 'APPROVED'
  | 'REJECTED';

export interface StudentProfile {
    id: number;
  name: string;
  email: string;

  profileImagePath: string | null;
  phone: string | null;
  birthDate: string | null;
  municipality: string | null;

  studentNumber: string | null;
  course: string | null;
  department: string | null;
  academicYear: number | null;
  academicPeriod: string | null;
  studyShift: string | null;

  skills: string | null;
  areasOfInterest: string | null;
  availability: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;

  hasCv: boolean;
  hasEnrollmentProof: boolean;
  hasAdditionalDocument: boolean;

  status: ProfileStatus;
  rejectionReason: string | null;

  submittedAt: string | null;
  reviewedAt: string | null;

  reapplicationAuthorized: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateStudentProfileRequest {
  phone: string | null;
  birthDate: string | null;
  municipality: string | null;

  studentNumber: string | null;
  course: string | null;
  department: string | null;
  academicYear: number | null;
  academicPeriod: string | null;
  studyShift: string | null;

  skills: string | null;
  areasOfInterest: string | null;
  availability: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
}
