export async function askGemini(messages,signal){
  const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages}),signal});
  const data=await response.json();
  if(!response.ok) throw new Error(data.error||'The chat request failed.');
  return data.text;
}
