import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function setupTeamTable() {
  console.log('Connecting to MySQL database xwsai_db...');
  const conn = await mysql.createConnection(DB_CONFIG);

  console.log('Creating team_members table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS team_members (
      id INT AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      surname VARCHAR(100) NOT NULL,
      role VARCHAR(150) NOT NULL,
      category VARCHAR(50) NOT NULL DEFAULT 'senior-programmer',
      experience VARCHAR(100) NOT NULL DEFAULT '10 Years Experience',
      experience_years INT NOT NULL DEFAULT 10,
      bio TEXT,
      skills TEXT,
      photo_url VARCHAR(255) NOT NULL DEFAULT '/img/team/leader-1.jpg',
      resume_url VARCHAR(255) NULL,
      register_date DATE NOT NULL,
      joining_date DATE NOT NULL,
      linkedin_url VARCHAR(255) DEFAULT 'https://linkedin.com/',
      display_order INT NOT NULL DEFAULT 1,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  const [existing] = await conn.query('SELECT COUNT(*) as count FROM team_members');
  if (existing[0].count === 0) {
    console.log('Seeding initial 9 team members with first name, surname, register date, and joining date...');
    const seed = [
      {
        first_name: 'Rajesh',
        surname: 'Vaghela',
        role: 'Engineering Director & Lead Architect',
        category: 'team-leader',
        experience: '10 Years Experience',
        experience_years: 10,
        bio: '10 years spearheading high-concurrency enterprise software, microservices, and distributed cloud infrastructure.',
        skills: 'Next.js 15, System Architecture, Go, AWS Cloud, Kubernetes',
        photo_url: '/img/team/leader-1.jpg',
        resume_url: null,
        register_date: '2023-01-10',
        joining_date: '2023-01-15',
        linkedin_url: 'https://linkedin.com/',
        display_order: 1,
      },
      {
        first_name: 'David',
        surname: 'Miller',
        role: 'Principal AI Architect & Team Leader',
        category: 'team-leader',
        experience: '10 Years Experience',
        experience_years: 10,
        bio: '10 years leading cognitive AI engineering, RAG vector pipelines, and autonomous agent orchestration.',
        skills: 'LangGraph, Python FastAPI, Qdrant Vector DB, PyTorch, Claude 3.5',
        photo_url: '/img/team/leader-2.jpg',
        resume_url: null,
        register_date: '2023-03-01',
        joining_date: '2023-03-10',
        linkedin_url: 'https://linkedin.com/',
        display_order: 2,
      },
      {
        first_name: 'Alex',
        surname: 'Thorne',
        role: 'Principal Backend & Database Engineer',
        category: 'senior-programmer',
        experience: '10 Years Experience',
        experience_years: 10,
        bio: '10 years architecting normalized database sharding, TimescaleDB telemetry, and sub-10ms Redis caching.',
        skills: 'PostgreSQL, Redis Enterprise, Java Spring Boot, Kafka, gRPC',
        photo_url: '/img/team/prog-senior-1.jpg',
        resume_url: null,
        register_date: '2023-05-12',
        joining_date: '2023-05-20',
        linkedin_url: 'https://linkedin.com/',
        display_order: 3,
      },
      {
        first_name: 'Elena',
        surname: 'Rostova',
        role: 'Staff Full-Stack Software Engineer',
        category: 'senior-programmer',
        experience: '10 Years Experience',
        experience_years: 10,
        bio: '10 years engineering mission-critical web applications with strict TypeScript type-safety and real-time WebSockets.',
        skills: 'TypeScript, React 19, Next.js, Node.js, WebSockets',
        photo_url: '/img/team/prog-senior-2.jpg',
        resume_url: null,
        register_date: '2023-06-01',
        joining_date: '2023-06-15',
        linkedin_url: 'https://linkedin.com/',
        display_order: 4,
      },
      {
        first_name: 'Maya',
        surname: 'Lin',
        role: 'Head of UI/UX & Design Systems',
        category: 'lead-designer',
        experience: '10 Years Experience',
        experience_years: 10,
        bio: '10 years crafting high-converting, accessible design tokens, dark tech aesthetics, and silky micro-interactions.',
        skills: 'Design Systems, Figma, Tailwind CSS, Motion Design, Accessibility',
        photo_url: '/img/team/designer-1.jpg',
        resume_url: null,
        register_date: '2023-08-01',
        joining_date: '2023-08-10',
        linkedin_url: 'https://linkedin.com/',
        display_order: 5,
      },
      {
        first_name: 'Rohan',
        surname: 'Mehta',
        role: 'Associate AI & Python Developer',
        category: 'junior-programmer',
        experience: '1 Year Experience',
        experience_years: 1,
        bio: '1 year specializing in prompt evaluation suites, Python automation pipelines, and vector embedding indexing.',
        skills: 'Python, FastAPI, OpenAI API, LangChain, Git',
        photo_url: '/img/team/prog-jr-1.jpg',
        resume_url: null,
        register_date: '2025-01-05',
        joining_date: '2025-01-12',
        linkedin_url: 'https://linkedin.com/',
        display_order: 6,
      },
      {
        first_name: 'Lucas',
        surname: 'Silva',
        role: 'Associate Frontend Developer',
        category: 'junior-programmer',
        experience: '1 Year Experience',
        experience_years: 1,
        bio: '1 year building mobile-responsive component libraries, Tailwind utilities, and Next.js interactive UI layouts.',
        skills: 'Next.js, React, Tailwind CSS, HTML5/CSS3, TypeScript',
        photo_url: '/img/team/prog-jr-2.jpg',
        resume_url: null,
        register_date: '2025-02-01',
        joining_date: '2025-02-10',
        linkedin_url: 'https://linkedin.com/',
        display_order: 7,
      },
      {
        first_name: 'Ayesha',
        surname: 'Khan',
        role: 'Associate Backend & API Developer',
        category: 'junior-programmer',
        experience: '1 Year Experience',
        experience_years: 1,
        bio: '1 year implementing secure RESTful API endpoints, database schema migrations, and Zod input validation.',
        skills: 'Node.js, Express, PostgreSQL, REST APIs, Jest',
        photo_url: '/img/team/prog-jr-3.jpg',
        resume_url: null,
        register_date: '2025-03-01',
        joining_date: '2025-03-15',
        linkedin_url: 'https://linkedin.com/',
        display_order: 8,
      },
      {
        first_name: 'Kevin',
        surname: 'Zhang',
        role: 'Associate QA & Cloud DevOps Engineer',
        category: 'junior-programmer',
        experience: '1 Year Experience',
        experience_years: 1,
        bio: '1 year managing Docker container orchestration, automated GitHub Actions CI/CD tests, and Linux servers.',
        skills: 'Docker, GitHub Actions, Linux, CI/CD, Automated QA',
        photo_url: '/img/team/prog-jr-4.jpg',
        resume_url: null,
        register_date: '2025-04-01',
        joining_date: '2025-04-10',
        linkedin_url: 'https://linkedin.com/',
        display_order: 9,
      },
    ];

    for (const m of seed) {
      await conn.query(
        `INSERT INTO team_members (
          first_name, surname, role, category, experience, experience_years, bio, skills,
          photo_url, resume_url, register_date, joining_date, linkedin_url, display_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          m.first_name,
          m.surname,
          m.role,
          m.category,
          m.experience,
          m.experience_years,
          m.bio,
          m.skills,
          m.photo_url,
          m.resume_url,
          m.register_date,
          m.joining_date,
          m.linkedin_url,
          m.display_order,
        ]
      );
    }
    console.log('Seeded 9 team members successfully.');
  } else {
    console.log(`Table team_members already has ${existing[0].count} records.`);
  }

  await conn.end();
  console.log('Setup finished.');
}

setupTeamTable().catch(err => {
  console.error('Error during setup:', err);
  process.exit(1);
});
