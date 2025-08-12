import express, { Request, Response } from 'express';
import handleResponse from '../../handler/response'
import { pool } from '../../config/DB'
import moment from 'moment';
const router = express.Router();


function formatTime(data: any) {
    if (data == undefined && data == null) {
        return null
    } else {
        if (data.includes('T')) {
            let splitData = data.split('T')
            let setting = splitData[0] + ' ' + splitData[1] + ':00'

            return setting
        } else {
            return data
        }
    }
}

router.get('/', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        let query = "select tol.or_idx, tol.or_name, tol.or_code, tol.or_writer, tol.or_write_time, tt.fa_idx, tt.fa_name, tol.or_state, til.it_idx, til.it_code, til.it_name, tol.or_cnt, tol.or_start_time, tol.or_end_time, tol.or_worker, tol.or_good_cnt, tol.or_bad_cnt, tol.or_note, or_em_start_time, or_em_end_time, or_auto_cnt "
            + "from tb_order_list tol "
            + "left join (select distinct tfi.fa_idx, tfi.fa_name  from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx) tt on tol.fa_idx = tt.fa_idx "
            + "left join tb_item_list til on tol.it_idx = til.it_idx "
            + "order by tol.or_write_time desc;"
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

router.get('/faList', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        let query = "select distinct tfi.fa_idx, tfi.fa_name from tb_matching_list tml, tb_facility_info tfi where tml.fa_idx = tfi.fa_idx ;"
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

router.post('/', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();
    let data = req.body

    try {
        for (let i = 0; i < data.length; i++) {
            var query = `select count(or_idx) as cnt from tb_order_list where date_format(createdAt,"%Y-%m-%d") = curdate();`
            let [count]: any = await conn.query(query)

            let code = `OP-${moment().format('YYYYMMDD')}-${String(count[0].cnt + 1).padStart(3, "0")}`


            if (data[i].or_state == 0) {
                query = "insert into tb_order_list (fa_idx, it_idx, or_name, or_code, or_writer, or_write_time, or_cnt, or_auto_cnt, or_state, or_em_start_time, or_em_end_time, or_worker) values (?,?,?,?,?,?,?,?,?,?,?,?)"

                var params = [data[i].fa_idx, data[i].it_idx, data[i].or_name, code, data[i].or_writer, data[i].or_write_time, data[i].or_cnt, data[i].or_auto_cnt, data[i].or_state, formatTime(data[i].or_em_start_time), formatTime(data[i].or_em_end_time), data[i].or_worker]

                var [result]: any = await conn.query(query, params)

            } else if (data[i].or_state == 1) {
                query = "insert into tb_order_list (fa_idx, it_idx, or_name, or_code, or_writer, or_write_time, or_cnt, or_auto_cnt, or_state, or_em_start_time, or_em_end_time, or_start_time, or_worker, or_end_time) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?)"

                var params = [data[i].fa_idx, data[i].it_idx, data[i].or_name, code, data[i].or_writer, data[i].or_write_time, data[i].or_cnt, data[i].or_auto_cnt, data[i].or_state, formatTime(data[i].or_em_start_time), formatTime(data[i].or_em_end_time), formatTime(data[i].or_start_time), data[i].or_worker, null]

                var [result]: any = await conn.query(query, params)

            } else if (data[i].or_state == 2) {
                query = "insert into tb_order_list (fa_idx, it_idx, or_name, or_code, or_writer, or_write_time, or_cnt, or_auto_cnt, or_state, or_em_start_time, or_em_end_time, or_start_time, or_end_time, or_worker,or_good_cnt , or_bad_cnt, or_note) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"

                let params = [data[i].fa_idx, data[i].it_idx, data[i].or_name, code, data[i].or_writer, data[i].or_write_time, data[i].or_cnt, data[i].or_auto_cnt, data[i].or_state, formatTime(data[i].or_em_start_time), formatTime(data[i].or_em_end_time), formatTime(data[i].or_start_time), formatTime(data[i].or_end_time), data[i].or_worker, data[i].or_good_cnt, data[i].or_bad_cnt, data[i].or_note]

                var [result]: any = await conn.query(query, params)
            }
        }

        handleResponse(req, res, result)
        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
})

router.post('/selectCount', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();
    let data = req.body

    try {
        let query = "select tt.fa_idx, min(cast(tt.sn_data as unsigned)) as min_data, tt.createdAt "
            + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
            + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
            + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt;"

        let params = [data[0].or_start_time, data[0].or_end_time, data[0].fa_idx]

        let [minData]: any = await conn.query(query, params)

        query = "select tt.fa_idx, cast(tt.sn_data as unsigned) as max_data, tt.createdAt "
            + "from (select tml.fa_idx, tsd.sn_data, tsd.createdAt from tb_sensor_data tsd, tb_matching_list tml, tb_sensor_info tsi "
            + "where tsd.mt_idx = tml.mt_idx and tml.sn_idx = tsi.sn_idx and tsd.createdAt >= ? and tsd.createdAt < ? "
            + "and tml.fa_idx = ? and tsi.sn_name = '생산수량' ) tt "
            + "order by tt.createdAt desc limit 1;"

        let [maxData]: any = await conn.query(query, params)

        let count = 0

        if (minData.length == 0 || maxData.length == 0) {
            count = 0
        } else {
            let min = Number(minData[0].min_data)
            let max = Number(maxData[0].max_data)


            if (min > max) {
                count = count + (max * Number(data[0].it_times))
            } else if (min <= max) {
                count = count + ((max - min) * Number(data[0].it_times))
            }
        }

        let result = [{ or_auto_cnt: count }]
        handleResponse(req, res, result)
        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
})

router.put('/', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();
    let data = req.body

    try {

        for (let i = 0; i < data.length; i++) {

            let query = `update tb_order_list set fa_idx = ?, it_idx = ?, or_name = ?, or_writer = ?, or_write_time = ?, or_cnt = ?, or_auto_cnt =?, or_state = ?, or_em_start_time = ?, or_em_end_time = ?, or_start_time = ?, or_end_time = ?, or_worker = ?, or_good_cnt = ?, or_bad_cnt = ?, or_note = ?  where or_idx =?;`
            let params = [data[i].fa_idx, data[i].it_idx, data[i].or_name, data[i].or_writer, data[i].or_write_time, data[i].or_cnt, data[i].or_auto_cnt, data[i].or_state, formatTime(data[i].or_em_start_time), formatTime(data[i].or_em_end_time), formatTime(data[i].or_start_time), formatTime(data[i].or_end_time), data[i].or_worker, data[i].or_good_cnt, data[i].or_bad_cnt, data[i].or_note, data[i].or_idx]

            var [result]: any = await conn.query(query, params)
        }

        handleResponse(req, res, result)
        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
})

router.delete('/', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();
    let data = req.body

    try {
        for (let i = 0; i < data.length; i++) {
            let query = "DELETE FROM tb_order_list WHERE or_idx = ?;"
            let params = [data[i]]

            var [result]: any = await conn.query(query, params)
        }

        handleResponse(req, res, result)
        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
})



export default router;