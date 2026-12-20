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
    xwsCronLastRunMap?: Record<string, string>;
  };

  if (globalForScheduler.xwsTaskReminderStarted) return;
  globalForScheduler.xwsTaskReminderStarted = true;
  if (!globalForScheduler.xwsCronLastRunMap) globalForScheduler.xwsCronLastRunMap = {};

  // Dynamic 60-second scheduler iterating over CRON_REGISTRY returned by /api/admin/settings
  setInterval(async () => {
    try {
      const port = process.env.PORT || "3000";
      let cfg: Record<string, string> = {};
      let cronJobs: any[] = [];
      try {
        const settingsRes = await fetch(`http://127.0.0.1:${port}/api/admin/settings`, {
          method: "GET",
          cache: "no-store",
        });
        if (settingsRes.ok) {
          const d = await settingsRes.json();
          if (d?.settings) cfg = d.settings;
          if (Array.isArray(d?.cronJobs)) cronJobs = d.cronJobs;
        }
      } catch {}

      const isOn = (key: string, def = true) => {
        if (cfg[key] === undefined || cfg[key] === "") return def;
        const v = String(cfg[key]).trim().toLowerCase();
        return v !== "false" && v !== "0" && v !== "off";
      };

      const tz = cfg.system_timezone || "Asia/Kolkata";
      const nowInfo = getTimeInZone(new Date(), tz);
      const dayOfMonth = nowInfo.dateStr.slice(8, 10);
      const monthKey = nowInfo.dateStr.slice(0, 7);
      const hourKey = `${nowInfo.dateStr}-${nowInfo.hour}`;
      const masterEmailOn = isOn("email_notifications_enabled", true);

      for (const job of cronJobs) {
        if (!job.enabled) continue;
        if (job.emailModuleKey && (!masterEmailOn || !isOn(`email_notify_${job.emailModuleKey}`, true))) {
          continue;
        }

        let due = false;
        let runStamp = nowInfo.dateStr;

        if (job.frequency === "daily") {
          due = nowInfo.hhmm === (job.time || "09:00");
          runStamp = nowInfo.dateStr;
        } else if (job.frequency === "monthly") {
          due = dayOfMonth === "01" && nowInfo.hhmm === (job.time || "09:30");
          runStamp = monthKey;
        } else if (job.frequency === "hourly") {
          const targetMin = String(Number(job.minute || "5")).padStart(2, "0");
          due = nowInfo.minute === targetMin;
          runStamp = hourKey;
        }

        if (due && globalForScheduler.xwsCronLastRunMap![job.key] !== runStamp) {
          globalForScheduler.xwsCronLastRunMap![job.key] = runStamp;
          await fetch(`http://127.0.0.1:${port}${job.endpoint}`, {
            method: job.method || "GET",
            headers: job.payload ? { "Content-Type": "application/json" } : undefined,
            body: job.payload ? JSON.stringify(job.payload) : undefined,
          }).catch(() => {});
        }
      }

      // Always allow scheduled festival campaigns check on /api/occasions/cron
      await fetch(`http://127.0.0.1:${port}/api/occasions/cron`, {
        method: "GET",
        cache: "no-store",
      }).catch(() => {});

      // Controlled Site Monitor Email Queue dispatcher (respects randomized windows & Gmail limits)
      await fetch(`http://127.0.0.1:${port}/api/site-monitor/queue`, {
        method: "GET",
        cache: "no-store",
      }).catch(() => {});
    } catch (err) {
      console.warn("[Scheduler] Tick error:", err);
    }
  }, 60 * 1000);
}
