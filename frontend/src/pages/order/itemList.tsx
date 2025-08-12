import { useState, useEffect } from 'react'
import { Button, IconButton, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import Iconify from '../../components/iconify'
import axios from 'axios'

const columns: GridColDef[] = [
    { field: 'it_name', headerName: '품목명', width: 150, align: 'center', headerAlign: 'center' },
    { field: 'it_code', headerName: '품목코드', width: 150, align: 'center', headerAlign: 'center' },
    { field: 'it_standard', headerName: '규격', width: 150, align: 'center', headerAlign: 'center' },
    { field: 'it_unit', headerName: '단위', width: 80, align: 'center', headerAlign: 'center' },
    { field: 'it_times', headerName: '배수', width: 80, align: 'center', headerAlign: 'center' },
    { field: 'it_note', headerName: '비고', align: 'center', headerAlign: 'center', flex: 1, minWidth: 300 }
];

export default function useItemList(props: any) {
    const [selectionModel, setSelectionModel] = useState<any>([]);
    const [open, setOpen] = useState(false);
    const [rows, setRows] = useState([])

    useEffect(() => {
        axios.get('/api/item').then((res) => { setRows(res.data) })
    }, [])


    useEffect(() => {
        if (props.id !== '') {
            let setting = rows.filter((i: any) => i.it_idx == props.id)
            props.setItem(setting)
        }
    }, [rows, props.id])

    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const onClick = () => {
        if (selectionModel.length > 0) {
            let setting = rows.filter((i: any) => i.it_idx == selectionModel[0])

            props.setItem(setting)
        }

        setOpen(false);
    }

    return (
        <>
            <IconButton
                onClick={handleClickOpen}
                sx={{
                    borderRadius: 0,
                    backgroundColor: 'white',
                    '&:hover': {
                        backgroundColor: "white"
                    }
                }}
            >
                <Iconify icon="ic:outline-search" sx={{ color: '#637381' }} />
            </IconButton>

            <Dialog
                open={open}
                keepMounted
                onClose={handleClose}
                aria-describedby="alert-dialog-slide-description"
                maxWidth="md"
                PaperProps={{ sx: { height: '70vh' } }}
                scroll="paper"
                fullWidth
            >
                <DialogTitle>{"품목리스트"}</DialogTitle>
                <DialogContent>
                    <div style={{ height: '100%' }}>
                        <DataGrid
                            getRowId={(row) => row.it_idx}
                            rows={rows}
                            columns={columns}
                            rowHeight={30}
                            headerHeight={30}
                            checkboxSelection
                            selectionModel={selectionModel}
                            onSelectionModelChange={(id) => {
                                if (id.length > 1) {
                                    let selectionSet = new Set(selectionModel)
                                    let setting = id.filter((i) => !selectionSet.has(i))

                                    setSelectionModel(setting)
                                } else {
                                    setSelectionModel(id)
                                }
                            }}
                        />
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClick}>확인</Button>
                </DialogActions>
            </Dialog>
        </>
    )
}