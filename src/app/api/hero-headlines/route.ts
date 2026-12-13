import { NextResponse } from 'next/server';
import { queryDb, executeDb, logAudit } from '@/lib/db';

const FALLBACK_HEADLINES = [
  {
    id: 1,
    badge_text: 'Next-Gen AI & Enterprise Software Engineering • High-Speed Web Hosting',
    title_prefix: 'Building Intelligent ',
    title_highlight: 'Digital Solutions for Tomorrow.',
    subtitle: 'We help businesses transform their ideas into intelligent digital products through AI development, Agentic AI, custom software engineering and business automation.',
    cta_primary_text: 'Start Your Project',
    cta_primary_link: '/contact',
    cta_secondary_text: 'Explore Web Hosting',
    cta_secondary_link: '/hosting',
    display_order: 1,
    is_active: 1,
  },
  {
    id: 2,
    badge_text: 'Autonomous AI Pipelines • Zero-Hallucination Enterprise RAG',
    title_prefix: 'Architecting Autonomous ',
    title_highlight: 'AI & Workflow Agents.',
    subtitle: 'We design multi-agent tool orchestration, enterprise retrieval-augmented generation (RAG), and private neural networks that automate complex business operations with precision.',
    cta_primary_text: 'Explore AI Engineering',
    cta_primary_link: '/services#ai-integration',
    cta_secondary_text: 'View AI Case Studies',
    cta_secondary_link: '/projects',
    display_order: 2,
    is_active: 1,
  },
  {
    id: 3,
    badge_text: 'Next.js 15 Edge SSR • Microservices & Resilient APIs',
    title_prefix: 'High-Scale Modern ',
    title_highlight: 'Web & Cloud Platforms.',
    subtitle: 'Sub-second React & Next.js 15 edge applications, high-concurrency microservices, and fault-tolerant cloud architectures built to scale with zero downtime.',
    cta_primary_text: 'Build Scalable Web App',
    cta_primary_link: '/contact',
    cta_secondary_text: 'Inspect Tech Stack',
    cta_secondary_link: '/#tech-stack',
    display_order: 3,
    is_active: 1,
  },
  {
    id: 4,
    badge_text: '11 Vertical ERPs • Custom Business Automation',
    title_prefix: 'Mission-Critical ',
    title_highlight: 'Enterprise ERP & SaaS.',
    subtitle: 'Custom vertical business suites, automated financial ledgers, school & pharmacy management systems, and omnichannel CRM solutions tailored for high-growth enterprises.',
    cta_primary_text: 'Explore 11 Products',
    cta_primary_link: '/products',
    cta_secondary_text: 'Request ERP Demo',
    cta_secondary_link: '/contact?subject=ERP%20Demo',
    display_order: 4,
    is_active: 1,
  },
  {
    id: 5,
    badge_text: 'NVMe SSD Cloud Infrastructure • 99.9% Uptime SLA',
    title_prefix: 'High-Performance ',
    title_highlight: 'NVMe Cloud Hosting.',
    subtitle: 'Ultra-fast NVMe SSD servers, automated 24/7 server monitoring, anti-DDoS attack mitigation, and white-glove migration for mission-critical web applications.',
    cta_primary_text: 'View Hosting Plans',
    cta_primary_link: '/hosting',
    cta_secondary_text: 'Contact Server Ops',
    cta_secondary_link: '/contact',
    display_order: 5,
    is_active: 1,
  },
];

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const showAll = searchParams.get('all') === '1';

    const sql = showAll
      ? `SELECT * FROM hero_headlines ORDER BY display_order ASC, id ASC`
      : `SELECT * FROM hero_headlines WHERE is_active = 1 ORDER BY display_order ASC, id ASC`;

    const rows: any = await queryDb(sql);

    if (rows && rows.length > 0) {
      return NextResponse.json({
        success: true,
        headlines: rows,
        count: rows.length,
        interval_seconds: 10,
      });
    }

    return NextResponse.json({
      success: true,
      headlines: FALLBACK_HEADLINES,
      count: FALLBACK_HEADLINES.length,
      interval_seconds: 10,
    });
  } catch (error: any) {
    console.error('Error fetching hero headlines from database:', error);
    return NextResponse.json({
      success: true,
      headlines: FALLBACK_HEADLINES,
      count: FALLBACK_HEADLINES.length,
      interval_seconds: 10,
      is_fallback: true,
    });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      action = 'create',
      id,
      badge_text,
      title_prefix,
      title_highlight,
      subtitle,
      cta_primary_text = 'Start Your Project',
      cta_primary_link = '/contact',
      cta_secondary_text = 'Explore Web Hosting',
      cta_secondary_link = '/hosting',
      display_order = 1,
      is_active = 1,
      actorName = 'Admin',
      actorId = 1,
    } = body;

    // 1. Create New Headline Variation (Add More Button)
    if (action === 'create') {
      if (!title_prefix || !title_highlight || !subtitle) {
        return NextResponse.json(
          { success: false, message: 'Title prefix, highlight, and subtitle are required.' },
          { status: 400 }
        );
      }

      const res: any = await executeDb(
        `INSERT INTO hero_headlines (badge_text, title_prefix, title_highlight, subtitle, cta_primary_text, cta_primary_link, cta_secondary_text, cta_secondary_link, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          badge_text || 'Next-Gen AI & Enterprise Software Engineering',
          title_prefix,
          title_highlight,
          subtitle,
          cta_primary_text,
          cta_primary_link,
          cta_secondary_text,
          cta_secondary_link,
          Number(display_order) || 1,
          is_active ? 1 : 0,
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'CREATE_HERO_HEADLINE',
        module: 'hero_headlines',
        recordId: res.insertId,
        details: `Created new hero headline: "${title_prefix} ${title_highlight}"`,
      });

      return NextResponse.json({
        success: true,
        message: 'New hero headline variation added successfully!',
        id: res.insertId,
      });
    }

    // 2. Update Headline Variation
    if (action === 'update') {
      if (!id) {
        return NextResponse.json({ success: false, message: 'Headline ID is required.' }, { status: 400 });
      }

      await executeDb(
        `UPDATE hero_headlines 
         SET badge_text = ?, title_prefix = ?, title_highlight = ?, subtitle = ?, 
             cta_primary_text = ?, cta_primary_link = ?, cta_secondary_text = ?, cta_secondary_link = ?, 
             display_order = ?, is_active = ?
         WHERE id = ?`,
        [
          badge_text,
          title_prefix,
          title_highlight,
          subtitle,
          cta_primary_text,
          cta_primary_link,
          cta_secondary_text,
          cta_secondary_link,
          Number(display_order) || 1,
          is_active ? 1 : 0,
          id,
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'UPDATE_HERO_HEADLINE',
        module: 'hero_headlines',
        recordId: id,
        details: `Updated hero headline #${id}: "${title_prefix} ${title_highlight}"`,
      });

      return NextResponse.json({
        success: true,
        message: `Hero headline #${id} updated successfully!`,
      });
    }

    // 3. Toggle Active Status
    if (action === 'toggle') {
      if (!id) {
        return NextResponse.json({ success: false, message: 'Headline ID is required.' }, { status: 400 });
      }

      await executeDb(`UPDATE hero_headlines SET is_active = NOT is_active WHERE id = ?`, [id]);

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'TOGGLE_HERO_HEADLINE',
        module: 'hero_headlines',
        recordId: id,
        details: `Toggled active status for hero headline #${id}`,
      });

      return NextResponse.json({
        success: true,
        message: `Headline #${id} status toggled successfully.`,
      });
    }

    // 4. Delete Headline Variation
    if (action === 'delete') {
      if (!id) {
        return NextResponse.json({ success: false, message: 'Headline ID is required.' }, { status: 400 });
      }

      await executeDb(`DELETE FROM hero_headlines WHERE id = ?`, [id]);

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: 'DELETE_HERO_HEADLINE',
        module: 'hero_headlines',
        recordId: id,
        details: `Deleted hero headline #${id}`,
      });

      return NextResponse.json({
        success: true,
        message: `Headline #${id} deleted successfully.`,
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid action specified.' }, { status: 400 });
  } catch (err: any) {
    console.error('Error in hero-headlines POST route:', err);
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
