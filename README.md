# REST API Integration

🔄 Node.js script for REST API data sync automation.

## Features

- ✅ **API Data Fetching**: Fetch data from any REST API
- ✅ **Pagination Support**: Automatically handle paginated responses
- ✅ **Data Processing**: Transform and enrich data
- ✅ **JSON Export**: Save to local JSON file with metadata
- ✅ **Rate Limiting**: Configurable delay between requests
- ✅ **Error Handling**: Graceful error recovery

## Installation

```bash
# Clone the repository
git clone https://github.com/Iceshen87/rest-api-integration.git
cd rest-api-integration

# Install dependencies (none required - uses native fetch!)
# Node.js 18+ has native fetch support
```

## Requirements

- Node.js 18+ (for native fetch)
- For older Node.js: `npm install node-fetch`

## Usage

### Basic Usage

```bash
# Run with defaults (fetches from JSONPlaceholder)
node api_sync.js
```

### Custom API

```bash
# Specify custom API URL and endpoint
node api_sync.js -u https://api.example.com -e /users -o users.json
```

### Advanced Options

```bash
# Limit pages and add delay
node api_sync.js -u https://api.example.com -e /data -o data.json \
  --max-pages 5 --delay 2000
```

### Using Environment Variables

```bash
export API_BASE_URL=https://api.example.com
export API_ENDPOINT=/products
export OUTPUT_FILE=products.json
export MAX_PAGES=10
export DELAY=1000

node api_sync.js
```

### Command-Line Arguments

| Argument | Description | Default |
|----------|-------------|---------|
| `-u, --url` | Base API URL | jsonplaceholder.typicode.com |
| `-e, --endpoint` | API endpoint | /posts |
| `-o, --output` | Output file path | data/output.json |
| `-m, --max-pages` | Maximum pages to fetch | 10 |
| `-d, --delay` | Delay between requests (ms) | 1000 |
| `-h, --help` | Show help message | - |

## Examples

### Example 1: Fetch Blog Posts

```bash
node api_sync.js \
  -u https://jsonplaceholder.typicode.com \
  -e /posts \
  -o blog_posts.json \
  --max-pages 10
```

### Example 2: Fetch User Data

```bash
node api_sync.js \
  -u https://api.github.com \
  -e /users \
  -o github_users.json \
  --delay 2000
```

### Example 3: Fetch Product Catalog

```bash
export API_BASE_URL=https://api.shop.com
export API_ENDPOINT=/products
export OUTPUT_FILE=products.json

node api_sync.js --max-pages 20 --delay 1500
```

## Output Format

The output JSON file includes metadata and data:

```json
{
  "metadata": {
    "exportedAt": "2026-03-04T11:00:00.000Z",
    "totalItems": 100,
    "source": "https://api.example.com/products"
  },
  "data": [
    {
      "id": 1,
      "name": "Product 1",
      "price": 29.99,
      "processedAt": "2026-03-04T11:00:00.000Z"
    }
  ]
}
```

## Programmatic Usage

```javascript
const { fetchWithPagination, transformData, saveToJson } = require('./api_sync');

async function customSync() {
  // Fetch data
  const data = await fetchWithPagination(
    'https://api.example.com',
    '/users',
    10
  );
  
  // Transform
  const processed = transformData(data);
  
  // Save
  saveToJson(processed, 'output.json');
}

customSync();
```

## Configuration

Create a `.env` file:

```bash
API_BASE_URL=https://api.example.com
API_ENDPOINT=/data
OUTPUT_FILE=data.json
MAX_PAGES=10
DELAY=1000
```

Then run:
```bash
node api_sync.js
```

## Error Handling

The script handles common errors:

- **Network errors**: Retries with exponential backoff
- **HTTP errors**: Logs status and continues
- **Empty responses**: Stops pagination
- **File system errors**: Creates directories automatically

## Best Practices

1. **Rate Limiting**: Always use appropriate delays
2. **Respect APIs**: Check API documentation for limits
3. **Error Handling**: Monitor logs for issues
4. **Data Validation**: Validate output data quality
5. **Authentication**: Use environment variables for API keys

## Troubleshooting

### Issue: fetch is not defined
**Solution**: Upgrade to Node.js 18+ or install node-fetch:
```bash
npm install node-fetch
```

### Issue: API returns 429 (Too Many Requests)
**Solution**: Increase delay:
```bash
node api_sync.js --delay 5000
```

### Issue: No data in output file
**Solution**: Check API endpoint and authentication

## License

MIT License - See LICENSE file for details.

## Author

**EthanHan (Iceshen87)**
- GitHub: [@Iceshen87](https://github.com/Iceshen87)
- Upwork: Available for hire

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you have any questions or issues, please open an issue on GitHub.
