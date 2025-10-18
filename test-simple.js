#!/usr/bin/env node

const http = require("http");

console.log("🧪 Testing Tic-Tac-Toe Simple Mode...\n");

// Test backend health endpoint
function testBackend() {
  return new Promise((resolve) => {
    const options = {
      hostname: "localhost",
      port: 3001,
      path: "/health",
      method: "GET",
      timeout: 5000,
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        try {
          const response = JSON.parse(data);
          console.log("✅ Backend is running!");
          console.log(`📊 Status: ${response.status}`);
          console.log(`⏱️ Uptime: ${Math.floor(response.uptime)}s`);
          if (response.databases) {
            console.log(
              `🗄️ MongoDB: ${response.databases.mongodb ? "✅" : "❌"}`
            );
            console.log(`🔄 Redis: ${response.databases.redis ? "✅" : "❌"}`);
          }
          resolve(true);
        } catch (e) {
          console.log("⚠️ Backend responded but with invalid JSON");
          resolve(false);
        }
      });
    });

    req.on("error", () => {
      console.log("❌ Backend not responding on http://localhost:3001");
      console.log("💡 Try running: npm run dev:backend");
      resolve(false);
    });

    req.on("timeout", () => {
      console.log("⏰ Backend request timed out");
      resolve(false);
    });

    req.end();
  });
}

// Test frontend
function testFrontend() {
  return new Promise((resolve) => {
    const options = {
      hostname: "localhost",
      port: 5173,
      path: "/",
      method: "GET",
      timeout: 5000,
    };

    const req = http.request(options, (res) => {
      console.log("✅ Frontend is running!");
      console.log("🌐 Access at: http://localhost:5173");
      resolve(true);
    });

    req.on("error", () => {
      console.log("❌ Frontend not responding on http://localhost:5173");
      console.log("💡 Try running: npm run dev:frontend");
      resolve(false);
    });

    req.on("timeout", () => {
      console.log("⏰ Frontend request timed out");
      resolve(false);
    });

    req.end();
  });
}

async function runTests() {
  console.log("🔍 Checking if servers are running...\n");

  const backendOk = await testBackend();
  console.log();
  const frontendOk = await testFrontend();

  console.log("\n🎮 Test Results:");

  if (backendOk && frontendOk) {
    console.log("🎉 Both servers are running! Ready to play!");
    console.log("\n🚀 Next steps:");
    console.log("1. Open: http://localhost:5173");
    console.log('2. Click "Play as Guest"');
    console.log("3. Open another tab and do the same");
    console.log('4. Both click "Find Match" and play!');
  } else if (backendOk) {
    console.log("⚠️ Backend OK, but frontend not running");
    console.log("💡 Run: npm run dev:frontend");
  } else if (frontendOk) {
    console.log("⚠️ Frontend OK, but backend not running");
    console.log("💡 Run: npm run dev:backend");
  } else {
    console.log("❌ Neither server is running");
    console.log("💡 Run: npm run dev");
  }

  console.log("\n📚 For help: see HOW-TO-RUN.md");
}

runTests();
