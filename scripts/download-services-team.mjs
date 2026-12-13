import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const servicesDir = path.join(projectRoot, "public", "img", "services");
const teamDir = path.join(projectRoot, "public", "img", "team");
const clientsDir = path.join(projectRoot, "public", "img", "clients");

[servicesDir, teamDir, clientsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// 9 Services Images
const serviceImages = [
  { filename: "generative-ai.jpg", url: "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80" },
  { filename: "enterprise-rag.jpg", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80" },
  { filename: "llm-finetuning.jpg", url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80" },
  { filename: "nextjs-web.jpg", url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80" },
  { filename: "computer-vision.jpg", url: "https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&w=800&q=80" },
  { filename: "cloud-erp.jpg", url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80" },
  { filename: "healthcare-software.jpg", url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80" },
  { filename: "database-api.jpg", url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80" },
  { filename: "cloud-devops.jpg", url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80" },
];

// 9 Team Members (2 Team Leaders 10y, 2 Programmers 10y, 1 Designer 10y, 4 Programmers 1y)
const teamImages = [
  // Team Leaders (10 yrs)
  { filename: "leader-1.jpg", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80" },
  { filename: "leader-2.jpg", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80" },
  // Senior Programmers (10 yrs)
  { filename: "prog-senior-1.jpg", url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80" },
  { filename: "prog-senior-2.jpg", url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80" },
  // Lead Designer (10 yrs)
  { filename: "designer-1.jpg", url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80" },
  // Junior Programmers (1 yr)
  { filename: "prog-jr-1.jpg", url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80" },
  { filename: "prog-jr-2.jpg", url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80" },
  { filename: "prog-jr-3.jpg", url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80" },
  { filename: "prog-jr-4.jpg", url: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=600&q=80" },
];

// 10 Clients for Reviews
const clientImages = [
  { filename: "client-1.jpg", url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-2.jpg", url: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-3.jpg", url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-4.jpg", url: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-5.jpg", url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-6.jpg", url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-7.jpg", url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-8.jpg", url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-9.jpg", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80" },
  { filename: "client-10.jpg", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80" },
];

async function downloadGroup(items, targetDir, label) {
  console.log(`Downloading ${items.length} ${label} to ${targetDir}...`);
  for (const item of items) {
    const dest = path.join(targetDir, item.filename);
    try {
      const res = await fetch(item.url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) {
        console.error(`Failed ${item.filename}`);
        continue;
      }
      const arrayBuffer = await res.arrayBuffer();
      fs.writeFileSync(dest, Buffer.from(arrayBuffer));
      console.log(`Saved ${item.filename}`);
    } catch (err) {
      console.error(`Error ${item.filename}:`, err);
    }
  }
}

async function main() {
  await downloadGroup(serviceImages, servicesDir, "Service Images");
  await downloadGroup(teamImages, teamDir, "Team Member Photos");
  await downloadGroup(clientImages, clientsDir, "Client Review Photos");
  console.log("All downloads completed!");
}

main();
