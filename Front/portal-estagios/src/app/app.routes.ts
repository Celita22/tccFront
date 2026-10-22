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
import { Jobs } from './pages/student/jobs/jobs';
import { Applications } from './pages/student/applications/applications';
import { Profile } from './pages/student/profile/profile';
import { Notifications } from './pages/student/notifications/notifications';
import { Support } from './pages/student/support/support';



import { Home as CompanyHome } from './pages/company/home/home';


import { Home as ExtensionHome } from './pages/extension/home/home';


import { Home as AdminHome } from './pages/admin/home/home';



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

      {
        path: 'jobs',
        component: Jobs,
      },

      {
        path: 'applications',
        component: Applications,
      },

      {
        path: 'profile',
        component: Profile,
      },

      {
        path: 'notifications',
        component: Notifications,
      },

      {
        path: 'support',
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
        ],
      }, 
  
];

