
export interface CompanyApplication {
  id: number;

  studentId: number;
  studentName: string;

  jobId: number;
  jobTitle: string;

  companyId: number;
  companyName: string;

  status: string;

  motivationLetter: string | null;
  feedback: string | null;

  interviewScheduledAt: string | null;
  interviewMode: string | null;
  interviewLocation: string | null;
  interviewInstructions: string | null;

  decidedAt: string | null;

  submittedAt: string | null;
  updatedAt: string | null;
}
