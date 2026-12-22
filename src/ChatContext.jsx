import {createContext,useContext,useEffect,useRef,useState} from 'react';import {askGemini} from './chatService.js';
const ChatContext=createContext(null);const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
export function ChatProvider({children}){
  const [chats,setChats]=useState(()=>load('ic-chats',[])),[active,setActive]=useState(null),[prefs,setPrefs]=useState(()=>load('ic-prefs',{theme:'light',font:'normal',name:'Guest',timestamps:true})),[busy,setBusy]=useState(false),[error,setError]=useState('');const controller=useRef(null);
  useEffect(()=>{localStorage.setItem('ic-chats',JSON.stringify(chats))},[chats]);useEffect(()=>{localStorage.setItem('ic-prefs',JSON.stringify(prefs));document.documentElement.dataset.theme=prefs.theme},[prefs]);
  const current=chats.find(c=>c.id===active);const newChat=()=>{setActive(null);setError('')};
  const send=async(text,regenerate=false)=>{if(busy||!text.trim())return;setError('');const id=active||crypto.randomUUID();const previous=current?.messages||[];const base=regenerate?previous.slice(0,-1):[...previous,{role:'user',text:text.trim(),time:new Date().toISOString()}];
    const update=messages=>setChats(old=>{const found=old.find(c=>c.id===id);return found?old.map(c=>c.id===id?{...c,messages}:c):[{id,title:base[0].text.slice(0,45),messages},...old]});
    setActive(id);update(base);setBusy(true);controller.current=new AbortController();
    try{const answer=await askGemini(base.map(({role,text})=>({role,text})),controller.current.signal);update([...base,{role:'assistant',text:answer,time:new Date().toISOString()}])}
    catch(e){if(e.name!=='AbortError')setError(e.message==='Failed to fetch'?'Cannot connect to the chat server. Check your connection and try again.':e.message)}finally{setBusy(false);controller.current=null}
  };
  const rename=(id,title)=>setChats(cs=>cs.map(c=>c.id===id?{...c,title:title.trim()||c.title}:c));const remove=id=>{setChats(cs=>cs.filter(c=>c.id!==id));if(active===id)newChat()};
  return <ChatContext.Provider value={{chats,active,setActive,current,newChat,send,busy,error,setError,stop:()=>controller.current?.abort(),rename,remove,prefs,setPrefs,clear:()=>{setChats([]);newChat()}}}>{children}</ChatContext.Provider>;
}
export const useChat=()=>useContext(ChatContext);
