import { NextRequest, NextResponse } from "next/server";
import {
  getPlatformAccounts,
  getPlatformAccountById,
  savePlatformAccount,
  deletePlatformAccount,
  updatePlatformAccountStatus,
} from "@/lib/marketing-db";
import { encryptToken, decryptToken, maskToken, isTokenExpiringSoon } from "@/lib/marketing-crypto";
import { validatePlatformToken } from "@/lib/marketing-platforms";
import { SocialPlatform } from "@/types/marketing";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const accounts = await getPlatformAccounts();
    const sanitized = accounts.map((acc) => {
      const decrypted = decryptToken(acc.access_token_encrypted);
      return {
        id: acc.id,
        platform: acc.platform,
        account_name: acc.account_name,
        account_id: acc.account_id,
        page_or_entity_id: acc.page_or_entity_id,
        masked_token: maskToken(decrypted),
        token_expires_at: acc.token_expires_at,
        is_expiring_soon: isTokenExpiringSoon(acc.token_expires_at),
        permissions: acc.permissions_json || [],
        connection_status: acc.connection_status,
        last_error_message: acc.last_error_message,
        last_verified_at: acc.last_verified_at,
        created_at: acc.created_at,
        updated_at: acc.updated_at,
      };
    });

    return NextResponse.json({ success: true, accounts: sanitized });
  } catch (err: any) {
    console.error("GET /api/marketing/integrations/accounts error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      platform,
      accountName,
      accountId,
      pageOrEntityId,
      accessToken,
      refreshToken,
      expiresAt,
      permissions,
      validateImmediately = true,
    } = body;

    if (!platform || !accountName || !accountId || !accessToken) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: platform, accountName, accountId, accessToken" },
        { status: 400 }
      );
    }

    let connectionStatus: "connected" | "error" = "connected";
    let lastError: string | null = null;
    let detectedPerms = Array.isArray(permissions) ? permissions : [];

    if (validateImmediately) {
      const val = await validatePlatformToken(platform as SocialPlatform, accessToken, pageOrEntityId || accountId);
      if (!val.valid) {
        connectionStatus = "error";
        lastError = val.errorMessage || "Token validation failed";
      } else {
        if (val.permissions && val.permissions.length > 0) {
          detectedPerms = Array.from(new Set([...detectedPerms, ...val.permissions]));
        }
      }
    }

    const encryptedAccess = encryptToken(accessToken);
    const encryptedRefresh = refreshToken ? encryptToken(refreshToken) : null;

    const newId = await savePlatformAccount({
      platform: platform as SocialPlatform,
      account_name: accountName,
      account_id: accountId,
      page_or_entity_id: pageOrEntityId || accountId,
      access_token_encrypted: encryptedAccess,
      refresh_token_encrypted: encryptedRefresh,
      token_expires_at: expiresAt || null,
      permissions_json: detectedPerms,
      connection_status: connectionStatus,
      last_error_message: lastError,
      last_verified_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: `Account for ${platform} connected successfully`,
      id: newId,
      status: connectionStatus,
      error: lastError,
    });
  } catch (err: any) {
    console.error("POST /api/marketing/integrations/accounts error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Account ID is required" }, { status: 400 });
    }

    const account = await getPlatformAccountById(id);
    if (!account) {
      return NextResponse.json({ success: false, error: "Account not found" }, { status: 404 });
    }

    const token = decryptToken(account.access_token_encrypted);
    const val = await validatePlatformToken(account.platform, token, account.page_or_entity_id);

    const newStatus = val.valid ? "connected" : "error";
    await updatePlatformAccountStatus(account.id, newStatus, val.errorMessage);

    return NextResponse.json({
      success: true,
      valid: val.valid,
      status: newStatus,
      message: val.valid ? "Connection verified successfully" : val.errorMessage,
    });
  } catch (err: any) {
    console.error("PUT /api/marketing/integrations/accounts error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get("id");
    let id = idParam ? parseInt(idParam, 10) : null;

    if (!id) {
      try {
        const body = await req.json();
        id = body.id;
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json({ success: false, error: "Account ID is required" }, { status: 400 });
    }

    await deletePlatformAccount(id);
    return NextResponse.json({ success: true, message: "Account disconnected successfully" });
  } catch (err: any) {
    console.error("DELETE /api/marketing/integrations/accounts error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
