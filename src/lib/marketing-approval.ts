import { ContentApprovalStatus, MarketingContent, SocialPlatform, WORKFLOW_STATES } from "@/types/marketing";
import {
  getMarketingContentById,
  updateMarketingContent,
  createMarketingContent,
  schedulePost,
  formatMySqlDateTime,
} from "@/lib/marketing-db";
import { executeDb, logAudit } from "@/lib/db";

// Re-export WORKFLOW_STATES
export { WORKFLOW_STATES };

export async function approveContent(contentId: number, actorName = "Admin"): Promise<MarketingContent> {
  const content = await getMarketingContentById(contentId);
  if (!content) throw new Error(`Content #${contentId} not found`);

  await updateMarketingContent(
    contentId,
    {
      status: "approved",
      approved_by: actorName,
      approved_at: new Date().toISOString(),
      rejection_reason: null,
    },
    actorName
  );

  await logAudit({
    userName: actorName,
    action: "APPROVE_MARKETING_CONTENT",
    module: "ai_marketing",
    recordId: contentId,
    details: `Approved marketing post: "${content.main_heading}"`,
  });

  return (await getMarketingContentById(contentId))!;
}

export async function rejectContent(contentId: number, reason: string, actorName = "Admin"): Promise<MarketingContent> {
  const content = await getMarketingContentById(contentId);
  if (!content) throw new Error(`Content #${contentId} not found`);

  await updateMarketingContent(
    contentId,
    {
      status: "rejected",
      rejection_reason: reason || "Quality standards not met",
      approved_by: null,
      approved_at: null,
    },
    actorName
  );

  await logAudit({
    userName: actorName,
    action: "REJECT_MARKETING_CONTENT",
    module: "ai_marketing",
    recordId: contentId,
    details: `Rejected marketing post #${contentId}. Reason: ${reason}`,
  });

  return (await getMarketingContentById(contentId))!;
}

export async function duplicateContent(contentId: number, actorName = "Admin"): Promise<number> {
  const content = await getMarketingContentById(contentId);
  if (!content) throw new Error(`Content #${contentId} not found`);

  const clonedId = await createMarketingContent({
    topic_id: content.topic_id,
    content_type: content.content_type,
    main_heading: `${content.main_heading} (Copy)`,
    secondary_heading: content.secondary_heading,
    short_description: content.short_description,
    full_caption: content.full_caption,
    caption_linkedin: content.caption_linkedin,
    caption_facebook: content.caption_facebook,
    caption_instagram: content.caption_instagram,
    caption_gmb: content.caption_gmb,
    hashtags: content.hashtags,
    call_to_action: content.call_to_action,
    target_url: content.target_url,
    utm_source: content.utm_source,
    utm_medium: content.utm_medium,
    utm_campaign: content.utm_campaign,
    status: "draft",
    rejection_reason: null,
    created_by: actorName,
    approved_by: null,
    approved_at: null,
  });

  await logAudit({
    userName: actorName,
    action: "DUPLICATE_MARKETING_CONTENT",
    module: "ai_marketing",
    recordId: clonedId,
    details: `Cloned post #${contentId} into new draft #${clonedId}`,
  });

  return clonedId;
}

export async function scheduleContentForPublish(
  contentId: number,
  options: {
    slot?: "morning" | "evening" | "custom";
    scheduledAt: string;
    platforms: SocialPlatform[];
    imageId?: number | null;
  },
  actorName = "Admin"
): Promise<number> {
  const content = await getMarketingContentById(contentId);
  if (!content) throw new Error(`Content #${contentId} not found`);

  // Ensure content is approved
  await updateMarketingContent(contentId, { status: "scheduled" }, actorName);

  const scheduleId = await schedulePost({
    content_id: contentId,
    image_id: options.imageId || null,
    slot: options.slot || "morning",
    scheduled_at: options.scheduledAt,
    platforms: options.platforms || ["linkedin", "facebook", "instagram", "google_business"],
    status: "scheduled",
    attempts: 0,
    max_retries: 3,
    last_attempt_at: null,
    error_message: null,
  });

  await logAudit({
    userName: actorName,
    action: "SCHEDULE_MARKETING_CONTENT",
    module: "ai_marketing",
    recordId: contentId,
    details: `Scheduled post #${contentId} for ${options.scheduledAt} (Slot: ${options.slot})`,
  });

  return scheduleId;
}
