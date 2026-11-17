import { CompanyJob } from '../company/company-job';
export type ExtensionJobStatus = 'DRAFT' | 'PENDING_REVIEW' | 'CORRECTION_REQUIRED' | 'REJECTED' | 'PUBLISHED' | 'CLOSED' | 'CANCELLED';
export interface ExtensionJob extends Omit<CompanyJob, 'status'> { status: ExtensionJobStatus; }
export interface JobValidationHistory {
  id: number; previousStatus: ExtensionJobStatus | null; newStatus: ExtensionJobStatus;
  reason: string | null; reviewedByName: string | null; createdAt: string;
}
export const jobLabels: Record<string, string> = {
  DRAFT: 'Rascunho', PENDING_REVIEW: 'Em análise', CORRECTION_REQUIRED: 'Correções solicitadas',
  REJECTED: 'Rejeitada', PUBLISHED: 'Publicada', CLOSED: 'Encerrada', CANCELLED: 'Cancelada'
};
export const applicationLabels: Record<string, string> = {
  SUBMITTED: 'Enviada', UNDER_REVIEW: 'Em análise', SHORTLISTED: 'Pré-selecionada',
  INTERVIEW_SCHEDULED: 'Entrevista agendada', INTERVIEW_COMPLETED: 'Entrevista realizada',
  ACCEPTED: 'Aceite', REJECTED: 'Não selecionada', WITHDRAWN: 'Retirada', CANCELLED: 'Cancelada'
};
