// Only a confirmed Formspree response counts as a lead. Never send form contents to GA4.
const wolfpakFormTypes={
 '/consultation.html':'consultation',
 '/market-readiness.html':'market_readiness',
 '/distribution-guide.html':'distribution_guide',
 '/first-ship-guide.html':'first_ship_guide',
 '/us-retail-guide.html':'us_retail_guide',
 '/food-beverage-broker.html':'brokerage',
 '/retail-club-development.html':'retail_club_development',
 '/retail-buyers.html':'retail_buyers',
 '/distribution-partners.html':'distribution_partners',
 '/us-market-entry.html':'us_market_entry',
 '/international-expansion.html':'international_expansion',
 '/startup-services':'startup_services',
 '/startup-services.html':'startup_services',
 '/strategic-capital.html':'strategic_capital'
};
document.querySelectorAll('.demo-form, form[data-lead-form]').forEach(form=>{
 const button=form.querySelector('[type=submit]'),status=form.querySelector('.form-result');
 if(!button||!status)return;
 let submitting=false,sent=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(submitting||sent||button.disabled||!form.reportValidity())return;
  submitting=true;
  button.disabled=true;
  status.textContent='Sending…';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  try{
   const res=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'},signal:controller.signal});
   const data=await res.json();
   if(!res.ok||!data||data.errors||data.ok===false)throw Error('Unconfirmed delivery');
  }catch{
   submitting=false;
   button.disabled=false;
   status.textContent='Could not confirm delivery. Please try again or email info@wolfpakbrands.com.';
   return;
  }finally{clearTimeout(timer)}
  sent=true;
  submitting=false;
  status.textContent='Thank you. We received your inquiry.';
  button.textContent='Sent';
  try{
   const formType=wolfpakFormTypes[window.location.pathname]||'consultation';
   if(typeof gtag==='function')gtag('event','generate_lead',{send_to:'G-KL37H24170',form_type:formType});
  }catch{}
 });
});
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
