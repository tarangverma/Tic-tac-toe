#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

console.log("🧪 Testing Tic-Tac-Toe Setup...\n");

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split(".")[0]);
console.log(`📦 Node.js version: ${nodeVersion}`);
if (majorVersion < 18) {
  console.log("⚠️  Warning: Node.js 18+ recommended");
} else {
  console.log("✅ Node.js version compatible");
}

// Check if required directories exist
const requiredDirs = ["backend", "frontend", "backend/src", "frontend/src"];
console.log("\n📁 Checking project structure...");
requiredDirs.forEach((dir) => {
  if (fs.existsSync(dir)) {
    console.log(`✅ ${dir}/ exists`);
  } else {
    console.log(`❌ ${dir}/ missing`);
  }
});

// Check if package.json files exist
const packageFiles = [
  "package.json",
  "backend/package.json",
  "frontend/package.json",
];
console.log("\n📄 Checking package.json files...");
packageFiles.forEach((file) => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`❌ ${file} missing`);
  }
});

// Check if environment files exist
const envFiles = ["backend/.env", "frontend/.env"];
console.log("\n🔧 Checking environment files...");
envFiles.forEach((file) => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`⚠️  ${file} missing - run setup script first`);
  }
});

// Check if node_modules exist
const nodeModules = [
  "node_modules",
  "backend/node_modules",
  "frontend/node_modules",
];
console.log("\n📦 Checking dependencies...");
nodeModules.forEach((dir) => {
  if (fs.existsSync(dir)) {
    console.log(`✅ ${dir}/ exists`);
  } else {
    console.log(`⚠️  ${dir}/ missing - run npm install`);
  }
});

// Check key files
const keyFiles = [
  "backend/src/index.js",
  "frontend/src/App.tsx",
  "backend/src/models/User.js",
  "backend/src/services/GameService.js",
  "frontend/src/components/GameBoard.tsx",
];
console.log("\n🔑 Checking key application files...");
keyFiles.forEach((file) => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`❌ ${file} missing`);
  }
});

console.log("\n🚀 Setup Test Complete!");
console.log("\nNext steps:");
console.log("1. Make sure MongoDB and Redis are running");
console.log("2. Run: npm run dev");
console.log("3. Open: http://localhost:5173");
console.log("\nFor detailed setup instructions, see DEVELOPMENT.md");
