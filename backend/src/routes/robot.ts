import express, { Request, Response } from 'express';
import handleResponse from '../../handler/response'
import { pool } from '../../config/DB'
import moment from 'moment';
import mqtt from 'mqtt'
const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        let query = "select distinct tml.fa_idx, tfi.fa_name from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx;"
        let [result] = await conn.query(query)

        handleResponse(req, res, result)
        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
})

// 실시간 데이터 확인(오늘치)
router.post('/', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    let data = req.body
    let dataArr: any = new Array(1).fill({})

    try {
        let timeIn31Days = moment().clone().subtract(30, 'days').format('YYYY-MM-DD')

        // 작업지시서 조회
        let query = "select tol.or_idx, tol.or_name, tol.or_code, tol.or_writer, tol.or_write_time, tt.fa_idx, tt.fa_name, tol.or_state, til.it_idx, til.it_code, til.it_name, til.it_standard, til.it_unit, "
            + "til.it_times, tol.or_cnt, tol.or_start_time, tol.or_end_time, tol.or_worker, tol.or_good_cnt, tol.or_bad_cnt, tol.or_note, or_em_start_time, or_em_end_time, or_auto_cnt "
            + "from tb_order_list tol "
            + "left join (select distinct tfi.fa_idx, tfi.fa_name  from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx) tt on tol.fa_idx = tt.fa_idx "
            + "left join tb_item_list til on tol.it_idx = til.it_idx "
            // + "where tol.or_write_time >= ? " // 시간설정
            + "order by tol.or_write_time desc "
            + "limit 20";
        let params = [timeIn31Days]
        let [orderList]: any = await conn.query(query, params)
        dataArr[0].orderList = orderList

        // 작동모드 조회
        query = "select tml.mt_idx, tfi.fa_idx, tsi.sn_idx, trtl.sn_data, trtl.updatedAt "
            + "from tb_real_time_list trtl, tb_matching_list tml, tb_facility_info tfi, tb_sensor_info tsi "
            + "where trtl.mt_idx = tml.mt_idx and tml.fa_idx = tfi.fa_idx and tml.sn_idx = tsi.sn_idx and tsi.sn_name = '작동모드';"

        let [robotMode]: any = await conn.query(query)
        dataArr[0].robotMode = robotMode

        let outCntArr = new Array() // 취출횟수 조회
        let productionCntArr = new Array() // 생산수량 조회

        for (let id = 0; id < data.length; id++) {
            let query = "select tol.or_idx, tol.or_name, tol.or_code, tol.or_writer, tol.or_write_time, tt.fa_idx, tt.fa_name, tol.or_state, til.it_idx, til.it_code, til.it_name, til.it_standard, til.it_unit, "
                + "til.it_times, tol.or_cnt, tol.or_auto_cnt, tol.or_start_time, tol.or_end_time, tol.or_worker, tol.or_good_cnt, tol.or_bad_cnt, tol.or_note, or_em_start_time, or_em_end_time, or_auto_cnt  "
                + "from tb_order_list tol "
                + "left join (select distinct tfi.fa_idx, tfi.fa_name  from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx ) tt on tol.fa_idx = tt.fa_idx "
                + "left join tb_item_list til on tol.it_idx = til.it_idx "
                + "where tol.or_state =1 and tt.fa_idx = ?"

            params = [data[id].fa_idx]

            let [orderListData]: any = await conn.query(query, params)

            let outCount = 0
            let productionCount = 0

            if (orderListData.length == 0) {
                outCount = outCount + 0
                productionCount = productionCount + 0
            } else {
                for (let i = 0; i < orderListData.length; i++) {
                    if (orderListData[i].or_start_time == null && orderListData[i].or_end_time == null) {
                        outCount = outCount + 0
                        productionCount = productionCount + 0
                    } else {
                        let query = "select tt.fa_idx, min(cast(tt.sn_data as unsigned)) as min_value, tt.createdAt "
                            + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                            + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                            + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt;"

                        if (orderListData[i].or_start_time !== null && orderListData[i].or_end_time == null) {
                            params = [orderListData[i].or_start_time, moment().format('YYYY-MM-DD HH:mm:ss'), data[id].fa_idx]
                        }
                        //  작업종료일 경우
                        else if (orderListData[i].or_start_time !== null && orderListData[i].or_end_time !== null) {
                            params = [orderListData[i].or_start_time, orderListData[i].or_end_time, data[id].fa_idx]
                        }

                        let [productionMinData]: any = await conn.query(query, params)

                        query = "select tt.fa_idx, cast(tt.sn_data as unsigned) as max_value, tt.createdAt "
                            + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                            + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                            + "and tml.fa_idx = ? and tsi.sn_name = '생산수량'  ) tt "
                            + "order by tt.createdAt desc limit 1; "

                        let [productionMaxData]: any = await conn.query(query, params)

                        if (productionMinData.length == 0 || productionMaxData.length == 0) {

                            outCount = outCount + 0
                            productionCount = productionCount + 0

                        } else {
                            let min_data = Number(productionMinData[0].min_value)
                            let max_data = Number(productionMaxData[0].max_value)

                            if (min_data > max_data) {
                                productionCount = productionCount + (max_data * Number(orderListData[i].it_times))
                                outCount = outCount + max_data
                            } else if (min_data <= max_data) {
                                productionCount = productionCount + ((max_data - min_data) * Number(orderListData[i].it_times))
                                outCount = outCount + max_data - min_data
                            }
                        }
                    }
                }
            }

            let outCountSetting = { fa_idx: data[id].fa_idx, data: outCount }
            outCntArr.push(outCountSetting)

            let productionCountSetting = { fa_idx: data[id].fa_idx, data: productionCount }
            productionCntArr.push(productionCountSetting)
        }

        dataArr[0].robotOutCount = outCntArr
        dataArr[0].robotProductionCount = productionCntArr

        handleResponse(req, res, dataArr)
        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
})

