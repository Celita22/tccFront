import { Routes } from '@angular/router';
import { Login } from './pages/auth/login/login';
import { Register } from './pages/auth/register/register';
import { ForgotPassword } from './pages/auth/forgot-password/forgot-password';
import { ResetPassword } from './pages/auth/reset-password/reset-password';
import { StudentLayout } from './layouts/student-layout/student-layout';

import { Home } from './pages/student/home/home';
import { Jobs } from './pages/student/jobs/jobs';
import { Applications } from './pages/student/applications/applications';
import { Profile } from './pages/student/profile/profile';
import { Notifications } from './pages/student/notifications/notifications';
import { Support } from './pages/student/support/support';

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
  
];

