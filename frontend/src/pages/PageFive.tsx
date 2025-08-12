import { Helmet } from 'react-helmet-async';
import { useEffect, useState } from 'react'
import axios from 'axios'
// @mui
import { Typography, Grid, Box } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import moment from 'moment';


// ----------------------------------------------------------------------
export default function PageFive() {
  const [info, setInfo] = useState([])
  const [kpi, setKpi] = useState([]) //KPI 1번만 로그 가져옴
  const [log, setLog] = useState([])

  useEffect(() => {
    axios.get('/api/kpi').then((res) => {
      let setting = res.data.map((i: any) => {

        switch (i.kpi_fid_code) {
          case 'P': i.kpi_fid_code = '생산성(P)'
            break;
          case 'Q': i.kpi_fid_code = '품질(Q)'
            break;
          case 'D': i.kpi_fid_code = '납기(D)'
            break;
          case 'C': i.kpi_fid_code = '원가(C)'
            break;
        }

        switch (i.kpi_cycle) {
          case "1": i.kpi_cycle = '일별'
            break;
          case "2": i.kpi_cycle = '월별'
            break;
        }

        return i
      })

      setInfo(setting)
    })

    axios.get('/api/kpi/log').then((res: any) => {
      let kpi_1 = res.data.filter((i: any) => i.kp_type === '1')

      if (kpi_1.length > 0) {
        let setting = kpi_1.map((i: any, index: number) => ({
          index: index + 1,
          kp_idx: i.kp_idx,
          kp_data: i.kp_data === "Y" ? "가동" : "비가동",
          kp_check: i.kp_check === 1 ? "O" : 'X',
          kp_ocr_time: i.kp_ocr_time,
          createdAt: i.createdAt
        }))

        setKpi(setting)

      } else {
        setKpi([])
      }



      let logData = res.data.filter((i: any) => i.kp_type !== '1')



      if (logData.length > 0) {
        let data = logData.map((i: any) => ({
          kp_idx: i.kp_idx,
          kpi_idx: i.kpi_idx,
          kp_type: i.kp_type,
          name: i.kpi_dtl_name,
          kp_data: i.kp_data,
          kp_check: i.kp_check === 1 ? "O" : 'X',
          kp_ocr_time: i.kp_ocr_time,
          createdAt: i.createdAt
        }))


        console.log(data)
        let setting: any = [];

        data.forEach((item: any) => {
          // kpi_idx와 kp_ocr_time이 같은 항목을 찾음
          let existing = setting.find((i: any) => i.kpi_idx === item.kpi_idx && i.kp_ocr_time === item.kp_ocr_time);

          console.log(existing)

          if (existing) {
            // kp_type에 따라 값을 추가
            if (item.kp_type === '2') {
              existing.kpi_2_data = item.kp_data;
              existing.kpi_2_send = item.kp_check;
            } else if (item.kp_type === '3') {
              existing.kpi_3_data = item.kp_data;
              existing.kpi_3_send = item.kp_check;
            }
          } else {
            // 새로운 객체를 생성하고 추가
            let newItem: any = {
              index: setting.length + 1,
              kpi_idx: item.kpi_idx,
              name: item.name,
              kp_ocr_time: item.kp_ocr_time,
              createdAt: item.createdAt
            };

            // kp_type에 따라 초기 값 설정
            if (item.kp_type === '2') {
              newItem.kpi_2_data = item.kp_data;
              newItem.kpi_2_send = item.kp_check;
            } else if (item.kp_type === '3') {
              newItem.kpi_3_data = item.kp_data;
              newItem.kpi_3_send = item.kp_check;
            }

            setting.push(newItem);
          }
        });

        setLog(setting)

      } else {
        setLog([])
      }
    })

  }, [])


  return (
    <>
      <Helmet>
        <title>KPI페이지</title>
      </Helmet>

      <Typography
        variant="h5"
        gutterBottom
        sx={{ padding: '12px 38px', backgroundColor: "#efefef" }} >
        KPI
      </Typography>

      <Typography variant="body1" style={{ padding: '5px 38px', fontWeight: '600' }}>
        ■ 주요수행지표
      </Typography>

      <div style={{ height: 'auto', padding: '5px 38px' }}>
        <DataGrid
          autoHeight={true}
          getRowId={(row) => row.kpi_idx}
          rows={info}
          columns={infoColumns}
          disableColumnMenu
          disableSelectionOnClick={true}
          rowHeight={30}
          headerHeight={30}
          hideFooterPagination
          hideFooterSelectedRowCount
          hideFooter
        />
      </div>

      <Typography variant="body1" style={{ padding: '5px 38px', fontWeight: '600', paddingTop: '20px' }}>
        ■ KPI 전송로그
      </Typography>

      {/* <Stack direction="row" justifyContent="space-between" sx={{ paddingBottom: '4px', paddingRight: '16px' }}>
        <span style={{ padding: '12px 0px 12px 24px' }}>■ KPI 전송로그 </span>
        <Stack direction="row" spacing={0.5} justifyContent="flex-end" >
          {info.length > 0 && info.map((i: any) => <Button key={i.kpi_idx} size="small" variant={btn == Number(i.kpi_idx) ? "contained" : 'outlined'} onClick={() => onClick(Number(i.kpi_idx))}>{i.kpi_dtl_name}</Button>)}
        </Stack>
      </Stack> */}
      <Grid container columns={20}>
        <Grid item xs={7}>
          <Box sx={{ height: '55vh', pt: '5px', pb: '5px', pl: '38px' }}>
            <DataGrid
              rowHeight={30}
              getRowId={(row) => row.index}
              rows={kpi}
              columns={kpiColumns}
              disableColumnMenu
              disableSelectionOnClick={true}
              headerHeight={30}
            />
          </Box>
        </Grid>
        <Grid item xs={13}>
          <Box sx={{ height: '55vh', pt: '5px', pb: '5px', pl: '10px', pr: '38px' }}>
            <DataGrid
              rowHeight={30}
              getRowId={(row) => row.index}
              rows={log}
              columns={logColumns}
              disableColumnMenu
              disableSelectionOnClick={true}
              headerHeight={30}
            />
          </Box>
        </Grid>
      </Grid>


    </>
  );
}
const infoColumns: GridColDef[] = [
  { field: 'kpi_fid_code', headerName: '분야', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'kpi_dtl_name', headerName: '핵심지표', width: 180, align: 'center', headerAlign: 'center' },
  { field: 'kpi_unit', headerName: '단위', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'kpi_current_value', headerName: '기존', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'kpi_target_value', headerName: '목표', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'kpi_cycle', headerName: '전송주기', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'kpi_standard', headerName: '산출기준', flex: 1, minWidth: 200, align: 'center', headerAlign: 'center' },
];

const kpiColumns: GridColDef[] = [
  { field: 'index', headerName: 'No.', width: 50, align: 'center', headerAlign: 'center' },
  { field: 'kp_data', headerName: 'KPI1 가동여부', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center' },
  { field: 'kp_check', headerName: 'KPI1 전송여부', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center' },
  { field: 'kp_ocr_time', headerName: '전송날짜', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center' },
];

const logColumns: GridColDef[] = [
  { field: 'index', headerName: 'No.', width: 50, align: 'center', headerAlign: 'center' },
  { field: 'name', headerName: '핵심지표', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center' },
  { field: 'kpi_2_data', headerName: 'KPI2 성취율', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center' },
  { field: 'kpi_2_send', headerName: 'KPI2 전송여부', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center' },
  { field: 'kpi_3_data', headerName: 'KPI3 측정수치', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center' },
  { field: 'kpi_3_send', headerName: 'KPI3 전송여부', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center', },
  { field: 'kp_ocr_time', headerName: '전송날짜', flex: 1, minWidth: 120, align: 'center', headerAlign: 'center' },
];