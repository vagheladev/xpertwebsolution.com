async function testTask() {
  console.log("--- Testing Task Creation & Email Notification ---");
  const res = await fetch("http://127.0.0.1:3001/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "add_task",
      actorId: 1,
      actorName: "Dharmendrasinh Vaghela",
      project_id: 1,
      title: "QA Verification: Mobile Drawer & 2FA Security Audit",
      assigned_to: 2,
      assigned_name: "Rahul Sharma",
      priority: "high",
      due_date: "2026-11-25"
    })
  });
  const data = await res.json();
  console.log("Add task response:", data);
}

testTask().catch(console.error);
