/* Progressive enhancement. Native selects retain values, validation and form submission. */
(function(){
  'use strict';
  const form=document.getElementById('contactForm');
  if(!form)return;
  const paths={
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.5 1.5c-1 1-2 1.5-2 3m0 3h.01"/>',
    monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>',
    bag:'<path d="M5 8h14l1.5 13h-17L5 8Zm3 0V6a4 4 0 0 1 8 0v2"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    refresh:'<path d="M20 7a9 9 0 0 0-15-1L3 9m0-5v5h5m-4 8a9 9 0 0 0 15 1l2-3m0 5v-5h-5"/>',
    people:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',
    spark:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z"/>',
    wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8V5l14-3v3m4 5h-6a3 3 0 0 0 0 6h6m-5-3h.01"/>',
    coin:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5a4.5 4.5 0 1 0 0 7M7 11h7m-7 2h7"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',
    bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-8l1-7Z"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>',check:'<path d="m5 12 4 4L19 6"/>'
  };
  const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(paths[name]||paths.help)+'</svg>';
  function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
  let active=null;
  const instances=[];
  function close(restore=false){
    if(!active)return;
    const previous=active;active=null;previous.panel.hidden=true;previous.trigger.setAttribute('aria-expanded','false');
    if(restore)previous.trigger.focus({preventScroll:true});
  }
  function place(){
    if(!active)return;
    const {trigger,panel}=active,r=trigger.getBoundingClientRect(),vv=window.visualViewport;
    const x=vv?vv.offsetLeft:0,y=vv?vv.offsetTop:0,wv=vv?vv.width:document.documentElement.clientWidth,hv=vv?vv.height:window.innerHeight;
    const margin=10,gap=7;
    if(r.bottom<y||r.top>y+hv){close(panel.contains(document.activeElement));return;}
    const w=Math.min(Math.max(r.width,330),Math.max(1,wv-2*margin));
    const left=Math.max(x+margin,Math.min(r.left,x+wv-w-margin));
    panel.style.width=w+'px';panel.style.left=left+'px';
    const below=y+hv-r.bottom-gap-margin,above=r.top-y-gap-margin,preferred=Math.min(410,panel.scrollHeight);
    const openAbove=below<preferred&&above>below,available=Math.max(0,openAbove?above:below);
    panel.style.maxHeight=Math.max(1,Math.min(410,available<110?hv-2*margin:available))+'px';
    const ph=panel.getBoundingClientRect().height,top=available<110?y+margin:openAbove?r.top-gap-ph:r.bottom+gap;
    panel.style.top=Math.max(y+margin,Math.min(top,y+hv-ph-margin))+'px';
  }
  function focusOption(item,index){
    const buttons=item.buttons;if(!buttons.length)return;
    index=Math.max(0,Math.min(index,buttons.length-1));
    buttons.forEach((b,i)=>b.tabIndex=i===index?0:-1);
    const b=buttons[index];b.focus({preventScroll:true});
    const p=item.panel.getBoundingClientRect(),r=b.getBoundingClientRect();
    if(r.bottom>p.bottom-8)item.panel.scrollTop+=r.bottom-p.bottom+8;
    else if(r.top<p.top+8)item.panel.scrollTop-=p.top-r.top+8;
  }
  function open(item,edge){
    if(active===item){close(true);return;}
    close();active=item;item.sync();item.panel.hidden=false;item.trigger.setAttribute('aria-expanded','true');
    item.panel.scrollTop=0;place();
    if(active===item)focusOption(item,edge==='last'?item.buttons.length-1:Math.max(0,item.field.selectedIndex));
  }
  function enhance(field){
    const id=field.id,options=Array.from(field.options),label=form.querySelector('label[for="'+id+'"]');
    if(!label||!options.length||!options.every(o=>o.dataset.description))return;
    const wrapper=el('div','rich-select-wrap'),trigger=el('button','rich-select-trigger');
    trigger.type='button';trigger.id=id+'Button';
    trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',id+'Options');
    trigger.setAttribute('aria-describedby',id+'Hint');label.id=id+'Label';trigger.setAttribute('aria-labelledby',label.id+' '+id+'Value');
    const mark=el('span','rich-select-icon'),content=el('span','rich-select-copy'),title=el('span','rich-select-title'),desc=el('span','rich-select-description');
    title.id=id+'Value';content.append(title,desc);
    const chevron=el('span','rich-select-chevron');chevron.innerHTML=icon('chevron');trigger.append(mark,content,chevron);
    const panel=el('div','rich-select-panel');panel.id=id+'Options';panel.hidden=true;panel.setAttribute('role','listbox');panel.setAttribute('aria-labelledby',label.id);
    const buttons=options.map((opt,index)=>{
      const b=el('button','rich-select-option');b.type='button';b.tabIndex=-1;b.setAttribute('role','option');b.setAttribute('aria-selected','false');
      const i=el('span','rich-select-icon');i.innerHTML=icon(opt.dataset.icon);
      const texts=el('span','rich-select-copy');texts.append(el('span','rich-select-title',opt.text),el('span','rich-select-description',opt.dataset.description));
      const tick=el('span','rich-select-check');tick.innerHTML=icon('check');b.append(i,texts,tick);
      b.addEventListener('click',()=>{field.selectedIndex=index;field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));close(true);});
      panel.append(b);return b;
    });
    const item={field,trigger,panel,buttons,sync(){
      const opt=options[field.selectedIndex]||options[0];
      title.textContent=opt.text;desc.textContent=opt.dataset.description;mark.innerHTML=icon(opt.dataset.icon);
      trigger.classList.toggle('has-value',Boolean(field.value));trigger.removeAttribute('aria-invalid');
      buttons.forEach((b,i)=>b.setAttribute('aria-selected',String(i===field.selectedIndex)));
    }};
    trigger.addEventListener('click',()=>open(item));
    trigger.addEventListener('keydown',event=>{
      if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();open(item,event.key==='ArrowUp'?'last':undefined);}
    });
    panel.addEventListener('keydown',event=>{
      const current=Math.max(0,buttons.indexOf(document.activeElement)),next={ArrowDown:current+1,ArrowUp:current-1,Home:0,End:buttons.length-1};
      if(Object.prototype.hasOwnProperty.call(next,event.key)){event.preventDefault();focusOption(item,next[event.key]);}
      else if(event.key==='Tab'){close(true);}
      else if(event.key.length===1&&event.key!==' '&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
        const search=event.key.toLocaleLowerCase('it');
        for(let i=1;i<=options.length;i++){const n=(current+i)%options.length;if(options[n].text.toLocaleLowerCase('it').startsWith(search)){event.preventDefault();focusOption(item,n);break;}}
      }
    });
    field.addEventListener('change',()=>item.sync());
    field.addEventListener('invalid',event=>{
      event.preventDefault();trigger.setAttribute('aria-invalid','true');
      if(!active&&form.querySelector(':invalid')===field){trigger.focus();open(item);trigger.setAttribute('aria-invalid','true');}
    });
    field.before(wrapper);wrapper.append(field,trigger);document.body.append(panel);
    label.htmlFor=trigger.id;field.tabIndex=-1;field.setAttribute('aria-hidden','true');field.classList.add('rich-select-native');
    instances.push(item);item.sync();
  }
  form.querySelectorAll('select[data-rich-select]').forEach(enhance);
  if(!instances.length)return;
  const outside=event=>{if(active&&!active.trigger.contains(event.target)&&!active.panel.contains(event.target))close();};
  document.addEventListener('pointerdown',outside);document.addEventListener('focusin',outside);
  document.addEventListener('keydown',event=>{if(active&&event.key==='Escape'){event.preventDefault();close(true);}});
  window.addEventListener('resize',place,{passive:true});
  document.addEventListener('scroll',event=>{if(active&&!active.panel.contains(event.target))place();},{capture:true,passive:true});
  if(window.visualViewport){window.visualViewport.addEventListener('resize',place);window.visualViewport.addEventListener('scroll',place);}
  form.addEventListener('reset',()=>{close();queueMicrotask(()=>instances.forEach(item=>item.sync()));});
  window.addEventListener('pageshow',()=>{close();instances.forEach(item=>item.sync());});
})();
