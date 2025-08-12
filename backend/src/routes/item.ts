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
        let query = "select it_idx, it_code, it_name, it_standard, it_unit, it_times, it_note, createdAt from tb_item_list"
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
            var query = `select count(it_idx) as cnt from tb_item_list where date_format(createdAt,"%Y-%m-%d") = curdate();`
            let [count]: any = await conn.query(query)

            let code = `IT-${moment().format('YYYYMMDD')}-${String(count[0].cnt + 1).padStart(3, "0")}`


            query = "insert into tb_item_list (it_code, it_name, it_standard, it_unit, it_times, it_note) values (?,?,?,?,?,?)"
            let params = [code, data[i].it_name, data[i].it_standard, data[i].it_unit, data[i].it_times, data[i].it_note]



            if (data[i].it_name !== '') {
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

router.put('/', async (req: Request, res: Response) => {
    var conn = await pool.getConnection();
    await conn.beginTransaction();
    let data = req.body

    try {
        for (let i = 0; i < data.length; i++) {
            let query = `update tb_item_list set ${data[i].column} = ? where it_idx =?;`
            let params = [data[i].value, data[i].id]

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
            let query = "DELETE FROM tb_item_list WHERE it_idx = ?;"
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