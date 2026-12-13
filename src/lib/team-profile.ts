export function generateAiTeamProfile(params: {
  name: string;
  role: string;
  skills: string[];
  experience?: string;
  bio?: string;
}) {
  const skillsList =
    params.skills.length > 0 ? params.skills : ["Next.js", "TypeScript", "AI Engineering"];
  const aiKeywords = [
    params.role,
    `${params.name} Xpert Web Solution`,
    ...skillsList.slice(0, 5),
    "Enterprise Software Architect",
  ].join(", ");

  const aiContent =
    params.bio && params.bio.length > 60
      ? params.bio
      : `${params.name} serves as ${params.role} at XPERT WEB SOLUTION (${
          params.experience || "Experienced Specialist"
        }), delivering high-performance enterprise platforms, autonomous AI integrations, and scalable cloud solutions built with ${skillsList
          .slice(0, 4)
          .join(", ")}.`;

  const featuredProjects = [
    {
      title: "Enterprise AI & Automation Platform",
      role: params.role,
      outcome: "Reduced manual workflow processing by 72% with sub-second API telemetry.",
    },
    {
      title: "Scalable Multi-Tenant Cloud ERP Suite",
      role: `Lead ${skillsList[0] || "Full-Stack"} Contributor`,
      outcome: "99.98% uptime across global enterprise client deployments.",
    },
  ];

  const topReview = `"${params.name} delivered clean, well-architected ${
    skillsList[0] || "software"
  } milestones ahead of schedule with outstanding engineering rigor." — Verified Enterprise Client (5.0/5)`;

  return {
    aiKeywords,
    aiContent,
    featuredProjects,
    topReview,
  };
}
