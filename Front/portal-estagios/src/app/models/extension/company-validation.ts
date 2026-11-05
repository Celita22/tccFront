
export type CompanyProfileStatus =
  | 'INCOMPLETE'
  | 'PENDING_REVIEW'
  | 'CORRECTION_REQUIRED'
  | 'APPROVED'
  | 'REJECTED';

export interface CompanyValidationResponse {
  companyId: number;
  name: string;
  email: string;

  legalName: string | null;
  tradeName: string | null;
  nif: string | null;
  businessSector: string | null;
  companySize: string | null;
  description: string | null;

  province: string | null;
  municipality: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  contactEmail: string | null;

  representativeName: string | null;
  representativePosition: string | null;
  representativePhone: string | null;

  hasLogo: boolean;
  hasRegistrationDocument: boolean;
  hasNifDocument: boolean;

  status: CompanyProfileStatus;
  rejectionReason: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;

  reviewedById: number | null;
  reviewedByName: string | null;
}

export interface CompanyValidationHistoryResponse {
  id: number;
  companyId: number;
  previousStatus: CompanyProfileStatus;
  newStatus: CompanyProfileStatus;
  reason: string | null;
  reviewedById: number | null;
  reviewedByName: string | null;
  createdAt: string;
}

export interface CompanyValidationDecisionRequest {
  reason: string;
}

export type CompanyDecisionType =
  | 'approve'
  | 'reject'
  | 'corrections';

export type CompanyDocumentType =
  | 'logo'
  | 'registration-document'
  | 'nif-document';
