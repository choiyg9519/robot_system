// @mui
import { Alert, Tooltip, Stack, Typography, Link, Box } from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// layouts
import LoginLayout from '../../layouts/login';
//
import AuthLoginForm from './AuthLoginForm';
import AuthWithSocial from './AuthWithSocial';

// ----------------------------------------------------------------------

export default function Login() {
  const { method } = useAuthContext();

  return (
    <LoginLayout>
      <Stack spacing={2} sx={{ mb: 2, position: 'relative', textAlign: 'center' }}>
        <Typography variant="h4">로그인</Typography>

        <Stack direction="row" spacing={0.5}>
        </Stack>

        {/* <Tooltip title={method} placement="left">
          <Box
            component="img"
            alt={method}
            src={`/assets/icons/auth/ic_${method}.png`}
            sx={{ width: 32, height: 32, position: 'absolute', right: 0 }}
          />
        </Tooltip> */}
      </Stack>

      <Alert severity="info" sx={{ mb: 3 }}>
        <span style={{ fontWeight: 'bold' }}>데모계정</span>
        <p style={{ margin: 0 }}>이메일: <strong>test@test.com</strong> / 비밀번호: <strong> test1234</strong></p>
      </Alert>

      <AuthLoginForm />
    </LoginLayout>
  );
}
