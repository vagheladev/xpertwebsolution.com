import { NextRequest, NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { ensureHrSchema, generateAiTeamProfile } from "@/lib/hr-db";

export async function GET(request: NextRequest) {
  try {
    await ensureHrSchema();
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "true";

    const sql = includeAll
      ? `SELECT * FROM team_members ORDER BY display_order ASC, id ASC`
      : `SELECT * FROM team_members WHERE is_active = 1 ORDER BY display_order ASC, id ASC`;

    const rows = await queryDb<any>(sql);

    // Format skills and dates for frontend
    const members = rows.map((m) => {
      let parsedSkills: string[] = [];
      if (typeof m.skills === "string") {
        try {
          parsedSkills = JSON.parse(m.skills);
        } catch {
          parsedSkills = m.skills.split(",").map((s: string) => s.trim()).filter(Boolean);
        }
      } else if (Array.isArray(m.skills)) {
        parsedSkills = m.skills;
      }

      let parsedProjects: any[] = [];
      if (typeof m.featured_projects === "string" && m.featured_projects.trim()) {
        try {
          parsedProjects = JSON.parse(m.featured_projects);
        } catch {
          parsedProjects = [];
        }
      } else if (Array.isArray(m.featured_projects)) {
        parsedProjects = m.featured_projects;
      }

      const nameStr = m.name || `${m.first_name || ""} ${m.surname || ""}`.trim();
      const roleStr = m.role || "Software Engineer";
      const aiDefault = generateAiTeamProfile({
        name: nameStr,
        role: roleStr,
        skills: parsedSkills,
        experience: m.experience || "Experienced Specialist",
        bio: m.bio || "",
      });

      return {
        id: m.id,
        name: nameStr,
        first_name: m.first_name || "",
        surname: m.surname || "",
        role: roleStr,
        designation: m.designation || roleStr,
        category: m.category || "senior-programmer",
        experience: m.experience || "10 Years Experience",
        experience_years: m.experience_years || 10,
        email: m.email || "",
        phone: m.phone || "",
        bio: m.bio || "",
        skills: parsedSkills,
        photo_url: m.photo_url || "/img/team/leader-1.jpg",
        resume_url: m.resume_url || null,
        register_date: m.register_date ? new Date(m.register_date).toISOString().split("T")[0] : null,
        last_joining_date: m.last_joining_date ? new Date(m.last_joining_date).toISOString().split("T")[0] : null,
        linkedin_url: m.linkedin_url || "https://www.linkedin.com/in/xpert-web-solution-inc-52373184/",
        github_url: m.github_url || null,
        twitter_url: m.twitter_url || null,
        portfolio_url: m.portfolio_url || null,
        ai_keywords: m.ai_keywords || aiDefault.aiKeywords,
        ai_content: m.ai_content || aiDefault.aiContent,
        rating: Number(m.rating || 4.9),
        reviews_count: Number(m.reviews_count || 14),
        projects_completed: Number(m.projects_completed || 12),
        featured_projects: parsedProjects.length > 0 ? parsedProjects : aiDefault.featuredProjects,
        top_review: m.top_review || aiDefault.topReview,
        salary_monthly: Number(m.salary_monthly || 35000),
        source_applicant_id: m.source_applicant_id || null,
        display_order: m.display_order || 1,
        is_active: m.is_active === 1 || m.is_active === true,
        created_at: m.created_at,
      };
    });

    return NextResponse.json({ success: true, count: members.length, members });
  } catch (error: any) {
    console.error("GET /api/team error:", error.message);
    return NextResponse.json(
      { success: false, error: "Failed to fetch team members", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureHrSchema();
    const body = await request.json();
    const {
      action,
      id,
      first_name,
      surname,
      role,
      category,
      experience,
      experience_years,
      email,
      phone,
      bio,
      skills,
      photo_url,
      resume_url,
      register_date,
      last_joining_date,
      linkedin_url,
      github_url,
      twitter_url,
      portfolio_url,
      ai_keywords,
      ai_content,
      rating,
      reviews_count,
      projects_completed,
      featured_projects,
      top_review,
      salary_monthly,
      display_order,
      actorId,
      actorName,
    } = body;

    const fullName = `${(first_name || "").trim()} ${(surname || "").trim()}`.trim();
    const skillsArr = Array.isArray(skills)
      ? skills
      : typeof skills === "string"
      ? skills.split(",").map((s: string) => s.trim()).filter(Boolean)
      : [];
    const skillsJson = JSON.stringify(skillsArr);

    const generatedAi = generateAiTeamProfile({
      name: fullName || "Engineer",
      role: (role || "Software Engineer").trim(),
      skills: skillsArr,
      experience: experience || "5+ Years",
      bio: bio || "",
    });
    const featuredProjectsJson = featured_projects
      ? typeof featured_projects === "string"
        ? featured_projects
        : JSON.stringify(featured_projects)
      : JSON.stringify(generatedAi.featuredProjects);

    if (action === "create") {
      if (!first_name || !surname || !role) {
        return NextResponse.json(
          { success: false, error: "First name, surname, and role are required." },
          { status: 400 }
        );
      }

      const sql = `
        INSERT INTO team_members (
          name, first_name, surname, role, designation, category, experience, experience_years,
          email, phone, bio, skills, photo_url, resume_url, register_date, last_joining_date,
          linkedin_url, github_url, twitter_url, portfolio_url,
          ai_keywords, ai_content, rating, reviews_count, projects_completed,
          featured_projects, top_review, salary_monthly, display_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `;

      const result: any = await executeDb(sql, [
        fullName,
        first_name.trim(),
        surname.trim(),
        role.trim(),
        role.trim(),
        category || "senior-programmer",
        experience || "10 Years Experience",
        Number(experience_years) || 10,
        email || null,
        phone || null,
        bio || generatedAi.aiContent,
        skillsJson,
        photo_url || "/img/team/leader-1.jpg",
        resume_url || null,
        register_date || new Date().toISOString().split("T")[0],
        last_joining_date || new Date().toISOString().split("T")[0],
        linkedin_url || "https://www.linkedin.com/in/xpert-web-solution-inc-52373184/",
        github_url || null,
        twitter_url || null,
        portfolio_url || null,
        ai_keywords || generatedAi.aiKeywords,
        ai_content || generatedAi.aiContent,
        Number(rating) || 4.9,
        Number(reviews_count) || 14,
        Number(projects_completed) || 10,
        featuredProjectsJson,
        top_review || generatedAi.topReview,
        Number(salary_monthly) || 35000,
        Number(display_order) || 1,
      ]);

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "CREATE_TEAM_MEMBER",
        module: "team_members",
        recordId: result?.insertId,
        details: `Added new engineer: ${fullName} (${role})`,
      });

      return NextResponse.json({
        success: true,
        message: `Team member "${fullName}" created successfully!`,
        id: result?.insertId,
      });
    }

    if (action === "update") {
      if (!id || !first_name || !surname || !role) {
        return NextResponse.json(
          { success: false, error: "ID, first name, surname, and role are required for update." },
          { status: 400 }
        );
      }

      const sql = `
        UPDATE team_members SET
          name = ?,
          first_name = ?,
          surname = ?,
          role = ?,
          designation = ?,
          category = ?,
          experience = ?,
          experience_years = ?,
          email = COALESCE(?, email),
          phone = COALESCE(?, phone),
          bio = ?,
          skills = ?,
          photo_url = ?,
          resume_url = ?,
          register_date = ?,
          last_joining_date = ?,
          linkedin_url = ?,
          github_url = ?,
          twitter_url = ?,
          portfolio_url = ?,
          ai_keywords = ?,
          ai_content = ?,
          rating = ?,
          reviews_count = ?,
          projects_completed = ?,
          featured_projects = ?,
          top_review = ?,
          salary_monthly = ?,
          display_order = ?
        WHERE id = ?
      `;

      await executeDb(sql, [
        fullName,
        first_name.trim(),
        surname.trim(),
        role.trim(),
        role.trim(),
        category || "senior-programmer",
        experience || "10 Years Experience",
        Number(experience_years) || 10,
        email || null,
        phone || null,
        bio || generatedAi.aiContent,
        skillsJson,
        photo_url || "/img/team/leader-1.jpg",
        resume_url || null,
        register_date || null,
        last_joining_date || null,
        linkedin_url || "https://www.linkedin.com/in/xpert-web-solution-inc-52373184/",
        github_url || null,
        twitter_url || null,
        portfolio_url || null,
        ai_keywords || generatedAi.aiKeywords,
        ai_content || generatedAi.aiContent,
        Number(rating) || 4.9,
        Number(reviews_count) || 14,
        Number(projects_completed) || 10,
        featuredProjectsJson,
        top_review || generatedAi.topReview,
        Number(salary_monthly) || 35000,
        Number(display_order) || 1,
        Number(id),
      ]);

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "UPDATE_TEAM_MEMBER",
        module: "team_members",
        recordId: id,
        details: `Updated details for ${fullName}`,
      });

      return NextResponse.json({
        success: true,
        message: `Team member "${fullName}" updated successfully!`,
      });
    }

    if (action === "toggle") {
      if (!id) {
        return NextResponse.json({ success: false, error: "ID is required." }, { status: 400 });
      }

      const rows = await queryDb<any>(`SELECT is_active, name FROM team_members WHERE id = ?`, [Number(id)]);
      if (rows.length === 0) {
        return NextResponse.json({ success: false, error: "Team member not found." }, { status: 404 });
      }

      const newStatus = rows[0].is_active === 1 ? 0 : 1;
      await executeDb(`UPDATE team_members SET is_active = ? WHERE id = ?`, [newStatus, Number(id)]);

      // Sync user login status
      const memberRows = await queryDb<any>(`SELECT email FROM team_members WHERE id = ?`, [Number(id)]);
      if (memberRows.length > 0 && memberRows[0].email) {
        await executeDb(`UPDATE users SET status = ? WHERE email = ?`, [newStatus === 1 ? 'active' : 'inactive', memberRows[0].email]);
      }

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: newStatus === 1 ? "ACTIVATE_TEAM_MEMBER" : "PAUSE_TEAM_MEMBER",
        module: "team_members",
        recordId: id,
        details: `Toggled active status of ${rows[0].name} to ${newStatus === 1 ? "Active" : "Inactive"}`,
      });

      return NextResponse.json({
        success: true,
        message: `Team member status updated to ${newStatus === 1 ? "Active" : "Inactive"}!`,
        is_active: newStatus === 1,
      });
    }

    if (action === "delete") {
      if (!id) {
        return NextResponse.json({ success: false, error: "ID is required." }, { status: 400 });
      }

      const rows = await queryDb<any>(`SELECT name FROM team_members WHERE id = ?`, [Number(id)]);
      const name = rows[0]?.name || `ID #${id}`;

      await executeDb(`DELETE FROM team_members WHERE id = ?`, [Number(id)]);

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "DELETE_TEAM_MEMBER",
        module: "team_members",
        recordId: id,
        details: `Deleted team member: ${name}`,
      });

      return NextResponse.json({
        success: true,
        message: `Team member "${name}" removed from database.`,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action." }, { status: 400 });
  } catch (error: any) {
    console.error("POST /api/team error:", error.message);
    return NextResponse.json(
      { success: false, error: "Failed to process team member action", details: error.message },
      { status: 500 }
    );
  }
}
