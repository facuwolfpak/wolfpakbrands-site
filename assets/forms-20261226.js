// Only a confirmed Formspree response counts as a lead. Never send form contents to GA4.
const wolfpakFormTypes={
 '/consultation.html':'consultation',
 '/discovery-call.html':'discovery_call',
 '/market-readiness.html':'market_readiness',
 '/distribution-guide.html':'distribution_guide',
 '/first-ship-guide.html':'first_ship_guide',
 '/us-retail-guide.html':'us_retail_guide',
 '/commercial-development.html':'commercial_development',
 '/channel-development.html':'multi_channel_development',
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
 const reset=form.querySelector('[type=reset]'),originalLabel=button.textContent;
 const lang=form.dataset.language||'en';
 const msg=({en:{sending:'Sending…',error:'Could not confirm delivery. Please try again or email info@wolfpakbrands.com.',success:'Thank you. We received your inquiry.',call:'Thank you. We received your discovery call request and will contact you to confirm availability.',sent:'Sent'},es:{sending:'Enviando…',error:'No pudimos confirmar el envío. Inténtalo nuevamente o escribe a info@wolfpakbrands.com.',success:'Gracias. Recibimos tu consulta.',call:'Gracias. Recibimos tu solicitud y te contactaremos para confirmar disponibilidad.',sent:'Enviado'},pt:{sending:'Enviando…',error:'Não foi possível confirmar o envio. Tente novamente ou escreva para info@wolfpakbrands.com.',success:'Obrigado. Recebemos sua consulta.',call:'Obrigado. Recebemos sua solicitação e entraremos em contato para confirmar a disponibilidade.',sent:'Enviado'}})[lang]||{};
 if(reset)form.addEventListener('reset',e=>{
  if(submitting){e.preventDefault();return}
  sent=false;button.disabled=false;button.textContent=originalLabel;status.textContent='';
 });
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(submitting||sent||button.disabled||!form.reportValidity())return;
  submitting=true;
  button.disabled=true;
  if(reset)reset.disabled=true;
  status.textContent=msg.sending;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  try{
   const res=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'},signal:controller.signal});
   const data=await res.json();
   if(!res.ok||!data||data.errors||data.ok===false)throw Error('Unconfirmed delivery');
  }catch{
   submitting=false;
   button.disabled=false;
   if(reset)reset.disabled=false;
   status.textContent=msg.error;
   return;
  }finally{clearTimeout(timer)}
  submitting=false;
  if(reset){form.reset();reset.disabled=false;}
  sent=true;
  button.disabled=true;
  status.textContent=form.dataset.formType==='discovery_call'?msg.call:msg.success;
  button.textContent=msg.sent;
  try{
   const formType=form.dataset.formType||wolfpakFormTypes[window.location.pathname]||'consultation';
   if(typeof gtag==='function')gtag('event','generate_lead',{send_to:'G-KL37H24170',form_type:formType,language:lang});
  }catch{}
 });
});
if(document.getElementById('band')){
 const boxes=[...document.querySelectorAll('.question input')];
 const fields=['origin','target','category','stage'].map(id=>document.getElementById(id));
 const actions=['Confirm how much you can supply and when your first order can ship.','Check label and documentation requirements for your target market.','Work back from the shelf price to check freight costs and margins.','Compare direct supply with a local distributor for your target retailers.','Set a budget for samples, demos and launch promotions.'];
 const goal=document.createElement('label');
 goal.textContent='Main commercial objective';
 const choice=document.createElement('select');
 choice.autocomplete='off';
 const placeholder=new Option('Select an objective','',true,true);
 placeholder.disabled=true;
 choice.add(placeholder);
 for(const item of ['Reach retail buyers','Find a distributor','Expand existing distribution'])choice.add(new Option(item,item));
 goal.append(choice);
 fields[3].closest('.pair').after(goal);
 const next=document.getElementById('nextMarket'),gaps=document.getElementById('gaps'),heading=gaps.previousElementSibling;
 const focusByGoal={
  'Reach retail buyers':'List three retailers whose shoppers buy your category.',
  'Find a distributor':'Shortlist distributors that already serve your preferred retailers.',
  'Expand existing distribution':'Use sales from current stores to identify the next region to approach.'
 };
 function update(){
  const [origin,target,category,stage]=fields.map(x=>x.value);
  const complete=Boolean(origin&&target&&category&&stage&&choice.value);
  heading.hidden=!complete;
  if(!complete){
   next.textContent='Choose your markets, category, business stage and commercial objective to see your tailored next steps.';
   gaps.replaceChildren();
   return;
  }
  const steps=actions.filter((_,i)=>!boxes[i].checked);
  next.textContent=category+' · '+origin+' → '+target;
  gaps.replaceChildren(...[focusByGoal[choice.value],...steps.slice(0,2)].filter(Boolean).map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 }
 function resetAssessment(){
  fields.forEach(field=>{field.value=''});
  choice.value='';
  boxes.forEach(box=>{box.checked=false});
  update();
 }
 [...boxes,...fields,choice].forEach(x=>x.addEventListener('change',update));
 document.getElementById('reset-assessment')?.addEventListener('click',resetAssessment);
 resetAssessment();
}
