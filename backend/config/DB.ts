import config from './Config';
import mysql from 'mysql2/promise'

const pool = mysql.createPool({
    host: config.development.DB.host,
    port: config.development.DB.port,
    user: config.development.DB.user,
    password: config.development.DB.password,
    connectionLimit: config.development.DB.connectionLimit,
    database: config.development.DB.database,
    dateStrings: true,
})

export { pool }