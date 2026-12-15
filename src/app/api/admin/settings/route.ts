import { NextRequest, NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { sendTestSmtpEmail } from "@/lib/mailer";
import { createSystemNotification } from "@/lib/notifications";
import { CRON_REGISTRY } from "@/lib/cron-registry";

export async function GET(request: NextRequest) {
  try {
    const settingsRows: any[] = await queryDb(
      "SELECT setting_key, setting_value, setting_group FROM system_settings"
    );

    const settings: Record<string, string> = {};
    for (const row of settingsRows) {
      settings[row.setting_key] = row.setting_value || "";
    }

    const notifications: any[] = await queryDb(
      "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 30"
    );

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    const now = new Date();
    const configuredTimezone = settings.system_timezone || "Asia/Kolkata";
    const serverTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    const cronJobs = CRON_REGISTRY.map((j) => {
      const enRaw = settings[`cron_${j.key}_enabled`];
      const enabled =
        enRaw !== undefined && enRaw !== ""
          ? enRaw !== "false" && enRaw !== "0" && enRaw !== "off"
          : j.defaultEnabled;
      return {
        ...j,
        enabled,
        time: settings[`cron_${j.key}_time`] || j.defaultTime || "",
        minute: settings[`cron_${j.key}_minute`] || j.defaultMinute || "",
      };
    });

    return NextResponse.json({
      success: true,
      settings,
      cronJobs,
      notifications,
      unreadCount,
      serverTime: {
        iso: now.toISOString(),
        epochMs: now.getTime(),
        serverTimezone,
        configuredTimezone,
      },
    });
  } catch (error: any) {
    console.error("GET /api/admin/settings error:", error.message);
    return NextResponse.json(
      { success: false, error: "Failed to load settings: " + error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, actorId, actorName } = body;

    // 1. TEST SMTP CONNECTION (Supports provider: 'server' | 'gmail')
    if (action === "test_smtp") {
      const { testEmail, provider } = body;
      const targetProvider: "server" | "gmail" | undefined =
        provider === "gmail" ? "gmail" : provider === "server" ? "server" : undefined;
      const testResult = await sendTestSmtpEmail(testEmail, targetProvider);
      return NextResponse.json(testResult);
    }

    // 1B. TEST SYSTEM NOTIFICATION EMAIL DISPATCH
    if (action === "test_notification") {
      const result = await createSystemNotification({
        type: "system",
        title: "Test System Notification Alert",
        message: "This is a verification alert sent to confirm that all generated system notifications are automatically dispatched to your configured email address.",
        link: "/admin",
        metadata: {
          test_event: "SUCCESS",
          sender: "Xpert Web Solution Notification Engine",
          timestamp: new Date().toLocaleString(),
        },
      });
      return NextResponse.json(result);
    }

    // 2. UPDATE SYSTEM SETTINGS (Key-Value map)
    if (action === "update_settings") {
      const { settings } = body;
      if (!settings || typeof settings !== "object") {
        return NextResponse.json({ success: false, error: "No settings provided" }, { status: 400 });
      }

      // If company_whatsapp was provided and social_whatsapp was not, auto-generate social_whatsapp
      if (settings.company_whatsapp && !settings.social_whatsapp) {
        const cleanWa = String(settings.company_whatsapp).replace(/[^\d]/g, "");
        settings.social_whatsapp = `https://wa.me/${cleanWa}?text=Hello%20Xpert%20Web%20Solution%20Support`;
      }

      for (const [key, value] of Object.entries(settings)) {
        await executeDb(
          `INSERT INTO system_settings (setting_key, setting_value)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
          [key, String(value ?? "")]
        );
      }

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "UPDATE_SYSTEM_SETTINGS",
        module: "settings",
        details: `Updated ${Object.keys(settings).length} settings (${Object.keys(settings).join(", ")})`,
      });

      return NextResponse.json({
        success: true,
        message: "Settings saved successfully to database!",
      });
    }

    // 3. CHANGE ADMIN EMAIL
    if (action === "change_email") {
      const { newEmail } = body;
      if (!newEmail || !newEmail.includes("@")) {
        return NextResponse.json(
          { success: false, error: "Please enter a valid email address." },
          { status: 400 }
        );
      }

      const uid = actorId || 1;

      // Update in users table
      await executeDb("UPDATE users SET email = ? WHERE id = ?", [newEmail.trim(), uid]);

      // Update in system_settings
      await executeDb(
        `INSERT INTO system_settings (setting_key, setting_value, setting_group)
         VALUES ('admin_email', ?, 'admin')
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [newEmail.trim()]
      );

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "CHANGE_ADMIN_EMAIL",
        module: "settings",
        details: `Changed admin email to ${newEmail.trim()}`,
      });

      return NextResponse.json({
        success: true,
        message: `Admin email updated to ${newEmail.trim()}!`,
        newEmail: newEmail.trim(),
      });
    }

    // 4. CHANGE PASSWORD
    if (action === "change_password") {
      const { currentPassword, newPassword } = body;
      if (!newPassword || newPassword.length < 3) {
        return NextResponse.json(
          { success: false, error: "New password must be at least 3 characters." },
          { status: 400 }
        );
      }

      const uid = actorId || 1;
      const userRows: any[] = await queryDb("SELECT id, password FROM users WHERE id = ?", [uid]);
      if (userRows.length === 0) {
        return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
      }

      if (currentPassword && userRows[0].password !== currentPassword) {
        return NextResponse.json(
          { success: false, error: "Current password does not match." },
          { status: 400 }
        );
      }

      await executeDb("UPDATE users SET password = ? WHERE id = ?", [newPassword, uid]);

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "CHANGE_ADMIN_PASSWORD",
        module: "settings",
        details: "Admin password successfully updated",
      });

      return NextResponse.json({
        success: true,
        message: "Password changed successfully! Keep it secure.",
      });
    }

    // 5. UPDATE PROFILE
    if (action === "change_profile") {
      const { firstName, lastName, mobile } = body;
      const uid = actorId || 1;

      await executeDb(
        "UPDATE users SET first_name = ?, last_name = ?, mobile = ? WHERE id = ? OR role = 'admin'",
        [firstName || "Admin", lastName || "", mobile || "", uid]
      );

      if (mobile) {
        await executeDb(
          "INSERT INTO system_settings (setting_key, setting_value, setting_group) VALUES ('admin_mobile', ?, 'admin') ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
          [mobile]
        );
        await executeDb(
          "INSERT INTO system_settings (setting_key, setting_value, setting_group) VALUES ('company_phone', ?, 'general') ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
          [mobile]
        );
      }
      if (firstName) {
        await executeDb(
          "INSERT INTO system_settings (setting_key, setting_value, setting_group) VALUES ('admin_first_name', ?, 'admin') ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
          [firstName]
        );
      }
      if (lastName) {
        await executeDb(
          "INSERT INTO system_settings (setting_key, setting_value, setting_group) VALUES ('admin_last_name', ?, 'admin') ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
          [lastName]
        );
      }

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "UPDATE_ADMIN_PROFILE",
        module: "settings",
        details: `Updated admin profile: ${firstName} ${lastName} (${mobile})`,
      });

      return NextResponse.json({
        success: true,
        message: "Admin profile and mobile number updated successfully!",
        user: {
          id: uid,
          name: `${firstName} ${lastName}`.trim(),
          first_name: firstName,
          last_name: lastName,
          mobile,
        },
      });
    }

    // 6. NOTIFICATIONS: MARK READ OR CLEAR
    if (action === "mark_notifications_read") {
      const { notificationId } = body;
      if (notificationId) {
        await executeDb("UPDATE notifications SET is_read = 1 WHERE id = ?", [notificationId]);
      } else {
        await executeDb("UPDATE notifications SET is_read = 1 WHERE is_read = 0");
      }
      return NextResponse.json({ success: true, message: "Notifications updated." });
    }

    return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 });
  } catch (error: any) {
    console.error("POST /api/admin/settings error:", error.message);
    return NextResponse.json(
      { success: false, error: "Settings operation failed: " + error.message },
      { status: 500 }
    );
  }
}
