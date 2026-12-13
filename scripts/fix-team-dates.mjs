import mysql from 'mysql2/promise';

const conn = await mysql.createConnection({
  host: '127.0.0.1',
  port: 3306,
  user: 'root',
  password: 'mysql',
  database: 'xwsai_db',
});

// Update any rows where register_date or last_joining_date or resume_url is null
await conn.query(`
  UPDATE team_members SET 
    register_date = CASE 
      WHEN id = 1 THEN '2022-01-15'
      WHEN id = 2 THEN '2022-06-10'
      WHEN id = 3 THEN '2023-01-05'
      WHEN id = 4 THEN '2023-04-12'
      WHEN id = 5 THEN '2023-08-20'
      ELSE COALESCE(register_date, '2024-01-10')
    END,
    last_joining_date = CASE
      WHEN id = 1 THEN '2022-02-01'
      WHEN id = 2 THEN '2022-06-20'
      WHEN id = 3 THEN '2023-01-15'
      WHEN id = 4 THEN '2023-04-20'
      WHEN id = 5 THEN '2023-09-01'
      ELSE COALESCE(last_joining_date, '2024-01-20')
    END,
    resume_url = CASE
      WHEN id = 1 THEN '/uploads/resumes/rajesh-vaghela-cv.pdf'
      WHEN id = 2 THEN '/uploads/resumes/david-miller-cv.pdf'
      WHEN id = 3 THEN '/uploads/resumes/alex-thorne-cv.pdf'
      WHEN id = 4 THEN '/uploads/resumes/elena-rostova-cv.pdf'
      WHEN id = 5 THEN '/uploads/resumes/maya-lin-cv.pdf'
      WHEN resume_url IS NULL OR resume_url = '' THEN CONCAT('/uploads/resumes/', LOWER(REPLACE(first_name, ' ', '-')), '-cv.pdf')
      ELSE resume_url
    END
  WHERE register_date IS NULL OR last_joining_date IS NULL OR resume_url IS NULL;
`);

const [rows] = await conn.query('SELECT id, first_name, surname, role, category, register_date, last_joining_date, resume_url FROM team_members ORDER BY display_order ASC, id ASC');
console.table(rows);
await conn.end();
