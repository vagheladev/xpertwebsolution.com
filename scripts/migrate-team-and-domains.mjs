import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function migrate() {
  console.log('Connecting to MySQL database xwsai_db...');
  const conn = await mysql.createConnection(DB_CONFIG);

  // 1. Upgrade team_members columns if not exists
  console.log('Upgrading team_members table schema...');
  const [teamCols] = await conn.query('DESCRIBE team_members');
  const existingTeamFields = teamCols.map((c) => c.Field);

  const teamAddColumns = [
    { field: 'first_name', sql: 'ADD COLUMN first_name VARCHAR(100) NULL AFTER user_id' },
    { field: 'surname', sql: 'ADD COLUMN surname VARCHAR(100) NULL AFTER first_name' },
    { field: 'category', sql: "ADD COLUMN category VARCHAR(50) NOT NULL DEFAULT 'senior-programmer' AFTER designation" },
    { field: 'experience', sql: "ADD COLUMN experience VARCHAR(100) NOT NULL DEFAULT '10 Years Experience' AFTER category" },
    { field: 'experience_years', sql: 'ADD COLUMN experience_years INT NOT NULL DEFAULT 10 AFTER experience' },
    { field: 'resume_url', sql: 'ADD COLUMN resume_url VARCHAR(255) NULL AFTER photo_url' },
    { field: 'register_date', sql: 'ADD COLUMN register_date DATE NULL AFTER resume_url' },
    { field: 'last_joining_date', sql: 'ADD COLUMN last_joining_date DATE NULL AFTER register_date' },
    { field: 'linkedin_url', sql: "ADD COLUMN linkedin_url VARCHAR(255) DEFAULT 'https://linkedin.com/' AFTER last_joining_date" },
    { field: 'display_order', sql: 'ADD COLUMN display_order INT NOT NULL DEFAULT 1 AFTER linkedin_url' },
  ];

  for (const col of teamAddColumns) {
    if (!existingTeamFields.includes(col.field)) {
      console.log(`Adding column ${col.field} to team_members...`);
      await conn.query(`ALTER TABLE team_members ${col.sql}`);
    }
  }

  // Populate first_name and surname for existing records if null
  console.log('Updating first_name and surname for existing team_members...');
  const [existingMembers] = await conn.query('SELECT id, name FROM team_members WHERE first_name IS NULL OR first_name = ""');
  for (const m of existingMembers) {
    const parts = (m.name || '').trim().split(' ');
    const first = parts[0] || 'Team';
    const last = parts.slice(1).join(' ') || 'Member';
    await conn.query('UPDATE team_members SET first_name = ?, surname = ? WHERE id = ?', [first, last, m.id]);
  }

  // Ensure full seed team is present
  const [currentCount] = await conn.query('SELECT COUNT(*) as count FROM team_members');
  console.log('Current team member count:', currentCount[0].count);

  const seedTeam = [
    {
      first_name: 'Rajesh',
      surname: 'Vaghela',
      role: 'Engineering Director & Lead Architect',
      designation: 'Lead Architect',
      category: 'team-leader',
      experience: '10 Years Experience',
      experience_years: 10,
      bio: '10 years spearheading high-concurrency enterprise software, microservices, and distributed cloud infrastructure.',
      skills: JSON.stringify(['Next.js 15', 'System Architecture', 'Go', 'AWS Cloud', 'Kubernetes']),
      photo_url: '/img/team/leader-1.jpg',
      resume_url: '/resumes/rajesh-vaghela-cv.pdf',
      register_date: '2023-01-10',
      last_joining_date: '2023-01-15',
      linkedin_url: 'https://linkedin.com/',
      display_order: 1,
    },
    {
      first_name: 'David',
      surname: 'Miller',
      role: 'Principal AI Architect & Team Leader',
      designation: 'Principal AI Architect',
      category: 'team-leader',
      experience: '10 Years Experience',
      experience_years: 10,
      bio: '10 years leading cognitive AI engineering, RAG vector pipelines, and autonomous agent orchestration.',
      skills: JSON.stringify(['LangGraph', 'Python FastAPI', 'Qdrant Vector DB', 'PyTorch', 'Claude 3.5']),
      photo_url: '/img/team/leader-2.jpg',
      resume_url: '/resumes/david-miller-cv.pdf',
      register_date: '2023-03-01',
      last_joining_date: '2023-03-10',
      linkedin_url: 'https://linkedin.com/',
      display_order: 2,
    },
    {
      first_name: 'Alex',
      surname: 'Thorne',
      role: 'Principal Backend & Database Engineer',
      designation: 'Principal Backend Engineer',
      category: 'senior-programmer',
      experience: '10 Years Experience',
      experience_years: 10,
      bio: '10 years architecting normalized database sharding, TimescaleDB telemetry, and sub-10ms Redis caching.',
      skills: JSON.stringify(['PostgreSQL', 'Redis Enterprise', 'Java Spring Boot', 'Kafka', 'gRPC']),
      photo_url: '/img/team/prog-senior-1.jpg',
      resume_url: '/resumes/alex-thorne-cv.pdf',
      register_date: '2023-05-12',
      last_joining_date: '2023-05-20',
      linkedin_url: 'https://linkedin.com/',
      display_order: 3,
    },
    {
      first_name: 'Elena',
      surname: 'Rostova',
      role: 'Staff Full-Stack Software Engineer',
      designation: 'Staff Software Engineer',
      category: 'senior-programmer',
      experience: '10 Years Experience',
      experience_years: 10,
      bio: '10 years engineering mission-critical web applications with strict TypeScript type-safety and real-time WebSockets.',
      skills: JSON.stringify(['TypeScript', 'React 19', 'Next.js', 'Node.js', 'WebSockets']),
      photo_url: '/img/team/prog-senior-2.jpg',
      resume_url: '/resumes/elena-rostova-cv.pdf',
      register_date: '2023-06-01',
      last_joining_date: '2023-06-15',
      linkedin_url: 'https://linkedin.com/',
      display_order: 4,
    },
    {
      first_name: 'Maya',
      surname: 'Lin',
      role: 'Head of UI/UX & Design Systems',
      designation: 'Head of UI/UX',
      category: 'lead-designer',
      experience: '10 Years Experience',
      experience_years: 10,
      bio: '10 years crafting high-converting, accessible design tokens, dark tech aesthetics, and silky micro-interactions.',
      skills: JSON.stringify(['Design Systems', 'Figma', 'Tailwind CSS', 'Motion Design', 'Accessibility']),
      photo_url: '/img/team/designer-1.jpg',
      resume_url: '/resumes/maya-lin-cv.pdf',
      register_date: '2023-08-01',
      last_joining_date: '2023-08-10',
      linkedin_url: 'https://linkedin.com/',
      display_order: 5,
    },
    {
      first_name: 'Rohan',
      surname: 'Mehta',
      role: 'Associate AI & Python Developer',
      designation: 'Associate AI Developer',
      category: 'junior-programmer',
      experience: '1 Year Experience',
      experience_years: 1,
      bio: '1 year specializing in prompt evaluation suites, Python automation pipelines, and vector embedding indexing.',
      skills: JSON.stringify(['Python', 'FastAPI', 'OpenAI API', 'LangChain', 'Git']),
      photo_url: '/img/team/prog-jr-1.jpg',
      resume_url: '/resumes/rohan-mehta-cv.pdf',
      register_date: '2025-01-05',
      last_joining_date: '2025-01-12',
      linkedin_url: 'https://linkedin.com/',
      display_order: 6,
    },
    {
      first_name: 'Lucas',
      surname: 'Silva',
      role: 'Associate Frontend Developer',
      designation: 'Associate Frontend Engineer',
      category: 'junior-programmer',
      experience: '1 Year Experience',
      experience_years: 1,
      bio: '1 year building mobile-responsive component libraries, Tailwind utilities, and Next.js interactive UI layouts.',
      skills: JSON.stringify(['Next.js', 'React', 'Tailwind CSS', 'HTML5/CSS3', 'TypeScript']),
      photo_url: '/img/team/prog-jr-2.jpg',
      resume_url: '/resumes/lucas-silva-cv.pdf',
      register_date: '2025-02-01',
      last_joining_date: '2025-02-10',
      linkedin_url: 'https://linkedin.com/',
      display_order: 7,
    },
    {
      first_name: 'Ayesha',
      surname: 'Khan',
      role: 'Associate Backend & API Developer',
      designation: 'Associate Backend Engineer',
      category: 'junior-programmer',
      experience: '1 Year Experience',
      experience_years: 1,
      bio: '1 year implementing secure RESTful API endpoints, database schema migrations, and Zod input validation.',
      skills: JSON.stringify(['Node.js', 'Express', 'PostgreSQL', 'REST APIs', 'Jest']),
      photo_url: '/img/team/prog-jr-3.jpg',
      resume_url: '/resumes/ayesha-khan-cv.pdf',
      register_date: '2025-03-01',
      last_joining_date: '2025-03-15',
      linkedin_url: 'https://linkedin.com/',
      display_order: 8,
    },
    {
      first_name: 'Kevin',
      surname: 'Zhang',
      role: 'Associate QA & Cloud DevOps Engineer',
      designation: 'Associate QA & DevOps',
      category: 'junior-programmer',
      experience: '1 Year Experience',
      experience_years: 1,
      bio: '1 year managing Docker container orchestration, automated GitHub Actions CI/CD tests, and Linux servers.',
      skills: JSON.stringify(['Docker', 'GitHub Actions', 'Linux', 'CI/CD', 'Automated QA']),
      photo_url: '/img/team/prog-jr-4.jpg',
      resume_url: '/resumes/kevin-zhang-cv.pdf',
      register_date: '2025-04-01',
      last_joining_date: '2025-04-10',
      linkedin_url: 'https://linkedin.com/',
      display_order: 9,
    },
  ];

  for (const m of seedTeam) {
    const fullName = `${m.first_name} ${m.surname}`;
    const [chk] = await conn.query('SELECT id FROM team_members WHERE name = ? OR (first_name = ? AND surname = ?)', [fullName, m.first_name, m.surname]);
    if (chk.length === 0) {
      console.log(`Inserting team member: ${fullName}`);
      await conn.query(
        `INSERT INTO team_members (
          name, first_name, surname, role, designation, category, experience, experience_years, bio, skills,
          photo_url, resume_url, register_date, last_joining_date, linkedin_url, display_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          fullName,
          m.first_name,
          m.surname,
          m.role,
          m.designation,
          m.category,
          m.experience,
          m.experience_years,
          m.bio,
          m.skills,
          m.photo_url,
          m.resume_url,
          m.register_date,
          m.last_joining_date,
          m.linkedin_url,
          m.display_order,
        ]
      );
    } else {
      // Update existing with proper first_name, surname, dates, category
      await conn.query(
        `UPDATE team_members SET 
          first_name = ?, surname = ?, category = ?, experience = ?, experience_years = ?, 
          register_date = COALESCE(register_date, ?), last_joining_date = COALESCE(last_joining_date, ?),
          resume_url = COALESCE(resume_url, ?), skills = COALESCE(skills, ?), display_order = ?
        WHERE id = ?`,
        [
          m.first_name,
          m.surname,
          m.category,
          m.experience,
          m.experience_years,
          m.register_date,
          m.last_joining_date,
          m.resume_url,
          m.skills,
          m.display_order,
          chk[0].id,
        ]
      );
    }
  }

  // 2. Upgrade domains_quotations columns for hosting plan details
  console.log('Upgrading domains_quotations schema for hosting plans...');
  const [domCols] = await conn.query('DESCRIBE domains_quotations');
  const existingDomFields = domCols.map((c) => c.Field);

  const domAddColumns = [
    { field: 'hosting_plan_id', sql: "ADD COLUMN hosting_plan_id VARCHAR(50) NOT NULL DEFAULT 'standard' AFTER quotation_amount" },
    { field: 'hosting_plan_name', sql: "ADD COLUMN hosting_plan_name VARCHAR(150) NOT NULL DEFAULT 'Standard Plan (Cloud Hosting)' AFTER hosting_plan_id" },
    { field: 'hosting_plan_price', sql: 'ADD COLUMN hosting_plan_price DECIMAL(12,2) NOT NULL DEFAULT 14999.00 AFTER hosting_plan_name' },
    { field: 'hosting_plan_details', sql: 'ADD COLUMN hosting_plan_details JSON NULL AFTER hosting_plan_price' },
  ];

  for (const col of domAddColumns) {
    if (!existingDomFields.includes(col.field)) {
      console.log(`Adding column ${col.field} to domains_quotations...`);
      await conn.query(`ALTER TABLE domains_quotations ${col.sql}`);
    }
  }

  // Update existing domains_quotations rows to populate plan details if default
  await conn.query(`
    UPDATE domains_quotations 
    SET hosting_plan_id = 'standard',
        hosting_plan_name = 'Standard Plan (Cloud Hosting)',
        hosting_plan_price = 14999.00,
        hosting_plan_details = JSON_OBJECT('storage', '5 GB High-Speed NVMe SSD', 'bandwidth', '1 Gbps Port', 'emails', '3 Business Emails', 'ssl', 'Free SSL Certificate')
    WHERE hosting_plan_details IS NULL;
  `);

  await conn.end();
  console.log('Migration completed successfully!');
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
