#!/usr/bin/env node

/**
 * SiteBinder - Installation & Setup Script
 * This script helps set up the project for development or production
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function printBanner() {
  log(`
╔════════════════════════════════════════════╗
║          🎯 SiteBinder Setup               ║
║    Website to PDF Converter Application    ║
╚════════════════════════════════════════════╝
  `, 'blue');
}

function checkPrerequisites() {
  log('\n✓ Checking prerequisites...', 'blue');
  
  try {
    execSync('node --version', { stdio: 'ignore' });
    log('  ✅ Node.js is installed', 'green');
  } catch {
    log('  ❌ Node.js is not installed. Please install Node.js 18+', 'red');
    process.exit(1);
  }

  try {
    execSync('npm --version', { stdio: 'ignore' });
    log('  ✅ npm is installed', 'green');
  } catch {
    log('  ❌ npm is not installed', 'red');
    process.exit(1);
  }
}

function installDependencies() {
  log('\n✓ Installing dependencies...', 'blue');
  
  try {
    execSync('npm install', { stdio: 'inherit' });
    log('  ✅ Dependencies installed successfully', 'green');
  } catch {
    log('  ❌ Failed to install dependencies', 'red');
    process.exit(1);
  }
}

function setupEnv() {
  log('\n✓ Setting up environment variables...', 'blue');
  
  const envExamplePath = path.join(__dirname, '.env.example');
  const envLocalPath = path.join(__dirname, '.env.local');

  if (!fs.existsSync(envLocalPath)) {
    if (fs.existsSync(envExamplePath)) {
      fs.copyFileSync(envExamplePath, envLocalPath);
      log('  ✅ Created .env.local from .env.example', 'green');
      log('  💡 Edit .env.local to customize your configuration', 'yellow');
    } else {
      log('  ⚠️  .env.example not found', 'yellow');
    }
  } else {
    log('  ℹ️  .env.local already exists', 'blue');
  }
}

function verifySetup() {
  log('\n✓ Verifying setup...', 'blue');
  
  const requiredFiles = [
    'package.json',
    'tsconfig.json',
    'next.config.js',
    'tailwind.config.ts',
    '.env.local',
  ];

  let allGood = true;
  requiredFiles.forEach((file) => {
    if (fs.existsSync(path.join(__dirname, file))) {
      log(`  ✅ ${file}`, 'green');
    } else {
      log(`  ❌ ${file} not found`, 'red');
      allGood = false;
    }
  });

  return allGood;
}

function printNextSteps() {
  log('\n✅ Setup Complete!', 'green');
  log(`
  📝 Next Steps:
  
  1. Start the development server:
     npm run dev
     
  2. Open your browser:
     http://localhost:3000
     
  3. Test the application:
     - Enter a website URL
     - Click "Convert to PDF"
     - Download the generated PDF
     
  4. Configure PDF generation:
     See SETUP_GUIDE.md for options (Puppeteer/PDFShift/etc)
     
  5. Read the documentation:
     - README.md - Project overview
     - SETUP_GUIDE.md - Detailed setup
     - DEPLOYMENT.md - Deployment guide
     - QUICK_REFERENCE.md - Code examples
     - PROJECT_SUMMARY.md - Architecture details

  🔗 Useful Commands:
  
     npm run dev          - Start development server
     npm run build        - Build for production
     npm run type-check   - Check TypeScript types
     npm run lint         - Run ESLint
     npm start            - Start production server
     
  📚 Learn More:
  
     - Next.js: https://nextjs.org/docs
     - React: https://react.dev
     - TypeScript: https://www.typescriptlang.org/docs
     - Tailwind: https://tailwindcss.com/docs

  💡 Pro Tips:
  
     - Use VS Code extensions for better DX
     - Check QUICK_REFERENCE.md for code snippets
     - Explore src/components for UI examples
     - Review src/services for API communication

  `, 'blue');
}

async function main() {
  printBanner();
  checkPrerequisites();
  installDependencies();
  setupEnv();
  
  if (verifySetup()) {
    printNextSteps();
  } else {
    log('\n⚠️  Some setup issues detected. Please check above.', 'yellow');
  }
}

main().catch((error) => {
  log(`\n❌ Setup failed: ${error.message}`, 'red');
  process.exit(1);
});
