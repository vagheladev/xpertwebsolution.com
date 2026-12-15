import { executeDb, queryDb } from "@/lib/db";

let occasionsSchemaEnsured = false;

export const DEFAULT_FESTIVALS_SEED: Array<{
  event_name: string;
  event_name_gujarati: string;
  event_category:
    | "religious_festival"
    | "national_holiday"
    | "regional_festival"
    | "international_event"
    | "company_event"
    | "custom_occasion";
  is_public_holiday: number;
  event_date: string;
  calendar_year: number;
  recurrence_type: "annual" | "tithi_annual" | "one_time";
  description: string;
}> = [
  // 2025 Verified Dates
  { event_name: "New Year's Day", event_name_gujarati: "અંગ્રેજી નવું વર્ષ", event_category: "international_event", is_public_holiday: 0, event_date: "2025-01-01", calendar_year: 2025, recurrence_type: "annual", description: "Gregorian New Year celebration" },
  { event_name: "Uttarayan / Makar Sankranti", event_name_gujarati: "ઉત્તરાયણ / મકર સંક્રાંતિ", event_category: "regional_festival", is_public_holiday: 1, event_date: "2025-01-14", calendar_year: 2025, recurrence_type: "annual", description: "Gujarat Kite Festival & Sun transit into Makara" },
  { event_name: "Republic Day", event_name_gujarati: "પ્રજાસત્તાક દિન", event_category: "national_holiday", is_public_holiday: 1, event_date: "2025-01-26", calendar_year: 2025, recurrence_type: "annual", description: "Indian Republic Day" },
  { event_name: "Maha Shivratri", event_name_gujarati: "મહાશિવરાત્રી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2025-02-26", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Maha Vad 14 observance" },
  { event_name: "Holi / Dhuleti", event_name_gujarati: "હોળી / ધુળેટી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2025-03-14", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Festival of Colors" },
  { event_name: "Ram Navami", event_name_gujarati: "રામ નવમી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2025-04-06", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Chaitra Sud 9" },
  { event_name: "Independence Day", event_name_gujarati: "સ્વાતંત્ર્ય દિન", event_category: "national_holiday", is_public_holiday: 1, event_date: "2025-08-15", calendar_year: 2025, recurrence_type: "annual", description: "Indian Independence Day" },
  { event_name: "Janmashtami", event_name_gujarati: "જન્માષ્ટમી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2025-08-16", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Shravan Vad 8" },
  { event_name: "Ganesh Chaturthi", event_name_gujarati: "ગણેશ ચતુર્થી", event_category: "religious_festival", is_public_holiday: 0, event_date: "2025-08-27", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Bhadarva Sud 4" },
  { event_name: "Navratri Begins", event_name_gujarati: "નવરાત્રી પ્રારંભ", event_category: "regional_festival", is_public_holiday: 0, event_date: "2025-09-22", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Aso Sud 1 Garba Festival" },
  { event_name: "Dussehra (Vijayadashami)", event_name_gujarati: "દશેરા (વિજયાદશમી)", event_category: "religious_festival", is_public_holiday: 1, event_date: "2025-10-02", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Aso Sud 10" },
  { event_name: "Dhanteras", event_name_gujarati: "ધનતેરસ", event_category: "religious_festival", is_public_holiday: 0, event_date: "2025-10-18", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Aso Vad 13" },
  { event_name: "Diwali", event_name_gujarati: "દિવાળી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2025-10-20", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Festival of Lights (Aso Amavasya)" },
  { event_name: "Gujarati New Year / Bestu Varas", event_name_gujarati: "બેસતું વર્ષ (નૂતન વર્ષ)", event_category: "regional_festival", is_public_holiday: 1, event_date: "2025-10-22", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Kartak Sud 1 Vikram Samvat New Year" },
  { event_name: "Bhai Bij", event_name_gujarati: "ભાઈ બીજ", event_category: "regional_festival", is_public_holiday: 0, event_date: "2025-10-23", calendar_year: 2025, recurrence_type: "tithi_annual", description: "Kartak Sud 2" },
  { event_name: "Christmas", event_name_gujarati: "નાતાલ (ક્રિસમસ)", event_category: "international_event", is_public_holiday: 1, event_date: "2025-12-25", calendar_year: 2025, recurrence_type: "annual", description: "Christmas Day" },

  // 2026 Verified Dates
  { event_name: "New Year's Day", event_name_gujarati: "અંગ્રેજી નવું વર્ષ", event_category: "international_event", is_public_holiday: 0, event_date: "2026-01-01", calendar_year: 2026, recurrence_type: "annual", description: "Gregorian New Year celebration" },
  { event_name: "Uttarayan / Makar Sankranti", event_name_gujarati: "ઉત્તરાયણ / મકર સંક્રાંતિ", event_category: "regional_festival", is_public_holiday: 1, event_date: "2026-01-14", calendar_year: 2026, recurrence_type: "annual", description: "Gujarat Kite Festival & Sun transit into Makara" },
  { event_name: "Vasant Panchami", event_name_gujarati: "વસંત પંચમી", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-01-23", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Maha Sud 5" },
  { event_name: "Republic Day", event_name_gujarati: "પ્રજાસત્તાક દિન", event_category: "national_holiday", is_public_holiday: 1, event_date: "2026-01-26", calendar_year: 2026, recurrence_type: "annual", description: "Indian Republic Day" },
  { event_name: "Maha Shivratri", event_name_gujarati: "મહાશિવરાત્રી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2026-02-15", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Maha Vad 14 observance" },
  { event_name: "Holi / Dhuleti", event_name_gujarati: "હોળી / ધુળેટી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2026-03-04", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Festival of Colors" },
  { event_name: "Chaitra Navratri", event_name_gujarati: "ચૈત્ર નવરાત્રી", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-03-19", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Chaitra Sud 1" },
  { event_name: "Eid-ul-Fitr", event_name_gujarati: "ઈદ-ઉલ-ફિત્ર", event_category: "religious_festival", is_public_holiday: 1, event_date: "2026-03-21", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Eid-ul-Fitr observance (lunar)" },
  { event_name: "Ram Navami", event_name_gujarati: "રામ નવમી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2026-03-26", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Chaitra Sud 9" },
  { event_name: "Hanuman Jayanti", event_name_gujarati: "હનુમાન જયંતિ", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-04-02", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Chaitra Purnima" },
  { event_name: "Akshaya Tritiya", event_name_gujarati: "અક્ષય તૃતીયા (અખાત્રીજ)", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-04-19", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Vaishakh Sud 3" },
  { event_name: "Rath Yatra", event_name_gujarati: "રથયાત્રા", event_category: "regional_festival", is_public_holiday: 0, event_date: "2026-07-16", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Ashadh Sud 2" },
  { event_name: "Guru Purnima", event_name_gujarati: "ગુરુ પૂર્ણિમા", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-07-29", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Ashadh Purnima" },
  { event_name: "Independence Day", event_name_gujarati: "સ્વાતંત્ર્ય દિન", event_category: "national_holiday", is_public_holiday: 1, event_date: "2026-08-15", calendar_year: 2026, recurrence_type: "annual", description: "Indian Independence Day" },
  { event_name: "Janmashtami", event_name_gujarati: "જન્માષ્ટમી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2026-09-04", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Shravan Vad 8" },
  { event_name: "Paryushan & Samvatsari", event_name_gujarati: "પર્યુષણ / સંવત્સરી", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-09-14", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Jain Samvatsari observance" },
  { event_name: "Ganesh Chaturthi", event_name_gujarati: "ગણેશ ચતુર્થી", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-09-14", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Bhadarva Sud 4" },
  { event_name: "Navratri Begins", event_name_gujarati: "નવરાત્રી પ્રારંભ", event_category: "regional_festival", is_public_holiday: 0, event_date: "2026-10-11", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Aso Sud 1 Garba Festival" },
  { event_name: "Dussehra (Vijayadashami)", event_name_gujarati: "દશેરા (વિજયાદશમી)", event_category: "religious_festival", is_public_holiday: 1, event_date: "2026-10-20", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Aso Sud 10" },
  { event_name: "Sharad Purnima", event_name_gujarati: "શરદ પૂનમ", event_category: "regional_festival", is_public_holiday: 0, event_date: "2026-10-25", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Aso Purnima" },
  { event_name: "Dhanteras", event_name_gujarati: "ધનતેરસ", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-11-06", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Aso Vad 13" },
  { event_name: "Kali Chaudas", event_name_gujarati: "કાળી ચૌદશ", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-11-07", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Aso Vad 14" },
  { event_name: "Diwali", event_name_gujarati: "દિવાળી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2026-11-08", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Festival of Lights (Aso Amavasya)" },
  { event_name: "Gujarati New Year / Bestu Varas", event_name_gujarati: "બેસતું વર્ષ (નૂતન વર્ષ)", event_category: "regional_festival", is_public_holiday: 1, event_date: "2026-11-10", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Kartak Sud 1 Vikram Samvat 2083" },
  { event_name: "Annakut / Govardhan Puja", event_name_gujarati: "અન્નકૂટ / ગોવર્ધન પૂજા", event_category: "religious_festival", is_public_holiday: 0, event_date: "2026-11-10", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Kartak Sud 1" },
  { event_name: "Bhai Bij", event_name_gujarati: "ભાઈ બીજ", event_category: "regional_festival", is_public_holiday: 0, event_date: "2026-11-11", calendar_year: 2026, recurrence_type: "tithi_annual", description: "Kartak Sud 2" },
  { event_name: "Christmas", event_name_gujarati: "નાતાલ (ક્રિસમસ)", event_category: "international_event", is_public_holiday: 1, event_date: "2026-12-25", calendar_year: 2026, recurrence_type: "annual", description: "Christmas Day" },

  // 2027 Verified Dates
  { event_name: "New Year's Day", event_name_gujarati: "અંગ્રેજી નવું વર્ષ", event_category: "international_event", is_public_holiday: 0, event_date: "2027-01-01", calendar_year: 2027, recurrence_type: "annual", description: "Gregorian New Year celebration" },
  { event_name: "Uttarayan / Makar Sankranti", event_name_gujarati: "ઉત્તરાયણ / મકર સંક્રાંતિ", event_category: "regional_festival", is_public_holiday: 1, event_date: "2027-01-14", calendar_year: 2027, recurrence_type: "annual", description: "Gujarat Kite Festival & Sun transit into Makara" },
  { event_name: "Republic Day", event_name_gujarati: "પ્રજાસત્તાક દિન", event_category: "national_holiday", is_public_holiday: 1, event_date: "2027-01-26", calendar_year: 2027, recurrence_type: "annual", description: "Indian Republic Day" },
  { event_name: "Maha Shivratri", event_name_gujarati: "મહાશિવરાત્રી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2027-03-06", calendar_year: 2027, recurrence_type: "tithi_annual", description: "Maha Vad 14 observance" },
  { event_name: "Holi / Dhuleti", event_name_gujarati: "હોળી / ધુળેટી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2027-03-22", calendar_year: 2027, recurrence_type: "tithi_annual", description: "Festival of Colors" },
  { event_name: "Independence Day", event_name_gujarati: "સ્વાતંત્ર્ય દિન", event_category: "national_holiday", is_public_holiday: 1, event_date: "2027-08-15", calendar_year: 2027, recurrence_type: "annual", description: "Indian Independence Day" },
  { event_name: "Janmashtami", event_name_gujarati: "જન્માષ્ટમી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2027-08-25", calendar_year: 2027, recurrence_type: "tithi_annual", description: "Shravan Vad 8" },
  { event_name: "Ganesh Chaturthi", event_name_gujarati: "ગણેશ ચતુર્થી", event_category: "religious_festival", is_public_holiday: 0, event_date: "2027-09-04", calendar_year: 2027, recurrence_type: "tithi_annual", description: "Bhadarva Sud 4" },
  { event_name: "Navratri Begins", event_name_gujarati: "નવરાત્રી પ્રારંભ", event_category: "regional_festival", is_public_holiday: 0, event_date: "2027-09-30", calendar_year: 2027, recurrence_type: "tithi_annual", description: "Aso Sud 1 Garba Festival" },
  { event_name: "Dussehra (Vijayadashami)", event_name_gujarati: "દશેરા (વિજયાદશમી)", event_category: "religious_festival", is_public_holiday: 1, event_date: "2027-10-09", calendar_year: 2027, recurrence_type: "tithi_annual", description: "Aso Sud 10" },
  { event_name: "Diwali", event_name_gujarati: "દિવાળી", event_category: "religious_festival", is_public_holiday: 1, event_date: "2027-10-29", calendar_year: 2027, recurrence_type: "tithi_annual", description: "Festival of Lights (Aso Amavasya)" },
  { event_name: "Gujarati New Year / Bestu Varas", event_name_gujarati: "બેસતું વર્ષ (નૂતન વર્ષ)", event_category: "regional_festival", is_public_holiday: 1, event_date: "2027-10-30", calendar_year: 2027, recurrence_type: "tithi_annual", description: "Kartak Sud 1 Vikram Samvat 2084" },
  { event_name: "Christmas", event_name_gujarati: "નાતાલ (ક્રિસમસ)", event_category: "international_event", is_public_holiday: 1, event_date: "2027-12-25", calendar_year: 2027, recurrence_type: "annual", description: "Christmas Day" },
];

const DEFAULT_TEMPLATES_SEED = [
  {
    template_name: "Classic Birthday Wishes",
    category: "birthday",
    festival_slug: null,
    subject: "Happy Birthday, {{person_name}}!",
    body_html: `<p style="font-size:15px;color:#1e293b;line-height:1.7;">Dear <strong>{{person_name}}</strong>,</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Wishing you a very Happy Birthday! May your special day bring happiness, good health, success, and wonderful memories.</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Warmest wishes,<br/><strong>{{company_name}}</strong></p>`,
    is_default: 1,
  },
  {
    template_name: "Wedding Anniversary Wishes",
    category: "wedding_anniversary",
    festival_slug: null,
    subject: "Happy Wedding Anniversary, {{person_name}}!",
    body_html: `<p style="font-size:15px;color:#1e293b;line-height:1.7;">Dear <strong>{{person_name}}</strong>,</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Congratulations on your Wedding Anniversary ({{event_date}})! Wishing you both a lifetime of love, harmony, and cherished moments together.</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Best regards,<br/><strong>{{company_name}}</strong></p>`,
    is_default: 1,
  },
  {
    template_name: "Work Anniversary Milestone",
    category: "work_anniversary",
    festival_slug: null,
    subject: "Happy Work Anniversary, {{person_name}}!",
    body_html: `<p style="font-size:15px;color:#1e293b;line-height:1.7;">Dear <strong>{{person_name}}</strong>,</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Happy Work Anniversary! Thank you for your dedication, excellence, and partnership with <strong>{{company_name}}</strong>. Wishing you continued growth and milestones ahead in {{current_year}}.</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Warm regards,<br/><strong>{{company_name}}</strong></p>`,
    is_default: 1,
  },
  {
    template_name: "Special Personal Event Greeting",
    category: "other",
    festival_slug: null,
    subject: "Warm Wishes for {{event_name}}, {{person_name}}!",
    body_html: `<p style="font-size:15px;color:#1e293b;line-height:1.7;">Dear <strong>{{person_name}}</strong>,</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Sending you our warmest greetings on <strong>{{event_name}}</strong> ({{event_date}}). Wishing you joy and prosperity throughout {{current_year}}.</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Best wishes,<br/><strong>{{company_name}}</strong></p>`,
    is_default: 1,
  },
  {
    template_name: "Diwali Festival Greetings",
    category: "festival",
    festival_slug: "diwali",
    subject: "Happy Diwali & Prosperous New Year — {{company_name}}",
    body_html: `<p style="font-size:15px;color:#1e293b;line-height:1.7;">Dear <strong>{{person_name}}</strong>,</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">May the divine light of <strong>{{event_name}}</strong> illuminate your life with peace, prosperity, good health, and boundless success in {{current_year}}.</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Warm Festive Regards,<br/><strong>{{company_name}}</strong></p>`,
    is_default: 0,
  },
  {
    template_name: "Gujarati New Year (Bestu Varas)",
    category: "festival",
    festival_slug: "gujarati_new_year",
    subject: "Nutan Varshabhinandan | સાલ મુબારક — {{company_name}}",
    body_html: `<p style="font-size:15px;color:#1e293b;line-height:1.7;">Dear <strong>{{person_name}}</strong>,</p>
<p style="font-size:14px;color:#334155;line-height:1.7;"><strong>નૂતન વર્ષાભિનંદન!</strong> Wishing you and your family a joyful, healthy, and prosperous Gujarati New Year ({{event_date}}).</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Warm regards,<br/><strong>{{company_name}}</strong></p>`,
    is_default: 0,
  },
  {
    template_name: "General Festival & Holiday Greeting",
    category: "festival",
    festival_slug: "general",
    subject: "Warm Wishes on {{event_name}} — {{company_name}}",
    body_html: `<p style="font-size:15px;color:#1e293b;line-height:1.7;">Dear <strong>{{person_name}}</strong>,</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Wishing you and your loved ones a wonderful <strong>{{event_name}}</strong> ({{event_date}}). Thank you for being a valued part of our journey.</p>
<p style="font-size:14px;color:#334155;line-height:1.7;">Warm regards,<br/><strong>{{company_name}}</strong></p>`,
    is_default: 1,
  },
];

export async function ensureOccasionsSchema() {
  if (occasionsSchemaEnsured) return;

  await executeDb(`
    CREATE TABLE IF NOT EXISTS occasion_contacts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(180) NOT NULL,
      email VARCHAR(200) NOT NULL,
      mobile VARCHAR(40) NULL,
      company_name VARCHAR(200) NULL,
      category VARCHAR(40) NOT NULL DEFAULT 'customer',
      notes TEXT NULL,
      status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
      email_consent TINYINT(1) NOT NULL DEFAULT 1,
      unsubscribed TINYINT(1) NOT NULL DEFAULT 0,
      source_type VARCHAR(40) NULL,
      source_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_occasion_contact_email (email),
      INDEX idx_occasion_contacts_status (status, category)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS occasion_templates (
      id INT AUTO_INCREMENT PRIMARY KEY,
      template_name VARCHAR(180) NOT NULL,
      category VARCHAR(50) NOT NULL DEFAULT 'birthday',
      festival_slug VARCHAR(80) NULL,
      subject VARCHAR(255) NOT NULL,
      body_html MEDIUMTEXT NOT NULL,
      banner_url VARCHAR(500) NULL,
      is_default TINYINT(1) NOT NULL DEFAULT 0,
      status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_occasion_templates_cat (category, status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS occasion_contact_events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      contact_id INT NOT NULL,
      event_type ENUM('birthday', 'wedding_anniversary', 'work_anniversary', 'other') NOT NULL DEFAULT 'birthday',
      event_name VARCHAR(180) NOT NULL,
      event_date DATE NOT NULL,
      recurrence_type ENUM('annual', 'one_time') NOT NULL DEFAULT 'annual',
      template_id INT NULL,
      email_enabled TINYINT(1) NOT NULL DEFAULT 1,
      reminder_days_json VARCHAR(100) NOT NULL DEFAULT '[0,1]',
      status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_occ_events_contact (contact_id, status),
      INDEX idx_occ_events_date (event_date, status, email_enabled)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS occasion_festivals (
      id INT AUTO_INCREMENT PRIMARY KEY,
      event_name VARCHAR(180) NOT NULL,
      event_name_gujarati VARCHAR(180) NULL,
      event_category VARCHAR(50) NOT NULL DEFAULT 'religious_festival',
      is_public_holiday TINYINT(1) NOT NULL DEFAULT 0,
      event_date DATE NOT NULL,
      calendar_year INT NOT NULL,
      recurrence_type VARCHAR(30) NOT NULL DEFAULT 'tithi_annual',
      description TEXT NULL,
      source_provider VARCHAR(120) NOT NULL DEFAULT 'Verified Calendar Dataset',
      verification_status VARCHAR(40) NOT NULL DEFAULT 'verified',
      manual_override TINYINT(1) NOT NULL DEFAULT 0,
      last_synced_at DATETIME NULL,
      template_id INT NULL,
      status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_festival_name_year (event_name, calendar_year),
      INDEX idx_festivals_date (event_date, calendar_year, status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS occasion_campaigns (
      id INT AUTO_INCREMENT PRIMARY KEY,
      festival_id INT NULL,
      campaign_name VARCHAR(200) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      email_content MEDIUMTEXT NOT NULL,
      audience_type VARCHAR(60) NOT NULL DEFAULT 'all_active',
      recipient_ids_json LONGTEXT NULL,
      recipient_count INT NOT NULL DEFAULT 0,
      excluded_count INT NOT NULL DEFAULT 0,
      scheduled_at DATETIME NULL,
      approval_status ENUM('draft', 'pending_approval', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending_approval',
      approved_by VARCHAR(120) NULL,
      approved_at DATETIME NULL,
      rejection_reason VARCHAR(255) NULL,
      sending_status ENUM('not_started', 'scheduled', 'sending', 'sent', 'partially_sent', 'failed', 'cancelled') NOT NULL DEFAULT 'not_started',
      created_by VARCHAR(120) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_occ_campaigns_status (approval_status, sending_status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS occasion_campaign_recipients (
      id INT AUTO_INCREMENT PRIMARY KEY,
      campaign_id INT NOT NULL,
      contact_id INT NULL,
      recipient_email VARCHAR(200) NOT NULL,
      recipient_name VARCHAR(180) NULL,
      delivery_status ENUM('pending', 'sent', 'failed', 'skipped') NOT NULL DEFAULT 'pending',
      sent_at DATETIME NULL,
      error_message TEXT NULL,
      retry_count INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_campaign_recipient (campaign_id, recipient_email),
      INDEX idx_camp_rec_status (campaign_id, delivery_status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS occasion_email_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      contact_id INT NULL,
      event_id INT NULL,
      campaign_id INT NULL,
      template_id INT NULL,
      occurrence_key VARCHAR(160) NOT NULL,
      recipient_email VARCHAR(200) NOT NULL,
      recipient_name VARCHAR(180) NULL,
      event_name VARCHAR(180) NULL,
      event_type VARCHAR(60) NULL,
      event_date DATE NULL,
      subject VARCHAR(255) NOT NULL,
      email_content MEDIUMTEXT NULL,
      provider_message_id VARCHAR(255) NULL,
      sent_at DATETIME NULL,
      status ENUM('pending', 'queued', 'sent', 'failed', 'cancelled', 'suppressed') NOT NULL DEFAULT 'pending',
      error_message TEXT NULL,
      retry_count INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_occasion_occurrence (occurrence_key),
      INDEX idx_occ_logs_status (status, sent_at),
      INDEX idx_occ_logs_email (recipient_email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS occasion_settings (
      id INT PRIMARY KEY DEFAULT 1,
      personal_master_enabled TINYINT(1) NOT NULL DEFAULT 1,
      personal_scheduler_enabled TINYINT(1) NOT NULL DEFAULT 1,
      send_time VARCHAR(10) NOT NULL DEFAULT '00:00',
      timezone VARCHAR(80) NOT NULL DEFAULT 'Asia/Kolkata',
      feb29_policy ENUM('feb28', 'mar1') NOT NULL DEFAULT 'feb28',
      birthday_enabled TINYINT(1) NOT NULL DEFAULT 1,
      wedding_anniversary_enabled TINYINT(1) NOT NULL DEFAULT 1,
      work_anniversary_enabled TINYINT(1) NOT NULL DEFAULT 1,
      other_personal_event_enabled TINYINT(1) NOT NULL DEFAULT 1,
      festival_campaign_enabled TINYINT(1) NOT NULL DEFAULT 1,
      approval_required TINYINT(1) NOT NULL DEFAULT 1,
      approval_reminder_enabled TINYINT(1) NOT NULL DEFAULT 1,
      preferred_festival_time VARCHAR(10) NOT NULL DEFAULT '09:00',
      calendar_language ENUM('en', 'gu', 'both') NOT NULL DEFAULT 'both',
      panchang_location VARCHAR(180) NOT NULL DEFAULT 'Vadodara, Gujarat, India',
      panchang_lat DECIMAL(9,4) NOT NULL DEFAULT 22.3072,
      panchang_lon DECIMAL(9,4) NOT NULL DEFAULT 73.1812,
      reminder_timings_json VARCHAR(100) NOT NULL DEFAULT '[0,1,3,7]',
      admin_reminder_emails VARCHAR(500) NULL,
      last_synced_at DATETIME NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // Seed singleton settings
  await executeDb(`INSERT IGNORE INTO occasion_settings (id) VALUES (1)`);

  // Seed default templates if empty
  const tplCountRows: any[] = await queryDb(`SELECT COUNT(*) AS cnt FROM occasion_templates`);
  if ((tplCountRows[0]?.cnt || 0) === 0) {
    for (const t of DEFAULT_TEMPLATES_SEED) {
      await executeDb(
        `INSERT INTO occasion_templates (template_name, category, festival_slug, subject, body_html, is_default, status)
         VALUES (?, ?, ?, ?, ?, ?, 'active')`,
        [t.template_name, t.category, t.festival_slug, t.subject, t.body_html, t.is_default]
      );
    }
  }

  // Seed verified festivals (never overwrite manual overrides)
  const festCountRows: any[] = await queryDb(`SELECT COUNT(*) AS cnt FROM occasion_festivals`);
  if ((festCountRows[0]?.cnt || 0) === 0) {
    for (const f of DEFAULT_FESTIVALS_SEED) {
      await executeDb(
        `INSERT IGNORE INTO occasion_festivals
          (event_name, event_name_gujarati, event_category, is_public_holiday, event_date, calendar_year, recurrence_type, description, source_provider, verification_status, manual_override, last_synced_at, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Verified Calendar Dataset', 'verified', 0, NOW(), 'active')`,
        [
          f.event_name,
          f.event_name_gujarati,
          f.event_category,
          f.is_public_holiday,
          f.event_date,
          f.calendar_year,
          f.recurrence_type,
          f.description,
        ]
      );
    }
  }

  // Initial sync from existing users table if occasion_contacts is empty
  const contactCountRows: any[] = await queryDb(`SELECT COUNT(*) AS cnt FROM occasion_contacts`);
  if ((contactCountRows[0]?.cnt || 0) === 0) {
    try {
      const users: any[] = await queryDb(
        `SELECT id, first_name, last_name, email, mobile, role, birthdate, anniversary_date, status
         FROM users WHERE email IS NOT NULL AND email != ''`
      );
      for (const u of users) {
        const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.email;
        const cat = u.role === "employee" || u.role === "admin" ? "employee" : "customer";
        const res: any = await executeDb(
          `INSERT IGNORE INTO occasion_contacts (full_name, email, mobile, company_name, category, status, source_type, source_id)
           VALUES (?, ?, ?, 'Xpert Web Solution', ?, ?, 'users', ?)`,
          [fullName, String(u.email).trim().toLowerCase(), u.mobile || null, cat, u.status === "inactive" ? "inactive" : "active", u.id]
        );
        let contactId = res?.insertId;
        if (!contactId) {
          const existing: any[] = await queryDb(`SELECT id FROM occasion_contacts WHERE email = ?`, [
            String(u.email).trim().toLowerCase(),
          ]);
          contactId = existing[0]?.id;
        }
        if (contactId && u.birthdate) {
          const bDate = new Date(u.birthdate).toISOString().slice(0, 10);
          await executeDb(
            `INSERT INTO occasion_contact_events (contact_id, event_type, event_name, event_date, recurrence_type, email_enabled, status)
             VALUES (?, 'birthday', 'Birthday', ?, 'annual', 1, 'active')`,
            [contactId, bDate]
          );
        }
        if (contactId && u.anniversary_date) {
          const aDate = new Date(u.anniversary_date).toISOString().slice(0, 10);
          await executeDb(
            `INSERT INTO occasion_contact_events (contact_id, event_type, event_name, event_date, recurrence_type, email_enabled, status)
             VALUES (?, 'work_anniversary', 'Work Anniversary', ?, 'annual', 1, 'active')`,
            [contactId, aDate]
          );
        }
      }
    } catch (syncErr: any) {
      console.warn("Initial users -> occasion_contacts sync warning:", syncErr.message);
    }
  }

  occasionsSchemaEnsured = true;
}
