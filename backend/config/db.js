import mysql from "mysql2/promise";
import "dotenv/config";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";

//express and mysql, thunderclient
export const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Kuromi69$',
    database: 'student_registration',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const MySQLStore = MySQLStoreFactory(session);

//react and express
const sessionStore = new MySQLStore({
    host: "localhost",
    port: 3306,
    user: "root",
    password: "YOUR_MYSQL_PASSWORD",
    database: "student_registration",
    createDatabaseTable: true
});

export default sessionStore;