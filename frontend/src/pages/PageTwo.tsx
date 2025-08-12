import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async';
import axios from 'axios'

// @mui
import { Typography, Stack } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid'

// Component
import ItemRegister from './item/itemRegister'
import ItemDelete from './item/itemDelete'
// ----------------------------------------------------------------------

export default function PageTwo() {
  const [deleteRow, setDeleteRow] = useState([])
  const [updateRow, setUpdateRow] = useState([])
  const [list, setList] = useState([])
  const [registerCheck, setRegisterCheck] = useState(false)
  const [deleteCheck, setDeleteCheck] = useState(false)

  useEffect(() => {
    if (!registerCheck && !deleteCheck) {
      axios.get('/api/item').then((res) => { setList(res.data) })
    }

    if (registerCheck) { setRegisterCheck(false) }
    if (deleteCheck) { setDeleteCheck(false) }

  }, [registerCheck, deleteCheck])

  useEffect(() => {
    if (updateRow.length > 0) {
      axios.put('/api/item', updateRow).then((res) => { setUpdateRow([]) })
    }
  }, [updateRow])

  const onSelectionRow = (data: any) => {
    setDeleteRow(data)
  }

  const onEditRow = (data: any, e: any) => {
    let { id, field } = data
    let { value } = e.target

    let setting: any = [{ id: id, column: field, value: value }]
    setUpdateRow(setting)
  }

  return (
    <>
      <Helmet>
        <title>품목리스트</title>
      </Helmet>

      <Typography
        variant="h5"
        gutterBottom
        sx={{ padding: '12px 38px', backgroundColor: "#efefef" }} >
        품목등록
      </Typography>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ padding: '5px 38px' }}>
        <Typography variant="body1" style={{ fontWeight: '600' }}>
          ■ 품목목록
        </Typography>

        <Stack direction="row" spacing={0.5} justifyContent="flex-end" >
          <ItemRegister setRegisterCheck={setRegisterCheck} />
          <ItemDelete deleteRow={deleteRow} setDeleteCheck={setDeleteCheck} />
        </Stack>
      </Stack>

      <div style={{ height: '75vh', padding: '5px 38px' }}>
        <DataGrid
          getRowId={(row) => row.it_idx}
          rows={list}
          columns={columns}
          rowHeight={30}
          headerHeight={30}
          checkboxSelection
          disableColumnMenu
          disableSelectionOnClick={true}
          onCellEditStop={(params, event) => onEditRow(params, event)}
          experimentalFeatures={{ newEditingApi: true }}
          onSelectionModelChange={(id) => onSelectionRow(id)}
        />
      </div>
    </>
  );
}

const columns: GridColDef[] = [
  { field: 'it_name', headerName: '품목명', width: 150, align: 'center', headerAlign: 'center', editable: true },
  { field: 'it_code', headerName: '품목코드', width: 150, align: 'center', headerAlign: 'center' },
  { field: 'it_standard', headerName: '규격', width: 150, align: 'center', headerAlign: 'center', editable: true },
  { field: 'it_unit', headerName: '단위', width: 80, align: 'center', headerAlign: 'center', editable: true },
  { field: 'it_times', headerName: '배수', width: 80, align: 'center', headerAlign: 'center', editable: true },
  { field: 'it_note', headerName: '비고', align: 'center', headerAlign: 'center', editable: true, flex: 1, minWidth: 300 },
  { field: 'createdAt', headerName: '등록시간', width: 200, align: 'center', headerAlign: 'center' },
];