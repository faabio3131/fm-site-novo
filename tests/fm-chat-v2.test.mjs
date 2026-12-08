import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const source = fs.readFileSync(new URL('../assets/fm-chat-widget.js', import.meta.url), 'utf8');
const id = '12345678-1234-4abc-8abc-123456789abc';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function setup(responses, {site='fm', enabled=true, visible=true, crypto=webcrypto, tabStore=new Map()}={}) {
  const elements=new Map(), calls=[];
  class Node {
    constructor() {
      this.children=[]; this.handlers={}; this.value=''; this.isConnected=true;
      this.classList={open:false,toggle:()=>{this.classList.open=!this.classList.open;},
        contains:()=>this.classList.open,remove:()=>{this.classList.open=false;}};
    }
    appendChild(n){this.children.push(n);if(n.id)elements.set(n.id,n);return n;}
    setAttribute(){}
    addEventListener(k,fn){this.handlers[k]=fn;}
    querySelector(k){this.queries??=new Map();if(!this.queries.has(k))this.queries.set(k,new Node());return this.queries.get(k);}
    focus(){}
    remove(){this.isConnected=false;}
    click(){this.handlers.click?.();}
  }
  const document={addEventListener(){},head:new Node(),body:new Node(),createElement:()=>new Node(),
    getElementById:k=>elements.get(k),visibilityState:visible?'visible':'hidden'};
  const window={FM_CHAT_CONFIG:{site,protocolV2:enabled,apiBase:'https://staging.example.test/v1/web',whatsappNumber:'5500000000000'},
    crypto,localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:k=>tabStore.get(k)??null,setItem:(k,v)=>tabStore.set(k,v)},
    requestAnimationFrame:fn=>fn()};
  const fetch=async (url,options)=>{
    calls.push(JSON.parse(options.body));
    const result=responses.shift();
    if(result instanceof Error)throw result;
    const request = calls.at(-1);
    assert.equal(url.endsWith('/chat/v2'), Boolean(request.request_id));
    return {ok:true,json:async()=>({protocol:'fm-web-v2', request_id:request.request_id, ...result})};
  };
  vm.runInNewContext(source,{window,document,fetch,Date,Math,encodeURIComponent,console,Uint8Array},{timeout:2000});
  const panel=elements.get('fmchat-panel'), input=panel.querySelector('#fmchat-input'), send=panel.querySelector('#fmchat-send');
  elements.get('fmchat-btn').click();
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  function submit(q){input.value=q;send.click();}
  async function ask(q){submit(q);await flush();await flush();}
  const messages=()=>panel.querySelector('#fmchat-body').children.filter(x=>x.className?.startsWith('fmchat-msg'));
  return {calls,ask,submit,flush,messages,input};
}

test('V2 exact receipt after presentation, stable session, unique request, no catalogue complement',async()=>{
  const h=setup([{reply:'Resposta governada',handoff:false,reply_id:id},{reply:'Outra resposta',handoff:false}]);
  await h.ask('Quais os produtos da FM?');await h.ask('Sim');
  assert.match(h.calls[0].session_id,uuid);assert.match(h.calls[0].request_id,uuid);
  assert.equal(h.calls[0].session_id,h.calls[1].session_id);
  assert.notEqual(h.calls[0].request_id,h.calls[1].request_id);
  assert.equal(h.calls[0].ack_reply_id,undefined);assert.equal(h.calls[1].ack_reply_id,id);
  assert.equal(h.messages().some(m=>m.textContent?.includes('Complemento do catálogo')),false);
});

test('V2 uncertain retry preserves payload and does not duplicate user bubble',async()=>{
  const h=setup([Error('network'),{reply:'Resposta',handoff:false,reply_id:id}]);
  await h.ask('Preço');await h.ask('Preço');
  assert.deepEqual(h.calls[0],h.calls[1]);
  assert.equal(h.messages().filter(m=>m.className==='fmchat-msg user').length,1);
});

test('V2 hidden page never grants receipt',async()=>{
  const h=setup([{reply:'Resposta',handoff:false,reply_id:id},{reply:'OK',handoff:false}],{visible:false});
  await h.ask('Preço');await h.ask('Sim');
  assert.equal(h.calls[1].ack_reply_id,undefined);
});

test('V2 serializes concurrent send and accepts empty handoff without false reply',async()=>{
  const h=setup([{reply:'',handoff:true}]);
  h.submit('Humano');h.submit('Outra');await h.flush();await h.flush();
  assert.equal(h.calls.length,1);
  assert.equal(h.messages().some(m=>m.textContent?.includes('Não houve nova')),false);
});

test('V2 secure randomness missing fails closed',async()=>{
  const h=setup([],{crypto:null});await h.ask('Olá');assert.equal(h.calls.length,0);
});

test('ordinary tenants retain legacy contract even if V2 config supplied',async()=>{
  const h=setup([{reply:'OK',handoff:false}],{site:'nfcore'});await h.ask('Olá');
  assert.equal(h.calls[0].request_id,undefined);
});

test('FM default remains legacy until explicit opt-in',async()=>{
  const h=setup([{reply:'OK',handoff:false}],{enabled:false});await h.ask('Olá');
  assert.equal(h.calls[0].request_id,undefined);
});


test('V2 reload preserves only tab identity and requires fresh context',async()=>{
  const tabStore=new Map();
  const first=setup([{reply:'Quer receber o link?',handoff:false,reply_id:id}],{tabStore});
  await first.ask('Quanto custa?');
  const second=setup([{reply:'Escolha o plano',handoff:false,reply_id:id}],{tabStore});
  await second.ask('Sim');
  assert.equal(second.calls.length,0);
  await second.ask('Quais os planos do AtendeVendeIA?');
  assert.equal(second.calls[0].session_id,first.calls[0].session_id);
  assert.notEqual(second.calls[0].request_id,first.calls[0].request_id);
  assert.equal(second.calls[0].ack_reply_id,undefined);
  assert.equal(tabStore.size,1);
  assert.equal([...tabStore.values()][0],first.calls[0].session_id);
  const another=setup([{reply:'OK',handoff:false}]);await another.ask('Olá');
  assert.notEqual(another.calls[0].session_id,first.calls[0].session_id);
});

test('V2 discards a legacy envelope or mismatched request before display and ACK', async()=>{
  for (const mismatch of [{protocol:undefined}, {request_id:id}]) {
    const h = setup([{reply:'Resposta incompatível',handoff:false,reply_id:id,...mismatch},
                     {reply:'Resposta correta',handoff:false}]);
    await h.ask('Olá');
    assert.equal(h.messages().some(m=>m.textContent==='Resposta incompatível'),false);
    await h.ask('Outra pergunta');
    assert.equal(h.calls[1].ack_reply_id,undefined);
  }
});
