import pg from "pg";
import { config } from "../config/config.js";

const { Pool } = pg;

const pool = new Pool({
  port: Number(config.DB_PORT),
  host: config.DB_HOST,
  database: config.DB_NAME,
  user: config.DB_USERNAME,
  password: config.DB_PASSWORD,
});

export default pool;
