import { pool } from '../config/DB'
import axios from 'axios'
import moment from 'moment'

async function KPI1() {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        let query = "select tki.kpi_idx, tki.kpi_key from tb_kpi_info tki; "
        let [result]: any = await conn.query(query)

        let setting: any = {
            KPILEVEL1: [
                { kpiCertKey: result[0].kpi_key, ocrDttm: '20240117', systmOprYn: 'Y', trsDttm: '20240118090000' }
            ]
        }

        let formatSetting = JSON.stringify(setting, null, 2)

        console.log(formatSetting)

        axios.post('http://www.ssf-kpi.kr:8080/kpiLv1/kpiLv1Insert', formatSetting, { headers: { "Content-Type": `application/json` } })
            .then(async (res) => {
                console.log(res.data)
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


    try {

        let setting2 = [
            { kpiCertKey: '5437-317f-3436-83e8', ocrDttm: '20240117', kpiFldCd: 'P', kpiDtlCd: 'B', kpiDtlNm: '일별 생산량 증가', achrt: String(-100), trsDttm: '20240118090000' },
        ]

        let setting3 = [
            { kpiCertKey: '5437-317f-3436-83e8', ocrDttm: '20240117', kpiFldCd: 'P', kpiDtlCd: 'B', kpiDtlNm: '일별 생산량 증가', msmtVl: String(0), unit: 'EA', trsDttm: '20240118090000' },
        ]


        let resKPI2 = JSON.stringify({ KPILEVEL2: setting2 }, null, 2)
        let resKPI3 = JSON.stringify({ KPILEVEL3: setting3 }, null, 2)

        console.log(resKPI2)
        console.log(resKPI3)

        axios.post('http://www.ssf-kpi.kr:8080/kpiLv2/kpiLv2Insert', resKPI2, { headers: { "Content-Type": `application/json` } })
            .then(async (res) => {
                console.log(res.data)
            })

        axios.post('http://www.ssf-kpi.kr:8080/kpiLv3/kpiLv3Insert', resKPI3, { headers: { "Content-Type": `application/json` } })
            .then(async (res) => {
                console.log(res.data)
            })

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
}


// setInterval(() => {
//     if (moment().format('YYYY-MM-DD HH:mm:ss') == '2024-01-18 10:14:00') {
//         console.log(moment().format('YYYY-MM-DD HH:mm:ss'))
//     }
// }, 1000)
KPI1()
KPI2_1()
// KPI2_2()


