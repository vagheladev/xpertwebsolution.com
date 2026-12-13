import { NextRequest, NextResponse } from "next/server";
import {
  getMarketingTopics,
  createMarketingTopic,
  updateMarketingTopicStatus,
  updateMarketingTopic,
} from "@/lib/marketing-db";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { generateTopicSuggestion, VERIFIED_RESEARCH_TOPICS } from "@/lib/marketing-topics";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    let topics = await getMarketingTopics(limit, category);

    // If table is completely empty, seed initial verified research topics
    if (topics.length === 0) {
      for (const t of VERIFIED_RESEARCH_TOPICS) {
        await createMarketingTopic(t);
      }
      topics = await getMarketingTopics(limit, category);
    }

    return NextResponse.json({ success: true, count: topics.length, topics });
  } catch (error: any) {
    console.error("GET /api/marketing/topics error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load marketing topics", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";

    if (body.action === "seed_more") {
      const existingRows: any[] = await queryDb(`SELECT LOWER(TRIM(topic)) AS t FROM marketing_topics`);
      const existingSet = new Set(existingRows.map((r) => String(r.t || "")));
      let addedCount = 0;

      for (const item of VERIFIED_RESEARCH_TOPICS) {
        if (!existingSet.has(item.topic.trim().toLowerCase())) {
          await createMarketingTopic(item);
          addedCount++;
        }
      }

      const updatedList = await getMarketingTopics(100);
      return NextResponse.json({
        success: true,
        addedCount,
        count: updatedList.length,
        topics: updatedList,
        message:
          addedCount > 0
            ? `Added ${addedCount} new verified trending topic(s)!`
            : "All curated trending topics are already loaded.",
      });
    }

    if (body.action === "generate") {
      const topicData = await generateTopicSuggestion({
        category: body.category,
        slot: body.slot,
        targetDate: body.targetDate,
      });

      const newId = await createMarketingTopic(topicData);

      await logAudit({
        userName: actorName,
        action: "GENERATE_MARKETING_TOPIC",
        module: "ai_marketing",
        recordId: newId,
        details: `Generated research topic: "${topicData.topic}" (${topicData.category})`,
      });

      return NextResponse.json({
        success: true,
        message: "Topic generated and saved successfully",
        id: newId,
        topic: { id: newId, ...topicData },
      });
    }

    // Manual creation
    if (!body.topic || !body.suggested_heading || !body.category) {
      return NextResponse.json(
        { success: false, error: "Missing required topic fields" },
        { status: 400 }
      );
    }

    const newId = await createMarketingTopic({
      category: body.category,
      topic: body.topic,
      suggested_heading: body.suggested_heading,
      target_audience: body.target_audience || "Enterprise Technology Leaders",
      search_intent: body.search_intent || "informational",
      why_it_matters: body.why_it_matters || "Strategic business modernization.",
      suggested_cta: body.suggested_cta || "Contact our engineering experts.",
      relevant_service_slug: body.relevant_service_slug || null,
      suggested_slot: body.suggested_slot || "morning",
      suggested_date: body.suggested_date || new Date().toISOString().split("T")[0],
      sources_and_references: body.sources_and_references || [],
      status: body.status || "suggested",
    });

    await logAudit({
      userName: actorName,
      action: "CREATE_MARKETING_TOPIC",
      module: "ai_marketing",
      recordId: newId,
      details: `Created custom marketing topic: "${body.topic}"`,
    });

    return NextResponse.json({ success: true, id: newId, message: "Topic created successfully" });
  } catch (error: any) {
    console.error("POST /api/marketing/topics error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create topic", details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";
    const id = Number(body.id);

    if (!id) {
      return NextResponse.json({ success: false, error: "Topic ID is required" }, { status: 400 });
    }
    if (!body.topic || !String(body.topic).trim()) {
      return NextResponse.json({ success: false, error: "Topic title is required" }, { status: 400 });
    }

    await updateMarketingTopic(id, {
      category: body.category,
      topic: String(body.topic).trim(),
      suggested_heading: String(body.suggested_heading || body.topic).trim(),
      target_audience: body.target_audience,
      search_intent: body.search_intent,
      why_it_matters: body.why_it_matters,
      suggested_cta: body.suggested_cta,
      relevant_service_slug: body.relevant_service_slug || null,
      status: body.status,
    });

    await logAudit({
      userName: actorName,
      action: "UPDATE_MARKETING_TOPIC",
      module: "ai_marketing",
      recordId: id,
      details: `Updated marketing topic ID ${id}: "${String(body.topic).trim()}"`,
    });

    return NextResponse.json({ success: true, message: "Topic updated successfully" });
  } catch (error: any) {
    console.error("PUT /api/marketing/topics error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update topic", details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";

    if (!body.id) {
      return NextResponse.json({ success: false, error: "Topic ID is required" }, { status: 400 });
    }

    if (body.status) {
      await updateMarketingTopicStatus(body.id, body.status);
    }

    await logAudit({
      userName: actorName,
      action: "UPDATE_MARKETING_TOPIC_STATUS",
      module: "ai_marketing",
      recordId: body.id,
      details: `Updated topic ID ${body.id} status to "${body.status}"`,
    });

    return NextResponse.json({ success: true, message: "Topic status updated" });
  } catch (error: any) {
    console.error("PATCH /api/marketing/topics error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update topic status", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const actorName = request.headers.get("x-actor-name") || "Admin";

    if (!id) {
      return NextResponse.json({ success: false, error: "Topic ID required" }, { status: 400 });
    }

    await executeDb(`DELETE FROM marketing_topics WHERE id = ?`, [id]);

    await logAudit({
      userName: actorName,
      action: "DELETE_MARKETING_TOPIC",
      module: "ai_marketing",
      recordId: id,
      details: `Deleted marketing topic ID ${id}`,
    });

    return NextResponse.json({ success: true, message: "Topic deleted successfully" });
  } catch (error: any) {
    console.error("DELETE /api/marketing/topics error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete topic", details: error.message },
      { status: 500 }
    );
  }
}
