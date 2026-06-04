const fs = require('fs');

const urls = [
  'https://harasdulion26.fr/',
  'https://elevage-devoise.fr/',
  'https://www.harasdelah.fr/',
  'https://www.haras-olympe.fr/',
  'https://www.haras-des-allees.fr/',
  'https://www.harasdeschamps.fr/'
];

async function scrape() {
  const results = {};
  
  for (const url of urls) {
    console.log(`Fetching ${url}...`);
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      const html = await response.text();
      
      // Extract title
      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim() : 'No Title';
      
      // Extract meta description
      const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
                        html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i);
      const description = descMatch ? descMatch[1].trim() : 'No Description';
      
      // Extract h1, h2, h3
      const headings = [];
      const headingRegex = /<(h1|h2|h3)[^>]*>([\s\S]*?)<\/\1>/gi;
      let match;
      while ((match = headingRegex.exec(html)) !== null) {
        const type = match[1].toLowerCase();
        const text = match[2].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
        if (text) {
          headings.push({ type, text });
        }
      }
      
      // Extract images (src and alt)
      const images = [];
      const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
      let imgMatch;
      while ((imgMatch = imgRegex.exec(html)) !== null) {
        const src = imgMatch[1];
        // Extract alt if present
        const altMatch = imgMatch[0].match(/alt=["']([^"']*)["']/i);
        const alt = altMatch ? altMatch[1].trim() : '';
        // Skip small tracking pixels/icons
        if (src.includes('pixel') || src.includes('analytics') || src.endsWith('.gif') && src.includes('cookie')) {
          continue;
        }
        images.push({ src, alt });
      }
      
      results[url] = {
        title,
        description,
        headings: headings.slice(0, 15), // get first 15 headings
        images: images.slice(0, 15) // get first 15 images
      };
      
    } catch (error) {
      console.error(`Error fetching ${url}:`, error.message);
      results[url] = { error: error.message };
    }
  }
  
  fs.writeFileSync('scraped_data.json', JSON.stringify(results, null, 2));
  console.log('Finished scraping! Data saved to scraped_data.json');
}

scrape();
