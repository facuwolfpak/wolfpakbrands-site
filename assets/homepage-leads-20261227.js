(() => {
 const pdf=document.getElementById('readiness-pdf-form');
 const read=()=> {
  if(!pdf)return null;
  const fields=['origin','target','category','stage'].map(id=>document.getElementById(id));
  const objective=[...document.querySelectorAll('.assessment-layout select')].find(s=>!s.id&&s.querySelector('option[value="Reach retail buyers"]'));
  if(!objective||fields.some(f=>!f?.value)||!objective.value)return null;
  const next=[...document.querySelectorAll('#gaps li')].map(el=>el.textContent);
  if(!next.length)return null;
  return {origin:fields[0].value,target:fields[1].value,category:fields[2].value,stage:fields[3].value,objective:objective.value,ready_areas:[...document.querySelectorAll('.question input:checked')].map(el=>el.value).join('; ')||'None selected',next_steps:next.join(' | ')};
 };
 if(pdf) {
  const sync=()=>{
   const b=pdf.querySelector('button[type=submit]'),s=pdf.querySelector('.form-result');
   if(pdf.dataset.sent==='yes'||pdf.dataset.sending==='yes')return;
   const ready=!!read();b.disabled=!ready;s.textContent=ready?'':'Complete the assessment above to enable this option.';
  };
  document.querySelector('.assessment-layout').addEventListener('change',()=>setTimeout(sync,0));
  document.getElementById('reset-assessment')?.addEventListener('click',()=>setTimeout(sync,0));
  sync();
 }
 document.querySelectorAll('[data-wolfpak-form]').forEach(form=>{
  const button=form.querySelector('button[type=submit]'),status=form.querySelector('.form-result');
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(form.dataset.sending==='yes'||form.dataset.sent==='yes'||!form.reportValidity())return;
   const isPdf=form===pdf,answers=isPdf?read():null;
   if(isPdf&&!answers){status.textContent='Complete the assessment above first.';return}
   const data=new FormData(form);
   if(isPdf) {
    // Preserve an id across retries to protect against duplicate mail.
    form.dataset.requestId ||= (globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(16).slice(2));
    Object.entries(answers).forEach(([k,v])=>data.set(k,v));
    data.set('readiness_request_id',form.dataset.requestId);
    data.set('interest','Market readiness assessment PDF');
    data.set('message','Requested the optional email copy of the completed market readiness assessment.');
   }
   data.set('_replyto',String(data.get('email')||'').trim());
   button.disabled=true;form.dataset.sending='yes';status.textContent='Sending…';
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
   try {
    const res=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal});
    const result=await res.json();if(!res.ok||!result||result.errors||result.ok===false)throw Error('Submission not confirmed');
    form.dataset.sent='yes';form.reset();status.textContent=isPdf?'Request received. Your PDF will be emailed to the address you entered.':'Thank you. We received your inquiry.';
    button.textContent=isPdf?'Requested':'Sent';
    try{if(typeof gtag==='function')gtag('event','generate_lead',{send_to:'G-KL37H24170',form_type:isPdf?'market_readiness_pdf':'homepage_contact'});}catch{}
   }catch {
    button.disabled=false;status.textContent='We couldn’t confirm delivery. Please try again or email info@wolfpakbrands.com.';
   }finally{clearTimeout(timer);form.dataset.sending='no'}
  });
 });
})();
