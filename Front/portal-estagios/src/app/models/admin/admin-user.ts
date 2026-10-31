export interface AdminUser {
    id: number;
    userId: number;
    name: string;
    email: string;
    role: string;
    accountStatus: string;
    phone: string | null;
    profilePhotoUrl: string | null;
    jobTitle: string | null;
    department: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface UpdateAdminProfileRequest {
  name: string;
  phone: string | null;
  jobTitle: string | null;
  department: string | null;
}
