import { Routes } from '@angular/router';
import { Login } from './pages/auth/login/login';
import { Register } from './pages/auth/register/register';
import { ForgotPassword } from './pages/auth/forgot-password/forgot-password';
import { ResetPassword } from './pages/auth/reset-password/reset-password';
import { StudentLayout } from './layouts/student-layout/student-layout';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { ExtensionLayout } from './layouts/extension-layout/extension-layout';
import { CompanyLayout } from './layouts/company-layout/company-layout';




import { Home } from './pages/student/home/home';
import { Applications } from './pages/student/applications/applications';
import {
  Internships as CompanyInternships
} from './pages/company/internships/internships';



import { Home as CompanyHome } from './pages/company/home/home';
import { Profile as CompanyProfile } from './pages/company/profile/profile';
import { Jobs as CompanyJobs } from './pages/company/jobs/jobs';
import { Applications as CompanyApplications } from './pages/company/applications/applications';
import {
  Notifications as CompanyNotifications
} from './pages/company/notifications/notifications';


import { Home as ExtensionHome } from './pages/extension/home/home';
import { Students } from './pages/extension/students/students';
import { Companies } from './pages/extension/companies/companies';
import { Jobs as JobsExtention } from './pages/extension/jobs/jobs';
import { Applications as ExtensionApplications } from './pages/extension/applications/applications';
import { Internships as InternshipsExtension } from './pages/extension/internships/internships';
import { Notifications as ExtensionNotifications } from './pages/extension/notifications/notifications';
import { Support as ExtensionSupport } from './pages/extension/support/support';


import { Home as AdminHome } from './pages/admin/home/home';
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
    redirectTo: 'login',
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
    component: StudentLayout,

    children: [

      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },

      {
        path: 'home',
        component: Home,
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
        component: CompanyLayout,
        children: [
          {
            path: '',
            redirectTo: 'home',
            pathMatch: 'full',
          },
          {
            path: 'home',
            component: CompanyHome,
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
        component: ExtensionLayout,
        children: [
          {
            path: '',
            redirectTo: 'home',
            pathMatch: 'full',
          },
          {
            path: 'home',
            component: ExtensionHome,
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
            component: JobsExtention
          },
          {
            path: 'applications',
            component: ExtensionApplications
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
            component: ExtensionSupport
          }
        ],
      },

      /* Área do administrador */
      {
        path: 'admin',
        component: AdminLayout,
        children: [
          {
            path: '',
            redirectTo: 'home',
            pathMatch: 'full',
          },
          {
            path: 'home',
            component: AdminHome,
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
