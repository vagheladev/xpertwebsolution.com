import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const outputDir = path.join(projectRoot, "public", "img", "hosting");

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const images = [
  {
    filename: "basic-hosting.jpg",
    url: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=80",
  },
  {
    filename: "standard-hosting.jpg",
    url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
  },
  {
    filename: "premium-hosting.jpg",
    url: "https://images.unsplash.com/photo-1597852074816-d933c4d2b988?auto=format&fit=crop&w=1200&q=80",
  },
  {
    filename: "datacenter-hero.jpg",
    url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80",
  },
];

async function download() {
  console.log(`Downloading hosting images to ${outputDir}...`);
  for (const item of images) {
    const dest = path.join(outputDir, item.filename);
    try {
      console.log(`Fetching ${item.filename}...`);
      const res = await fetch(item.url, {
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
      });
      if (!res.ok) {
        console.error(`Failed ${item.filename}: ${res.statusText}`);
        continue;
      }
      const arrayBuffer = await res.arrayBuffer();
      fs.writeFileSync(dest, Buffer.from(arrayBuffer));
      console.log(`Saved ${item.filename} (${arrayBuffer.byteLength} bytes)`);
    } catch (err) {
      console.error(`Error downloading ${item.filename}:`, err);
    }
  }
  console.log("Hosting download complete!");
}

download();
