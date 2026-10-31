export interface CreateInternalUserRequest {
    name: string;
    email: string;
    role: 'ADMIN' | 'EXTENSION';

}
