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
    dispatchEvent(event){this.events[event.type]?.(event);return true;}
    querySelector(){return this.button;}
    reset(){this.resetCount=(this.resetCount||0)+1;}
  }
  const names=["contactForm","contactStatus","contactFallback","contactDraft","contactCopy","contactName","contactCompany","contactEmail","contactPhonePrefix","contactPhone","contactType","contactBudget","contactTiming","contactMessage","contactPrivacy","contactWebsite","year"];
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
  const api=new Function("document","navigator","fetch","AbortController","setTimeout","clearTimeout","Event","FormData",source.slice(source.indexOf("const email = '"))+"\nreturn {selectService,readRequest,validateRequest,makePayload,requestText};")(doc,{clipboard:{writeText:async text=>clipboard.push(text)}},fetchImpl,AbortController,()=>1,()=>{},class {constructor(type){this.type=type;}},FormDataMock);
  return {nodes,api,links,clipboard,submit:()=>nodes.contactForm.events.submit({preventDefault(){}})};
}
const response=(data,ok=true)=>({ok,text:async()=>JSON.stringify(data)});
class FormDataMock {
  constructor(){this.values=new Map();}
  set(key,value){this.values.set(key,String(value));}
  entries(){return this.values.entries();}
  [Symbol.iterator](){return this.entries();}
}
test("HTML IDs unique; every JavaScript ID exists; 4 project cards and 4 services",()=>{
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
  for(const m of source.matchAll(/getElementById\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),m[1]);
  assert.equal((html.match(/<article class="project" data-category=/g)||[]).length,4);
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
  let body;const f=fixture(async(url,init)=>{body=Object.fromEntries(new URLSearchParams(init.body));return response({success:"true",message:"Submitted"});});
  await f.submit();assert.equal(body["Tipo di richiesta"],"E-commerce");assert.equal(body["Budget indicativo"],"Da definire insieme");assert.equal(body["Tempistiche"],"Entro un mese");assert.equal(body._autoresponse,undefined);assert.equal(f.nodes.contactStatus.dataset.state,"ok");assert.equal(f.nodes.contactForm.resetCount,1);assert.equal(f.nodes.contactForm.button.disabled,false);
});
test("network failure, provider rejection and activation keep input and offer email fallback",async()=>{
  for(const send of [async()=>{throw new TypeError("network");},async()=>response({success:false},500),async()=>response({success:"false",message:"This form needs Activation"})]){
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

test("client journey: approved menu, FAQ and social placement",()=>{
  assert.ok(html.includes('id="navDropdown"'));
  for(const id of ["inizio","servizi","progetti","metodo","faq","contatti"])assert.ok(html.includes('href="#'+id+'"'));
  assert.equal((html.match(/class="faq-item"/g)||[]).length,6);
  assert.equal((html.match(/class="project-detail-link"/g)||[]).length,4);
  assert.ok(html.indexOf('id="faq"')<html.indexOf('id="contatti"'));
  assert.ok(html.indexOf('id="contatti"')<html.indexOf('id="social"'));
  const serviceValues=[...html.matchAll(/data-service="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(serviceValues.length,4);
  const typeOptions=html.match(/<select [^>]*id="contactType"[\s\S]*?<\/select>/)[0];
  for(const value of serviceValues)assert.ok(typeOptions.includes('value="'+value+'"'));
  assert.ok(typeOptions.includes('<option value="" '));
});
test("navigation closes after selection, escape and outside click; focus follows section",()=>{
  const events={},winEvents={};let focused="",prevented=false;
  const ids=["inizio","servizi","progetti","profilo","metodo","faq","contatti","social"];
  const links=ids.map(id=>({attrs:{href:"#"+id},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},addEventListener(k,fn){this[k]=fn}}));
  const summary={focus(){focused="menu"}};
  const nav={querySelectorAll(){return links}};
  const dropdown={open:false,contains(target){return [summary,nav,this,...links].includes(target)}};
  const sections=Object.fromEntries(ids.map(id=>[id,{querySelector(){return {hasAttribute(){return false},setAttribute(){},focus(){focused=id}}}}]));
  const doc={querySelector(){return summary},getElementById(id){return id==="navigation"?nav:id==="navDropdown"?dropdown:id==="projectDialog"?{}:sections[id]},addEventListener(k,fn){events[k]=fn}};
  const win={location:{hash:""},addEventListener(k,fn){winEvents[k]=fn}};
  new Function("document","window",source.slice(source.indexOf("const menu ="),source.indexOf("const cards =")))(doc,win);
  assert.equal(links[0].attrs["aria-current"],"location");
  dropdown.open=true;events.pointerdown({target:summary});assert.equal(dropdown.open,true);
  events.pointerdown({target:{}});assert.equal(dropdown.open,false);
  dropdown.open=true;events.focusin({target:{}});assert.equal(dropdown.open,false);
  dropdown.open=true;events.keydown({key:"Escape",preventDefault(){prevented=true}});assert.equal(dropdown.open,false);assert.equal(focused,"menu");assert.equal(prevented,true);
  dropdown.open=true;links[1].click({});assert.equal(dropdown.open,false);assert.equal(focused,"servizi");assert.equal(links[1].attrs["aria-current"],"location");
  win.location.hash="#contatti";winEvents.hashchange();assert.equal(links[6].attrs["aria-current"],"location");
});
test("manual carousel: all projects selectable, front card opens normally",()=>{
  const script=fs.readFileSync(path.join(root,"animazioni.js"),"utf8");
  function node(){return {dataset:{},attrs:{},classList:{add(){},toggle(){}},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this[k]=fn}};}
  const cards=[node(),node(),node()],dots=[node(),node(),node()];
  const showcase=node();showcase.querySelectorAll=sel=>sel===".showcase-card"?cards:dots;
  const doc={documentElement:{},querySelector:sel=>sel===".showcase"?showcase:null};
  const win={matchMedia:q=>({matches:q.includes("reduced-motion")})};
  new Function("document","window",script)(doc,win);
  assert.equal(cards[0].dataset.pos,"0");assert.equal(dots[0].attrs["aria-pressed"],"true");
  dots[2].click();assert.equal(cards[2].dataset.pos,"0");assert.equal(cards[2].tabIndex,0);assert.equal(cards[0].tabIndex,-1);
  let prevented=false;cards[2].click({preventDefault(){prevented=true}});assert.equal(prevented,false);
  cards[1].click({preventDefault(){prevented=true}});assert.equal(prevented,true);assert.equal(cards[1].dataset.pos,"0");
  assert.equal(cards[1].attrs["aria-hidden"],"false");
});

test("rich selects: native values, one floating panel, viewport clamp, keyboard and reset",async()=>{
  const script=fs.readFileSync(path.join(root,"contact-selects.js"),"utf8");
  const events={},winEvents={},microtasks=[],elements=[];let doc;
  class N {
    constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.style={};this.dataset={};this.hidden=false;this.scrollTop=0;this.scrollHeight=600;this.classList={add(){},toggle(){}};elements.push(this);}
    append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
    before(node){node.parent=this.parent;}
    setAttribute(k,v){this.attrs[k]=v;}
    removeAttribute(k){delete this.attrs[k];}
    addEventListener(k,fn){(this.events[k]??=[]).push(fn);}
    dispatchEvent(e){for(const fn of this.events[e.type]||[])fn(e);}
    contains(n){return n===this||this.children.some(child=>child.contains(n));}
    focus(){doc.activeElement=this;for(const fn of events.focusin||[])fn({target:this});}
    getBoundingClientRect(){const width=parseFloat(this.style.width)||200,height=this.className==="rich-select-panel"?Math.min(parseFloat(this.style.maxHeight)||410,410):70,left=parseFloat(this.style.left)||250,top=parseFloat(this.style.top)||300;return {width,height,left,top,right:left+width,bottom:top+height};}
    get value(){return this.options?.[this.selectedIndex]?.value||'';}
    set value(v){this.selectedIndex=this.options.findIndex(o=>o.value===v);}
  }
  const ids=["contactType","contactBudget","contactTiming"];
  const values=[["","web","commerce"],["","under500","unknown"],["","soon","month"]];
  const fields=ids.map((id,i)=>{const n=new N("select");n.id=id;n.selectedIndex=0;n.options=values[i].map(value=>({value,text:value||"Seleziona",dataset:{icon:"help",description:"Descrizione "+value}}));return n;});
  const labels=Object.fromEntries(ids.map(id=>[id,new N("label")]));
  const form=new N("form");form.querySelector=sel=>sel===":invalid"?fields[0]:labels[sel.match(/"([^"]+)"/)[1]];form.querySelectorAll=()=>fields;
  const body=new N("body");
  doc={activeElement:null,body,documentElement:{clientWidth:320},getElementById:id=>id==="contactForm"?form:undefined,createElement:tag=>new N(tag),addEventListener(k,fn){(events[k]??=[]).push(fn);}};
  const win={innerHeight:568,addEventListener(k,fn){winEvents[k]=fn;}};
  class E{constructor(type){this.type=type;this.preventDefault=()=>{};}}
  new Function("document","window","Event","queueMicrotask",script)(doc,win,E,fn=>microtasks.push(fn));
  const get=id=>elements.find(n=>n.id===id);
  const triggers=ids.map(id=>get(id+"Button")),panels=ids.map(id=>get(id+"Options"));
  assert.ok(triggers.every(Boolean));assert.ok(panels.every(p=>p.hidden));
  assert.ok(fields.every(f=>f.value===""));
  triggers[0].dispatchEvent(new E("click"));assert.equal(panels[0].hidden,false);assert.equal(triggers[0].attrs["aria-expanded"],"true");
  assert.ok(parseFloat(panels[0].style.left)>=10);assert.ok(parseFloat(panels[0].style.left)+parseFloat(panels[0].style.width)<=310);
  panels[0].dispatchEvent({type:"keydown",key:"End",preventDefault(){}});assert.equal(doc.activeElement,panels[0].children[2]);
  panels[0].children[2].dispatchEvent(new E("click"));assert.equal(fields[0].value,"commerce");assert.equal(panels[0].hidden,true);assert.equal(get("contactTypeValue").textContent,"commerce");
  fields[0].value="web";fields[0].dispatchEvent(new E("change"));assert.equal(get("contactTypeValue").textContent,"web");
  triggers[1].dispatchEvent(new E("click"));triggers[2].dispatchEvent(new E("click"));assert.equal(panels[1].hidden,true);assert.equal(panels[2].hidden,false);
  for(const fn of events.keydown)fn({key:"Escape",preventDefault(){}});assert.equal(panels[2].hidden,true);assert.equal(doc.activeElement,triggers[2]);
  fields[0].selectedIndex=0;fields[0].dispatchEvent(new E("invalid"));assert.equal(triggers[0].attrs["aria-invalid"],"true");assert.equal(panels[0].hidden,false);
  for(const fn of events.pointerdown)fn({target:body});assert.equal(panels[0].hidden,true);
  fields.forEach(f=>f.selectedIndex=0);form.dispatchEvent(new E("reset"));microtasks.forEach(fn=>fn());assert.equal(get("contactTypeValue").textContent,"Seleziona");
});
test("all three native selects retain their default blank option and explanatory descriptions",()=>{
  for(const id of ["contactType","contactBudget","contactTiming"]){
    const select=html.match(new RegExp('<select [^>]*id="'+id+'"[^>]*>[\\s\\S]*?</select>'))[0];
    const opts=[...select.matchAll(/<option value="([^"]*)" data-icon="[^"]+" data-description="([^"]+)">/g)];
    assert.equal(opts.length,id==="contactType"?7:id==="contactBudget"?6:5);
    assert.equal(opts[0][1],"");assert.ok(!select.includes(" selected"));
    assert.equal(/ required/.test(select),id==="contactType");
  }
});

test("views: home includes intro, technology stack and social; links switch the visible view",()=>{
  const viewStyles=fs.readFileSync(path.join(root,"viste.css"),"utf8");
  assert.match(viewStyles,/html\[data-vista="home"\] main > section:not\(#inizio, #linguaggi, #social\)/);
  assert.ok(html.indexOf('id="inizio"') < html.indexOf('id="linguaggi"'));
  assert.ok(html.indexOf('id="linguaggi"') < html.indexOf('id="social"'));
  const script=fs.readFileSync(path.join(root,"viste.js"),"utf8");
  const events={},root_={dataset:{}},location={hash:""};
  const doc={documentElement:root_,getElementById:()=>null,addEventListener(k,fn){events[k]=fn}};
  new Function("document","window","location","setTimeout",script)(doc,{addEventListener(k,fn){events[k]=fn},scrollTo(){}},location,()=>{});
  assert.equal(root_.dataset.vista,"home");
  const click=href=>events.click({target:{closest:()=>({getAttribute:()=>href})}});
  for(const [href,vista] of [["#profilo","home"],["#linguaggi","home"],["#metodo","metodo"],["#servizi","servizi"],["#faq","faq"],["#progetti","progetti"],["#contatti","contatti"],["#social","home"]]){click(href);assert.equal(root_.dataset.vista,vista,href);}
  location.hash="#progetti";events.hashchange();assert.equal(root_.dataset.vista,"progetti");
});

test("home: four benefits and featured projects with working local links",()=>{
  assert.equal((html.match(/<div><span>0[1-4]<\/span><h3>/g)||[]).length,4);
  for(const local of ["progetti/sotto-la-torre/index.html","progetti/titina/index.html","chiaro.css"])assert.ok(fs.existsSync(path.join(root,local)),local);
});
