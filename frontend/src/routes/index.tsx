import { Navigate, useRoutes, useNavigate } from 'react-router-dom';
// auth
import AuthGuard from '../auth/AuthGuard';
import GuestGuard from '../auth/GuestGuard';
import { useAuthContext } from '../auth/useAuthContext'
// layouts
import CompactLayout from '../layouts/compact';
import DashboardLayout from '../layouts/dashboard';
// config
import { PATH_AFTER_LOGIN } from '../config-global';
//routes
import { PATH_AUTH } from '../routes/paths'
//components
import { useSnackbar } from '../components/snackbar'

import {
  Page404,
  PageOne,
  PageTwo,
  LoginPage,
  PageThree,
  PageFour,
  PageFive,
  PageSix
} from './elements';

// ----------------------------------------------------------------------

export default function Router() {
  const navigate = useNavigate();

  const { user, logout } = useAuthContext();

  const { enqueueSnackbar } = useSnackbar();

  const handleLogout = async () => {
    try {
      logout();
      navigate(PATH_AUTH.login, { replace: true });
    } catch (error) {
      console.error(error);
      enqueueSnackbar('Unable to logout!', { variant: 'error' });
    }
  };

  return useRoutes([
    {
      path: '/',
      children: [
        { element: <Navigate to={PATH_AFTER_LOGIN} replace />, index: true },
        {
          path: 'login',
          element: (
            <GuestGuard>
              <LoginPage />
            </GuestGuard>
          ),
        },
      ],
    },
    {
      path: '/dashboard',
      element: (
        <AuthGuard>
          <DashboardLayout />
        </AuthGuard>
      ),
      children: [
        { element: <Navigate to={PATH_AFTER_LOGIN} replace />, index: true },
        { path: 'one', element: <PageOne /> },
        { path: 'two', element: <PageTwo /> },
        { path: 'three', element: <PageThree /> },
        { path: 'kpi', element: <PageFive /> },
        { path: 'logout', element: <PageFour /> },
        { path: 'test', element: <PageSix /> },
        // {
        //   path: 'login',
        //   children: [
        //     { element: <Navigate to="/dashboard/user/four" replace />, index: true },
        //     // { path: 'four', element: <PageFour /> },
        //     // { path: 'five', element: <PageFive /> },
        //     // { path: 'six', element: <PageSix /> },
        //   ],
        // },
      ],
    },
    {
      element: <CompactLayout />,
      children: [{ path: '404', element: <Page404 /> }],
    },
    { path: '*', element: <Navigate to="/404" replace /> },
  ]);
}
