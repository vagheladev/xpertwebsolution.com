import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function seed() {
  console.log('Connecting to MySQL xwsai_db to seed company, mobile persons and social settings...');
  const conn = await mysql.createConnection(DB_CONFIG);

  const newSettings = [
    ['company_email', 'dev@xpertwebsolution.com', 'contact', 'Primary corporate email address'],
    ['company_sales_email', 'sales@xpertwebsolution.com', 'contact', 'Sales and quotation inquiry email'],
    ['company_hr_email', 'hr@xpertwebsolution.com', 'contact', 'HR, careers and recruitment email'],
    ['company_address', '505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA', 'contact', 'Official physical office address'],
    ['company_location', 'Vadodara, Gujarat, India / Global Remote Delivery Centers', 'contact', 'Global delivery center / presence'],

    ['company_phone', '+91 94294 65636', 'mobile', 'Primary mobile contact number'],
    ['company_phone_person', 'Dharmendrasinh Vaghela (Founder & CEO)', 'mobile', 'Contact person name for primary mobile'],
    ['company_secondary_phone', '+91 84888 99089', 'mobile', 'Secondary mobile / technical hotline'],
    ['company_secondary_person', 'Technical Support Desk & Operations', 'mobile', 'Contact person name for secondary mobile'],
    ['company_hr_phone', '+91 70693 03261', 'mobile', 'HR & recruitment telephone line'],
    ['company_hr_person', 'HR & Talent Acquisition Lead', 'mobile', 'Contact person name for HR mobile'],
    ['company_whatsapp', '+91 94294 65636', 'mobile', 'Official WhatsApp chat contact'],
    ['company_whatsapp_person', 'Instant WhatsApp Engineering Support', 'mobile', 'Contact person name for WhatsApp mobile'],
    ['extra_mobile_contacts', JSON.stringify([
      { id: "1", personName: "Dev Support Lead", role: "24/7 Cloud & DevOps Support", mobile: "+91 92768 24095" },
      { id: "2", personName: "US / Canada Client Representative", role: "North America Account Lead", mobile: "+1 (306) 713-1506" }
    ]), 'mobile', 'JSON list of extra contact persons and mobile numbers'],

    ['social_facebook', 'https://www.facebook.com/xpertws/', 'social', 'Official Facebook page URL'],
    ['social_instagram', 'https://www.instagram.com/xpertwebsolution/', 'social', 'Official Instagram profile URL'],
    ['social_linkedin', 'https://www.linkedin.com/in/xpert-web-solution-inc-52373184/', 'social', 'Official LinkedIn company page URL'],
    ['social_twitter', 'https://twitter.com/xpert_web', 'social', 'Official Twitter / X profile URL'],
    ['social_youtube', 'https://www.youtube.com/channel/UCp2gtyV2a5kO1-Q03a-G-3w', 'social', 'Official YouTube video channel URL'],
    ['social_whatsapp', 'https://wa.me/919429465636?text=Hello%20Xpert%20Web%20Solution%20Support', 'social', 'Official WhatsApp direct chat URL'],
    ['social_github', 'https://github.com/xpertwebsolution', 'social', 'Official GitHub organization URL'],
    ['social_skype', 'skype:vagheladev?chat', 'social', 'Official Skype direct chat URL']
  ];

  for (const [key, val, grp, desc] of newSettings) {
    await conn.query(`
      INSERT INTO system_settings (setting_key, setting_value, setting_group, description)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        setting_value = COALESCE(NULLIF(system_settings.setting_value, ''), VALUES(setting_value)),
        setting_group = VALUES(setting_group),
        description = VALUES(description)
    `, [key, val, grp, desc]);
  }

  console.log(`Seeded ${newSettings.length} system settings successfully!`);
  await conn.end();
}

seed().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});
