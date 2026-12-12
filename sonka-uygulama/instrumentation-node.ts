import { startScheduler } from "./lib/jobs";

export function startNodeJobs() {
  // Geliştirmede kapalı; istenirse .env'e ZAMANLAYICI="acik" yazılır
  if (process.env.NODE_ENV !== "production" && process.env.ZAMANLAYICI !== "acik") return;
  startScheduler();
}
