import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { sendOtpEmail } from "@/lib/mailer";

function getBackupsFolderPath(): string {
  if (process.env.BACKUP_STORAGE_DIR) {
    return path.resolve(process.env.BACKUP_STORAGE_DIR);
  }
  const prodPath = "/var/www/xpertwebsolution.com/.xws-backups";
  if (fs.existsSync(prodPath)) return prodPath;
  return path.join(process.cwd(), ".xws-backups");
}

function getSigningSecret(): string {
  return (
    process.env.JWT_SECRET ||
    process.env.BACKUP_ENCRYPTION_KEY ||
    process.env.DB_PASSWORD ||
    "xws-backups-2fa-secret"
  );
}

function sign2faToken(payload: {
  actorId: number;
  purpose: "list" | "delete";
  fileName?: string;
  exp: number;
}): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

function verify2faToken(
  token: string,
  expectedActorId: number,
  expectedPurpose: "list" | "delete",
  expectedFileName?: string
): { valid: boolean; reason?: string } {
  if (!token || !token.includes(".")) {
    return { valid: false, reason: "Two-step verification required." };
  }
  const [data, sig] = token.split(".");
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");

  if (
    sig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
  ) {
    return { valid: false, reason: "Invalid 2FA verification token." };
  }

  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (Date.now() > Number(parsed.exp || 0)) {
      return { valid: false, reason: "2FA verification expired. Please verify again." };
    }
    if (Number(parsed.actorId) !== Number(expectedActorId)) {
      return { valid: false, reason: "2FA token does not match current admin user." };
    }
    if (parsed.purpose !== expectedPurpose) {
      return { valid: false, reason: "2FA token purpose mismatch." };
    }
    if (expectedPurpose === "delete" && parsed.fileName !== expectedFileName) {
      return { valid: false, reason: "2FA token does not match target filename." };
    }
    return { valid: true };
  } catch {
    return { valid: false, reason: "Malformed 2FA token." };
  }
}

