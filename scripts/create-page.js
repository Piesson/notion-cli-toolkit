#!/usr/bin/env node

const NotionClient = require('../lib/notion-client');

const NOTION_TOKEN = process.env.NOTION_TOKEN;
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;
const TITLE_PREFIX = process.env.NOTION_TITLE_PREFIX || '';

if (!NOTION_TOKEN) {
  console.error('❌ Error: NOTION_TOKEN environment variable is required');
  console.error('');
  console.error('Set it up:');
  console.error('  export NOTION_TOKEN=your_token_here');
  console.error('');
  console.error('Or create a .env file (see .env.example)');
  process.exit(1);
}

if (!PARENT_PAGE_ID) {
  console.error('❌ Error: NOTION_PARENT_PAGE_ID environment variable is required');
  console.error('');
  console.error('Set it up:');
  console.error('  export NOTION_PARENT_PAGE_ID=your_page_id_here');
  console.error('');
  console.error('Get your page ID from the Notion URL:');
  console.error('  https://notion.so/My-Page-abc123 → abc123 is your page ID');
  process.exit(1);
}

const notion = new NotionClient(NOTION_TOKEN);

async function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => {
      resolve(data.trim());
    });
    if (process.stdin.isTTY) {
      resolve('');
    }
  });
}

async function createPage(title, content = '', usePrefix = true) {
  try {
    const result = await notion.createPage({
      parentPageId: PARENT_PAGE_ID,
      title,
      content,
      titlePrefix: usePrefix ? TITLE_PREFIX : ''
    });

    console.log('Created:', result.title);
    console.log('URL:', result.url);
    return result;
  } catch (error) {
    console.error('Error:', error.message);
    throw error;
  }
}

async function searchPages(query) {
  try {
    const results = await notion.searchPages(query);
    console.log(`Found ${results.length} pages matching "${query}":\n`);
    results.forEach((page) => {
      console.log(`${page.index}. ${page.title}`);
      console.log(`   ID: ${page.id}\n`);
    });
    return results;
  } catch (error) {
    console.error('Error:', error.message);
    throw error;
  }
}

const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Usage:');
  console.log('  node scripts/create-page.js "Title" ["Content"]');
  console.log('  cat file.md | node scripts/create-page.js "Title"  (stdin)');
  console.log('  node scripts/create-page.js --raw "Title" ["Content"]  (no prefix)');
  console.log('  node scripts/create-page.js search "query"');
  process.exit(0);
}

async function main() {
  if (args[0] === 'search') {
    const query = args[1] || '';
    await searchPages(query);
  } else if (args[0] === '--raw') {
    const title = args[1];
    const stdinContent = await readStdin();
    const content = stdinContent || args[2] || '';

    if (!title) {
      console.log('Error: Title required');
      process.exit(1);
    }

    await createPage(title, content, false);
  } else {
    const title = args[0];
    const stdinContent = await readStdin();
    const content = stdinContent || args[1] || '';

    if (!title) {
      console.log('Error: Title required');
      process.exit(1);
    }

    await createPage(title, content, true);
  }
}

main();
