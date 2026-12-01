// Run with: node --test portfolio.test.cjs
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=__dirname;
const source=fs.readFileSync(path.join(root,"portfolio.js"),"utf8");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
function fixture(fetchImpl) {
  class Node {
    constructor(value=""){this.value=value;this.hidden=true;this.checked=false;this.dataset={};this.events={};this.textContent="";this.disabled=false;}
    addEventListener(type,fn){this.events[type]=fn;}
    querySelector(){return this.button;}
    reset(){this.resetCount=(this.resetCount||0)+1;}
  }
  const names=["contactForm","contactStatus","contactFallback","contactDraft","contactCopy","contactName","contactCompany","contactEmail","contactType","contactBudget","contactTiming","contactMessage","contactPrivacy","contactWebsite","year"];
  const nodes=Object.fromEntries(names.map(id=>[id,new Node()]));
  Object.assign(nodes.contactName,{value:"Cliente demo"});
  nodes.contactEmail.value="test@example.test";nodes.contactCompany.value="Demo";
  nodes.contactMessage.value="Sito nuovo";nodes.contactPrivacy.checked=true;
  for(const [id,value,text] of [["contactType","commerce","E-commerce"],["contactBudget","unknown","Da definire insieme"],["contactTiming","month","Entro un mese"]]){
    nodes[id].value=value;nodes[id].options=[{value:"",text:"Seleziona"},{value,text}];nodes[id].selectedIndex=1;
  }
  nodes.contactForm.button=new Node();
  const links=[{dataset:{service:"commerce"},addEventListener(type,fn){this.click=fn;}}];
  const clipboard=[];
  const doc={getElementById:id=>nodes[id],querySelectorAll:()=>links};
  const api=new Function("document","navigator","fetch","AbortController","setTimeout","clearTimeout",source.slice(source.indexOf("const email = '"))+"\nreturn {selectService,readRequest,validateRequest,makePayload,requestText};")(doc,{clipboard:{writeText:async text=>clipboard.push(text)}},fetchImpl,AbortController,()=>1,()=>{});
  return {nodes,api,links,clipboard,submit:()=>nodes.contactForm.events.submit({preventDefault(){}})};
}
const response=(data,ok=true)=>({ok,json:async()=>data});
test("HTML IDs unique; every JavaScript ID exists; 3 project cards and 4 services",()=>{
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
  for(const m of source.matchAll(/getElementById\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),m[1]);
  assert.equal((html.match(/<article class="project" data-category=/g)||[]).length,3);
  assert.equal((html.match(/class="service-card"/g)||[]).length,4);
  for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
  for(const local of ["privacy.html","progetti/titina/index.html","progetti/daale/index.html"])assert.ok(fs.existsSync(path.join(root,local)));
});
test("service preselection and privacy validation",async()=>{
  let sends=0;const f=fixture(async()=>{sends++;return response({success:true});});
  f.nodes.contactType.value="";f.links[0].click();assert.equal(f.nodes.contactType.value,"commerce");
  f.nodes.contactPrivacy.checked=false;await f.submit();assert.equal(sends,0);assert.equal(f.nodes.contactStatus.dataset.state,"error");
  f.nodes.contactPrivacy.checked=true;f.nodes.contactEmail.value="bad";await f.submit();assert.equal(sends,0);
});
test("success only after provider accepts; payload includes optional details",async()=>{
  let body;const f=fixture(async(url,init)=>{body=JSON.parse(init.body);return response({success:"true",message:"Submitted"});});
  await f.submit();assert.equal(body["Tipo di richiesta"],"E-commerce");assert.equal(body["Budget indicativo"],"Da definire insieme");assert.equal(body["Tempistiche"],"Entro un mese");assert.equal(body._autoresponse,undefined);assert.equal(f.nodes.contactStatus.dataset.state,"ok");assert.equal(f.nodes.contactForm.resetCount,1);assert.equal(f.nodes.contactForm.button.disabled,false);
});
test("network failure, provider rejection and activation keep input and offer email fallback",async()=>{
  for(const send of [async()=>{throw new TypeError("network");},async()=>response({success:false},500),async()=>response({success:true,message:"Please activate your form"})]){
    const f=fixture(send);await f.submit();assert.equal(f.nodes.contactStatus.dataset.state,"error");assert.equal(f.nodes.contactFallback.hidden,false);assert.equal(f.nodes.contactForm.resetCount,undefined);assert.equal(f.nodes.contactMessage.value,"Sito nuovo");assert.ok(decodeURIComponent(f.nodes.contactDraft.href).includes("Sito nuovo"));await f.nodes.contactCopy.events.click();assert.ok(f.clipboard[0].includes("E-commerce"));assert.equal(f.nodes.contactForm.button.disabled,false);
  }
});
test("double submit suppressed and changes during send preserved",async()=>{
  let resolve,sends=0;const f=fixture(()=>{sends++;return new Promise(r=>resolve=r);});
  const pending=f.submit();await f.submit();assert.equal(sends,1);f.nodes.contactMessage.value="Nuovi dettagli";resolve(response({success:true}));await pending;assert.equal(f.nodes.contactForm.resetCount,undefined);assert.equal(f.nodes.contactMessage.value,"Nuovi dettagli");assert.equal(f.nodes.contactStatus.dataset.state,"ok");
});
test("honeypot does not send or falsely confirm delivery",async()=>{
  let sends=0;const f=fixture(async()=>{sends++;return response({success:true});});f.nodes.contactWebsite.value="bot";await f.submit();assert.equal(sends,0);assert.equal(f.nodes.contactStatus.dataset.state,"error");
});
