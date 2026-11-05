
export type InternshipStatus =
  | 'PENDING_FORMALIZATION'
  | 'READY_TO_START'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED';

export interface CompanyInternship {
  id: number;
  applicationId: number;

  studentId: number;
  studentName: string;

  companyId: number;
  companyName: string;

  jobId: number;
  jobTitle: string;

  status: InternshipStatus;

  expectedStartDate: string | null;
  startDate: string | null;
  expectedEndDate: string | null;
  endDate: string | null;

  internshipSupervisor: string | null;
  supervisorContact: string | null;
  internshipLocation: string | null;
  activitiesDescription: string | null;

  formalizedAt: string | null;
  formalizedByName: string | null;

  cancellationReason: string | null;
  cancelledAt: string | null;

  createdAt: string;
  updatedAt: string | null;
}

export interface CreateInternshipRequest {
  expectedStartDate: string;
  expectedEndDate: string;
  internshipSupervisor: string;
  supervisorContact: string | null;
  internshipLocation: string;
  activitiesDescription: string;
}

export interface UpdateInternshipDetailsRequest {
  expectedStartDate: string;
  expectedEndDate: string;
  internshipSupervisor: string;
  supervisorContact: string | null;
  internshipLocation: string;
  activitiesDescription: string;
}

export interface InternshipDecisionRequest {
  date: string | null;
  reason: string | null;
}
