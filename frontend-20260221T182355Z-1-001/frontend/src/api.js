// api.js - Backend API client

const API_BASE = process.env.REACT_APP_API_URL || '';

export async function validateApiKey(provider, apiKey, baseUrl) {
  const res = await fetch(`${API_BASE}/api/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: provider || 'openai',
      api_key: apiKey,
      base_url: baseUrl || undefined,
    }),
  });
  return res.json();
}

export async function runAgent(payload) {
  const res = await fetch(`${API_BASE}/api/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function runWorkflow(workflow) {
  const res = await fetch(`${API_BASE}/api/workflow/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(workflow),
  });
  return res.json();
}
