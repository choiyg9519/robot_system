import { useState } from 'react'
import { Helmet } from 'react-helmet-async';
// @mui
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Slide, Grid } from '@mui/material'

import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '../auth/useAuthContext'
import { PATH_AUTH } from '../routes/paths'
// ----------------------------------------------------------------------

export default function PageFour() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const { user, logout } = useAuthContext();

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const onLogout = () => {
    logout();
    navigate(PATH_AUTH.login, { replace: true });
    setOpen(false);
  }

  return (
    <>
      <Helmet>
        <title>로그아웃</title>
      </Helmet>
      <Button variant="contained" color="error" size="small" onClick={handleClickOpen} >
        로그아웃
            </Button>
      <Dialog
        open={open}
        keepMounted
        onClose={handleClose}
        aria-describedby="alert-dialog-slide-description"
        maxWidth="xs"
        fullWidth
      >
        <DialogContent >
          <Grid container sx={{ paddingBottom: '10px' }} >
            <Grid item xs={12}>
              정말 로그아웃 하시겠습니까?
                </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} >계속하기</Button>
          <Button onClick={onLogout} >로그아웃</Button>
        </DialogActions>
      </Dialog>

    </>
  );
}
