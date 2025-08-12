import dotenv from "dotenv";
dotenv.config();

const config = {
    development: {
        serverPort: 4000,
        server: {
            host: "http://localhost:4000",
        },
        DB: {
            host: "127.0.0.1",
            port: 3306,
            user: "root",
            password: "1234",
            connectionLimit: 30,
            database: "robot_test",
        },
        modbus: {
            host: "127.0.0.1",
            port: 502,
        },
        mqtt: {
            host: "mqtt://127.0.0.1:1883",
            port: 1883,
        },
        websocket: {
            host: "127.0.0.1",
            port: 1234,
        },
        parsing: {
            route: "/home/yuil/Share/windows/",
        },
    },
};

export default config;