async function getVerifiedAdminUser(actorId?: number | string | null) {
  if (!actorId) return null;
  const rows: any[] = await queryDb(
    `SELECT id, first_name, last_name, email, role, status, otp, otp_expiry FROM users WHERE id = ? LIMIT 1`,
    [Number(actorId)]
  );
  if (!rows.length) return null;
  const u = rows[0];
  const role = String(u.role || "").toLowerCase();
  if (role !== "admin" && role !== "super_admin") return null;
  if (u.status && String(u.status).toLowerCase() !== "active") return null;
  return u;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action, actorId } = body;

    const adminUser = await getVerifiedAdminUser(actorId);
    if (!adminUser) {
      return NextResponse.json(
        { success: false, message: "Admin authentication required." },
        { status: 403 }
      );
    }
    const adminName =
      `${adminUser.first_name || ""} ${adminUser.last_name || ""}`.trim() ||
      adminUser.email ||
      "Admin";

    // 1. SEND EXISTING 2FA OTP EMAIL
    if (action === "send_2fa") {
      const purpose = body.purpose === "delete" ? "delete" : "list";
      const numericOtp = Math.floor(100000 + Math.random() * 900000).toString();
      await executeDb(
        `UPDATE users SET otp = ?, otp_expiry = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?`,
        [numericOtp, adminUser.id]
      );
      const emailRes = await sendOtpEmail(adminUser.email, numericOtp, adminName);
      await logAudit({
        userId: adminUser.id,
        userName: adminName,
        action: "BACKUPS_2FA_SENT",
        module: "backup",
        details: `Sent 2FA verification code to ${adminUser.email} for Backups (${purpose})`,
      });
      return NextResponse.json({
        success: true,
        email: adminUser.email,
        emailSent: emailRes.success,
        message: `6-digit 2FA verification code sent to ${adminUser.email}.`,
      });
    }

    // 2. VERIFY EXISTING 2FA OTP
    if (action === "verify_2fa") {
      const otp = String(body.otp || "").trim();
      const purpose: "list" | "delete" = body.purpose === "delete" ? "delete" : "list";
      const fileName = body.fileName ? String(body.fileName) : undefined;

      if (!otp) {
        return NextResponse.json({ success: false, message: "Enter the 6-digit 2FA code." }, { status: 400 });
      }
      if (!adminUser.otp || String(adminUser.otp).trim() !== otp) {
        return NextResponse.json({ success: false, message: "Invalid 2FA verification code." }, { status: 401 });
      }
      if (adminUser.otp_expiry && new Date(adminUser.otp_expiry).getTime() < Date.now()) {
        return NextResponse.json({ success: false, message: "2FA code expired. Please request a new one." }, { status: 401 });
      }

      await executeDb(`UPDATE users SET otp = NULL, otp_expiry = NULL WHERE id = ?`, [adminUser.id]);
      const twoFactorToken = sign2faToken({
        actorId: Number(adminUser.id),
        purpose,
        fileName,
        exp: Date.now() + 10 * 60 * 1000,
      });

      return NextResponse.json({
        success: true,
        twoFactorToken,
        message: "2FA verified successfully.",
      });
    }

    // 3. LIST ONLY FILES IN BACKUPS FOLDER (NO SUBFOLDERS), NEWEST FIRST
    if (action === "list_files") {
      const check = verify2faToken(String(body.twoFactorToken || ""), Number(adminUser.id), "list");
      if (!check.valid) {
        return NextResponse.json({ success: false, requires2FA: true, message: check.reason }, { status: 401 });
      }

      const dir = getBackupsFolderPath();
      if (!fs.existsSync(dir)) {
        return NextResponse.json({ success: true, directory: dir, files: [] });
      }

      const entries = fs.readdirSync(dir, { withFileTypes: true });
      const files = entries
        .filter((e) => e.isFile())
        .map((e) => {
          const full = path.join(dir, e.name);
          const st = fs.statSync(full);
          return {
            name: e.name,
            sizeBytes: st.size,
            modifiedAt: st.mtime.toISOString(),
            mtimeMs: st.mtimeMs,
          };
        })
        .sort((a, b) => b.mtimeMs - a.mtimeMs);

      return NextResponse.json({ success: true, directory: dir, files });
    }

    // 4. DELETE FILE WITH STRICT PLAIN-FILENAME & PATH CONTAINMENT + 2FA + AUDIT LOG
    if (action === "delete_file") {
      const fileName = String(body.fileName || "");
      const check = verify2faToken(
        String(body.twoFactorToken || ""),
        Number(adminUser.id),
        "delete",
        fileName
      );
      if (!check.valid) {
        return NextResponse.json({ success: false, requires2FA: true, message: check.reason }, { status: 401 });
      }

      // Reject '/', '\', '..', NUL, or non-plain filenames
      if (
        !fileName ||
        fileName.includes("/") ||
        fileName.includes("\\") ||
        fileName.includes("..") ||
        fileName.includes("\0") ||
        path.basename(fileName) !== fileName
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid filename: only a plain filename in the backups folder is allowed." },
          { status: 400 }
        );
      }

      const dir = path.resolve(getBackupsFolderPath());
      if (!fs.existsSync(dir)) {
        return NextResponse.json({ success: false, message: "Backups directory does not exist." }, { status: 404 });
      }

      // Match against actual file entries in that folder (not subfolders)
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      const match = entries.find((e) => e.isFile() && e.name === fileName);
      if (!match) {
        return NextResponse.json(
          { success: false, message: "File not found in backups folder." },
          { status: 404 }
        );
      }

      const resolvedTarget = path.resolve(dir, match.name);
      if (!resolvedTarget.startsWith(dir + path.sep)) {
        return NextResponse.json(
          { success: false, message: "Access denied: path resolves outside the backups folder." },
          { status: 400 }
        );
      }

      fs.unlinkSync(resolvedTarget);
      const deletedAtIso = new Date().toISOString();

      await logAudit({
        userId: adminUser.id,
        userName: adminName,
        action: "BACKUP_FILE_DELETED",
        module: "backup",
        details: `Admin ${adminName} (ID ${adminUser.id}) deleted backup file "${match.name}" at ${deletedAtIso}`,
      });

      return NextResponse.json({
        success: true,
        deletedFile: match.name,
        deletedBy: adminName,
        deletedAt: deletedAtIso,
        message: `Deleted "${match.name}" and logged action.`,
      });
    }

    return NextResponse.json({ success: false, message: "Invalid action." }, { status: 400 });
  } catch (err: any) {
    console.error("POST /api/admin/backups-folder error:", err);
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
