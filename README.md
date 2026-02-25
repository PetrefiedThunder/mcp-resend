# mcp-resend

Send emails, check delivery status, and manage domains via the Resend API.

## Tools

| Tool | Description |
|------|-------------|
| `send_email` | Send an email via Resend. |
| `get_email` | Get email delivery status. |
| `list_domains` | List verified domains. |
| `add_domain` | Add a domain for sending. |
| `list_api_keys` | List API keys. |

## Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `RESEND_API_KEY` | Yes | Resend API key |

## Installation

```bash
git clone https://github.com/PetrefiedThunder/mcp-resend.git
cd mcp-resend
npm install
npm run build
```

## Usage with Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "resend": {
      "command": "node",
      "args": ["/path/to/mcp-resend/dist/index.js"],
      "env": {
        "RESEND_API_KEY": "your-resend-api-key"
      }
    }
  }
}
```

## Usage with npx

```bash
npx mcp-resend
```

## License

MIT
