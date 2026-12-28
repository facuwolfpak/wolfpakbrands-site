(()=> {
 const nav=document.getElementById('nav'),menu=document.querySelector('.wolfpak-site-header .menu');
 if(nav&&menu){nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}})}
 const bindReveal=(id,expanded,collapsed)=>{
  const root=document.getElementById(id),button=document.querySelector('.mobile-reveal[aria-controls="'+id+'"]');
  if(!root||!button)return;
  button.hidden=false;button.addEventListener('click',()=>{const open=root.classList.toggle('mobile-expanded');button.setAttribute('aria-expanded',String(open));button.textContent=open?expanded:collapsed});
 };
 bindReveal('products','Show fewer brands','Show all 29 brands');
 bindReveal('events','Show fewer shows','Show all shows');
 const tabs=document.querySelector('.tabs'),products=document.getElementById('products'),reveal=document.querySelector('.mobile-reveal[aria-controls=products]');
 if(tabs&&products&&reveal)tabs.addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;const filtered=b.dataset.category!=='0';products.classList.toggle('filter-active',filtered);reveal.hidden=filtered});
 const track=document.getElementById('testimonial-track'),dots=document.querySelector('.testimonial-dots');
 if(track&&dots){
  const cards=[...track.querySelectorAll('.testimonial-card')];
  const update=()=>{let index=0,distance=Infinity;cards.forEach((card,i)=>{const dx=Math.abs(card.offsetLeft-cards[0].offsetLeft-track.scrollLeft);if(dx<distance){distance=dx;index=i}});[...dots.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===index)))};
  cards.forEach((card,i)=>{const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Show testimonial '+(i+1));button.addEventListener('click',()=>track.scrollTo({left:card.offsetLeft-cards[0].offsetLeft,behavior:'smooth'}));dots.append(button)});
  const mobile=window.matchMedia('(max-width:740px)');
  let frame;
  const resizeTrack=()=>{
   if(!mobile.matches){track.style.height='';return}
   const left=track.scrollLeft;
   const first=cards[0]?.offsetLeft||0;
   const active=cards.reduce((best,card)=>Math.abs(card.offsetLeft-first-left)<Math.abs(best.offsetLeft-first-left)?card:best,cards[0]);
   if(!active)return;
   const style=getComputedStyle(track);
   const extra=['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'].reduce((sum,key)=>sum+(parseFloat(style[key])||0),0);
   track.style.height=Math.ceil(active.getBoundingClientRect().height+extra)+'px';
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{update();resizeTrack()})};
  track.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  if('ResizeObserver' in window){const observer=new ResizeObserver(schedule);cards.forEach(card=>observer.observe(card))}
  if(document.fonts?.ready)document.fonts.ready.then(schedule);
  schedule();
 }
})();
