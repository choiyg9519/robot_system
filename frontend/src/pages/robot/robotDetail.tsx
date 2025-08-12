import { BrowserView, MobileView } from 'react-device-detect'
import { Helmet } from 'react-helmet-async';
import moment from 'moment'
// mui ----------------------------------------------------------------------
import { Box, Button, Grid, Typography, Chip, Card, CardContent, CardHeader } from '@mui/material'
import Iconify from '../../components/iconify'
import { useTheme } from '@mui/material/styles'
import { useState, useEffect } from 'react';
import { DataGrid, GridColDef } from '@mui/x-data-grid'

import RobotModel from './robotModel'
import BarChart from './chart/barChart'
import PieChart from './chart/pieChart'
import MixChart from './chart/mixChart'

export default function useRobotDetail(props: any) {
    const theme = useTheme()
    const [faList, setFaList] = useState<any>([])  //설비리스트
    const [robotMode, setRobotMode] = useState<any>([])  //로봇작동모드
    const [orderList, setOrderList] = useState<any>([])  //작업지시서리스트
    const [robotOutCnt, setRobotOutCnt] = useState<any>([])  //로봇취출횟수
    const [robotProductionCnt, setRobotProductionCnt] = useState<any>([])  //로봇생산수량
    const [hourlyCnt, setHourlyCnt] = useState<any>([])  //시간당 생산량(24시)
    const [dailyCnt, setDailyCnt] = useState<any>([]) //일별 생산량(7일)
    const [badCnt, setBadCnt] = useState<any>([]) //불량수량(작업지시서 기준)
    const [robotMove, setRobotMove] = useState([]); // 로봇 움직임

    useEffect(() => {
        setFaList(props.faList)
    }, [props.faList])

    useEffect(() => {
        let data = props.todayData

        if (data.length > 0 && props.id !== 0) {
            let modeSetting = data[0]?.robotMode.filter((i: any) => i.fa_idx == props.id)
            setRobotMode(modeSetting)

            let orderListSetting = data[0]?.orderList.filter((i: any) => i.fa_idx == props.id)
            setOrderList(orderListSetting)

            let outCntSetting = data[0]?.robotOutCount.filter((i: any) => i.fa_idx == props.id)
            setRobotOutCnt(outCntSetting)

            let productionCntSetting = data[0]?.robotProductionCount.filter((i: any) => i.fa_idx == props.id)
            setRobotProductionCnt(productionCntSetting)


        }
    }, [props.todayData, props.id])

    useEffect(() => {
        let data = props.chartData
        if (data.length > 0 && props.id !== 0) {
            let hourlyCntSetting = data[0]?.hourlyCount.filter((i: any) => i.fa_idx == props.id)
            setHourlyCnt(hourlyCntSetting)

            let dailyCntSetting = data[0]?.dailyCount.filter((i: any) => i.fa_idx == props.id)
            setDailyCnt(dailyCntSetting)

            let badCntSetting = data[0]?.badCount.filter((i: any) => i.fa_idx == props.id)
            setBadCnt(badCntSetting)
        }
    }, [props.chartData, props.id])

    useEffect(() => {
        if (props.robotMove.length > 0) {
            let robotMoveSEtting = props.robotMove.filter((i: any) => i.fa_idx == props.id)
            setRobotMove(robotMoveSEtting)
        }
    }, [props.robotMove, props.id])

    const showTotal = (idx: any) => {
        props.setId(idx)
    }

    const selectMode = () => {
        if (!!robotMode.length == true) {

            switch (robotMode[0].sn_data) {
                case '19': return <span style={{ fontSize: '24px', fontWeight: 600, color: theme.palette.warning.main }}>원점복귀</span>
                case '28': return <span style={{ fontSize: '24px', fontWeight: 600, color: theme.palette.success.main }}>수동조작</span>
                case '1': return <span style={{ fontSize: '24px', fontWeight: 600, color: theme.palette.primary.main }}>자동운행</span>
                default: return <span style={{ fontSize: '24px', fontWeight: 600, color: theme.palette.grey[600] }}>테스트</span>
            }
        }
    }

    const selectOutCnt = () => {
        if (!!robotOutCnt.length == true) {
            if (robotOutCnt.length == 0) {
                return 0
            } else {
                return robotOutCnt[0].data
            }
        }
    }

    const selectOrderState = () => {
        if (!!orderList.length == true) {
            if (orderList.length == 0) {
                return <span style={{ fontSize: '21px', fontWeight: 600, color: theme.palette.grey['300'] }}>작업없음</span>
            } else {
                let startFilter: any = orderList.filter((i: any) => i.or_state == 1)

                if (startFilter.length > 0) {
                    return <span style={{ fontSize: '21px', fontWeight: 600, color: theme.palette.primary.main }}>작업중</span>
                } else {
                    return <span style={{ fontSize: '21px', fontWeight: 600, color: theme.palette.warning.main }}>미진행</span>
                }
            }
        }
    }

    const selectOrderTime = () => {
        if (!!orderList.length == true) {

            if (orderList.length == 0) {
                return <span style={{ fontSize: '21px', fontWeight: 600 }}>00시 00분</span>
            } else {
                let startFilter: any = orderList.filter((i: any) => i.or_state == 1)

                if (startFilter.length > 0) {
                    let duration = moment.duration(moment().diff(moment(startFilter[0].or_start_time)))

                    return <span style={{ fontSize: '21px', fontWeight: 600 }}>{duration.hours()}시 {duration.minutes()}분</span>

                } else {
                    return <span style={{ fontSize: '21px', fontWeight: 600 }}>00시 00분</span>
                }
            }
        }
    }

    const selectProductionCnt = () => {
        if (!!robotProductionCnt.length == true) {
            if (robotProductionCnt.length == 0) {
                return 0
            } else {
                return robotProductionCnt[0].data
            }
        }
    }

    const hourlyCntDataFormat = () => {
        if (!!hourlyCnt.length == true) {
            if (hourlyCnt.length == 0) {
                let setting = [{ name: '생산수량', data: new Array(24).fill(0) }]
                return setting

            } else {
                let data = hourlyCnt.map((i: any) => i.data)
                let setting = [{ name: '생산수량', data: data }]
                return setting
            }
        }
    }

    const hourlyCntDateFormat = () => {
        if (!!hourlyCnt.length == true) {
            if (hourlyCnt.length == 0) {
                const dateArr = new Array()

                const currentTime = moment();
                for (let i = 0; i < 24; i++) {
                    const timeIn24Hours = currentTime.clone().subtract(i, 'hours');
                    dateArr.push(timeIn24Hours.format('YYYY-MM-DD HH:00:00'))
                }

                return dateArr.reverse()
            } else {
                let setting = hourlyCnt.map((i: any) => i.createdAt)
                return setting
            }
        }
    }

    const hourlyCntAvg = () => {
        if (!!hourlyCnt.length == true) {
            if (hourlyCnt.length == 0) {
                return 0
            } else {
                let today = moment().format('YYYY-MM-DD')
                let filter = hourlyCnt.filter((i: any) => moment(i.createdAt).format('YYYY-MM-DD') == today && Number(i.data) !== 0)

                let setting = Math.round(filter.map((i: any) => Number(i.data)).reduce((acc: any, current: any) => acc + current, 0) / filter.length)

                return setting
            }

        }
    }

    const dailyCntDataFormat = () => {
        if (!!dailyCnt.length == true) {
            if (dailyCnt.length == 0) {
                let setting = [{ name: '생산수량', data: new Array(7).fill(0) }]
                return setting

            } else {
                let data = dailyCnt.map((i: any) => i.data)
                let setting = [{ name: '생산수량', data: data }]
                return setting
            }
        }
    }

    const dailyCntDateFormat = () => {
        if (!!dailyCnt.length == true) {
            if (dailyCnt.length == 0) {
                const dateArr = new Array()

                const currentTime = moment();
                for (let i = 0; i < 7; i++) {
                    const timeIn7Days = currentTime.clone().subtract(i, 'days');
                    dateArr.push(timeIn7Days.format('YYYY-MM-DD 00:00:00'))
                }

                return dateArr.reverse()
            } else {
                let setting = dailyCnt.map((i: any) => i.createdAt)
                return setting
            }
        }
    }

    const dailyCntAvg = () => {
        if (!!dailyCnt.length == true) {
            if (dailyCnt.length == 0) {
                return 0
            } else {

                let today = moment().format('YYYY-MM-DD')

                let filter: any = dailyCnt.filter((item: any) => moment(item.createdAt).format('YYYY-MM-DD') == today && Number(item.data) !== 0);

                let setting = Math.round(filter.map((i: any) => Number(i.data)).reduce((acc: any, current: any) => acc + current, 0) / filter.length)

                return setting
            }

        }
    }

    const badCntDataFormat = () => {
        if (!!badCnt.length == true) {
            if (badCnt.length == 0) {
                let setting = [
                    { name: '불량수량', type: 'column', data: new Array(31).fill(0) },
                    { name: '불량률', type: 'line', data: new Array(31).fill(0) },
                ]
                return setting
            } else {
                let badCntData = badCnt.map((i: any) => i.or_bad_cnt)
                let badRateData = badCnt.map((i: any) => i.or_bad_rate)
                let setting = [
                    { name: '불량수량', type: 'column', data: badCntData },
                    { name: '불량률', type: 'line', data: badRateData }
                ]
                return setting
            }

        }
    }

    const badCntDateFormat = () => {
        if (!!badCnt.length == true) {
            if (badCnt.length == 0) {
                const dateArr = new Array()

                const currentTime = moment();
                for (let i = 0; i < 31; i++) {
                    const timeIn31Days = currentTime.clone().subtract(i, 'days');
                    dateArr.push(timeIn31Days.format('YYYY-MM-DD 00:00:00'))
                }

                return dateArr.reverse()
            } else {
                let setting = badCnt.map((i: any) => i.createdAt)
                return setting
            }
        }
    }

    const badRate = (arr: any) => {
        let good = arr[0]
        let bad = arr[1]

        if (bad == 0 || good == 0) {
            let setting = [100, 0]
            return setting

        } else if (bad !== 0 && good !== 0) {
            let rate = Math.round(bad / good * 1000) / 10

            let setting = [100 - rate, rate]
            return setting
        }
    }

    const badRateData = (index: number) => {
        if (!!badCnt.length == true) {
            if (badCnt.length == 0) {
                let setting = [0, 0]

                return setting
            } else {
                if (index == 0) {
                    let yesterday = moment().clone().subtract(1, 'days')

                    var todayObject = badCnt.find((item: any) => {
                        const itemDate = moment(item.createdAt, 'YYYY-MM-DD HH:mm:ss');
                        return yesterday.isSame(itemDate, 'day');
                    });

                    let totalOrBadCnt = 0;
                    let totalOrAutoCnt = 0;

                    [todayObject].forEach((entry: any) => {
                        totalOrBadCnt += entry.or_bad_cnt;
                        totalOrAutoCnt += entry.or_auto_cnt;
                    });

                    let setting: any = [totalOrAutoCnt, totalOrBadCnt]

                    setting = badRate(setting)

                    return setting

                } else if (index == 1) {
                    const isInDateRange = (dateString: any) => {
                        const currentDate = moment();
                        const targetDate = moment(dateString);

                        // Calculate the date one week ago
                        const oneWeekAgo = moment().subtract(7, 'days');

                        // Check if the target date is within the range
                        return targetDate.isBetween(oneWeekAgo, currentDate, null, '[]');
                    };

                    const todayObject = badCnt.filter((item: any) => isInDateRange(item.createdAt));

                    let totalOrBadCnt = 0;
                    let totalOrAutoCnt = 0;

                    todayObject.forEach((entry: any) => {
                        totalOrBadCnt += entry.or_bad_cnt;
                        totalOrAutoCnt += entry.or_auto_cnt;
                    });


                    let setting: any = [totalOrAutoCnt, totalOrBadCnt]

                    setting = badRate(setting)

                    return setting

                } else if (index == 2) {
                    const isInDateRange = (dateString: any) => {
                        const currentDate = moment();
                        const targetDate = moment(dateString);

                        // Calculate the date one week ago
                        const oneWeekAgo = moment().clone().startOf('month')

                        // Check if the target date is within the range
                        return targetDate.isBetween(oneWeekAgo, currentDate, null, '[]');
                    };

                    const todayObject = badCnt.filter((item: any) => isInDateRange(item.createdAt));

                    let totalOrBadCnt = 0;
                    let totalOrAutoCnt = 0;

                    todayObject.forEach((entry: any) => {
                        totalOrBadCnt += entry.or_bad_cnt;
                        totalOrAutoCnt += entry.or_auto_cnt;
                    });

                    let setting: any = [totalOrAutoCnt, totalOrBadCnt]

                    setting = badRate(setting)

                    return setting
                }
            }

        }
    }



    return (
        <>
            <Helmet>
                <title> 로봇관제시스템</title>
            </Helmet>

            <Typography
                variant="h5"
                gutterBottom
                sx={{ padding: '12px 0px 12px 24px', backgroundColor: "#efefef" }} >
                로봇관제시스템
            </Typography>
            <BrowserView>
                <Box sx={{ padding: '0px 16px 0px 16px', backgroundColor: "#efefef" }}>
                    <Grid container columns={20} spacing={1.5} >
                        <Grid item xs={10}>
                            <Grid container columns={10} spacing={1.5}  >
                                <Grid item xs={10}>
                                    <Card sx={{ width: '100%', height: '60vh' }}>
                                        <CardHeader
                                            title="직교로봇1"
                                            action={
                                                <Button size="small" color="primary" variant="outlined" onClick={() => showTotal(0)}>
                                                    <Iconify icon="pixelarticons:chart" />
                                                    전체
                                                </Button>
                                            }
                                        />
                                        <CardContent sx={{ height: '100%' }}>
                                            <RobotModel count={props.id} data={robotMove} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={10}>
                                    <Grid container columns={10} spacing={1.5} >
                                        <Grid item xs={2.5}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="취출횟수" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    <span style={{ fontSize: '27px' }}>{selectOutCnt() || 0}</span>
                                                    <span>/회</span>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={2.5}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="생산수량" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    <span style={{ fontSize: '27px' }}>{selectProductionCnt() || 0}</span>
                                                    <span>/EA</span>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={2.5}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="작업시간" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    {selectOrderTime() || "00시 00분"}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={2.5}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="작업여부" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    {selectOrderState() || "작업없음"}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    </Grid>
                                </Grid>
                                <Grid item xs={10}>
                                    <Card sx={{ width: '100%', height: '40vh' }}>
                                        <CardHeader
                                            title="작업지시목록"
                                        />
                                        <CardContent sx={{ height: '100%' }}>
                                            {!!orderList.length == true &&
                                                <DataGrid
                                                    getRowId={(row) => row.or_idx}
                                                    rows={orderList}
                                                    columns={columns}
                                                    rowHeight={30}
                                                    headerHeight={30}
                                                    disableColumnMenu
                                                    disableSelectionOnClick={true}
                                                />
                                            }
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid item xs={10}>
                            <Grid container columns={10} spacing={1.5} >
                                <Grid item xs={7}>
                                    <Card sx={{ width: '100%', height: '28vh' }}>
                                        <CardHeader title="시간당 생산량 그래프" />
                                        <CardContent sx={{ height: '90%' }}  >
                                            <BarChart chartData={hourlyCntDataFormat()} chartTime={hourlyCntDateFormat()} chartTitle={""} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={3}>
                                    <Card sx={{ width: '100%', height: '100%' }}>
                                        <CardHeader title="시간당 평균 생산량" />
                                        <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', margin: '0 auto' }}>
                                            <span style={{ fontSize: '27px' }}>{hourlyCntAvg() || 0}</span>
                                            <span>/EA</span>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={7}>
                                    <Card sx={{ width: '100%', height: '28vh' }}>
                                        <CardHeader title="주간 생산량 그래프" />
                                        <CardContent sx={{ height: '90%' }} >
                                            <BarChart chartData={dailyCntDataFormat()} chartTime={dailyCntDateFormat()} chartTitle={""} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={3}>
                                    <Card sx={{ width: '100%', height: '100%' }}>
                                        <CardHeader title="오늘 평균 생산량" />
                                        <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', margin: '0 auto' }}>
                                            <span style={{ fontSize: '27px' }}>{dailyCntAvg() || 0}</span>
                                            <span>/EA</span>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={10}>
                                    <Card sx={{ width: '100%', height: '28vh' }}>
                                        <CardHeader title="일별 불량수량 그래프" />
                                        <CardContent sx={{ height: '90%' }} >
                                            <MixChart chartData={badCntDataFormat()} chartTime={badCntDateFormat()} chartTitle={""} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={3.33}>
                                    <Card sx={{ width: '100%', height: '28.5vh' }}>
                                        <CardHeader title="어제 불량률" />
                                        <CardContent sx={{ height: '90%' }} >
                                            <PieChart chartData={badRateData(0)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={3.33}>
                                    <Card sx={{ width: '100%', height: '28.5vh' }}>
                                        <CardHeader title="주간 불량률" />
                                        <CardContent sx={{ height: '90%' }} >
                                            <PieChart chartData={badRateData(1)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={3.34}>
                                    <Card sx={{ width: '100%', height: '28.5vh' }}>
                                        <CardHeader title="월간 불량률" />
                                        <CardContent sx={{ height: '90%' }} >
                                            <PieChart chartData={badRateData(2)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                </Box>
            </BrowserView>

            <MobileView>
                <Box sx={{ padding: '0px 16px 0px 16px', backgroundColor: "#efefef" }}>
                    <Grid container columns={20} spacing={1.5} >
                        <Grid item xs={20}>
                            <Grid container columns={20} spacing={1.5}  >
                                <Grid item xs={20}>
                                    <Card sx={{ width: '100%', height: '60vh' }}>
                                        <CardHeader
                                            title="직교로봇1"
                                            action={
                                                <Button size="small" color="primary" variant="outlined" onClick={() => showTotal(0)}>
                                                    <Iconify icon="pixelarticons:chart" />
                                                    전체
                                                </Button>
                                            }
                                        />
                                        <CardContent sx={{ height: '100%' }}>
                                            <RobotModel count={props.id} data={robotMove} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={20}>
                                    <Grid container columns={20} spacing={1.5} >
                                        <Grid item xs={10}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="취출횟수" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    <span style={{ fontSize: '27px' }}>{selectOutCnt() || 0}</span>
                                                    <span>/회</span>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={10}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="생산수량" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    <span style={{ fontSize: '27px' }}>{selectProductionCnt() || 0}</span>
                                                    <span>/EA</span>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    </Grid>
                                </Grid>
                                <Grid item xs={20}>
                                    <Grid container columns={20} spacing={1.5} >

                                        <Grid item xs={10}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="작업시간" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    {selectOrderTime() || "00시 00분"}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={10}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="작업여부" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    {selectOrderState() || "작업없음"}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    </Grid>
                                </Grid>
                                <Grid item xs={20}>
                                    <Card sx={{ width: '100%', height: '40vh' }}>
                                        <CardHeader
                                            title="작업지시목록"
                                        />
                                        <CardContent sx={{ height: '100%' }}>
                                            {!!orderList.length == true &&
                                                <DataGrid
                                                    getRowId={(row) => row.or_idx}
                                                    rows={orderList}
                                                    columns={columns}
                                                    rowHeight={30}
                                                    headerHeight={30}
                                                    disableColumnMenu
                                                    disableSelectionOnClick={true}
                                                />
                                            }
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '35vh' }}>
                                <CardHeader title="시간당 생산량 그래프" />
                                <CardContent sx={{ height: '90%' }}  >
                                    <BarChart chartData={hourlyCntDataFormat()} chartTime={hourlyCntDateFormat()} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '100%' }}>
                                <CardHeader title="시간당 평균 생산량" />
                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', margin: '0 auto' }}>
                                    <span style={{ fontSize: '27px' }}>{hourlyCntAvg() || 0}</span>
                                    <span>/EA</span>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '35vh' }}>
                                <CardHeader title="주간 생산량 그래프" />
                                <CardContent sx={{ height: '90%' }} >
                                    <BarChart chartData={dailyCntDataFormat()} chartTime={dailyCntDateFormat()} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '100%' }}>
                                <CardHeader title="오늘 평균 생산량" />
                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', margin: '0 auto' }}>
                                    <span style={{ fontSize: '27px' }}>{dailyCntAvg() || 0}</span>
                                    <span>/EA</span>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '35vh' }}>
                                <CardHeader title="일별 불량수량 그래프" />
                                <CardContent sx={{ height: '90%' }} >
                                    <MixChart chartData={badCntDataFormat()} chartTime={badCntDateFormat()} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '35vh' }}>
                                <CardHeader title="어제 불량률" />
                                <CardContent sx={{ height: '90%' }} >
                                    <PieChart chartData={badRateData(0)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '35vh' }}>
                                <CardHeader title="주간 불량률" />
                                <CardContent sx={{ height: '90%' }} >
                                    <PieChart chartData={badRateData(1)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '35vh' }}>
                                <CardHeader title="월간 불량률" />
                                <CardContent sx={{ height: '90%' }} >
                                    <PieChart chartData={badRateData(2)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Box>
            </MobileView>
        </>
    );
}

const columns: GridColDef[] = [
    { field: 'or_name', headerName: '작업지시명', width: 170, align: 'center', headerAlign: 'center' },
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
    { field: 'or_start_time', headerName: '작업시작시간', width: 160, align: 'center', headerAlign: 'center' },
    { field: 'or_end_time', headerName: '작업종료시간', width: 160, align: 'center', headerAlign: 'center' },
    { field: 'or_worker', headerName: '작업자', width: 100, align: 'center', headerAlign: 'center' },
    { field: 'or_note', headerName: '비고', width: 300, align: 'center', headerAlign: 'center' },
];