// Sunucu açılınca uygulama içi zamanlayıcıyı başlatır (lib/jobs.ts). Yalnız Node çalışma ortamında.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startNodeJobs } = await import("./instrumentation-node");
    startNodeJobs();
  }
}