// 차트데이터
router.post('/chart', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    let data = req.body

    try {
        let dataArr: any = new Array(1).fill({}) // 데이터 통합
        let hourArr: any = new Array() // 24시간
        let dayArr: any = new Array() // 일주일
        let monthArr: any = new Array()

        const currentTime = moment() //현재시간

        // 24시간 hourArr에 담기
        for (let i = 0; i < 24; i++) {
            const timeIn24Hours = currentTime.clone().subtract(i, 'hours');
            hourArr.push(timeIn24Hours.format('YYYY-MM-DD HH:00:00'))
        }
        hourArr = hourArr.reverse()

        // 7일 dayArr에 담기
        for (let i = 0; i < 7; i++) {
            const timeIn7Days = currentTime.clone().subtract(i, 'days');
            dayArr.push(timeIn7Days.format('YYYY-MM-DD 00:00:00'))
        }
        dayArr = dayArr.reverse()

        // 31일 monthArr에 담기
        for (let i = 0; i < 31; i++) {
            const timeIn31Days = currentTime.clone().subtract(i, 'days');
            monthArr.push(timeIn31Days.format('YYYY-MM-DD 00:00:00'))
        }
        monthArr = monthArr.reverse()

        let hourlyArr: any = new Array()

        for (let id = 0; id < data.length; id++) {
            let query = "select distinct tol.or_idx, tol.or_name, tol.or_code, tol.or_writer, tol.or_write_time, tt.fa_idx, tt.fa_name, tol.or_state, til.it_idx, til.it_code, til.it_name, til.it_standard, til.it_unit, "
                + "til.it_times, tol.or_cnt, tol.or_auto_cnt, tol.or_start_time, tol.or_end_time, tol.or_worker, tol.or_good_cnt, tol.or_bad_cnt, tol.or_note, or_em_start_time, or_em_end_time, or_auto_cnt  "
                + "from tb_order_list tol "
                + "left join (select distinct tfi.fa_idx, tfi.fa_name  from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx ) tt on tol.fa_idx = tt.fa_idx "
                + "left join tb_item_list til on tol.it_idx = til.it_idx "
                + "where tol.or_start_time >= ? and tt.fa_idx = ? ;"

            var params = [moment().clone().subtract(1, 'day').format('YYYY-MM-DD 00:00:00'), data[id].fa_idx]

            let [orderListData]: any = await conn.query(query, params)

            for (let i = 0; i < hourArr.length; i++) {
                let count = 0

                if (orderListData.length == 0) {
                    var setting: any = { fa_idx: data[id].fa_idx, data: 0, createdAt: hourArr[i] }
                } else {
                    for (let j = 0; j < orderListData.length; j++) {
                        if (orderListData[j].or_start_time == null && orderListData[j].or_end_time == null) {
                            var setting: any = { fa_idx: data[id].fa_idx, data: 0, createdAt: hourArr[i] }
                        } else {
                            if (orderListData[j].or_start_time !== null && orderListData[j].or_end_time == null) {

                                let query = "select tt.fa_idx, min(cast(tt.sn_data as unsigned)) as min_value, tt.createdAt "
                                    + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                    + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                    + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt;"

                                if (i == hourArr.length - 1) {
                                    if (moment(orderListData[j].or_start_time).isSame(hourArr[i], 'hour')) {
                                        var params = [orderListData[j].or_start_time, moment().format('YYYY-MM-DD HH:mm:ss'), data[id].fa_idx]
                                    } else {
                                        var params = [hourArr[i], moment().format('YYYY-MM-DD HH:mm:ss'), data[id].fa_idx]
                                    }
                                } else {
                                    // if (moment(orderListData[j].or_start_time).isSame(hourArr[i], 'hour')) {
                                    //     var params = [orderListData[j].or_start_time, hourArr[i + 1], data[id].fa_idx]
                                    // } else {
                                    //     var params = [hourArr[i], hourArr[i + 1], data[id].fa_idx]
                                    // }

                                    var params = [hourArr[i], hourArr[i + 1], data[id].fa_idx]
                                }

                                let [hourlyMinData]: any = await conn.query(query, params)

                                query = "select tt.fa_idx, cast(tt.sn_data as unsigned) as max_value, tt.createdAt "
                                    + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                    + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                    + "and tml.fa_idx = ? and tsi.sn_name = '생산수량'  ) tt "
                                    + "order by tt.createdAt desc limit 1; "

                                let [hourlyMaxData]: any = await conn.query(query, params)

                                if (hourlyMinData.length == 0 && hourlyMaxData.length == 0 || hourlyMinData[0].min_value == null) {
                                    count = 0
                                } else {
                                    let min_data = Number(hourlyMinData[0].min_value)
                                    let max_data = Number(hourlyMaxData[0].max_value)

                                    if (min_data > max_data) {
                                        count = (max_data * Number(orderListData[j].it_times))
                                    } else if (min_data <= max_data) {
                                        count = ((max_data - min_data) * Number(orderListData[j].it_times))
                                    }
                                }

                            } else if (orderListData[j].or_start_time !== null && orderListData[j].or_end_time !== null) {

                                let query = "select tt.fa_idx, min(cast(tt.sn_data as unsigned)) as min_value, tt.createdAt "
                                    + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                    + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                    + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt;"

                                if (i == hourArr.length - 1) {
                                    if (moment(orderListData[j].or_end_time).isSame(hourArr[i], 'hour')) {
                                        var params = [orderListData[j].or_end_time, moment().format('YYYY-MM-DD HH:mm:ss'), data[id].fa_idx]
                                    } else {
                                        var params: any[] = [null, null, null]
                                    }

                                } else {
                                    if (moment(orderListData[j].or_start_time).isSame(hourArr[i], 'hour')) {
                                        var params = [orderListData[j].or_start_time, hourArr[i + 1], data[id].fa_idx]

                                    } else if (moment(orderListData[j].or_end_time).isSame(hourArr[i], 'hour')) {
                                        var params = [hourArr[i], orderListData[j].or_end_time, data[id].fa_idx]
                                    } else {
                                        var params = [hourArr[i], hourArr[i + 1], data[id].fa_idx]
                                    }
                                }


                                let [hourlyMinData]: any = await conn.query(query, params)

                                query = "select tt.fa_idx, cast(tt.sn_data as unsigned) as max_value, tt.createdAt "
                                    + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                    + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                    + "and tml.fa_idx = ? and tsi.sn_name = '생산수량'  ) tt "
                                    + "order by tt.createdAt desc limit 1; "

                                let [hourlyMaxData]: any = await conn.query(query, params)



                                if (hourlyMinData.length == 0 && hourlyMaxData.length == 0 || hourlyMinData[0].min_value == null) {
                                    count = 0
                                } else {
                                    let min_data = Number(hourlyMinData[0].min_value)
                                    let max_data = Number(hourlyMaxData[0].max_value)

                                    if (min_data > max_data) {
                                        count = (max_data * Number(orderListData[j].it_times))
                                    } else if (min_data <= max_data) {
                                        count = ((max_data - min_data) * Number(orderListData[j].it_times))
                                    }
                                }
                            }

                        }
                    }
                }

                let testHourlySetting = { fa_idx: data[id].fa_idx, data: count, createdAt: hourArr[i] }
                hourlyArr.push(testHourlySetting)
            }
        }

        dataArr[0].hourlyCount = hourlyArr

        // 설비별 일별 생산량 데이터(7일) 작업지시서 기준 O
        let dailyArr: any = new Array()

        for (let id = 0; id < data.length; id++) {
            for (let i = 0; i < dayArr.length; i++) {
                let query = "select tol.or_idx, tol.or_name, tol.or_code, tol.or_writer, tol.or_write_time, tt.fa_idx, tt.fa_name, tol.or_state, til.it_idx, til.it_code, til.it_name, til.it_standard, til.it_unit, "
                    + "til.it_times, tol.or_cnt, tol.or_auto_cnt, tol.or_start_time, tol.or_end_time, tol.or_worker, tol.or_good_cnt, tol.or_bad_cnt, tol.or_note, or_em_start_time, or_em_end_time, or_auto_cnt  "
                    + "from tb_order_list tol "
                    + "left join (select distinct tfi.fa_idx, tfi.fa_name  from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx ) tt on tol.fa_idx = tt.fa_idx "
                    + "left join tb_item_list til on tol.it_idx = til.it_idx "
                    + "where tol.or_start_time >= ? and tol.or_start_time < ? and tt.fa_idx = ? ;"

                if (i == dayArr.length - 1) {
                    var params = [dayArr[i], moment().format('YYYY-MM-DD HH:mm:ss'), data[id].fa_idx]
                } else {
                    var params = [dayArr[i], dayArr[i + 1], data[id].fa_idx]
                }

                let [orderListData]: any = await conn.query(query, params)

                let count = 0

                if (orderListData.length == 0) {
                    count = count + 0
                } else {
                    for (let j = 0; j < orderListData.length; j++) {

                        // 미진행일 경우
                        if (orderListData[j].or_start_time == null && orderListData[j].or_end_time == null) {
                            count = count + 0
                        } else {

                            let query = "select tt.fa_idx, min(cast(tt.sn_data as unsigned)) as min_value, tt.createdAt "
                                + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt;"

                            // 진행중일 경우
                            if (orderListData[j].or_start_time !== null && orderListData[j].or_end_time == null) {
                                var params = [orderListData[j].or_start_time, moment().format('YYYY-MM-DD HH:mm:ss'), data[id].fa_idx]
                            }
                            //  작업종료일 경우
                            else if (orderListData[j].or_start_time !== null && orderListData[j].or_end_time !== null) {
                                var params = [orderListData[j].or_start_time, orderListData[j].or_end_time, data[id].fa_idx]
                            }

                            let [dailyMinData]: any = await conn.query(query, params)

                            query = "select tt.fa_idx, cast(tt.sn_data as unsigned) as max_value, tt.createdAt "
                                + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                + "and tml.fa_idx = ? and tsi.sn_name = '생산수량'  ) tt "
                                + "order by tt.createdAt desc limit 1; "

                            let [dailyMaxData]: any = await conn.query(query, params)

                            if (dailyMinData.length == 0 || dailyMaxData.length == 0) {

                                count = count + 0

                            } else {
                                let min_data = Number(dailyMinData[0].min_value)
                                let max_data = Number(dailyMaxData[0].max_value)

                                if (min_data > max_data) {
                                    count = count + (max_data * Number(orderListData[j].it_times))
                                } else if (min_data <= max_data) {
                                    count = count + ((max_data - min_data) * Number(orderListData[j].it_times))
                                }
                            }
                        }
                    }
                }
                let setting = { fa_idx: data[id].fa_idx, data: count, createdAt: dayArr[i] }
                dailyArr.push(setting)
            }
        }
        dataArr[0].dailyCount = dailyArr

        // 설비별 월별 불량률 데이터(31일)
        let monthlyArr: any = new Array()
        for (let id = 0; id < data.length; id++) {
            for (let i = 0; i < monthArr.length; i++) {
                let query = "select tol.or_idx, tol.or_name, tol.or_code, tol.or_writer, tol.or_write_time, tt.fa_idx, tt.fa_name, tol.or_state, til.it_idx, til.it_code, til.it_name, til.it_standard, til.it_unit, "
                    + "til.it_times, tol.or_cnt, tol.or_auto_cnt, tol.or_start_time, tol.or_end_time, tol.or_worker, tol.or_good_cnt, tol.or_bad_cnt, tol.or_note, or_em_start_time, or_em_end_time, or_auto_cnt  "
                    + "from tb_order_list tol "
                    + "left join (select distinct tfi.fa_idx, tfi.fa_name  from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx ) tt on tol.fa_idx = tt.fa_idx "
                    + "left join tb_item_list til on tol.it_idx = til.it_idx "
                    + "where tol.or_start_time >= ? and tol.or_start_time < ? and tt.fa_idx = ? ;"

                if (i == monthArr.length - 1) {
                    var params = [monthArr[i], moment().format('YYYY-MM-DD HH:mm:ss'), data[id].fa_idx]
                } else {
                    var params = [monthArr[i], monthArr[i + 1], data[id].fa_idx]
                }

                let [badListData]: any = await conn.query(query, params)

                let badCount = 0
                let count = 0

                if (badListData.length == 0) {
                    var setting: any = { fa_idx: data[id].fa_idx, or_bad_cnt: 0, or_auto_cnt: 0, or_bad_rate: 0, createdAt: monthArr[i] }
                } else {
                    for (let j = 0; j < badListData.length; j++) {
                        badCount = badListData[j].or_bad_cnt + badCount
                        count = badListData[j].or_cnt + count
                    }
                }

                if (badCount == 0 || count == 0) {
                    var setting: any = { fa_idx: data[id].fa_idx, or_bad_cnt: badCount, or_auto_cnt: count, or_bad_rate: 0, createdAt: monthArr[i] }

                } else {
                    let badRate = Math.round(badCount / count * 1000) / 10
                    var setting: any = { fa_idx: data[id].fa_idx, or_bad_cnt: badCount, or_auto_cnt: count, or_bad_rate: badRate, createdAt: monthArr[i] }
                }

                monthlyArr.push(setting)
            }
        }

        dataArr[0].badCount = monthlyArr

        handleResponse(req, res, dataArr)
        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
})

export default router;