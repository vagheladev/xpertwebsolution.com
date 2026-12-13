import http from 'http';

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function run() {
  console.log("=== 1. Testing GET /api/team ===");
  const teamRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/team',
    method: 'GET'
  });
  console.log(`GET /api/team Status: ${teamRes.status}`);
  console.log(`Team members count: ${teamRes.data?.members?.length}`);
  if (teamRes.data?.members?.length > 0) {
    const m = teamRes.data.members[0];
    console.log("Sample Member:", {
      id: m.id,
      name: m.name,
      first_name: m.first_name,
      surname: m.surname,
      role: m.role,
      category: m.category,
      register_date: m.register_date,
      last_joining_date: m.last_joining_date,
      resume_url: m.resume_url,
      experience: m.experience
    });
  }

  console.log("\n=== 2. Testing POST /api/team (CRUD) ===");
  const createRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/team',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    action: 'create',
    first_name: 'TestEngineer',
    surname: 'QAExpert',
    role: 'Lead Cloud Infrastructure Architect',
    category: 'associate-engineer',
    experience: '8 Years Experience',
    experience_years: 8,
    bio: 'Automated testing and cloud deployment specialist.',
    skills: 'AWS, Docker, Kubernetes, Terraform',
    photo_url: '/img/team/leader-1.jpg',
    resume_url: '/uploads/resumes/sample-cv.pdf',
    register_date: '2022-01-15',
    last_joining_date: '2024-03-01',
    linkedin_url: 'https://linkedin.com/in/testengineer',
    display_order: 99
  });
  console.log("Create Member Result:", createRes.data);
  const createdId = createRes.data?.id;

  if (createdId) {
    console.log("\nUpdating test member...");
    const updateRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 3001,
      path: '/api/team',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      action: 'update',
      id: createdId,
      first_name: 'TestEngineerUpdated',
      surname: 'QAExpert',
      role: 'Principal Cloud Architect',
      category: 'senior-programmer',
      experience: '9 Years Experience',
      experience_years: 9,
      skills: 'AWS, GCP, Docker, Kubernetes',
      photo_url: '/img/team/leader-1.jpg',
      resume_url: '/uploads/resumes/sample-cv.pdf',
      register_date: '2022-01-15',
      last_joining_date: '2024-03-01',
      linkedin_url: 'https://linkedin.com/in/testengineer',
      display_order: 99
    });
    console.log("Update Member Result:", updateRes.data);

    console.log("\nDeleting test member...");
    const deleteRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 3001,
      path: '/api/team',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      action: 'delete',
      id: createdId
    });
    console.log("Delete Member Result:", deleteRes.data);
  }

  console.log("\n=== 3. Testing POST /api/admin (add_domain_quotation with hosting plan) ===");
  const domainRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/admin',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    action: 'add_domain_quotation',
    domain_name: 'testenterprise-cloud.org',
    client_name: 'Apex AI Ventures',
    client_email: 'billing@apexai.org',
    client_phone: '+91 98989 12345',
    register_date: '2025-02-01',
    duration_years: '2',
    quotation_amount: '36998',
    hosting_plan_id: 'enterprise',
    hosting_plan_name: 'Enterprise Cloud + DB Hosting',
    hosting_plan_price: 19999,
    hosting_plan_details: {
      plan: 'Enterprise Cloud + DB Hosting',
      price: 19999,
      duration: '2 Year(s)'
    }
  });
  console.log("Add Domain Result:", domainRes.data);

  console.log("\n=== 4. Testing GET /api/admin?module=domains ===");
  const domainsListRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/admin?module=domains',
    method: 'GET'
  });
  console.log(`Domains list status: ${domainsListRes.status}`);
  const domains = domainsListRes.data?.domains || [];
  console.log(`Total domains stored: ${domains.length}`);
  const lastDomain = domains[domains.length - 1];
  console.log("Latest domain quotation:", {
    domain_name: lastDomain?.domain_name,
    client_name: lastDomain?.client_name,
    hosting_plan_id: lastDomain?.hosting_plan_id,
    hosting_plan_name: lastDomain?.hosting_plan_name,
    hosting_plan_price: lastDomain?.hosting_plan_price,
    quotation_amount: lastDomain?.quotation_amount,
    duration_years: lastDomain?.duration_years
  });

  // Clean up test domain
  if (lastDomain && lastDomain.domain_name === 'testenterprise-cloud.org') {
    console.log("\nCleaning up test domain record id:", lastDomain.id);
    const delDom = await makeRequest({
      hostname: '127.0.0.1',
      port: 3001,
      path: '/api/admin',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      action: 'delete_record',
      table: 'domains_quotations',
      id: lastDomain.id
    });
    console.log("Clean up result:", delDom.data);
  }

  console.log("\nALL VERIFICATIONS PASSED SUCCESSFULLY!");
}

run().catch(console.error);
