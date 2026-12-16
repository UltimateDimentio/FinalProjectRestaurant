import mysql from "mysql2/promise";
import dotenv from "dotenv";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";

dotenv.config();

export const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});

const MySQLStore = MySQLStoreFactory(session);

//react and express
const sessionStore = new MySQLStore({
    host: "localhost",
    port: 3306,
    user: "root",
    password: "Kuromi69$",
    database: "student_registration",
    createDatabaseTable: true
});

export default sessionStore;