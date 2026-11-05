export type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_COMPLETED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'CANCELLED';

export interface StudentApplication {
  id: number;

  studentId: number;
  studentName: string;

  jobId: number;
  jobTitle: string;

  companyId: number;
  companyName: string;

  status: ApplicationStatus;

  motivationLetter: string | null;
  feedback: string | null;

  interviewScheduledAt: string | null;
  interviewMode: string | null;
  interviewLocation: string | null;
  interviewInstructions: string | null;

  decidedAt: string | null;

  submittedAt: string;
  updatedAt: string | null;
}

export interface ApplicationStatusHistory {
  id: number;
  applicationId: number;

  previousStatus: ApplicationStatus | null;
  newStatus: ApplicationStatus;

  observation: string | null;
  createdAt: string;
}
