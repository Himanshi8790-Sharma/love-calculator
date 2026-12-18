import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { env } from "./env";

const globalForDb = globalThis as unknown as {
  __lcSharedMysqlPool?: Pool;
};

export function getPool(): Pool {
  if (!globalForDb.__lcSharedMysqlPool) {
    globalForDb.__lcSharedMysqlPool = mysql.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.name,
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

export async function closePool(): Promise<void> {
  if (globalForDb.__lcSharedMysqlPool) {
    const activePool = globalForDb.__lcSharedMysqlPool;
    globalForDb.__lcSharedMysqlPool = undefined;
    await activePool.end();
  }
}

export async function queryRows<T extends RowDataPacket[]>(
  sql: string,
  params: unknown[] = [],
): Promise<T> {
  const [rows] = await getPool().execute<T>(
    sql,
    params as Parameters<Pool["execute"]>[1],
  );
  return rows;
}

export async function executeSql(
  sql: string,
  params: unknown[] = [],
): Promise<ResultSetHeader> {
  const [result] = await getPool().execute<ResultSetHeader>(
    sql,
    params as Parameters<Pool["execute"]>[1],
  );
  return result;
}

export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await getPool().query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}
