const fs = require('fs');
const path = require('path');

const baseDir = '.';
const pages = [
  'index.html',
  'refuge.html',
  'activites-equestres.html',
  'soutenir.html',
  'contact.html',
  'mentions-legales.html'
];

const expectedLinks = [
  'index.html', 'refuge.html', 'activites-equestres.html',
  'soutenir.html', 'contact.html', 'mentions-legales.html',
  'style.css', 'script.js',
  'assets/logo.png', 'assets/hero.jpg', 'assets/refuge.jpg',
  'assets/pension_stable.jpg', 'assets/refuge_volunteer.jpg',
  'assets/refuge_rustica.jpg', 'assets/refuge_cesar.jpg',
  'assets/refuge_bella.jpg', 'assets/refuge_animals.jpg',
  'assets/equestre_stables.jpg', 'assets/equestre_pasture.jpg',
  'assets/gallery_training_1.jpg', 'assets/gallery_training_2.jpg',
  'assets/gallery_pasture_1.jpg', 'assets/gallery_farm_1.jpg',
  'assets/gallery_riding_1.jpg'
];

let errors = [];
let warnings = [];

console.log('\n=== PURPOSE EXCHANGE WEBSITE INTEGRITY CHECK ===\n');

// 1. Check all main files exist
console.log('📁 Checking file existence...');
const allFiles = [
  ...pages, 'style.css', 'script.js',
  'assets/logo.png', 'assets/hero.jpg', 'assets/refuge.jpg',
  'assets/pension_stable.jpg', 'assets/refuge_volunteer.jpg',
  'assets/refuge_rustica.jpg', 'assets/refuge_cesar.jpg',
  'assets/refuge_bella.jpg', 'assets/refuge_animals.jpg',
  'assets/equestre_stables.jpg', 'assets/equestre_pasture.jpg',
  'assets/gallery_training_1.jpg', 'assets/gallery_training_2.jpg',
  'assets/gallery_pasture_1.jpg', 'assets/gallery_farm_1.jpg',
  'assets/gallery_riding_1.jpg'
];
allFiles.forEach(file => {
  const fullPath = path.join(baseDir, file);
  if (fs.existsSync(fullPath)) {
    const size = fs.statSync(fullPath).size;
    console.log(`  ✅ ${file} (${(size / 1024).toFixed(1)} KB)`);
  } else {
    console.log(`  ❌ MISSING: ${file}`);
    errors.push(`Missing file: ${file}`);
  }
});

