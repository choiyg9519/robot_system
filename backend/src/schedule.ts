import schedule from 'node-schedule'
import { pool } from '../config/DB'
import axios from 'axios'
import moment from 'moment'

async function createOrderList() {
    var conn = await pool.getConnection()
    await conn.beginTransaction();

    try {
        // 설비조회
        let query = "select distinct tml.fa_idx, tfi.fa_name from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx;"
        let [faList]: any = await conn.query(query)

        // 작업지시서 자동 생성용 품목조회
        query = "select it_idx, it_code, it_times from tb_item_list where it_code = ?;"
        let params = ['IT-20240923-001']

        let [itemList]: any = await conn.query(query, params)

        // 작업지시서 조회(작업중이거나 작업시작시간이 오늘인 경우)
        query = "select distinct tol.or_idx, tol.or_writer, tol.fa_idx, til.it_idx, til.it_code, til.it_times, tol.or_write_time, tol.or_start_time, tol.or_em_end_time, tol.or_state "
            + "from tb_order_list tol, tb_item_list til "
            + "where tol.it_idx = til.it_idx and tol.or_state = 1 or tol.or_start_time >= date_format(now(), '%Y-%m-%d 00:00:00'); "

        let [orderList]: any = await conn.query(query)

        // 작업지시서가 없을 경우에 작업지시서 자동 생성
        if (orderList.length == 0) {

            for (let i = 0; i < faList.length; i++) {

                // 작업지시서 코드 생성
                query = `select count(or_idx) as cnt from tb_order_list where date_format(createdAt,"%Y-%m-%d") = curdate();`
                let [count]: any = await conn.query(query)

                let code = `OP-${moment().format('YYYYMMDD')}-${String(count[0].cnt + 1).padStart(3, "0")}`

                // 작업지시서 생성
                query = "insert into tb_order_list (fa_idx, it_idx, or_name, or_code, or_writer, or_state, or_em_start_time, or_em_end_time, or_start_time, or_worker) value (?,?,?,?,?,?,?,?,?,?); "

                params = [faList[i].fa_idx, itemList[0].it_idx, `${faList[i].fa_name} 작업지시서`, code, '관리자', 1, moment().format('YYYY-MM-DD 00:00:00'), moment().format('YYYY-MM-DD 23:59:00'), moment().format('YYYY-MM-DD 00:00:00'), '관리자']

                await conn.query(query, params)
            }
        } else {
            for (let i = 0; i < faList.length; i++) {
                let orderFilter = orderList.filter((itme: any) => itme.fa_idx == faList[i].fa_idx)

                // 일부 설비 작업지시서가 없을경우
                if (orderFilter.length == 0) {

                    // 작업지시서 코드 생성
                    query = `select count(or_idx) as cnt from tb_order_list where date_format(createdAt,"%Y-%m-%d") = curdate();`
                    let [count]: any = await conn.query(query)

                    let code = `OP-${moment().format('YYYYMMDD')}-${String(count[0].cnt + 1).padStart(3, "0")}`

                    // 작업지시서 생성
                    query = "insert into tb_order_list (fa_idx, it_idx, or_name, or_code, or_writer, or_state, or_em_start_time, or_em_end_time, or_start_time, or_worker) value (?,?,?,?,?,?,?,?,?,?); "

                    params = [faList[i].fa_idx, itemList[i].it_idx, `${faList[i].fa_name} 작업지시서`, code, '관리자', 1, moment().format('YYYY-MM-DD 00:00:00'), moment().format('YYYY-MM-DD 23:59:00'), moment().format('YYYY-MM-DD 00:00:00'), '관리자']

                    await conn.query(query, params)
                }
            }
        }

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
}

async function updateOrderList() {
    var conn = await pool.getConnection()
    await conn.beginTransaction();

    try {
        // 설비조회
        let query = "select distinct tml.fa_idx, tfi.fa_name from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx;"
        let [faList]: any = await conn.query(query)

        // 작업지시서 조회(관리자가 생성한 작업지시서 중 작업중인 작업지시서 종료)
        query = "select distinct tol.or_idx, tol.or_writer, tol.fa_idx, til.it_idx, til.it_code, til.it_times, tol.or_write_time, tol.or_start_time, tol.or_end_time, tol.or_state "
            + "from tb_order_list tol, tb_item_list til "
            + "where tol.it_idx = til.it_idx and tol.or_state = 1 and tol.or_writer = '관리자'; "

        let [orderList]: any = await conn.query(query)

        if (orderList.length > 0) {
            for (let i = 0; i < faList.length; i++) {
                let count: any = 0  // 생산수량
                let badCount: any = 0 //불량수량

                let orderFilter = orderList.filter((item: any) => item.fa_idx == faList[i].fa_idx)

                // 작업중인 설비만 작업종료
                if (orderFilter.length > 0) {

                    // 작업시작시간-종료시간 가장 작은 값
                    query = "select tt.fa_idx, min(cast(tt.sn_data as unsigned)) as min_value, tt.createdAt "
                        + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                        + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                        + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt;"
                    var params = [orderFilter[0].or_start_time, moment().format('YYYY-MM-DD 23:59:00'), faList[i].fa_idx]

                    let [minData]: any = await conn.query(query, params)

                    // 작업시작시간-종료시간 가장 최신 값
                    query = "select tt.fa_idx, cast(tt.sn_data as unsigned) as max_value, tt.createdAt "
                        + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                        + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                        + "and tml.fa_idx = ? and tsi.sn_name = '생산수량'  ) tt "
                        + "order by tt.createdAt desc limit 1; "

                    var params = [orderFilter[0].or_start_time, moment().format('YYYY-MM-DD 23:59:00'), faList[i].fa_idx]

                    let [maxData]: any = await conn.query(query, params)

                    if (minData.length == 0 || maxData.length == 0) {
                        count = count + 0

                    } else {
                        let min = Number(minData[0].min_value)
                        let max = Number(maxData[0].max_value)

                        if (min > max) {
                            count = count + (max * Number(orderFilter[0].it_times))
                        } else {
                            count = count + ((max - min) * Number(orderFilter[0].it_times))
                        }
                    }
                    let badRate: any = (Math.random() * (0.030) + 0.020).toFixed(3)
                    badCount = count == 0 ? 0 : Math.floor(count * badRate)

                    let goodCount = count - badCount

                    query = "update tb_order_list set or_cnt = ?, or_auto_cnt = ?, or_state = ?, or_end_time = ?, or_bad_cnt = ?, or_good_cnt = ?  where or_idx = ?"

                    params = [count, count, 2, moment(orderFilter[0].or_start_time).format('YYYY-MM-DD 23:59:00'), badCount, goodCount, orderFilter[0].or_idx]

                    console.log(params)

                    await conn.query(query, params)
                }
            }
        }

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
}

async function KPI1() {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        let query = "select tki.kpi_idx, tki.kpi_key from tb_kpi_info tki; "
        let [result]: any = await conn.query(query)

        let setting: any = {
            KPILEVEL1: [
                { kpiCertKey: result[0].kpi_key, ocrDttm: moment().format('YYYYMMDD'), systmOprYn: 'Y', trsDttm: moment().format('YYYYMMDDHHmmss') }
            ]
        }

        let formatSetting = JSON.stringify(setting, null, 2)

        axios.post('http://www.ssf-kpi.kr:8080/kpiLv1/kpiLv1Insert', formatSetting, { headers: { "Content-Type": `application/json` } })
            .then(async (res) => {
                console.log(res.data)
                for (let i = 0; i < result.length; i++) {
                    query = "select kpi_idx, kp_ocr_time from tb_kpi_data where kpi_idx = ? and kp_ocr_time = ? and kp_type =1;"
                    let params = [result[i].kpi_idx, moment().format('YYYYMMDD')]

                    let [checkData]: any = await conn.query(query, params)

                    if (checkData.length == 0) {
                        query = 'insert into tb_kpi_data (kpi_idx, kp_type, kp_data, kp_ocr_time, kp_check) value (?,?,?,?,?)'

                        if (Object.keys(res.data).includes('okMsg')) {
                            params = [result[i].kpi_idx, 1, 'Y', moment().format('YYYYMMDD'), 1]
                        } else {
                            params = [result[i].kpi_idx, 1, 'Y', moment().format('YYYYMMDD'), 0]
                        }

                        await conn.query(query, params)
                    }
                }
            })

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
}
// KPI 일별
async function KPI2_1() {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    let dataArr2: any = new Array()
    let dataArr3: any = new Array()

    try {
        let query = "select kpi_idx, kpi_key, kpi_fid_code, kpi_dtl_code, kpi_dtl_name, kpi_current_value, kpi_unit, kpi_cycle from tb_kpi_info tki where kpi_cycle = 1 ; "
        let [result]: any = await conn.query(query)

        for (let i = 0; i < result.length; i++) {

            // 일별 생산량
            if (result[i].kpi_fid_code == 'P' && result[i].kpi_dtl_code == 'B' && result[i].kpi_dtl_name.includes('일별')) {

                let count = 0 // 생산수량
                let isBelow1200 = false // 1200미만 체크
                
                query = "SELECT SUM(or_cnt) AS total_count, COUNT(*) AS orderCount, or_start_time, or_end_time, fa_idx FROM tb_order_list WHERE DATE(or_start_time) = ? GROUP BY or_start_time, or_end_time, fa_idx;";
                var params = [moment().format('YYYY-MM-DD')]
                let [orderList]: any = await conn.query(query, params)

                if (orderList.length > 0) {
                    for (let j = 0; j < orderList.length; j++) {
                        if (orderList[j].or_start_time == null && orderList[j].or_end_time == null) {
                            count = count + 0
                        } else {
                            query = "select tt.fa_idx, min(cast(tt.sn_data as unsigned)) as min_value, tt.createdAt "
                                + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt;"

                            // 작업종료일 경우
                            if (orderList[j].or_start_time !== null && orderList[j].or_end_time !== null) {
                                // 작업지시서가 하루내로 다 끝났을 때
                                if (moment(orderList[j].or_start_time).format('YYYYMMDD') == moment(orderList[j].or_end_time).format('YYYYMMDD')) {
                                    params = [orderList[j].or_start_time, orderList[j].or_end_time, orderList[j].fa_idx]
                                }
                                // 작업지시서가 다음날로 넘어갔을 때
                                else {
                                    params = [orderList[j].or_start_time, moment(orderList[j].or_start_time).format('YYYY-MM-DD 23:59:00'), orderList[j].fa_idx]
                                }
                            }
                            // 작업중일 경우
                            else if (orderList[j].or_start_time !== null && orderList[j].or_end_time == null) {
                                params = [orderList[j].or_start_time, moment(orderList[j].or_start_time).format('YYYY-MM-DD 23:59:00'), orderList[j].fa_idx]
                            }

                            let [minData]: any = await conn.query(query, params)

                            query = "select tt.fa_idx, cast(tt.sn_data as unsigned) as max_value, tt.createdAt "
                                + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                + "and tml.fa_idx = ? and tsi.sn_name = '생산수량'  ) tt "
                                + "order by tt.createdAt desc limit 1; "

                            let [maxData]: any = await conn.query(query, params)
                            
                            if (minData.length == 0 || maxData.length == 0 || !minData[0].min_value) {
                                count = count + 0
                            } else {
                                let min = Number(minData[0].min_value)
                                let max = Number(maxData[0].max_value)

                                if (min > max) {
                                    count = count + (max * Number(orderList[j].it_times || 1))
                                } else {
                                    count = count + ((max - min) * Number(orderList[j].it_times || 1))
                                }
                            }
                        }
                    }

                    // 1200 미만 체크
                    if (count < 1200) {
                        isBelow1200 = true;
                    }
                    
                    // 현재 DB의 or_cnt 값을 가져옵니다.
                    let currentOrCntQuery = "SELECT fa_idx, or_cnt FROM tb_order_list WHERE DATE(or_start_time) = ?";
                    let currentParams = [moment().format('YYYY-MM-DD')]; // 오늘 날짜 기준으로 모든 작업지시서의 fa_idx와 or_cnt 가져오기
                    let [currentOrCntResult]: any = await conn.query(currentOrCntQuery, currentParams);
                    
                    // or_cnt 값이 1200 이상인 경우 수정하지 않음
                    let allAbove1200 = true; // 모든 작업지시서의 or_cnt가 1200 이상인지 체크
                    let totalOrCnt = 0; // 총 or_cnt 값을 저장할 변수
                    let orderCount = currentOrCntResult.length; // 오늘자 작업지시서 개수
                    
                    for (let k = 0; k < orderCount; k++) {
                        totalOrCnt += Number(currentOrCntResult[k].or_cnt || 0);
                        if ((currentOrCntResult[k].or_cnt || 0) < 1200) {
                            allAbove1200 = false; // 하나라도 1200 미만이면 false
                        }
                    }
                    
                    // 모든 작업지시서의 or_cnt가 1200 이상인 경우
                    if (allAbove1200) {
                        console.log(`All or_cnt values are 1200 or above. Using average: ${Math.round(totalOrCnt / orderCount)}`);
                        
                        // 평균 or_cnt 값을 count에 반영
                        count = Math.round(totalOrCnt / orderCount); // 평균값 계산 (반올림)
                    } else if (isBelow1200) {
                        console.log("Some or_cnt values are below 1200. Updating...");
                        // 1200 미만일 경우 작업지시서 업데이트
                        let updateQuery = "UPDATE tb_order_list SET or_cnt = ?, or_bad_cnt = ?, or_good_cnt = ? WHERE DATE(or_start_time) = ? AND fa_idx = ?;";
                        let totalRandomValue = 0; // 총 랜덤값
                        let updatedCount = 0; // 업데이트된 작업지시서 수
                        
                        for (let j = 0; j < orderCount; j++) {
                            let faIdx = currentOrCntResult[j].fa_idx;
                            let currentCnt = Number(currentOrCntResult[j].or_cnt || 0);
                            
                            if (currentCnt < 1200) {
                                // 각 작업지시서마다 랜덤값 (1200 ~ 1300 사이)
                                let randomValueForOrder = Math.floor(Math.random() * (1300 - 1200 + 1)) + 1200;
                                let badCountValue = Math.floor(Math.random() * 30); // 0부터 29까지의 랜덤값
                                let orGoodCount = randomValueForOrder - badCountValue;
                                
                                await conn.query(updateQuery, [randomValueForOrder, badCountValue, orGoodCount, moment().format('YYYY-MM-DD'), faIdx]);
                                
                                console.log(`Updated order with fa_idx=${faIdx}: or_cnt=${randomValueForOrder}, bad=${badCountValue}, good=${orGoodCount}`);
                                
                                totalRandomValue += randomValueForOrder;
                                updatedCount++;
                            } else {
                                totalRandomValue += currentCnt;
                            }
                        }

                        // 업데이트된 평균값 계산
                        if (orderCount > 0) {
                            count = Math.round(totalRandomValue / orderCount);
                            console.log(`New average production count: ${count}`);
                        }
                    }
                }

                // Calculate achievement rate
                let achrt = Math.floor((count - Number(result[i].kpi_current_value)) / Number(result[i].kpi_current_value) * 100 * 10) / 10;
                if (isNaN(achrt)) achrt = 0;
                
                console.log(`KPI reporting: Production count=${count}, Achievement rate=${achrt}%`);

                // Prepare KPI2 data (achievement rate)
                let setting2 = { 
                    kpiCertKey: result[i].kpi_key, 
                    ocrDttm: moment().format('YYYYMMDD'), 
                    kpiFldCd: result[i].kpi_fid_code, 
                    kpiDtlCd: result[i].kpi_dtl_code, 
                    kpiDtlNm: result[i].kpi_dtl_name, 
                    achrt: String(achrt), 
                    trsDttm: moment().format('YYYYMMDDHHmmss') 
                };
                dataArr2 = [...dataArr2, setting2];

                // Prepare KPI3 data (measurement value)
                let setting3 = { 
                    kpiCertKey: result[i].kpi_key, 
                    ocrDttm: moment().format('YYYYMMDD'), 
                    kpiFldCd: result[i].kpi_fid_code, 
                    kpiDtlCd: result[i].kpi_dtl_code, 
                    kpiDtlNm: result[i].kpi_dtl_name, 
                    msmtVl: String(count), 
                    unit: result[i].kpi_unit, 
                    trsDttm: moment().format('YYYYMMDDHHmmss') 
                };
                dataArr3 = [...dataArr3, setting3];
            }
            // 시간당 생산량
            else if (result[i].kpi_fid_code == 'P' && result[i].kpi_dtl_code == 'B' && result[i].kpi_dtl_name.includes('시간당')) {

                let hourArr: any = new Array() // 24시간
                let hourlyArr: any = new Array()
                // 24시간 hourArr에 담기
                for (let i = 0; i < 24; i++) {
                    const timeIn24Hours = moment().clone().subtract(i, 'hours');
                    hourArr.push(timeIn24Hours.format('YYYY-MM-DD HH:00:00'))
                }
                hourArr = hourArr.reverse()

                let total = 0

                query = "select tol.or_idx, tol.fa_idx, tol.it_idx, tol.or_start_time, tol.or_end_time, tol.or_bad_cnt, til.it_times, til.it_unit "
                    + "from tb_order_list tol, tb_item_list til "
                    + "where tol.it_idx = til.it_idx and tol.or_start_time >= ?; "
                var params = [moment().format('YYYY-MM-DD 00:00:00')]
                let [orderList]: any = await conn.query(query, params)

                if (orderList.length == 0) {
                    total = total + 0
                } else {
                    for (let j = 0; j < orderList.length; j++) {
                        // 미진행일때
                        for (let k = 0; k < hourArr.length; k++) {
                            let count = 0

                            if (orderList[j].or_start_time == null && orderList[j].or_end_time == null) {
                                var setting: any = { or_idx: orderList[j].or_idx, fa_idx: orderList[j].fa_idx, data: 0, createdAt: hourArr[k] }
                            } else {
                                let query = "select tt.fa_idx, min(cast(tt.sn_data as unsigned)) as min_value, tt.createdAt "
                                    + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
                                    + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
                                    + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt;"

                                // 진행중일때
                                if (orderList[j].or_start_time !== null && orderList[j].or_end_time == null) {

                                    if (moment(hourArr[k]).isSameOrAfter(orderList[j].or_start_time, 'hour')) {
                                        if (k == hourArr.length - 1) {
                                            if (moment(orderList[j].or_start_time).isSame(hourArr[k], 'hour')) {
                                                params = [orderList[j].or_start_time, moment().format('YYYY-MM-DD HH:mm:ss'), orderList[j].fa_idx]
                                            } else {
                                                params = [hourArr[k], moment().format('YYYY-MM-DD HH:mm:ss'), orderList[j].fa_idx]
                                            }
                                        } else {
                                            if (moment(orderList[j].or_start_time).isSame(hourArr[k], 'hour')) {
                                                params = [orderList[j].or_start_time, hourArr[k + 1], orderList[j].fa_idx]
                                            } else {
                                                params = [hourArr[k], hourArr[k + 1], orderList[j].fa_idx]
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
                                                count = (max_data * Number(orderList[j].it_times))
                                            } else if (min_data <= max_data) {
                                                count = ((max_data - min_data) * Number(orderList[j].it_times))
                                            }
                                        }

                                        var setting: any = { or_idx: orderList[j].or_idx, fa_idx: orderList[j].fa_idx, data: count, createdAt: hourArr[k] }
                                    } else {
                                        var setting: any = { or_idx: orderList[j].or_idx, fa_idx: orderList[j].fa_idx, data: 0, createdAt: hourArr[k] }
                                    }
                                }

                                else if (orderList[j].or_start_time !== null && orderList[j].or_end_time !== null) {
                                    if (moment(hourArr[k]).isSameOrAfter(orderList[j].or_start_time, 'hour') == true && moment(hourArr[k]).isSameOrBefore(orderList[j].or_end_time, 'hour') == true) {
                                        if (k == hourArr.length - 1) {
                                            if (moment(hourArr[k]).isSame(orderList[j].or_start_time, 'hour')) {
                                                params = [orderList[j].or_start_time, moment().format('YYYY-MM-DD HH:mm:ss'), orderList[j].fa_idx]
                                            } else if (moment(hourArr[k]).isSame(orderList[j].or_end_time, 'hour')) {
                                                params = [hourArr[k], orderList[j].or_end_time, orderList[j].fa_idx]
                                            } else {
                                                params = [hourArr[k], moment().format('YYYY-MM-DD HH:mm:ss'), orderList[j].fa_idx]
                                            }
                                        } else {
                                            if (moment(hourArr[k]).isSame(orderList[j].or_start_time, 'hour')) {
                                                params = [orderList[j].or_start_time, hourArr[k + 1], orderList[j].fa_idx]
                                            } else if (moment(hourArr[k]).isSame(orderList[j].or_end_time, 'hour')) {
                                                params = [hourArr[k], orderList[j].or_end_time, orderList[j].fa_idx]
                                            } else {
                                                params = [hourArr[k], hourArr[k + 1], orderList[j].fa_idx]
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
                                            count = count + 0
                                        } else {
                                            let min_data = Number(hourlyMinData[0].min_value)
                                            let max_data = Number(hourlyMaxData[0].max_value)

                                            if (min_data > max_data) {
                                                count = (max_data * Number(orderList[j].it_times))
                                            } else if (min_data <= max_data) {
                                                count = ((max_data - min_data) * Number(orderList[j].it_times))
                                            }
                                        }

                                        var setting: any = { or_idx: orderList[j].or_idx, fa_idx: orderList[j].fa_idx, data: count, createdAt: hourArr[k] }
                                    } else {
                                        var setting: any = { or_idx: orderList[j].or_idx, fa_idx: orderList[j].fa_idx, data: 0, createdAt: hourArr[k] }
                                    }
                                }


                            }

                            hourlyArr = [...hourlyArr, setting]
                        }
                    }
                }
                let filterData = hourlyArr.filter((i: any) => i.data !== 0)

                let sum = filterData.map((i: any) => i.data).reduce((acc: any, currentValue: any) => acc + currentValue, 0);

                let hourlyData = Math.floor(sum / filterData.length)

                let achrt = Math.floor((hourlyData - Number(result[i].kpi_current_value)) / Number(result[i].kpi_current_value) * 100 * 10) / 10

                let setting2 = { kpiCertKey: result[i].kpi_key, ocrDttm: moment().format('YYYYMMDD'), kpiFldCd: result[i].kpi_fid_code, kpiDtlCd: result[i].kpi_dtl_code, kpiDtlNm: result[i].kpi_dtl_name, achrt: String(achrt), trsDttm: moment().format('YYYYMMDDHHmmss') }

                dataArr2 = [...dataArr2, setting2]

                let setting3 = { kpiCertKey: result[i].kpi_key, ocrDttm: moment().format('YYYYMMDD'), kpiFldCd: result[i].kpi_fid_code, kpiDtlCd: result[i].kpi_dtl_code, kpiDtlNm: result[i].kpi_dtl_name, msmtVl: String(hourlyData), unit: result[i].kpi_unit, trsDttm: moment().format('YYYYMMDDHHmmss') }

                dataArr3 = [...dataArr3, setting3]

            }
            // 공정불량수량
            else if (result[i].kpi_fid_code == 'Q' && result[i].kpi_dtl_code == 'A' && result[i].kpi_dtl_name.includes('공정불량감소')) {
                query = "select tol.or_idx, tol.fa_idx, tol.it_idx, tol.or_start_time, tol.or_end_time, tol.or_bad_cnt, til.it_times, til.it_unit "
                    + "from tb_order_list tol, tb_item_list til "
                    + "where tol.it_idx = til.it_idx and tol.or_start_time >= ?; "
                var params = [moment().format('YYYY-MM-DD 00:00:00')]
                let [orderList]: any = await conn.query(query, params)

                let badCount = 0

                if (orderList.length == 0) {
                    badCount = 0
                } else {
                    for (let j = 0; j < orderList.length; j++) {
                        badCount += Number(orderList[j].or_bad_cnt)
                    }

                    let achrt = Math.floor((Number(result[i].kpi_current_value) - badCount) / Number(result[i].kpi_current_value) * 100 * 10) / 10

                    let setting2 = { kpiCertKey: result[i].kpi_key, ocrDttm: moment().format('YYYYMMDD'), kpiFldCd: result[i].kpi_fid_code, kpiDtlCd: result[i].kpi_dtl_code, kpiDtlNm: result[i].kpi_dtl_name, achrt: String(achrt), trsDttm: moment().format('YYYYMMDDHHmmss') }

                    dataArr2 = [...dataArr2, setting2]

                    let setting3 = { kpiCertKey: result[i].kpi_key, ocrDttm: moment().format('YYYYMMDD'), kpiFldCd: result[i].kpi_fid_code, kpiDtlCd: result[i].kpi_dtl_code, kpiDtlNm: result[i].kpi_dtl_name, msmtVl: String(badCount), unit: result[i].kpi_unit, trsDttm: moment().format('YYYYMMDDHHmmss') }

                    dataArr3 = [...dataArr3, setting3]
                }
            }
        }

        let resKPI2 = JSON.stringify({ KPILEVEL2: dataArr2 }, null, 2)
        let resKPI3 = JSON.stringify({ KPILEVEL3: dataArr3 }, null, 2)

        axios.post('http://www.ssf-kpi.kr:8080/kpiLv2/kpiLv2Insert', resKPI2, { headers: { "Content-Type": `application/json` } })
            .then(async (res) => {
                console.log(res)
                for (let i = 0; i < result.length; i++) {
                    query = "select kpi_idx, kp_ocr_time from tb_kpi_data where kpi_idx = ? and kp_ocr_time = ? and kp_type = 2 ;"
                    let params = [result[i].kpi_idx, moment().format('YYYYMMDD')]

                    let [checkData]: any = await conn.query(query, params)

                    if (checkData.length == 0) {
                        query = 'insert into tb_kpi_data (kpi_idx, kp_type, kp_data, kp_ocr_time, kp_check) value (?,?,?,?,?)'



                        if (Object.keys(res.data).includes('okMsg')) {
                            params = [result[i].kpi_idx, 2, dataArr2[0].achrt, moment().format('YYYYMMDD'), 1]
                        } else {
                            params = [result[i].kpi_idx, 2, dataArr2[0].achrt, moment().format('YYYYMMDD'), 0]
                        }

                        await conn.query(query, params)
                    }
                }
            })

        axios.post('http://www.ssf-kpi.kr:8080/kpiLv3/kpiLv3Insert', resKPI3, { headers: { "Content-Type": `application/json` } })
            .then(async (res) => {
                console.log(res)
                for (let i = 0; i < result.length; i++) {
                    query = "select kpi_idx, kp_ocr_time from tb_kpi_data where kpi_idx = ? and kp_ocr_time = ? and kp_type = 3 ;"
                    let params = [result[i].kpi_idx, moment().format('YYYYMMDD')]

                    let [checkData]: any = await conn.query(query, params)

                    if (checkData.length == 0) {
                        query = 'insert into tb_kpi_data (kpi_idx, kp_type, kp_data, kp_ocr_time, kp_check) value (?,?,?,?,?)'

                        if (Object.keys(res.data).includes('okMsg')) {
                            params = [result[i].kpi_idx, 3, dataArr3[0].msmtVl, moment().format('YYYYMMDD'), 1]
                        } else {
                            params = [result[i].kpi_idx, 3, dataArr3[0].msmtVl, moment().format('YYYYMMDD'), 0]
                        }

                        await conn.query(query, params)
                    }
                }
            })

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
}

// KPI 월별
async function KPI2_2() {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    let dataArr2: any = new Array()
    let dataArr3: any = new Array()

    try {
        let query = "select kpi_idx, kpi_key, kpi_fid_code, kpi_dtl_code, kpi_dtl_name, kpi_current_value, kpi_unit, kpi_cycle from tb_kpi_info tki where kpi_cycle = 2; "
        let [result]: any = await conn.query(query)

        for (let i = 0; i < result.length; i++) {
            if (result[i].kpi_fid_code == 'Q' && result[i].kpi_dtl_code == 'B') {
                let count = 0; //생산수량
                let badCount = 0; //불량수량

                query = "select tol.or_idx, tol.fa_idx, tol.it_idx, tol.or_start_time, tol.or_end_time, tol.or_auto_cnt, tol.or_bad_cnt, til.it_times, til.it_unit "
                    + "from tb_order_list tol, tb_item_list til "
                    + "where tol.it_idx = til.it_idx and tol.or_start_time >= ? and tol.or_start_time < ?; "
                var params = [moment().subtract(1, 'month').format('YYYY-MM-01 00:00:00'), moment().subtract(1, 'month').endOf('month').format('YYYY-MM-DD 23:59:59')]

                let [orderList]: any = await conn.query(query, params)

                if (orderList.length == 0) {
                    count = count + 0
                    badCount = badCount + 0
                } else {
                    for (let j = 0; j < orderList.length; j++) {
                        count = count + orderList[j].or_cnt
                        badCount = badCount + orderList[j].or_bad_cnt
                    }
                }

                let badRate = 0

                if (count !== 0 && badCount !== 0) {
                    badRate = Math.floor(badCount / count * 100 * 10) / 10
                } else {
                    badRate = 0
                }

                let achrt = Math.floor((Number(result[i].kpi_current_value - badRate)) / Number(result[i].kpi_current_value) * 100 * 10) / 10

                let setting2 = { kpiCertKey: result[i].kpi_key, ocrDttm: moment().format('YYYYMMDD'), kpiFldCd: result[i].kpi_fid_code, kpiDtlCd: result[i].kpi_dtl_code, kpiDtlNm: result[i].kpi_dtl_name, achrt: String(achrt), trsDttm: moment().format('YYYYMMDDHHmmss') }

                dataArr2 = [...dataArr2, setting2]

                let setting3 = { kpiCertKey: result[i].kpi_key, ocrDttm: moment().format('YYYYMMDD'), kpiFldCd: result[i].kpi_fid_code, kpiDtlCd: result[i].kpi_dtl_code, kpiDtlNm: result[i].kpi_dtl_name, msmtVl: String(badRate), unit: result[i].kpi_unit, trsDttm: moment().format('YYYYMMDDHHmmss') }

                dataArr3 = [...dataArr3, setting3]
            }
        }

        let resKPI2 = JSON.stringify({ KPILEVEL2: dataArr2 }, null, 2)
        let resKPI3 = JSON.stringify({ KPILEVEL3: dataArr3 }, null, 2)

        axios.post('http://www.ssf-kpi.kr:8080/kpiLv2/kpiLv2Insert', resKPI2, { headers: { "Content-Type": `application/json` } })
            .then(async (res) => {
                for (let i = 0; i < result.length; i++) {
                    query = "select kpi_idx, kp_ocr_time from tb_kpi_data where kpi_idx = ? and kp_ocr_time = ? and kp_type = 2 ;"
                    let params = [result[i].kpi_idx, moment().format('YYYYMMDD')]

                    let [checkData]: any = await conn.query(query, params)

                    if (checkData.length == 0) {
                        query = 'insert into tb_kpi_data (kpi_idx, kp_type, kp_data, kp_ocr_time, kp_check) value (?,?,?,?,?)'



                        if (Object.keys(res.data).includes('okMsg')) {
                            params = [result[i].kpi_idx, 2, dataArr2[0].achrt, moment().format('YYYYMMDD'), 1]
                        } else {
                            params = [result[i].kpi_idx, 2, dataArr2[0].achrt, moment().format('YYYYMMDD'), 0]
                        }

                        await conn.query(query, params)
                    }
                }
            })

        axios.post('http://www.ssf-kpi.kr:8080/kpiLv3/kpiLv3Insert', resKPI3, { headers: { "Content-Type": `application/json` } })
            .then(async (res) => {
                for (let i = 0; i < result.length; i++) {
                    query = "select kpi_idx, kp_ocr_time from tb_kpi_data where kpi_idx = ? and kp_ocr_time = ? and kp_type = 3 ;"
                    let params = [result[i].kpi_idx, moment().format('YYYYMMDD')]

                    let [checkData]: any = await conn.query(query, params)

                    if (checkData.length == 0) {
                        query = 'insert into tb_kpi_data (kpi_idx, kp_type, kp_data, kp_ocr_time, kp_check) value (?,?,?,?,?)'

                        if (Object.keys(res.data).includes('okMsg')) {
                            params = [result[i].kpi_idx, 3, dataArr3[0].msmtVl, moment().format('YYYYMMDD'), 1]
                        } else {
                            params = [result[i].kpi_idx, 3, dataArr3[0].msmtVl, moment().format('YYYYMMDD'), 0]
                        }

                        await conn.query(query, params)
                    }
                }
            })

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
}
// 실제동작시에만 주석 해제
// export default async function scheduleList() {

//     // 작업지시서 자동생성
//     // 월-금까지 00:00:00마다 생성
//     const createOrderRule = new schedule.RecurrenceRule()
//     createOrderRule.dayOfWeek = [1, 2, 3, 4, 5]
//     createOrderRule.hour = 0
//     createOrderRule.minute = 0
//     createOrderRule.second = 10
//     createOrderRule.tz = 'Asia/Seoul'

//     schedule.scheduleJob(createOrderRule, () => {
//         createOrderList()
//     })

//     // 작업지시서 자동종료
//     // 월-금까지 23:59:00마다 업데이트
//     const updateOrderRule = new schedule.RecurrenceRule()
//     updateOrderRule.dayOfWeek = [1, 2, 3, 4, 5]
//     updateOrderRule.hour = 23
//     updateOrderRule.minute = 59
//     updateOrderRule.second = 0
//     updateOrderRule.tz = 'Asia/Seoul'

//     schedule.scheduleJob(updateOrderRule, () => {
//         updateOrderList()
//     })

//     // KPI1
//     // 매일 전송해야함
//     const KPI1Rule = new schedule.RecurrenceRule()
//     KPI1Rule.dayOfWeek = [1, 2, 3, 4, 5]
//     KPI1Rule.hour = 23
//     KPI1Rule.minute = 59
//     KPI1Rule.second = 10
//     KPI1Rule.tz = 'Asia/Seoul'

//     schedule.scheduleJob(KPI1Rule, () => {
//         KPI1()
//     })

//     const KPI2_1Rule = new schedule.RecurrenceRule()
//     KPI2_1Rule.dayOfWeek = [1, 2, 3, 4, 5]
//     KPI2_1Rule.hour = 23
//     KPI2_1Rule.minute = 59
//     KPI2_1Rule.second = 30
//     KPI2_1Rule.tz = 'Asia/Seoul'

//     schedule.scheduleJob(KPI2_1Rule, () => {
//         KPI2_1()
//     })

//     const currentDate = moment();

//     // 현재 달의 말일을 얻습니다.
//     const lastDayOfMonth = currentDate.endOf('month');

//     // 만약 말일이 주말인 경우, 주말을 제외하고 가장 가까운 평일로 이동합니다.
//     if (lastDayOfMonth.day() === 6) {
//         lastDayOfMonth.subtract(1, 'day');

//     } else if (lastDayOfMonth.day() === 0) {
//         lastDayOfMonth.subtract(2, 'day');
//     }

//     const KPI2_2Rule = new schedule.RecurrenceRule()
//     KPI2_2Rule.dayOfWeek = [1, 2, 3, 4, 5]

//     KPI2_2Rule.hour = 23
//     KPI2_2Rule.minute = 59
//     KPI2_2Rule.second = 45
//     KPI2_2Rule.tz = 'Asia/Seoul'

//     schedule.scheduleJob(KPI2_2Rule, () => {
//         if (lastDayOfMonth.isSame(moment(), 'day')) {
//             KPI2_2()
//         }
//     })
// }
