export default {
  async fetch(request, env) {
    const urlParams = new URL(request.url).searchParams;
    const urlParam = urlParams.get('url');
    const action = urlParams.get('action');
    const filenameParam = urlParams.get('filename');
    const apiKey = request.headers.get('x-api-key');
    const bearerTokenHeader = request.headers.get('Authorization');

    if (apiKey !== env.API_KEY) {
      return new Response(JSON.stringify({ status: 403, error: 'Forbidden, Access Denied' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!urlParam || !isValidUrl(urlParam)) {
      return new Response(JSON.stringify({ status: 400, error: 'Please provide a valid "url" query parameter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!filenameParam) {
      return new Response(JSON.stringify({ status: 400, error: 'Please provide a "filename" query parameter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!action || !['asset', 'design'].includes(action)) {
      return new Response(JSON.stringify({ status: 400, error: 'Please provide a valid "action" query parameter: "asset" or "design"' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    try {
      const response = await fetch(urlParam);
      if (!response.ok) {
        const errorResponse = await response.text();
        return new Response(JSON.stringify({
          status: response.status,
          error: errorResponse
        }), {
          status: response.status,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const fileBlob = await response.blob();
      const nameBase64 = btoa(filenameParam);

      let canvaApiUrl;
      let headers;

      if (action === 'asset') {
        canvaApiUrl = 'https://api.canva.com/rest/v1/asset-uploads';
        headers = {
          'Content-Type': 'application/octet-stream',
          'Asset-Upload-Metadata': JSON.stringify({ name_base64: nameBase64 }),
          'Authorization': bearerTokenHeader
        };
      } else {
        canvaApiUrl = 'https://api.canva.com/rest/v1/imports';
        headers = {
          'Content-Type': 'application/octet-stream',
          'Import-Metadata': JSON.stringify({ title_base64: nameBase64 }),
          'Authorization': bearerTokenHeader
        };
      }

      const canvaResponse = await fetch(canvaApiUrl, {
        method: 'POST',
        headers,
        body: fileBlob
      });

      if (!canvaResponse.ok) {
        const errorResponse = await canvaResponse.text();
        return new Response(JSON.stringify({
          status: canvaResponse.status,
          error: errorResponse
        }), {
          status: canvaResponse.status,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const responseData = await canvaResponse.json();
      return new Response(JSON.stringify(responseData), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });

    } catch (err) {
      return new Response(JSON.stringify({ status: 500, error: 'Error processing request: ' + err.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }
};

function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
