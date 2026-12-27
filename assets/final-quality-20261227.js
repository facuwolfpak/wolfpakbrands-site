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
  track.addEventListener('scroll',update,{passive:true});update();
 }
})();
