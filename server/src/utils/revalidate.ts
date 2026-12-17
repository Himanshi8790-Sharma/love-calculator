import { env } from "../config/env";

/** Triggers Next.js internal revalidation endpoint on the same Node.js server. */
export async function revalidateNextPaths(paths: string[] = ["/"]) {
  try {
    await fetch(`http://127.0.0.1:${env.port}/_next-cms-revalidate/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-cms-revalidate-secret": env.sessionSecret,
      },
      body: JSON.stringify({ paths }),
    });
  } catch {
    // Non-blocking if Next server is starting up or CLI runs migrations standalone
  }
}
