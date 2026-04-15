import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootCwd = path.join(__dirname, '..');
const envPath = path.join(rootCwd, '.env');

/**
 * Fetches the public IP using a reliable service.
 */
async function getPublicIP() {
  const services = [
    'https://api.ipify.org',
    'https://checkip.amazonaws.com',
    'https://ifconfig.me/ip'
  ];

  for (const service of services) {
    try {
      const response = await fetch(service);
      if (response.ok) {
        const ip = (await response.text()).trim();
        if (ip) return ip;
      }
    } catch (e) {
      continue;
    }
  }
  throw new Error('Unable to detect public IP.');
}

async function main() {
  try {
    console.log('[platform] Detecting public IP...');
    const ip = await getPublicIP();
    console.log(`[platform] Detected IP: ${ip}`);

    if (!fs.existsSync(envPath)) {
      console.error('[platform] .env file not found. Please create it from .env.example first.');
      process.exit(1);
    }

    let content = fs.readFileSync(envPath, 'utf8');

    // Update the URLs
    content = content.replace(/WEB_APP_URL=".*"/g, `WEB_APP_URL="http://${ip}:3000"`);
    content = content.replace(/NEXT_PUBLIC_API_URL=".*"/g, `NEXT_PUBLIC_API_URL="http://${ip}:4000"`);
    content = content.replace(/NEXT_PUBLIC_SOCKET_URL=".*"/g, `NEXT_PUBLIC_SOCKET_URL="http://${ip}:4000"`);

    fs.writeFileSync(envPath, content);
    console.log('[platform] .env updated successfully with public IP.');
    console.log(`[platform] Web App: http://${ip}:3000`);
    console.log(`[platform] API Gateway: http://${ip}:4000`);
    
    console.log('\n[IMPORTANT] Ensure ports 3000 and 4000 are open in your Cloud firewall (Security Group).');
  } catch (error) {
    console.error(`[platform] Configuration failed: ${error.message}`);
    process.exit(1);
  }
}

main();
