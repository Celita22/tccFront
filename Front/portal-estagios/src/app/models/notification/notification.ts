export type BackendNotificationType =
  | 'PROFILE_SUBMITTED'
  | 'PROFILE_APPROVED'
  | 'PROFILE_REJECTED'
  | 'PROFILE_CORRECTION_REQUIRED'
  | 'COMPANY_SUBMITTED'
  | 'COMPANY_APPROVED'
  | 'COMPANY_REJECTED'
  | 'JOB_SUBMITTED'
  | 'JOB_APPROVED'
  | 'JOB_REJECTED'
  | 'APPLICATION_RECEIVED'
  | 'APPLICATION_STATUS_CHANGED'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERNSHIP_STARTED'
  | 'INTERNSHIP_COMPLETED'
  | 'SYSTEM';

export interface NzojiNotification {
  id: number;
  type: BackendNotificationType;
  title: string;
  message: string;
  targetUrl: string | null;
  read: boolean;
  createdAt: string;
  readAt: string | null;
}

export interface NotificationUnreadCount {
  unreadCount: number;
}

export interface NotificationReadAllResponse {
  updatedCount: number;
}
