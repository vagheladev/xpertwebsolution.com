export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const globalForScheduler = globalThis as unknown as {
    xwsTaskReminderStarted?: boolean;
    xwsLastTaskReminderDate?: string;
    xwsLastSiteMonitorDate?: string;
    xwsLastKeywordMarketHour?: string;
  };

  if (globalForScheduler.xwsTaskReminderStarted) return;
  globalForScheduler.xwsTaskReminderStarted = true;

  // Check every 60 seconds:
  // - 9:00 AM daily: Pending Tasks reminder email
  // - 11:00 PM (23:00) daily: Full Website & Client Health, Mobile Responsive, SEO & Performance PDF audit
  // - Hourly (minute 5): Keyword Market Rank scheduled reporting (respects client daily/weekly/15d/monthly & timezone)
  setInterval(async () => {
    try {
      const now = new Date();
      const hour = now.getHours();
      const minute = now.getMinutes();
      const todayStr = now.toISOString().slice(0, 10);
      const hourKey = `${todayStr}-${String(hour).padStart(2, "0")}`;
      const port = process.env.PORT || "3000";

      if (hour === 9 && minute === 0 && globalForScheduler.xwsLastTaskReminderDate !== todayStr) {
        globalForScheduler.xwsLastTaskReminderDate = todayStr;
        await fetch(`http://127.0.0.1:${port}/api/tasks/daily-reminder`, {
          method: "GET",
        });
      }

      if (hour === 23 && minute === 0 && globalForScheduler.xwsLastSiteMonitorDate !== todayStr) {
        globalForScheduler.xwsLastSiteMonitorDate = todayStr;
        await fetch(`http://127.0.0.1:${port}/api/site-monitor/daily`, {
          method: "GET",
        });
      }

      if (minute === 5 && globalForScheduler.xwsLastKeywordMarketHour !== hourKey) {
        globalForScheduler.xwsLastKeywordMarketHour = hourKey;
        await fetch(`http://127.0.0.1:${port}/api/keyword-market/scheduler`, {
          method: "POST",
        });
      }
    } catch (err) {
      console.warn("[Scheduler] Tick error:", err);
    }
  }, 60 * 1000);
}
