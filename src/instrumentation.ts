function getTimeInZone(date: Date, timeZone: string) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
    const hour = get("hour") === "24" ? "00" : get("hour");
    const minute = get("minute");
    const dateStr = `${get("year")}-${get("month")}-${get("day")}`;
    return { dateStr, hour, minute, hhmm: `${hour}:${minute}` };
  } catch {
    const iso = date.toISOString();
    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");
    return { dateStr: iso.slice(0, 10), hour, minute, hhmm: `${hour}:${minute}` };
  }
}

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

  // Check every 60 seconds using configured system_timezone & custom cron times from system_settings
  setInterval(async () => {
    try {
      const { queryDb } = await import("@/lib/db");
      const rows: any[] = await queryDb(
        `SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN (
          'system_timezone',
          'cron_task_reminder_time', 'cron_task_reminder_enabled',
          'cron_site_monitor_time', 'cron_site_monitor_enabled',
          'cron_keyword_market_minute', 'cron_keyword_market_enabled',
          'email_notifications_enabled', 'email_notify_reminder', 'email_notify_site_monitor', 'email_notify_seo_report'
        )`
      ).catch(() => []);

      const cfg: Record<string, string> = {};
      for (const r of rows) cfg[r.setting_key] = String(r.setting_value ?? "").trim();

      const isOn = (key: string, def = true) => {
        if (cfg[key] === undefined || cfg[key] === "") return def;
        const v = cfg[key].toLowerCase();
        return v !== "false" && v !== "0" && v !== "off";
      };

      const tz = cfg.system_timezone || "Asia/Kolkata";
      const nowInfo = getTimeInZone(new Date(), tz);
      const hourKey = `${nowInfo.dateStr}-${nowInfo.hour}`;
      const port = process.env.PORT || "3000";

      const masterEmailOn = isOn("email_notifications_enabled", true);
      const taskTime = cfg.cron_task_reminder_time || "09:00";
      const siteTime = cfg.cron_site_monitor_time || "23:00";
      const kwMinute = String(Number(cfg.cron_keyword_market_minute || "5")).padStart(2, "0");

      if (
        isOn("cron_task_reminder_enabled", true) &&
        masterEmailOn &&
        isOn("email_notify_reminder", true) &&
        nowInfo.hhmm === taskTime &&
        globalForScheduler.xwsLastTaskReminderDate !== nowInfo.dateStr
      ) {
        globalForScheduler.xwsLastTaskReminderDate = nowInfo.dateStr;
        await fetch(`http://127.0.0.1:${port}/api/tasks/daily-reminder`, {
          method: "GET",
        });
      }

      if (
        isOn("cron_site_monitor_enabled", true) &&
        masterEmailOn &&
        isOn("email_notify_site_monitor", true) &&
        nowInfo.hhmm === siteTime &&
        globalForScheduler.xwsLastSiteMonitorDate !== nowInfo.dateStr
      ) {
        globalForScheduler.xwsLastSiteMonitorDate = nowInfo.dateStr;
        await fetch(`http://127.0.0.1:${port}/api/site-monitor/daily`, {
          method: "GET",
        });
      }

      if (
        isOn("cron_keyword_market_enabled", true) &&
        masterEmailOn &&
        isOn("email_notify_seo_report", true) &&
        nowInfo.minute === kwMinute &&
        globalForScheduler.xwsLastKeywordMarketHour !== hourKey
      ) {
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
