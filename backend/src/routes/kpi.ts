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
        let query = "select * from tb_kpi_info;"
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

router.get('/log', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        let query = "select tkd.kp_idx, tkd.kpi_idx, tki.kpi_dtl_name, tkd.kp_type, tkd.kp_data, tkd.kp_ocr_time, tkd.kp_check, tkd.createdAt "
            + "from tb_kpi_info tki, tb_kpi_data tkd "
            + "where tki.kpi_idx = tkd.kpi_idx and tkd.createdAt between date_add(now(), interval -1 year) and now() "
            + "order by tkd.kp_ocr_time desc; "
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

export default router;