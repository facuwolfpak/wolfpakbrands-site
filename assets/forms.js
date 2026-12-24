document.querySelectorAll('.demo-form').forEach(form=>form.addEventListener('submit',async e=>{
 e.preventDefault();
 const button=form.querySelector('button'),status=form.querySelector('.form-result');
 if(button.disabled)return;
 button.disabled=true;
 status.textContent='Sending…';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
 try{
  const res=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'},signal:controller.signal});
  const data=await res.json();
  if(!res.ok||data.errors||data.ok===false)throw Error();
  status.textContent='Thank you. We received your inquiry.';
  button.textContent='Sent';
  if(typeof gtag==='function')gtag('event','generate_lead',{form_type:'consultation'});
 }catch{
  button.disabled=false;
  status.textContent='Could not confirm delivery. Please try again or email info@wolfpakbrands.com.';
 }finally{clearTimeout(timer)}
}));
if(document.getElementById('band')){
 const boxes=[...document.querySelectorAll('.question input')];
 const fields=['origin','target','category','stage'].map(id=>document.getElementById(id));
 const form=document.querySelector('.demo-form');
 const actions=['Confirm how much you can supply and when your first order can ship.','Check label and documentation requirements for your target market.','Work back from the shelf price to check freight costs and margins.','Compare direct supply with a local distributor for your target retailers.','Set a budget for samples, demos and launch promotions.'];
 const goal=document.createElement('label');
 goal.textContent='Main commercial objective';
 const choice=document.createElement('select');
 for(const item of ['Reach retail buyers','Find a distributor','Expand existing distribution'])choice.add(new Option(item,item));
 goal.append(choice);
 fields[3].closest('.pair').after(goal);
 let previous='';
 function update(){
  const [origin,target,category,stage]=fields.map(x=>x.value);
  const steps=actions.filter((_,i)=>!boxes[i].checked);
  const focus=['List three retailers whose shoppers buy your category.','Shortlist distributors that already serve your preferred retailers.','Use sales from current stores to identify the next region to approach.'][choice.selectedIndex];
  document.getElementById('nextMarket').textContent=category+' · '+origin+' → '+target;
  document.getElementById('gaps').replaceChildren(...[focus,...steps.slice(0,2)].map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
  const f=form.elements;
  f.origin.value=origin;f.target.value=target;
  const summary=[category,stage,choice.value,...steps].join(' · ');
  if(!f.message.value||f.message.value===previous)f.message.value=summary;
  previous=summary;
 }
 [...boxes,...fields,choice].forEach(x=>x.addEventListener('change',update));update();
}
