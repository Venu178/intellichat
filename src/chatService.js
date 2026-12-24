export async function askGemini(messages, signal) {
  const configuredEndpoint = import.meta.env.VITE_CHAT_API_URL?.trim();
  const endpoint = configuredEndpoint || (import.meta.env.DEV ? '/api/chat' : '');
  if (!endpoint) {
    throw new Error('Chat is unavailable in this hosted preview. Connect a chat server to enable responses.');
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
    signal
  });
  let data;
  try { data = await response.json(); }
  catch { throw new Error('The chat server returned an unexpected response.'); }
  if (!response.ok) throw new Error(data.error || 'The chat request failed.');
  return data.text;
}