// 2. Check internal links within each HTML page
console.log('\n🔗 Checking internal links...');
const internalLinkPattern = /href=['"]((?!https?:\/\/|#|mailto:|tel:)[^'"]+\.html(?:#[^'"]*)?)['"]/gi;
const internalImgPattern = /src=['"](assets\/[^'"]+)['"]/gi;

pages.forEach(page => {
  const fullPath = path.join(baseDir, page);
  if (!fs.existsSync(fullPath)) return;
  
  const content = fs.readFileSync(fullPath, 'utf-8');
  let match;
  
  // Check href links to other pages
  while ((match = internalLinkPattern.exec(content)) !== null) {
    const href = match[1].split('#')[0]; // strip anchors
    const refPath = path.join(baseDir, href);
    if (!fs.existsSync(refPath)) {
      errors.push(`  ${page}: broken link → ${href}`);
      console.log(`  ❌ ${page} → broken link: ${href}`);
    }
  }
  
  // Check local image src
  const imgPattern = /src=['"](assets\/[^'"?&]+)['"]/gi;
  let imgMatch;
  while ((imgMatch = imgPattern.exec(content)) !== null) {
    const imgSrc = imgMatch[1];
    const imgPath = path.join(baseDir, imgSrc);
    if (!fs.existsSync(imgPath)) {
      warnings.push(`  ${page}: local image not found → ${imgSrc}`);
    }
  }
});

if (errors.length === 0) {
  console.log('  ✅ All internal links resolved successfully!');
}

// 3. Check for critical SEO elements
console.log('\n🔍 Checking SEO compliance...');
pages.forEach(page => {
  const fullPath = path.join(baseDir, page);
  if (!fs.existsSync(fullPath)) return;
  const content = fs.readFileSync(fullPath, 'utf-8');

  const hasTitle = /<title>/i.test(content);
  const hasDesc = /meta[^>]+name=["']description["']/i.test(content);
  const hasH1 = /<h1/i.test(content);
  const hasLang = /html[^>]+lang=/i.test(content);
  const h1Count = (content.match(/<h1/gi) || []).length;

  const status = [];
  if (hasTitle) status.push('✅ <title>');
  else { status.push('❌ MISSING <title>'); errors.push(`${page}: Missing <title>`); }
  if (hasDesc) status.push('✅ <meta description>');
  else { status.push('❌ MISSING meta description'); errors.push(`${page}: Missing meta description`); }
  if (hasH1) status.push(`✅ <h1> (×${h1Count})`);
  else { status.push('❌ MISSING <h1>'); errors.push(`${page}: Missing <h1>`); }
  if (hasLang) status.push('✅ lang attr');
  else { status.push('⚠️ Missing lang attr'); warnings.push(`${page}: Missing lang attribute`); }
  if (h1Count > 1) warnings.push(`${page}: Multiple <h1> tags (${h1Count}) — should be 1`);

  console.log(`  ${page}: ${status.join(' | ')}`);
});

// 4. Check Google Ad Grants compliance elements on index.html
console.log('\n📋 Google Ad Grants Compliance Check...');
const indexContent = fs.readFileSync(path.join(baseDir, 'index.html'), 'utf-8');
const legalContent = fs.readFileSync(path.join(baseDir, 'mentions-legales.html'), 'utf-8');

const checks = [
  { label: 'Clear mission statement on homepage', test: /mission-text|mission-statement/i.test(indexContent) },
  { label: 'Donation CTA on homepage', test: /soutenir\.html/i.test(indexContent) },
  { label: 'SIRET on homepage footer', test: /752\s?341\s?826/i.test(indexContent) },
  { label: 'RNA on homepage footer', test: /W2B2001993/i.test(indexContent) },
  { label: 'Legal name in mentions-legales.html', test: /LES HARAS DE RASIGNANI/i.test(legalContent) },
  { label: 'SIRET in mentions-legales.html', test: /752 341 826 00010/i.test(legalContent) },
  { label: 'President name in mentions-legales.html', test: /Bustori/i.test(legalContent) },
  { label: 'RGPD policy in mentions-legales.html', test: /RGPD|données personnelles/i.test(legalContent) },
  { label: 'Tax deduction info (66%) in soutenir.html', test: /66%/i.test(fs.readFileSync('soutenir.html', 'utf-8')) },
  { label: 'Contact form with id=contact-form', test: /id=["']contact-form["']/i.test(fs.readFileSync('contact.html', 'utf-8')) },
];

checks.forEach(({ label, test }) => {
  if (test) {
    console.log(`  ✅ ${label}`);
  } else {
    console.log(`  ❌ ${label}`);
    errors.push(`Ad Grants: Missing — ${label}`);
  }
});

// 5. Summary
console.log('\n=== FINAL SUMMARY ===');
if (errors.length === 0 && warnings.length === 0) {
  console.log('🎉 All checks passed! Website is ready.');
} else {
  if (errors.length > 0) {
    console.log(`\n❌ ${errors.length} ERROR(S):`);
    errors.forEach(e => console.log(`   • ${e}`));
  }
  if (warnings.length > 0) {
    console.log(`\n⚠️  ${warnings.length} WARNING(S):`);
    warnings.forEach(w => console.log(`   • ${w}`));
  }
}
console.log('\nTotal pages: ' + pages.length);
console.log('Total assets: ' + (allFiles.length - pages.length));
