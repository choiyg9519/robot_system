import { forwardRef, ReactElement, Ref, useState, useEffect, useRef } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Slide, Stack, } from '@mui/material'
import { GridRowsProp, GridRowModesModel, DataGrid, GridColDef, } from '@mui/x-data-grid'
import { TransitionProps } from '@mui/material/transitions';
import Icon from '../../components/iconify'
import axios from 'axios'
import * as XLSX from 'xlsx'

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: ReactElement<any, any>;
    },
    ref: Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

interface EditToolbarProps {
    setRows: (newRows: (oldRows: GridRowsProp) => GridRowsProp) => void;
    setRowModesModel: (
        newModel: (oldModel: GridRowModesModel) => GridRowModesModel,
    ) => void;
}

export default function useItemRegister(props: any) {
    const [open, setOpen] = useState(false);
    const [rows, setRows] = useState<any>([])
    const [count, setCount] = useState(0)
    const [deleteRow, setDeleteRow] = useState<any>([])
    const [save, setSave] = useState(false)
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        setRows(rows)
    }, [rows])

    useEffect(() => {
        if (save) {
            axios.post('/api/item', rows).then((res) => {
                setSave(false)
                setRows([])
                setOpen(false);
                props.setRegisterCheck(true)
            })
        }
    }, [save])

    const handleClickOpen = () => {
        setRows([])
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleAddRow = () => {

        setRows((prev: any) => [...prev, { id: count + 1, it_name: '', it_standard: '', it_unit: 'EA', it_times: 1, it_note: '' }])
        setCount(count + 1)
    }

    const onEditRow = (data: any, e: any) => {
        if (!!data) {
            let { id, field } = data
            let { value } = e.target

            let setting = rows.map((i: any) => {
                if (i.id == id) {
                    i[field] = value
                }

                return i
            })

            setRows(setting)
        }
    }

    const onSelectionRow = (data: any) => {
        setDeleteRow(data)
    }

    const handleDeleteRow = () => {
        let setting = rows.filter((i: any) => !deleteRow.includes(i.id))

        setRows(setting)
    }

    const onSaveClick = () => {
        setSave(true)
    }

    const downloadExcel = () => {
        // 엑셀 파일 경로 설정 (public 폴더에 있는 파일 경로)
        const filePath = '/item.xlsx';

        // a 태그를 사용하여 다운로드 링크 클릭
        const link: any = document.createElement('a');
        link.href = filePath;
        link.setAttribute('download', '로봇관제시스템_품목등록_엑셀양식.xlsx'); // 다운로드할 파일명 설정
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link); // 클릭 후 링크 제거
    };

    const handleFileUpload = (event: any) => {
        let file = event.target.files[0]

        if (file) {
            const reader = new FileReader()

            reader.onload = (e: any) => {
                let data = new Uint8Array(e.target.result)
                let workbook = XLSX.read(data, { type: 'array' })

                let header = workbook.SheetNames[0]
                let worksheet = XLSX.utils.sheet_to_json(workbook.Sheets[header], { header: 1 })

                let newItem = worksheet.slice(1).map((row: any, index: number) => ({
                    id: index + 1,
                    it_name: row[0],
                    it_standard: row[1],
                    it_unit: row[2],
                    it_times: row[3],
                    it_note: row[4],
                }))

                setRows(newItem)

                if (fileInputRef.current) {
                    fileInputRef.current.value = ''; // Clear the file input
                }
            }

            reader.readAsArrayBuffer(file);
        }
    }


    return (
        <div>
            <Button variant="contained" color="primary" size="small" onClick={handleClickOpen} >
                품목등록
            </Button>
            <Dialog
                open={open}
                TransitionComponent={Transition}
                keepMounted
                onClose={handleClose}
                aria-describedby="alert-dialog-slide-description"
                maxWidth="md"
                PaperProps={{ sx: { height: '70vh', overflow: 'hidden' } }}
                scroll="paper"
                fullWidth
            >
                <DialogTitle>{"품목등록"}</DialogTitle>
                <DialogContent sx={{ p: 2, overflow: 'hidden' }}>
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end" sx={{ paddingBottom: '4px' }}>
                        <Button size="small" variant="outlined" onClick={downloadExcel} color="success" >엑셀양식다운로드</Button>
                        <Button size="small" variant="contained" component="label" color="success">
                            <input
                                type="file"
                                accept=".xlsx, .xls"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                hidden
                            />
                            엑셀업로드
                        </Button>
                        <Button size="small" variant="contained" onClick={handleAddRow}>행추가</Button>
                        <Button size="small" variant="contained" onClick={handleDeleteRow} color="error">행삭제</Button>

                    </Stack>
                    <div style={{ height: '95%', overflow: 'hidden' }}>
                        <DataGrid
                            getRowId={(row) => row.id}
                            rows={rows}
                            columns={columns}
                            rowHeight={30}
                            headerHeight={30}
                            checkboxSelection
                            disableSelectionOnClick={true}
                            onCellEditStop={(params, event) => onEditRow(params, event)}
                            experimentalFeatures={{ newEditingApi: true }}
                            onSelectionModelChange={(id) => onSelectionRow(id)}
                            disableColumnMenu
                        />
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>취소</Button>
                    <Button onClick={onSaveClick}>등록</Button>
                </DialogActions>
            </Dialog>
        </div>
    );
}

const columns: GridColDef[] = [
    { field: 'it_name', headerName: '품목명', width: 150, align: 'center', headerAlign: 'center', editable: true },
    { field: 'it_standard', headerName: '규격', width: 150, align: 'center', headerAlign: 'center', editable: true },
    { field: 'it_unit', headerName: '단위', width: 80, align: 'center', headerAlign: 'center', editable: true },
    { field: 'it_times', headerName: '배수', width: 80, align: 'center', headerAlign: 'center', editable: true, type: 'number' },
    { field: 'it_note', headerName: '비고', align: 'center', headerAlign: 'center', editable: true, flex: 1, minWidth: 300 }
];