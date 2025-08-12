import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async';
import axios from 'axios'

// @mui
import { Typography, Stack, Box, Chip } from '@mui/material';
import { DataGrid, GridRowsProp, GridColDef, GridCellParams } from '@mui/x-data-grid'

// Component
import OrderRegister from './order/orderRegister'
import OrderDelete from './order/orderDelete'
import OrderUpdate from './order/orderUpdate'



export default function PageThree() {
  const [list, setList] = useState([])
  const [faList, setFaList] = useState([])
  const [register, setRegister] = useState(false)
  const [deleteRow, setDeleteRow] = useState([])
  const [deleteCheck, setDeleteCheck] = useState(false)

  const [update, setUpdate] = useState(false)
  const [updateOpen, setUpdateOpen] = useState(false)

  useEffect(() => {
    axios.get('/api/order/faList').then((res) => { setFaList(res.data) })
  }, [])

  useEffect(() => {
    if (deleteCheck) { setDeleteCheck(false) }
    axios.get('/api/order').then((res) => { setList(res.data) })
  }, [register, deleteCheck, update])

  const onSelectionRow = (data: any) => {
    setDeleteRow(data)
  }


  return (
    <>
      <Helmet>
        <title>작업지시서</title>
      </Helmet>

      <Typography
        variant="h5"
        gutterBottom
        sx={{ padding: '12px 38px', backgroundColor: "#efefef" }} >
        작업지시서
      </Typography>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ padding: '5px 38px' }}>
        <Typography variant="body1" style={{ fontWeight: '600' }}>
          ■ 작업지시서목록
        </Typography>

        <Stack direction="row" spacing={0.5} justifyContent="flex-end" >
          <OrderRegister totalRow={list} faList={faList} register={register} setRegister={setRegister} />
          <OrderUpdate totalRow={list} id={deleteRow} rows={list.filter((i: any) => i.or_idx == deleteRow[0])} faList={faList} setUpdate={setUpdate} update={update} />
          <OrderDelete deleteRow={deleteRow} setDeleteCheck={setDeleteCheck} />
        </Stack>
      </Stack>

      <Box component="div" sx={{ height: '75vh', padding: '5px 38px' }}>
        <DataGrid
          getRowId={(row) => row.or_idx}
          rows={list}
          columns={columns}
          rowHeight={30}
          headerHeight={30}
          checkboxSelection
          disableColumnMenu
          disableSelectionOnClick={true}
          experimentalFeatures={{ newEditingApi: true }}
          onSelectionModelChange={(id) => onSelectionRow(id)}
        />
      </Box>
    </>
  )
}

const columns: GridColDef[] = [
  { field: 'or_code', headerName: '작업지시번호', width: 150, align: 'center', headerAlign: 'center' },
  { field: 'or_name', headerName: '작업지시명', width: 150, align: 'center', headerAlign: 'center' },
  { field: 'or_writer', headerName: '작성자', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'or_write_time', headerName: '작성일자', width: 160, align: 'center', headerAlign: 'center' },
  { field: 'fa_name', headerName: '설비', width: 150, align: 'center', headerAlign: 'center' },
  {
    field: 'or_state', headerName: '작업상태', width: 100, align: 'center', headerAlign: 'center', renderCell: (params) => {
      let check = params.row.or_state

      if (check == 0) {
        return < Chip label="미진행" variant="soft" color="warning" size="small" />
      } else if (check == 1) {
        return < Chip label="작업시작" variant="soft" color="primary" size="small" />
      } else if (check == 2) {
        return < Chip label="작업종료" variant="soft" color="error" size="small" />
      }

    }
  },
  { field: 'it_code', headerName: '품목코드', width: 150, align: 'center', headerAlign: 'center' },
  { field: 'it_name', headerName: '품목명', width: 150, align: 'center', headerAlign: 'center' },
  { field: 'or_cnt', headerName: '생산수량', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'or_good_cnt', headerName: '정상수량', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'or_bad_cnt', headerName: '불량수량', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'or_em_start_time', headerName: '예상작업시작시간', width: 160, align: 'center', headerAlign: 'center' },
  { field: 'or_em_end_time', headerName: '예상작업종료시간', width: 160, align: 'center', headerAlign: 'center' },
  { field: 'or_start_time', headerName: '작업시작시간', width: 160, align: 'center', headerAlign: 'center' },
  { field: 'or_end_time', headerName: '작업종료시간', width: 160, align: 'center', headerAlign: 'center' },
  { field: 'or_worker', headerName: '작업자', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'or_note', headerName: '비고', width: 300, align: 'center', headerAlign: 'center' },
];