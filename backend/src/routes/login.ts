import express, { Request, Response } from 'express';
import handleResponse from '../../handler/response'
import { pool } from '../../config/DB'
import dotenv from "dotenv";
import jwt from 'jsonwebtoken'

dotenv.config();
const router = express.Router();
const secret_key = "testtest"

router.post('/', async (req: Request, res: Response) => {
    const { email, password } = req.body;

    var conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        let query = "select user_idx, user_name, user_id, user_password, user_permission_read, user_permission_write, user_type from tb_user_info "
            + "where user_id=? and user_password = md5(?); "
        let params = [email, password]
        let [result]: any = await conn.query(query, params)


        if (result.length == 0) {
            return res.status(401).json({ message: '인증 실패' });
        } else {
            const token = jwt.sign(
                {
                    idx: result[0].user_idx,
                    email: result[0].user_id,
                    pw: result[0].user_password
                },
                secret_key,
                { expiresIn: '365d' }
            )

            const user = {
                idx: result[0].user_idx,
                name: result[0].user_name,
                email: result[0].user_id,
                permission_read: result[0].user_permission_read,
                permission_write: result[0].user_permission_write,
                photoURL: "https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_default.jpg"
            }

            res.status(200).json({
                accessToken: token,
                user: user,
            })
        }
        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
})

router.get('/', authenticateToken, async (req: any, res: Response) => {
    res.status(200).json({
        code: 200,
        message: '토큰이 정상입니다',
        user: req.user,

    });
})

async function authenticateToken(req: any, res: Response, next: any) {
    var conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        var token: any = req.headers.authorization?.split('Bearer ')[1]

        if (!token) {
            return res.status(401).json({ message: '인증 필요' });
        }

        jwt.verify(token, secret_key, async (err: any, user: any) => {
            let { email, pw } = user

            let query = "select user_idx, user_name, user_id, user_permission_read, user_permission_write from tb_user_info where user_id =? and user_password = ? "
            let params = [email, pw]

            let [result]: any = await conn.query(query, params)

            if (err) {
                return res.status(403).json({ message: '토큰이 유효하지 않음' });
            }

            if (result.length == 0) {
                return res.status(401).json({ message: '인증 실패' });
            } else {
                req.user = {
                    idx: result[0].user_idx,
                    name: result[0].user_name,
                    email: result[0].user_id,
                    permission_read: result[0].user_permission_read,
                    permission_write: result[0].user_permission_write
                }
            }

            next();
        });

        await conn.commit();
    } catch (err) {
        await conn.rollback();
        throw err;

    } finally {
        conn.release()
    }
}

export default router;