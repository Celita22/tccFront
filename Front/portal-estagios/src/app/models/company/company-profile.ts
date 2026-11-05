
export type CompanyProfileStatus =
  | 'INCOMPLETE'
  | 'PENDING_REVIEW'
  | 'CORRECTION_REQUIRED'
  | 'APPROVED'
  | 'REJECTED';

// =====================================
// RESPOSTA DO BACKEND
// =====================================

export interface CompanyProfileResponse {

  id: number;

  // CONTA
  name: string;
  email: string;

  // IDENTIFICAÇÃO
  legalName: string | null;
  tradeName: string | null;
  nif: string | null;
  businessSector: string | null;
  companySize: string | null;
  description: string | null;

  // LOCALIZAÇÃO
  province: string | null;
  municipality: string | null;
  address: string | null;

  // CONTACTOS
  phone: string | null;
  website: string | null;
  contactEmail: string | null;

  // REPRESENTANTE
  representativeName: string | null;
  representativePosition: string | null;
  representativePhone: string | null;

  // DOCUMENTAÇÃO
  logoPath: string | null;
  hasRegistrationDocument: boolean;
  hasNifDocument: boolean;

  // VALIDAÇÃO
  status: CompanyProfileStatus;
  rejectionReason: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;

  // AUDITORIA
  createdAt: string | null;
  updatedAt: string | null;
}

// =====================================
// PEDIDO DE ACTUALIZAÇÃO
// =====================================

export interface UpdateCompanyProfileRequest {

  legalName: string;
  tradeName: string;
  nif: string;
  businessSector: string;
  companySize: string;
  description: string;

  province: string;
  municipality: string;
  address: string;

  phone: string;
  website: string;
  contactEmail: string;

  representativeName: string;
  representativePosition: string;
  representativePhone: string;
}
