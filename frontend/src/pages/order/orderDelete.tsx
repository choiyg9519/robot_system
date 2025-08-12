import { forwardRef, ReactElement, Ref, useState, useEffect } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Slide, Grid } from '@mui/material'
import { TransitionProps } from '@mui/material/transitions';
import axios from 'axios';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: ReactElement<any, any>;
    },
    ref: Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

export default function useItemRegister(props: any) {
    const [open, setOpen] = useState(false);
    const [check, setCheck] = useState(false);
    const [deleteData, setDeleteData] = useState([])

    useEffect(() => {
        if (!!props.deleteRow) {
            setDeleteData(props.deleteRow)
        }
    }, [props.deleteRow])

    useEffect(() => {
        if (check) {
            axios.delete('/api/order', { data: deleteData }).then((res) => {
                props.setDeleteCheck(true)
                setCheck(false)
            })
        }
    }, [check])

    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const onSubmit = () => {
        setCheck(true)
        setOpen(false);
    }

    return (
        <div>
            <Button variant="contained" color="error" size="small" onClick={handleClickOpen} >
                작업지시서삭제
            </Button>
            {
                deleteData.length == 0
                    ? <Dialog
                        open={open}
                        TransitionComponent={Transition}
                        keepMounted
                        onClose={handleClose}
                        aria-describedby="alert-dialog-slide-description"
                        maxWidth="xs"
                        fullWidth
                    >
                        <DialogTitle>{"오류"}</DialogTitle>
                        <DialogContent >
                            <Grid container sx={{ paddingBottom: '10px' }} >
                                <Grid item xs={12}>
                                    1개 이상의 행을 선택해야합니다.
                                </Grid>
                            </Grid>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleClose} >취소</Button>
                        </DialogActions>
                    </Dialog>
                    : <Dialog
                        open={open}
                        TransitionComponent={Transition}
                        keepMounted
                        onClose={handleClose}
                        aria-describedby="alert-dialog-slide-description"
                        maxWidth="xs"
                        fullWidth
                    >
                        <DialogTitle>{"작업지시서삭제"}</DialogTitle>
                        <DialogContent >
                            <Grid container sx={{ paddingBottom: '10px' }} >
                                <Grid item xs={12}>
                                    {deleteData.length}개의 행을 삭제하시겠습니까?
                                </Grid>
                            </Grid>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleClose} >취소</Button>
                            <Button onClick={onSubmit} >삭제</Button>
                        </DialogActions>
                    </Dialog>
            }

        </div>
    );
}