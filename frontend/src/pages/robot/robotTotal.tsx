import { BrowserView, MobileView } from 'react-device-detect'
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
// mui ----------------------------------------------------------------------
import { Box, Button, Grid, Typography, Chip, Card, CardContent, CardHeader } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { useTheme } from '@mui/material/styles'
import Iconify from '../../components/iconify'
// component 
import BarChart from './chart/barChart'
import PieChart from './chart/pieChart'
import MixChart from './chart/mixChart2'
import RobotModel from './robotModel'

import moment from 'moment';



export default function PageOne(props: any) {
    const theme = useTheme()
    const [faList, setFaList] = useState([])  //설비리스트
    const [robotMode, setRobotMode] = useState([])  //로봇작동모드
    const [orderList, setOrderList] = useState([])  //작업지시서리스트
    const [robotOutCnt, setRobotOutCnt] = useState([])  //로봇취출횟수
    const [robotProductionCnt, setRobotProductionCnt] = useState([])  //로봇생산수량
    const [hourlyCnt, setHourlyCnt] = useState<any>([])  //시간당 생산량(24시)
    const [dailyCnt, setDailyCnt] = useState<any>([]) //일별 생산량(7일)
    const [badCnt, setBadCnt] = useState<any>([]) //불량수량(작업지시서 기준)
    const [robotMove, setRobotMove] = useState([]); // 로봇 움직임

    useEffect(() => {
        setFaList(props.faList)
    }, [props.faList])

    useEffect(() => {
        let data = props.todayData
        if (data.length > 0) {
            setRobotMode(data[0]?.robotMode)
            setOrderList(data[0]?.orderList)
            setRobotOutCnt(data[0]?.robotOutCount)
            setRobotProductionCnt(data[0]?.robotProductionCount)
        }
    }, [props.todayData])

    useEffect(() => {
        let data = props.chartData
        if (data.length > 0) {

            setHourlyCnt(data[0]?.hourlyCount)
            setDailyCnt(data[0]?.dailyCount)
            setBadCnt(data[0]?.badCount)
        }
    }, [props.chartData])

    useEffect(() => {
        if (props.robotMove.length > 0) {
            setRobotMove(props.robotMove)
        }
    }, [props.robotMove])

    const selectMode = (idx: any) => {
        if (!!robotMode.length == true) {
            let mode: any = robotMode.filter((i: any) => i.fa_idx == idx)

            switch (mode[0].sn_data) {
                case '19': return <span style={{ fontSize: '24px', fontWeight: 600, color: theme.palette.warning.main }}>원점복귀</span>
                case '28': return <span style={{ fontSize: '24px', fontWeight: 600, color: theme.palette.success.main }}>수동조작</span>
                case '1': return <span style={{ fontSize: '24px', fontWeight: 600, color: theme.palette.primary.main }}>자동운행</span>
                default: return <span style={{ fontSize: '24px', fontWeight: 600, color: theme.palette.grey[600] }}>테스트</span>
            }
        }
    }

    const selectOutCnt = (idx: any) => {
        if (!!robotOutCnt.length == true) {
            let outCnt: any = robotOutCnt.filter((i: any) => i.fa_idx == idx)

            if (outCnt.length == 0) {
                return 0
            } else {
                return outCnt[0].data
            }
        }
    }

    const selectOrderState = (idx: any) => {
        if (!!orderList.length == true) {
            let state: any = orderList.filter((i: any) => i.fa_idx == idx)

            if (state.length == 0) {
                return <span style={{ fontSize: '21px', fontWeight: 600, color: theme.palette.grey[600] }}>작업없음</span>
            } else {
                let startFilter: any = state.filter((i: any) => i.or_state == 1)

                if (startFilter.length > 0) {
                    return <span style={{ fontSize: '21px', fontWeight: 600, color: theme.palette.primary.main }}>작업중</span>
                } else {
                    return <span style={{ fontSize: '21px', fontWeight: 600, color: theme.palette.warning.main }}>미진행</span>
                }
            }
        }
    }

    const selectOrderTime = (idx: any) => {
        if (!!orderList.length == true) {
            let state: any = orderList.filter((i: any) => i.fa_idx == idx)

            if (state.length == 0) {
                return <span style={{ fontSize: '21px', fontWeight: 600 }}>00시 00분</span>
            } else {
                let startFilter: any = state.filter((i: any) => i.or_state == 1)

                if (startFilter.length > 0) {
                    let duration = moment.duration(moment().diff(moment(startFilter[0].or_start_time)))

                    return <span style={{ fontSize: '21px', fontWeight: 600 }}>{duration.hours()}시 {duration.minutes()}분</span>

                } else {
                    return <span style={{ fontSize: '21px', fontWeight: 600 }}>00시 00분</span>
                }
            }
        }
    }

    const selectProductionCnt = (idx: any) => {
        if (!!robotProductionCnt.length == true) {
            let productionCnt: any = robotProductionCnt.filter((i: any) => i.fa_idx == idx)

            if (productionCnt.length == 0) {
                return 0
            } else {
                return productionCnt[0].data
            }
        }
    }

    const showDetail = (idx: any) => {
        props.setId(idx)
    }

    const hourlyCntDataFormat = () => {
        if (!!hourlyCnt.length == true) {

            if (hourlyCnt.length == 0) {
                let setting = faList.map((i: any) => ({ name: i.fa_name + " 생산수량", data: new Array(24).fill(0) }))

                return setting

            } else {
                let setting = faList.map((i: any) => ({ name: i.fa_name + " 생산수량", data: hourlyCnt.filter((item: any) => item.fa_idx == i.fa_idx).map((j: any) => j.data) }))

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
                let setting: any = hourlyCnt.map((i: any) => i.createdAt)
                setting = Array.from(new Set(setting))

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

                const groupedData = filter.reduce((acc: any, item: any) => {
                    const date = moment(item.createdAt).format('YYYY-MM-DD HH:00:00');

                    acc[date] = acc[date] || { "createdAt": date, "data": 0 };
                    acc[date].data += item.data;

                    return acc;
                }, {});

                let setting = Math.round(Object.values(groupedData).map((i: any) => Number(i.data)).reduce((acc: any, current: any) => acc + current, 0) / Object.values(groupedData).length)

                return setting
            }

        }
    }

    const dailyCntDataFormat = () => {
        if (!!dailyCnt.length == true) {
            if (dailyCnt.length == 0) {
                // let setting = [{ name: '생산수량', data: new Array(7).fill(0) }]
                let setting = faList.map((i: any) => ({ name: i.fa_name + " 생산수량", data: new Array(7).fill(0) }))

                return setting

            } else {
                let setting = faList.map((i: any) => ({ name: i.fa_name + " 생산수량", data: dailyCnt.filter((item: any) => item.fa_idx == i.fa_idx).map((j: any) => j.data) }))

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
                setting = Array.from(new Set(setting))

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
                let filter = dailyCnt.filter((i: any) => moment(i.createdAt).format('YYYY-MM-DD') == today && Number(i.data) !== 0)

                const groupedData = filter.reduce((acc: any, item: any) => {
                    const date = moment(item.createdAt).format('YYYY-MM-DD');

                    acc[date] = acc[date] || { "createdAt": date, "data": 0 };
                    acc[date].data += item.data;

                    return acc;
                }, {});


                let setting = Math.round(Object.values(groupedData).map((i: any) => Number(i.data)).reduce((acc: any, current: any) => acc + current, 0) / 2)

                return setting
            }

        }
    }

    const badCntDataFormat = () => {
        if (!!badCnt.length == true) {
            if (badCnt.length == 0) {

                let cntSetting = faList.map((i: any) => ({ name: i.fa_name + " 불량수량", data: new Array(31).fill(0) }))
                let rateSetting = faList.map((i: any) => ({ name: i.fa_name + " 불량률", data: new Array(31).fill(0) }))

                cntSetting = cntSetting.concat(rateSetting)

                return cntSetting

            } else {

                let cntSetting = faList.map((i: any) => ({ name: i.fa_name + " 불량수량", type: 'column', data: badCnt.filter((item: any) => item.fa_idx == i.fa_idx).map((j: any) => j.or_bad_cnt) }))
                let rateSetting = faList.map((i: any) => ({ name: i.fa_name + " 불량률", type: 'line', data: badCnt.filter((item: any) => item.fa_idx == i.fa_idx).map((j: any) => j.or_bad_rate) }))

                cntSetting = cntSetting.concat(rateSetting)

                return cntSetting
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
                setting = Array.from(new Set(setting))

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
                        const oneWeekAgo = moment().subtract(7, 'days');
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
                        const oneWeekAgo = moment().clone().startOf('month')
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
                    <Grid container columns={20} spacing={1.5}>
                        {
                            faList.length > 0 && faList.map((i: any) =>
                                <Grid key={i.fa_idx} item xs={6.67}>
                                    <Card sx={{ width: '100%', height: '55vh' }}>
                                        <CardHeader
                                            title={i.fa_name}
                                            action={
                                                <Button key={"btn" + i.fa_idx} size="small" color="primary" variant="outlined" onClick={() => showDetail(i.fa_idx)}>
                                                    <Iconify icon="pixelarticons:chart" />
                                                    상세
                                                </Button>
                                            }
                                        />
                                        <CardContent sx={{ height: '100%' }}>
                                            <RobotModel count={i.fa_idx} data={robotMove} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                            )
                        }
                        {
                            faList.length > 0 && faList.map((i: any) =>
                                <Grid key={i.fa_idx} item xs={6.67}>
                                    <Grid container columns={10} spacing={1.5}>
                                        <Grid item xs={2.5}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="취출횟수" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    <span style={{ fontSize: '27px' }}>{selectOutCnt(i.fa_idx) || 0}</span>
                                                    <span>/회</span>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={2.5}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="생산수량" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    <span style={{ fontSize: '27px' }}>{selectProductionCnt(i.fa_idx) || 0}</span>
                                                    <span>/EA</span>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={2.5}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="작업시간" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    {selectOrderTime(i.fa_idx) || "00시 00분"}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={2.5}>
                                            <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                <CardHeader title="작업여부" />
                                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                    {selectOrderState(i.fa_idx) || "작업없음"}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    </Grid>
                                </Grid>
                            )
                        }

                        <Grid item xs={7.5}>
                            <Card sx={{ width: '100%', height: '28vh' }}>
                                <CardHeader title="시간당 생산량 그래프" />
                                <CardContent sx={{ height: '90%' }}  >
                                    <BarChart chartData={hourlyCntDataFormat()} chartTime={hourlyCntDateFormat()} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={2.5}>
                            <Card sx={{ width: '100%', height: '100%' }}>
                                <CardHeader title="시간당 평균 생산량" />
                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', margin: '0 auto' }}>
                                    <span style={{ fontSize: '27px' }}>{hourlyCntAvg() || 0}</span>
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
                        <Grid item xs={7.5}>
                            <Card sx={{ width: '100%', height: '28vh' }}>
                                <CardHeader title="일별 생산량 그래프" />
                                <CardContent sx={{ height: '90%' }} >
                                    <BarChart chartData={dailyCntDataFormat()} chartTime={dailyCntDateFormat()} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={2.5}>
                            <Card sx={{ width: '100%', height: '100%' }}>
                                <CardHeader title="오늘 평균 생산량" />
                                <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', margin: '0 auto' }}>
                                    <span style={{ fontSize: '27px' }}>{dailyCntAvg() || 0}</span>
                                    <span>/EA</span>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={3.33}>
                            <Card sx={{ width: '100%', height: '28vh' }}>
                                <CardHeader title="어제 불량률" />
                                <CardContent sx={{ height: '90%' }} >
                                    <PieChart chartData={badRateData(0)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={3.33}>
                            <Card sx={{ width: '100%', height: '28vh' }}>
                                <CardHeader title="주간 불량률" />
                                <CardContent sx={{ height: '90%' }} >
                                    <PieChart chartData={badRateData(1)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={3.34}>
                            <Card sx={{ width: '100%', height: '28vh' }}>
                                <CardHeader title="월간 불량률" />
                                <CardContent sx={{ height: '90%' }} >
                                    <PieChart chartData={badRateData(2)} chartLabel={['양품률', '불량률']} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20} sx={{ height: '100%' }} >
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
                </Box>
            </BrowserView>

            <MobileView>
                <Box sx={{ padding: '0px 16px 0px 16px', backgroundColor: "#efefef" }}>
                    <Grid container columns={20} spacing={1.5}>
                        {
                            faList.length > 0 && faList.map((i: any) =>
                                <>
                                    <Grid key={"g1" + i.fa_idx} item xs={20}>
                                        <Card sx={{ width: '100%', height: '55vh' }}>
                                            <CardHeader
                                                title={i.fa_name}
                                                action={
                                                    <Button size="small" color="primary" variant="outlined" onClick={() => showDetail(i.fa_idx)}>
                                                        <Iconify icon="pixelarticons:chart" />
                                                        상세
                                                    </Button>
                                                }
                                            />
                                            <CardContent sx={{ height: '100%' }}>
                                                <RobotModel count={i.fa_idx} data={robotMove} />
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                    <Grid key={"g2" + i.fa_idx} item xs={20}>
                                        <Grid container columns={20} spacing={1.5}>
                                            <Grid item xs={10}>
                                                <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                    <CardHeader title="취출횟수" />
                                                    <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                        <span style={{ fontSize: '27px' }}>{selectOutCnt(i.fa_idx) || 0}</span>
                                                        <span>/회</span>
                                                    </CardContent>
                                                </Card>
                                            </Grid>
                                            <Grid item xs={10}>
                                                <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                    <CardHeader title="생산수량" />
                                                    <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                        <span style={{ fontSize: '27px' }}>{selectProductionCnt(i.fa_idx) || 0}</span>
                                                        <span>/EA</span>
                                                    </CardContent>
                                                </Card>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                    <Grid key={"g3" + i.fa_idx} item xs={20}>
                                        <Grid container columns={20} spacing={1.5}>
                                            <Grid item xs={10}>
                                                <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                    <CardHeader title="작업시간" />
                                                    <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                        {selectOrderTime(i.fa_idx) || "00시 00분"}
                                                    </CardContent>
                                                </Card>
                                            </Grid>
                                            <Grid item xs={10}>
                                                <Card sx={{ width: '100%', height: '12vh', minHeight: '120px' }}>
                                                    <CardHeader title="작업여부" />
                                                    <CardContent sx={{ width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto', height: '100%' }}>
                                                        {selectOrderState(i.fa_idx) || "작업없음"}
                                                    </CardContent>
                                                </Card>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                </>
                            )
                        }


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
                                <CardHeader title="일별 불량수량 그래프" />
                                <CardContent sx={{ height: '90%' }} >
                                    <MixChart chartData={badCntDataFormat()} chartTime={badCntDateFormat()} chartTitle={""} />
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={20}>
                            <Card sx={{ width: '100%', height: '35vh' }}>
                                <CardHeader title="일별 생산량 그래프" />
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
                        <Grid item xs={20} sx={{ height: '100%' }} >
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
                                            hideFooterPagination
                                            hideFooterSelectedRowCount
                                            hideFooter
                                        />
                                    }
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