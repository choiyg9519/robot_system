import { pool } from '../../config/DB'; // DB 연결을 위한 pool import
import axios from 'axios'; // Axios 라이브러리 import
import moment from 'moment'; // Moment.js 라이브러리 import

async function KPI1() {
    const conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        // KPI 정보를 가져오는 SQL 쿼리
        let query = "SELECT tki.kpi_idx, tki.kpi_key FROM tb_kpi_info tki;";
        let [result]= await conn.query(query);

        // API 요청에 사용할 설정 객체
        let setting = {
            KPILEVEL1: [
                { 
                    kpiCertKey: result[0].kpi_key, 
                    ocrDttm: moment().format('YYYYMMDD'), 
                    systmOprYn: 'Y', 
                    trsDttm: moment().format('YYYYMMDDHHmmss') 
                }
            ]
        };

        // 설정 객체를 JSON 문자열로 변환
        let formatSetting = JSON.stringify(setting, null, 2);

        // API 호출
        const response = await axios.post('http://www.ssf-kpi.kr:8080/kpiLv1/kpiLv1InsertTst', formatSetting, { headers: { "Content-Type": 'application/json' } });
        
        console.log('API 응답 데이터:', response.data);

        // 트랜잭션 커밋
        await conn.commit();
    } catch (err) {
        // 오류 발생 시 트랜잭션 롤백
        await conn.rollback();
        console.error('오류 발생:', err);
    } finally {
        // 연결 해제
        conn.release();
    }
}

// KPI1 함수 호출
KPI1();
