import { sessionGuard } from './guards/session-guard';
import { Routes } from '@angular/router';
import { Login } from './pages/auth/login/login';
import { Register } from './pages/auth/register/register';
import { ForgotPassword } from './pages/auth/forgot-password/forgot-password';
import { ResetPassword } from './pages/auth/reset-password/reset-password';
import { StudentLayout } from './layouts/student-layout/student-layout';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { ExtensionLayout } from './layouts/extension-layout/extension-layout';
import { CompanyLayout } from './layouts/company-layout/company-layout';




import { Applications } from './pages/student/applications/applications';
import {
  Internships as CompanyInternships
} from './pages/company/internships/internships';



import { Profile as CompanyProfile } from './pages/company/profile/profile';
import { Jobs as CompanyJobs } from './pages/company/jobs/jobs';
import { Applications as CompanyApplications } from './pages/company/applications/applications';
import {
  Notifications as CompanyNotifications
} from './pages/company/notifications/notifications';


import { Students } from './pages/extension/students/students';
import { Companies } from './pages/extension/companies/companies';
import { Internships as InternshipsExtension } from './pages/extension/internships/internships';
import { Notifications as ExtensionNotifications } from './pages/extension/notifications/notifications';


import { Profile as AdminProfile, Profile } from './pages/admin/profile/profile';
import { ChangePassword } from './pages/auth/change-password/change-password';
import { Users } from './pages/admin/users/users';
import { Jobs } from './pages/student/jobs/jobs';
import { Internships } from './pages/student/internships/internships';
import { Support } from './pages/student/support/support';
import { Notifications } from './pages/student/notifications/notifications';
import { Profile as StudentProfile }from './pages/student/profile/profile';
import { Notifications as AdminNotifications } from './pages/admin/notifications/notifications';



export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/public/home/home').then(m => m.PublicHome),
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'register',
    component: Register,
  },
  {
    path: 'forgot-password',
    component: ForgotPassword,
  },
  {
    path: 'reset-password',
    component: ResetPassword,
  },

  {
    path: 'change-password',
    component: ChangePassword
  },
   /* Área do estudante */
  {
    path: 'student',
    canActivate: [sessionGuard],
    canActivateChild: [sessionGuard],
    component: StudentLayout,

    children: [

      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },

      {
        path: 'home',
        loadComponent: () => import('./pages/student/home/home').then(m => m.Home),
      },
      { path: 'jobs', 
        component: Jobs,
      },
      { path: 'applications',
        component: Applications,
      },
      { path: 'internships', 
        component: Internships,},
      { path: 'profile',
        component: StudentProfile,
      },
      { path: 'notifications', 
        component: Notifications,
      },
      { path: 'support',
        component: Support, 
      },
      
    ],
    
  },
 /* Área da empresa */
      {
        path: 'company',
    canActivate: [sessionGuard],
    canActivateChild: [sessionGuard],
        component: CompanyLayout,
        children: [
          { path: 'support', loadComponent: () => import('./pages/company/support/support').then(m => m.Support) },
          {
            path: '',
            redirectTo: 'home',
            pathMatch: 'full',
          },
          {
            path: 'home',
            loadComponent: () => import('./pages/company/home/home').then(m => m.Home),
          },
          {
            path: 'profile',
            component: CompanyProfile
          },
          {
            path: 'jobs',
            component: CompanyJobs
          },
          {
            path: 'applications',
            component: CompanyApplications
          },
          {
            path: 'internships',
            component: CompanyInternships
          },
          {
            path: 'notifications',
            component: CompanyNotifications
          }
          
        ],
      },

      /* Área da extensão */
      {
        path: 'extension',
    canActivate: [sessionGuard],
    canActivateChild: [sessionGuard],
        component: ExtensionLayout,
        children: [
          { path: 'profile', loadComponent: () => import('./pages/extension/profile/profile').then(m => m.Profile) },
          {
            path: '',
            redirectTo: 'home',
            pathMatch: 'full',
          },
          {
            path: 'home',
            loadComponent: () => import('./pages/extension/home/home').then(m => m.Home),
          },
          {
            path: 'students',
            component: Students
          },
          {
            path: 'companies',
            component: Companies
          },
          {
            path: 'jobs',
            loadComponent: () => import('./pages/extension/jobs/jobs').then(m => m.Jobs)
          },
          {
            path: 'applications',
            loadComponent: () => import('./pages/extension/applications/applications').then(m => m.Applications)
          },
          {
            path: 'internships',
            component: InternshipsExtension
          },
          {
            path: 'notifications',
            component: ExtensionNotifications
          },
          {
            path: 'support',
            loadComponent: () => import('./pages/extension/support/support').then(m => m.Support)
          }
        ],
      },

      /* Área do administrador */
      {
        path: 'admin',
    canActivate: [sessionGuard],
    canActivateChild: [sessionGuard],
        component: AdminLayout,
        children: [
          { path: 'academic', loadComponent: () => import('./pages/admin/academic/academic').then(m => m.Academic) },
          { path: 'support', loadComponent: () => import('./pages/admin/support/support').then(m => m.Support) },
          {
            path: '',
            redirectTo: 'home',
            pathMatch: 'full',
          },
          {
            path: 'home',
            loadComponent: () => import('./pages/admin/home/home').then(m => m.Home),
          },
          {
            path: 'profile',
            component: AdminProfile,
          },
          {
            path: 'users',
            component: Users
          },
          {
            path: 'users/:type',
            component: Users
          },
          {
            path: 'notifications',
            component: AdminNotifications
          },
        ],
      }, 
  
];
