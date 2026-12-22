import {Router} from 'express';
import {GoogleGenAI} from '@google/genai';
const router=Router();
let selectedModel;
async function modelFor(ai){
  if(process.env.GEMINI_MODEL) return process.env.GEMINI_MODEL;
  if(selectedModel) return selectedModel;
  const models=[];
  const page=await ai.models.list({config:{pageSize:100}});
  for await(const model of page){
    if(model.name?.includes('gemini') && model.supportedActions?.includes('generateContent') && !/embedding|image|audio|tts|live|video/i.test(model.name)) models.push(model.name);
  }
  selectedModel=models.find(n=>/flash/i.test(n)&&!n.includes('preview'))||models[0];
  if(!selectedModel) throw new Error('No supported Gemini text model is available. Set GEMINI_MODEL in .env.');
  return selectedModel;
}
router.post('/chat',async(req,res)=>{
  if(!process.env.GEMINI_API_KEY) return res.status(503).json({error:'Add GEMINI_API_KEY to the server .env file to enable chat.'});
  const messages=req.body?.messages;
  if(!Array.isArray(messages)||!messages.length||messages.length>100||messages.some(m=>!['user','assistant'].includes(m.role)||typeof m.text!=='string'||!m.text.trim()||m.text.length>30000)||messages[0].role!=='user'||messages.at(-1).role!=='user') return res.status(400).json({error:'Please send a valid conversation ending with a user message.'});
  try{
    const ai=new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY});
    const model=await modelFor(ai);
    const contents=messages.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.text}]}));
    const response=await ai.models.generateContent({model,contents});
    if(!response.text) return res.status(502).json({error:'Gemini returned no text. Try rephrasing your message.'});
    res.json({text:response.text,model});
  }catch(error){
    const status=Number(error.status||error.code);
    const message=status===429?'Rate limit reached. Please try again later.':status===401||status===403?'Gemini rejected the API key. Check the server configuration.':'Could not reach Gemini. Check the server configuration and try again.';
    res.status(status===429?429:502).json({error:message});
  }
});
export default router;
