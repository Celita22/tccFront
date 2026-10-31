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





import { Home as CompanyHome } from './pages/company/home/home';


import { Home as ExtensionHome } from './pages/extension/home/home';


import { Home as AdminHome } from './pages/admin/home/home';
import { Profile as AdminProfile } from './pages/admin/profile/profile';
import { ChangePassword } from './pages/auth/change-password/change-password';
import { Users } from './pages/admin/users/users';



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

      {
        path: 'applications',
        component: Applications,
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
        ],
      }, 
  
];
