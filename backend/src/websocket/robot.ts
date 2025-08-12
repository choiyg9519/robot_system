import { pool } from '../../config/DB'
import moment from 'moment';

export default async function useRobotWebsocket(data: any, ws: any, Total: any) {
    var data_to_string = data.toString('utf-8');
    var split_temp = data_to_string.split('>>');

    if (data.includes('machinemove')) {
        let conn = await pool.getConnection();
        await conn.beginTransaction();

        try {
            let dataArr = new Array()
            var facilityIdx = split_temp[1].split(',');

            let query = "select * from tb_real_time_list;"

            let [rows]: any = await conn.query(query)

            let setting = rows.map((i: any) => ({ fa_idx: Number(i.fa_idx), sn_idx: i.sn_idx, sensor: i.sn_name, value: Number(i.sn_data) }))

            ws.send('machinemove/' + JSON.stringify(setting))

            // if (Total.length > 0) {
            //     for (let i = 0; i < Total.length; i++) {
            //         let Sensor_names = Total[i].Sensor_names  // 설비명
            //         let Sensor_idx = Total[i].sensorIdx
            //         let PLC_addresses = Total[i].PLC_addresses // 설비idx-FunctionCode-address 

            //         for (let j = 0; j < PLC_addresses.length; j++) {
            //             let splitData = PLC_addresses[j].toString().split('-')
            //             let idx = splitData[0]
            //             let functionCode = splitData[1]
            //             let address = splitData[2]

            //             let addressIndex = Math.floor(address / 100) * 100

            //             let value = Total[i][String(functionCode + '-' + addressIndex)][(address) % 100];

            //             if (Total[i].Complement[j] == 1) {
            //                 value = Number(value) & (1 << 15) ? Number(value) - (1 << 16) : Number(value);
            //             }

            //             if (Total[i].PLC_formulas[j] != '' && Total[i].PLC_formulas[j] != null) {
            //                 var formula = Total[i].PLC_formulas[j]
            //                 var text = ''

            //                 text = text.concat(value, formula)
            //                 value = eval(text)
            //             }

            //             if (isNaN(Number(value)) == false && Number.isInteger(Number(value)) == false) {
            //                 value = parseFloat(Number(value).toFixed(1));
            //             }

            //             // let setting = { fa_idx: idx, [Sensor_names[j]]: value }
            //             let setting = { fa_idx: Number(idx), sn_idx: Sensor_idx[j], sensor: Sensor_names[j], value: value }
            //             dataArr = [...dataArr, setting]
            //         }
            //     }
            // }
            // ws.send('machinemove/' + JSON.stringify(dataArr))
            await conn.commit();
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release()
        }
    }


}