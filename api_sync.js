#!/usr/bin/env node
/**
 * REST API Integration
 * =====================
 * Node.js script for REST API data sync automation.
 * 
 * Features:
 * - Fetch data from REST API
 * - Handle pagination
 * - Process and transform data
 * - Save to local JSON
 * 
 * Author: EthanHan (Iceshen87)
 */

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
  baseUrl: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
  endpoint: process.env.API_ENDPOINT || '/posts',
  outputFile: process.env.OUTPUT_FILE || 'data/output.json',
  maxPages: parseInt(process.env.MAX_PAGES) || 10,
  delay: parseInt(process.env.DELAY) || 1000,
};

/**
 * Sleep for specified milliseconds
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Fetch data from API with pagination
 */
async function fetchWithPagination(baseUrl, endpoint, maxPages = 10) {
  const allData = [];
  let page = 1;
  let hasMore = true;

  console.log('='.repeat(60));
  console.log('REST API Integration');
  console.log('='.repeat(60));
  console.log(`🎯 Base URL: ${baseUrl}`);
  console.log(`📍 Endpoint: ${endpoint}`);
  console.log(`📄 Max pages: ${maxPages}`);
  console.log('='.repeat(60));

  while (hasMore && page <= maxPages) {
    console.log(`\n📃 Fetching page ${page}...`);

    try {
      // Support different pagination styles
      let url = `${baseUrl}${endpoint}`;
      if (endpoint.includes('?')) {
        url += `&page=${page}`;
      } else {
        url += `?page=${page}`;
      }

      const response = await fetch(url);
      
      if (!response.ok) {
        console.log(`⚠️  HTTP ${response.status}: ${response.statusText}`);
        hasMore = false;
        break;
      }

      const data = await response.json();
      
      // Handle different response formats
      const items = Array.isArray(data) ? data : (data.data || data.items || []);
      
      if (items.length === 0) {
        console.log('✓ No more data');
        hasMore = false;
      } else {
        allData.push(...items);
        console.log(`✓ Received ${items.length} items (Total: ${allData.length})`);
        page++;
      }

      // Rate limiting
      await sleep(CONFIG.delay);

    } catch (error) {
      console.error(`❌ Error fetching page ${page}:`, error.message);
      hasMore = false;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`✅ Fetching complete! Total items: ${allData.length}`);
  console.log('='.repeat(60));

  return allData;
}

/**
 * Transform/process data
 */
function transformData(data) {
  console.log('\n🔄 Processing data...');
  
  const processed = data.map((item, index) => ({
    id: item.id || index + 1,
    ...item,
    processedAt: new Date().toISOString(),
  }));

  console.log(`✓ Processed ${processed.length} items`);
  return processed;
}

/**
 * Save data to JSON file
 */
function saveToJson(data, outputFile) {
  console.log(`\n💾 Saving to ${outputFile}...`);
  
  // Create directory if it doesn't exist
  const dir = path.dirname(outputFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const output = {
    metadata: {
      exportedAt: new Date().toISOString(),
      totalItems: data.length,
      source: `${CONFIG.baseUrl}${CONFIG.endpoint}`,
    },
    data: data,
  };

  fs.writeFileSync(outputFile, JSON.stringify(output, null, 2), 'utf-8');
  console.log(`✓ Saved ${data.length} items to ${outputFile}`);
  
  return outputFile;
}

/**
 * Main sync function
 */
async function sync() {
  try {
    // Fetch data
    const rawData = await fetchWithPagination(
      CONFIG.baseUrl,
      CONFIG.endpoint,
      CONFIG.maxPages
    );

    if (rawData.length === 0) {
      console.log('⚠️  No data to process');
      return;
    }

    // Transform data
    const processedData = transformData(rawData);

    // Save to file
    saveToJson(processedData, CONFIG.outputFile);

    console.log('\n🎉 Sync completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Sync failed:', error.message);
    process.exit(1);
  }
}

// CLI argument parsing
function parseArgs() {
  const args = process.argv.slice(2);
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '-u':
      case '--url':
        CONFIG.baseUrl = args[++i];
        break;
      case '-e':
      case '--endpoint':
        CONFIG.endpoint = args[++i];
        break;
      case '-o':
      case '--output':
        CONFIG.outputFile = args[++i];
        break;
      case '-m':
      case '--max-pages':
        CONFIG.maxPages = parseInt(args[++i]);
        break;
      case '-d':
      case '--delay':
        CONFIG.delay = parseInt(args[++i]);
        break;
      case '-h':
      case '--help':
        console.log(`
REST API Integration Tool
=========================

Usage: node api_sync.js [options]

Options:
  -u, --url <url>        Base API URL (default: https://jsonplaceholder.typicode.com)
  -e, --endpoint <path>  API endpoint (default: /posts)
  -o, --output <file>    Output file path (default: data/output.json)
  -m, --max-pages <num>  Maximum pages to fetch (default: 10)
  -d, --delay <ms>       Delay between requests in ms (default: 1000)
  -h, --help             Show this help message

Examples:
  node api_sync.js
  node api_sync.js -u https://api.example.com -e /users -o users.json
  node api_sync.js --url https://api.example.com --max-pages 5 --delay 2000

Environment Variables:
  API_BASE_URL    Base API URL
  API_ENDPOINT    API endpoint
  OUTPUT_FILE     Output file path
  MAX_PAGES       Maximum pages
  DELAY           Request delay in ms
`);
        process.exit(0);
        break;
    }
  }
}

// Run
parseArgs();
sync();
