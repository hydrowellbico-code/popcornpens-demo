/* Product landing page behaviour (DoodlePuff page logic): gallery slider, bundle picker with add-ons, AJAX add to
   cart + cart drawer, sticky bar, policy dialogs. */
(function(){
  var cd=document.getElementById('lpCd');if(!cd)return;
  var box=document.getElementById('lpCdItems'),sub=document.getElementById('lpCdSub'),go=document.getElementById('lpCdGo'),warn=document.getElementById('lpCdWarn'),foot=document.getElementById('lpCdF');
  var min=+(cd.dataset.min||0);
  function m(c){return '$'+(c/100).toFixed(2)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(x){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]})}
  function badge(n){var a=document.querySelector('.lp-cart');if(!a)return;var i=a.querySelector('i');if(!n){if(i)i.remove();return}if(!i){i=document.createElement('i');a.appendChild(i)}i.textContent=n}
  function render(c){
    badge(c.item_count);
    if(!c.items.length){box.innerHTML='<div class="lp-cd-empty"><b>🎨</b>'+esc(cd.dataset.empty)+'</div>';foot.style.display='none';return}
    foot.style.display='';
    box.innerHTML=c.items.map(function(it){
      var img=it.image?'<img src="'+esc(it.image+(it.image.indexOf('?')>-1?'&':'?')+'width=160')+'" alt="">':'<div class="ph">'+(/protection/i.test(it.product_title)?'📦':/priority/i.test(it.product_title)?'🚚':'🎨')+'</div>';
      var vt=it.variant_title&&it.variant_title!=='Default Title'?'<div class="lp-cd-v">'+esc(it.variant_title)+'</div>':'';
      var was=it.original_line_price>it.final_line_price?'<s>'+m(it.original_line_price)+'</s>':'';
      return '<div class="lp-cd-it" data-key="'+esc(it.key)+'">'+img+'<div class="lp-cd-in"><div class="lp-cd-t">'+esc(it.product_title)+'</div>'+vt+
        '<div class="lp-cd-row"><div class="lp-cd-q"><button type="button" data-q="-1" aria-label="Less">−</button><span>'+it.quantity+'</span><button type="button" data-q="1" aria-label="More">+</button></div><div class="lp-cd-pr">'+m(it.final_line_price)+was+'</div></div>'+
        '<button type="button" class="lp-cd-rm" data-q="rm">Remove</button></div></div>';
    }).join('');
    sub.textContent=m(c.total_price);
    var low=c.total_price<min;warn.style.display=low?'block':'none';go.classList.toggle('off',low);
  }
  function load(){return fetch('/cart.js',{headers:{Accept:'application/json'}}).then(function(r){return r.json()}).then(render)}
  function open(){cd.classList.add('open');cd.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';return load()}
  function close(){cd.classList.remove('open');cd.setAttribute('aria-hidden','true');document.body.style.overflow=''}
  window.lpOpenCart=open;
  cd.addEventListener('click',function(e){
    if(e.target.closest('[data-cdx]')){close();return}
    var b=e.target.closest('[data-q]');if(!b)return;
    var row=b.closest('.lp-cd-it'),cur=+row.querySelector('.lp-cd-q span').textContent,q=b.dataset.q==='rm'?0:Math.max(0,cur+(+b.dataset.q));
    cd.classList.add('lp-cd-busy');
    fetch('/cart/change.js',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({id:row.dataset.key,quantity:q})})
      .then(function(r){return r.json()}).then(render).catch(load).then(function(){cd.classList.remove('lp-cd-busy')});
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  var ci=document.querySelector('.lp-cart');if(ci)ci.addEventListener('click',function(e){e.preventDefault();open()});
})();

(function(){
  var s=document.getElementById('lpSlides'),idx=document.getElementById('lpIdx'),th=document.querySelectorAll('#lpThumbs button');
  function go(i){s.scrollTo({left:i*s.clientWidth,behavior:'smooth'})}
  if(s){
    s.addEventListener('scroll',function(){var i=Math.round(s.scrollLeft/s.clientWidth);if(idx)idx.textContent=i+1;th.forEach(function(b,k){b.classList.toggle('on',k===i)});if(th[i])th[i].scrollIntoView({block:'nearest',inline:'nearest'})},{passive:true});
    th.forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.i)})});
    document.querySelectorAll('.lp-arr').forEach(function(b){b.addEventListener('click',function(){var n=s.children.length,i=Math.round(s.scrollLeft/s.clientWidth)+(+b.dataset.dir);if(i<0)i=n-1;if(i>=n)i=0;go(i)})});
  }
  var btn=document.getElementById('lpBtn'),st=document.getElementById('lpSticky');
  if(btn&&st&&'IntersectionObserver' in window){new IntersectionObserver(function(e){st.classList.toggle('show',!e[0].isIntersecting&&e[0].boundingClientRect.top<0)}).observe(btn)}
  var form=document.getElementById('lpForm');
  if(form){form.addEventListener('submit',function(e){
    var adds=[].slice.call(document.querySelectorAll('.lp-addon:checked'));
    if(!window.fetch||!window.lpOpenCart)return;
    e.preventDefault();btn.disabled=true;
    var items=[{id:+form.querySelector('[name=id]').value,quantity:+form.querySelector('[name=quantity]').value||1}].concat(adds.map(function(a){return{id:+a.value,quantity:1}}));
    fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({items:items})})
      .then(function(r){if(!r.ok)throw 0;btn.disabled=false;window.lpOpenCart()})
      .catch(function(){btn.disabled=false;form.submit()});
  })}
  var hid=form&&form.querySelector('[name=id]'),qty=form&&form.querySelector('[name=quantity]'),addBox=document.getElementById('lpAdds'),cards=[].slice.call(document.querySelectorAll('.lp-b'));
  function pick(c){
    cards.forEach(function(x){x.classList.toggle('on',x===c)});
    if(hid)hid.value=c.dataset.id;
    if(qty)qty.value=c.dataset.qty||1;
    if(addBox)c.querySelector('.lp-bslot').appendChild(addBox);
    var now=document.querySelector('.lp-price .now'),cm=document.querySelector('.lp-price s'),sv=document.querySelector('.lp-price .lp-save'),sp=document.querySelector('.lp-sticky .pp');
    if(now)now.textContent=c.dataset.price;
    if(cm)cm.textContent=c.dataset.cmp;
    if(sv)sv.textContent='SAVE '+c.dataset.pct+'%';
    if(sp)sp.innerHTML=c.dataset.price+(c.dataset.cmp?'<s>'+c.dataset.cmp+'</s>':'');
  }
  cards.forEach(function(c){c.addEventListener('click',function(e){if(e.target.closest('.lp-adds'))return;pick(c)})});
  if(cards.length)pick(cards.filter(function(c){return c.classList.contains('on')})[0]||cards[0]);
  document.querySelectorAll('[data-pol]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var d=document.getElementById(a.dataset.pol);if(d&&d.showModal)d.showModal()})});
  document.querySelectorAll('.lp-pol').forEach(function(d){d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.lp-polx'))d.close()})});
  document.querySelectorAll('[data-lp-buy]').forEach(function(b){b.addEventListener('click',function(){if(btn)btn.click()})});
})();
