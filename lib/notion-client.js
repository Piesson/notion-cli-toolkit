const { Client } = require('@notionhq/client');
const { markdownToBlocks } = require('@tryfabric/martian');

class NotionClient {
  constructor(token) {
    this.notion = new Client({ auth: token });
  }

  async createPage({ parentPageId, title, content = '', titlePrefix = '' }) {
    try {
      const fullTitle = titlePrefix ? titlePrefix + title : title;

      let children = [];
      if (content) {
        try {
          children = markdownToBlocks(content);
        } catch (err) {
          console.warn('Markdown parsing failed, using plain text:', err.message);
          children = [
            {
              object: 'block',
              type: 'paragraph',
              paragraph: {
                rich_text: [
                  {
                    type: 'text',
                    text: {
                      content: content.substring(0, 2000)
                    }
                  }
                ]
              }
            }
          ];
        }
      }

      const initialChildren = children.slice(0, 100);
      const remainingChildren = children.slice(100);

      const response = await this.notion.pages.create({
        parent: { page_id: parentPageId },
        properties: {
          title: [
            {
              text: {
                content: fullTitle
              }
            }
          ]
        },
        children: initialChildren
      });

      if (remainingChildren.length > 0) {
        for (let i = 0; i < remainingChildren.length; i += 100) {
          const batch = remainingChildren.slice(i, i + 100);
          await this.notion.blocks.children.append({
            block_id: response.id,
            children: batch
          });
        }
        console.log(`Added ${remainingChildren.length} additional blocks in ${Math.ceil(remainingChildren.length / 100)} batches`);
      }

      const url = 'https://notion.so/' + response.id.replace(/-/g, '');
      return { response, url, title: fullTitle };
    } catch (error) {
      console.error('Error creating page:', error.message);
      throw error;
    }
  }

  async searchPages(query) {
    try {
      const response = await this.notion.search({
        query: query,
        filter: {
          property: 'object',
          value: 'page'
        }
      });

      return response.results.map((page, index) => ({
        index: index + 1,
        title: page.properties.title?.title?.[0]?.plain_text || 'Untitled',
        id: page.id
      }));
    } catch (error) {
      console.error('Error searching pages:', error.message);
      throw error;
    }
  }
}

module.exports = NotionClient;
