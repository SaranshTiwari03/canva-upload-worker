# Canva Upload Worker

A Cloudflare Worker that fetches a file from any URL and uploads it directly to the Canva API — either as a media asset or a design import.

## Features

- Fetch files from any publicly accessible URL
- Upload to Canva as a **media asset** or **design import**
- API key authentication via Cloudflare Worker secret
- Full URL validation and structured error responses

## Setup

### 1. Deploy with Wrangler

```bash
npm install -g wrangler
wrangler deploy
```

### 2. Set your API key secret

```bash
wrangler secret put API_KEY
```

Enter any strong secret string when prompted. This is the key callers must send in the `x-api-key` header.

## API Usage

### Query Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| `url` | Yes | Direct URL of the file to upload |
| `filename` | Yes | Name for the uploaded file |
| `action` | Yes | `asset` to upload to media library, `design` to import as a design |

### Headers

| Header | Required | Description |
|--------|----------|-------------|
| `x-api-key` | Yes | Your worker API key (set via `wrangler secret put API_KEY`) |
| `Authorization` | Yes | `Bearer <YOUR_CANVA_ACCESS_TOKEN>` |

## Examples

**Upload a file as a Canva media asset:**
```bash
curl "https://canva-upload-worker.your-subdomain.workers.dev?url=https://example.com/image.png&filename=image.png&action=asset" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Authorization: Bearer YOUR_CANVA_ACCESS_TOKEN"
```

**Import a file as a Canva design:**
```bash
curl "https://canva-upload-worker.your-subdomain.workers.dev?url=https://example.com/design.pdf&filename=design.pdf&action=design" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Authorization: Bearer YOUR_CANVA_ACCESS_TOKEN"
```

## Canva API Endpoints Used

| Action | Endpoint |
|--------|----------|
| `asset` | `POST https://api.canva.com/rest/v1/asset-uploads` |
| `design` | `POST https://api.canva.com/rest/v1/imports` |

## Error Reference

| Status | Meaning |
|--------|---------|
| `400` | Missing or invalid `url`, `filename`, or `action` parameter |
| `403` | Invalid or missing `x-api-key` header |
| `500` | File fetch failure or Canva API error |
