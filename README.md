# 📝 Notion CLI Toolkit

> A powerful command-line toolkit for bridging your terminal, LLMs, and Notion workspace.

Ever wanted to pipe your terminal output, markdown files, or AI-generated reports straight into Notion? This toolkit makes it stupid simple.

---

## 🚀 Quick Start

### Installation

```bash
git clone https://github.com/yourusername/notion-cli-toolkit.git
cd notion-cli-toolkit
npm install
```

### Set Up Your Environment

1. **Get your Notion token**:
   - Go to [Notion Integrations](https://www.notion.so/my-integrations)
   - Create a new integration and copy the token

2. **Get your parent page ID**:
   - Open your Notion page
   - Copy the URL: `https://notion.so/My-Page-abc123def456`
   - The page ID is `abc123def456` (everything after the last `/`)

3. **Create `.env` file**:
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` with your credentials**:
   ```bash
   NOTION_TOKEN=your_actual_token_here
   NOTION_PARENT_PAGE_ID=your_actual_page_id_here
   NOTION_TITLE_PREFIX=📝 [Log]   # Optional
   ```

5. **Share your Notion page with the integration**:
   - Open your Notion page
   - Click "Share" → Add your integration

---

## 💡 What Can You Do?

### 1. Create a Page from Terminal

```bash
node scripts/create-page.js "My Awesome Title" "Some content here"
```

**Result**: Creates a new page with your configured prefix (if set)

### 2. Pipe Markdown Files into Notion

```bash
cat my-report.md | node scripts/create-page.js "Weekly Report"
```

**Magic**: Automatically converts markdown to Notion blocks (headings, code blocks, lists, etc.)

### 3. Create Page Without Prefix

```bash
node scripts/create-page.js --raw "Clean Title" "Content"
```

**Result**: Creates page with exactly "Clean Title" (no auto-prefix)

### 4. Search Existing Pages

```bash
node scripts/create-page.js search "keyword"
```

**Result**: Lists all pages matching your search query

---

## 🏗️ Project Structure

```
notion-cli-toolkit/
├── package.json              # Dependencies & project info
├── README.md                 # You're reading it!
├── scripts/
│   └── create-page.js        # Main CLI script
└── lib/
    └── notion-client.js      # Notion API wrapper (reusable!)
```

---

## 🔧 How It Works

### Under the Hood

1. **Markdown Parsing**: Uses `@tryfabric/martian` to convert markdown → Notion blocks
2. **Batch Processing**: Automatically splits large content into 100-block chunks (Notion API limit)
3. **Stdin Support**: Reads from pipe input for seamless terminal integration
4. **Smart Fallback**: If markdown parsing fails, falls back to plain text

### The Magic Sauce

```javascript
const NotionClient = require('./lib/notion-client');

const notion = new NotionClient(YOUR_TOKEN);

await notion.createPage({
  parentPageId: 'your-parent-page-id',
  title: 'Cool Title',
  content: 'Your markdown content...',
  titlePrefix: '📝 '
});
```

That's it. Seriously.

---

## 🎯 Real-World Use Cases

### 1. Daily Coding Log

```bash
git log --since="yesterday" --pretty=format:"%h - %s" | \
  node scripts/create-page.js "Daily Commit Log $(date +%Y-%m-%d)"
```

### 2. AI-Generated Reports

```bash
# Generate a report with Claude/GPT
cat analysis.md | node scripts/create-page.js "AI Analysis Report"
```

### 3. Meeting Notes

```bash
echo "## Attendees\n- Alice\n- Bob\n\n## Action Items\n- [ ] Task 1" | \
  node scripts/create-page.js "Team Meeting $(date +%m/%d)"
```

---

## 🤖 Claude Code Integration (Notion Agent)

This toolkit becomes a **Notion Agent** when combined with Claude Code!

### How It Works

```
┌─────────────────────────────────────────────────────────────┐
│  1. User: "Upload this to Notion"                           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  2. Claude Code (AI)                                        │
│     - Understands request                                   │
│     - Generates content                                     │
│     - Creates bash command                                  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  3. Bash Tool (runs on your computer)                       │
│                                                             │
│     cat content.md | node create-page.js "Title"            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  4. This Script (local)                                     │
│     - Receives content (stdin)                              │
│     - Calls Notion API                                      │
│     - Creates page                                          │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  5. Notion Server                                           │
│     - Processes API request                                 │
│     - Creates page                                          │
│     - Returns URL                                           │
└─────────────────────────────────────────────────────────────┘
```

### Why This Is an "Agent"

| Component | Role |
|-----------|------|
| **Claude Code** | Brain (decision, content generation) |
| **Bash Tool** | Hands (command execution) |
| **This Script** | Tool (Notion API connection) |
| **Notion API** | Destination |

> **Agent Definition**: AI using tools to perform tasks on behalf of users.

### Benefits

1. **Security**: API keys stay on your local machine
2. **Intelligence**: AI generates and formats content
3. **Automation**: Simple script + AI = powerful workflow

### Setup for Claude Code

Add to your `~/.claude/CLAUDE.md`:

```markdown
## Notion Integration

### Upload to Notion
\`\`\`bash
cat content.md | node /path/to/scripts/create-page.js "Title"
\`\`\`
```

Now Claude Code can upload anything to your Notion workspace!

---

## 🛠️ Configuration

All configuration is done via environment variables in your `.env` file:

```bash
# Required
NOTION_TOKEN=your_token
NOTION_PARENT_PAGE_ID=your_page_id

# Optional
NOTION_TITLE_PREFIX=📝 [Daily Log]
```

**Or set them in your shell**:
```bash
export NOTION_TOKEN=your_token
export NOTION_PARENT_PAGE_ID=your_page_id
export NOTION_TITLE_PREFIX="📝 [Log] "
```

---

## 📦 Dependencies

- **[@notionhq/client](https://github.com/makenotion/notion-sdk-js)**: Official Notion API client
- **[@tryfabric/martian](https://github.com/tryfabric/martian)**: Markdown → Notion blocks converter

---

## 🚧 Roadmap

- [ ] CLI package (`npx notion-cli create-page`)
- [ ] LLM integration (auto-summarization with Claude API)
- [ ] Template system (meeting notes, daily logs, etc.)
- [ ] Multi-format support (PDF, URL scraping, audio transcription)
- [ ] Interactive mode with prompts
- [ ] Batch operations (create multiple pages)

---

## 🤝 Contributing

Got ideas? Found a bug? PRs welcome!

1. Fork it
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License - do whatever you want with this!

---

## 🙏 Credits

Built by **KB Kim** while trying to automate coding logs and getting frustrated with copy-pasting into Notion.

If this saved you time, give it a ⭐!

---

## 💬 Questions?

Open an issue or reach out. Happy to help!
