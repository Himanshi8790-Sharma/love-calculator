import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";

const globalForDb = globalThis as unknown as {
  __lcSharedMysqlPool?: Pool;
};

export function getNextDbPool(): Pool {
  if (!globalForDb.__lcSharedMysqlPool) {
    globalForDb.__lcSharedMysqlPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 5,
      maxIdle: 2,
      idleTimeout: 30000,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
      timezone: "Z",
    });
  }
  return globalForDb.__lcSharedMysqlPool;
}

export async function nextQueryRows<T extends RowDataPacket[]>(
  sql: string,
  params: unknown[] = [],
): Promise<T> {
  const [rows] = await getNextDbPool().execute<T>(
    sql,
    params as Parameters<Pool["execute"]>[1],
  );
  return rows;
}
