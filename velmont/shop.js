const models=[
 {name:'Nocturne',kind:'Open heart',size:'41 mm',drive:'Automatic',dial:'Onyx black',metal:'Yellow gold',frame:50.4,wrist:'16–19',price:1208,
 straps:['Black leather','Chestnut leather','Navy leather'],codes:[0,1,2],
 desc:'A fluted bezel frames the black dial. A small opening at six o’clock reveals the balance wheel, with a fine gold ring tracing its outline.'},
 {name:'Apex',kind:'Chronograph',size:'42 mm',drive:'Automatic chronograph',dial:'Silver with black counters',metal:'Brushed steel',frame:52.5,wrist:'17–20',price:1499,
 straps:['Steel bracelet','Black leather','Navy leather'],codes:[3,0,2],
 desc:'Three black counters stand out against a silver dial. Twin pushers flank the crown, and the red timing hand picks up their lacquered accents.'},
 {name:'Portico',kind:'Small seconds',size:'29 × 40 mm',drive:'Hand-wound',dial:'Ivory guilloché',metal:'Rose gold',frame:53,wrist:'14–17',price:1134,
 straps:['Chestnut leather','Black leather','Navy leather'],codes:[1,0,2],
 desc:'Parallel rails of rose gold frame an ivory dial. Fine blue hands pass over a rectangular minute track, with small seconds on a separate register below.'},
 {name:'Mariner',kind:'Dive watch',size:'43 mm',drive:'Automatic',dial:'Ocean blue',metal:'Stainless steel',frame:52,wrist:'17–21',price:1319,
 straps:['Steel bracelet','Navy rubber','Black rubber'],codes:[3,2,0],
 desc:'A wide, graduated bezel surrounds a wave-patterned dial. The arrow-shaped hour hand and luminous markers make the time easy to read at a glance.'},
 {name:'Selene',kind:'Moon phase',size:'38 mm',drive:'Automatic moon phase',dial:'Midnight blue',metal:'Rose gold',frame:46.2,wrist:'15–18',price:1683,
 straps:['Navy leather','Black leather','Chestnut leather'],codes:[2,0,1],
 desc:'A slender crescent sits inside a rose-gold ring at six. Tiny stars scatter across the dial, leaving space for two tapered hands and diamond-shaped markers.'},
 {name:'Meridian',kind:'Pilot watch',size:'40 × 40 mm',drive:'Automatic',dial:'Matte charcoal',metal:'Black-coated steel',frame:49.2,wrist:'16–19',price:1028,
 straps:['Olive canvas','Black canvas','Sand canvas'],codes:[0,1,2],
 desc:'A rounded square case surrounds a circular instrument dial. A triangle marks twelve o’clock, while broad hands and warm numerals recall a cockpit clock.'}
];
const colors={Black:'#161617',Chestnut:'#773b24',Navy:'#19355a',Steel:'linear-gradient(125deg,#545961,#d6dbdd,#73787d)',Olive:'#656742',Sand:'#bc9363'};
const coin=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n),modal=$('#modal'),content=$('#content');
let cart={},initialized=false;
const basketKey='velmont-collection-v2';
try{const data=JSON.parse(localStorage.getItem(basketKey)||'{}');Object.entries(data).forEach(([k,n])=>{if(/^[0-5][0-2]$/.test(k)&&Number.isInteger(n)&&n>0&&n<=99)cart[k]=n})}catch{}
function save(){
 try{localStorage.setItem(basketKey,JSON.stringify(cart))}catch{}
 $('#cart span').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
}
save();
// links glide the page to a section; the old addresses still work
const places={'#shop':'#watches','#parts':'#inside','#intro':'#top'};
function route(instant=false){
 hide();toggleMenu(false);
 const target=$(places[location.hash]||(/^#[a-z]+$/.test(location.hash)?location.hash:'#top'))||$('#top');
 const head=target===inside?0:$('header').offsetHeight;
 glideTo(target.id==='top'?0:target.getBoundingClientRect().top+scrollY-head+1,instant||reduce.matches)
}
function toggleMenu(show){$('#hamb').setAttribute('aria-expanded',String(show));$('#nav').classList.toggle('open',show)}
$('#hamb').onclick=()=>toggleMenu(!$('#nav').classList.contains('open'));
history.scrollRestoration='manual';
addEventListener('hashchange',()=>route());
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();if(a.hash!==location.hash)history.pushState(null,'',a.hash);route()}
 if(!e.target.closest('#hamb'))toggleMenu(false);
 const info=e.target.closest('[data-info]');if(info)infoPage(info.dataset.info);
 const open=e.target.closest('[data-watch]');if(open)product(+open.dataset.watch)
});

// ---------- First screen: the Nocturne with a strap to choose ----------
const swatches=(m,on)=>m.straps.map((a,j)=>`<button style="background:${colors[a.split(' ')[0]]}" data-strap="${j}" aria-label="${a}" title="${a}" aria-pressed="${on===j}"></button>`).join('');
{
 const m=models[0],hero=turntable($('#hero .viewer'),0);let band=0;
 $('#hero .price').textContent=coin(m.price);
 $('#hero .swatches').innerHTML=swatches(m,0);
 $('#hero .swatches').onclick=e=>{const b=e.target.closest('[data-strap]');if(!b)return;
  band=+b.dataset.strap;hero.strap(band);
  $$('#hero [data-strap]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#hero .strapName span').textContent=m.straps[band]};
 $('#hero .solid').onclick=()=>addToBag(0,band)
}
function addToBag(i,band){const k=''+i+band;cart[k]=Math.min(99,(cart[k]||0)+1);save();basket()}

// ---------- The collection and the size guide ----------
$('.items').innerHTML=models.map((m,i)=>`<button class="item" data-watch="${i}">
 <span class="plate"><img src="v${i}0-s.webp" srcset="v${i}0-s.webp 640w, v${i}0.webp 1400w" sizes="(max-width:800px) 60vw, 40vw" width="1400" height="1400" decoding="async" alt="${m.dial} dial, ${m.straps[0].toLowerCase()}"></span>
 <span class="name">${m.name}</span><strong>${coin(m.price)}</strong><span class="kind">${m.kind}, ${m.size}</span></button>`).join('');
// each picture is as many millimetres wide as --mm says, so the cases stand at their true sizes
$('.sizes').innerHTML=[2,4,5,0,1,3].map(i=>{const m=models[i];return `<li><span class="plate"><img src="dial${i}.webp" style="--mm:${m.frame}" width="1200" height="1200" loading="lazy" alt=""></span><b>${m.name}</b><span>${m.size}</span><span>Wrist ${m.wrist} cm</span></li>`}).join('');

// ---------- Windows: product, compare, bag, information ----------
let hideTimer,release;
function show(html,cls=''){
 clearTimeout(hideTimer);release?.();release=null;
 const swap=modal.open;modal.className=cls;content.innerHTML=html;
 if(!swap)modal.showModal();else if(!reduce.matches)content.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.7,.2,1)'});
 modal.scrollTop=0;$('.close').focus({preventScroll:true})
}
// plays the closing animation before the dialog actually closes
function hide(){
 if(!modal.open||modal.classList.contains('out'))return;
 modal.classList.add('out');hideTimer=setTimeout(()=>{modal.close();modal.classList.remove('out')},reduce.matches?0:220)
}
modal.oncancel=e=>{e.preventDefault();hide()};
modal.onclose=()=>{release?.();release=null};
$('.close').onclick=hide;
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()}};
function product(i,s=0){
 const m=models[i];let band=s;
 show(`<div class="product"><div class="gallery">
 <div class="viewer" tabindex="0" role="slider" aria-label="Turn the ${m.name}" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0"><img draggable="false" src="v${i}${s}.webp" alt="Velmont ${m.name}"><canvas hidden></canvas></div>
 <span class="draghelp">Drag to turn it</span>
 <div class="tabs"><button data-view="side">360°</button><button data-view="dial">Dial</button><button data-view="back">Caseback</button>${i===0?'<button data-view="movement">Movement</button>':''}<i class="bar"></i></div></div>
 <div class="details"><h2>${m.name}</h2><p class="kind">${m.kind}, ${m.size}</p><strong class="price">${coin(m.price)}</strong><p>${m.desc}</p>
 <dl><dt>Case</dt><dd>${m.size}, ${m.metal.toLowerCase()}</dd><dt>Movement</dt><dd>${m.drive}</dd><dt>Dial</dt><dd>${m.dial}</dd><dt>Crystal</dt><dd>Sapphire</dd><dt>Fits a wrist of</dt><dd>${m.wrist} cm</dd></dl>
 <div class="strapName">Strap: <span>${m.straps[s]}</span></div><div class="swatches">${swatches(m,s)}</div>
 <button class="btn solid" id="add"><svg><use href="#bag"/></svg>Add to bag</button></div></div>`,'wide');
 const table=turntable($('#content .viewer'),i,s,()=>selectView('side')),hint=$('.draghelp'),tabs=$('.tabs'),bar=$('.tabs .bar');
 const tabsObserver=new ResizeObserver(()=>placeBar(false));tabsObserver.observe(tabs);
 release=()=>{tabsObserver.disconnect();table.dispose()};
 function placeBar(animate=true){
  const on=tabs.querySelector('.selected');if(!on)return;
  bar.classList.toggle('still',!animate);
  bar.style.width=on.offsetWidth+'px';bar.style.transform='translate('+on.offsetLeft+'px,'+(on.offsetTop+on.offsetHeight-1)+'px)'
 }
 function selectView(v,spin=false){
  tabs.querySelectorAll('button').forEach(x=>{x.classList.toggle('selected',x.dataset.view===v);x.setAttribute('aria-pressed',String(x.dataset.view===v))});
  placeBar(spin);table.show(v,spin)
 }
 tabs.querySelectorAll('button').forEach(x=>x.onclick=()=>selectView(x.dataset.view,true));
 const straps=[...content.querySelectorAll('[data-strap]')];
 straps.forEach(x=>x.onclick=()=>{band=+x.dataset.strap;straps.forEach(y=>y.setAttribute('aria-pressed',String(x===y)));$('#content .strapName span').textContent=m.straps[band];table.strap(band);if(table.view==='movement')selectView('side')});
 $('#add').onclick=()=>addToBag(i,band);
 selectView('side')
}
$('#compareAll').onclick=()=>{
 const picks=[0,1];
 show('<h2>Compare watches</h2><div class="compare"></div>','wide');
 function fill(){
  $('.compare').innerHTML=picks.map((id,j)=>{
   const m=models[id];
   return `<article><label>Watch ${j+1}<select aria-label="Watch ${j+1}">${models.map((m,i)=>`<option value="${i}" ${i===id?'selected':''}>${m.name}</option>`).join('')}</select></label>
   <img src="dial${id}.webp" alt="${m.name} dial"><strong>${coin(m.price)}</strong>
   <dl>${[['Style',m.kind],['Case size',m.size],['Material',m.metal],['Movement',m.drive],['Dial',m.dial],['Fits a wrist of',m.wrist+' cm'],['Strap',m.straps[0]]].map(([n,v])=>`<dt>${n}</dt><dd>${v}</dd>`).join('')}</dl>
   <button class="btn" data-watch="${id}">View ${m.name}</button></article>`
  }).join('');
  $$('.compare select').forEach((el,j)=>el.onchange=()=>{if(picks[1-j]===+el.value)picks[1-j]=picks[j];picks[j]=+el.value;fill();$$('.compare select')[j].focus({preventScroll:true})});
  
 }
 fill()
};
$('#cart').onclick=basket;
function basket(){
 let total=0;
 let rows=Object.entries(cart).map(([k,n])=>{
 const m=models[k[0]];total+=n*m.price;
 return `<article class="basketRow"><button data-edit="${k}"><img src="v${k}.webp" alt="View ${m.name}"></button><div><h3>${m.name}</h3><div>${m.straps[k[1]]}</div><div class="qty"><button data-dec="${k}" aria-label="Decrease quantity">−</button>${n}<button aria-label="Increase quantity" data-inc="${k}" ${n>=99?'disabled':''}>+</button><button data-remove="${k}">Remove</button></div></div><strong>${coin(m.price*n)}</strong></article>`
 }).join('');
 show('<h2>Shopping bag</h2>'+ (rows?rows+`<div class="row sum">Total <strong>${coin(total)}</strong></div><button class="btn solid" id="checkout">Demo checkout</button>`:'<p>Your bag is empty. Explore the collection and try different straps on your favorite watches.</p>')+'<button id="back" class="btn">Continue shopping</button>','basket');
 $('#back').onclick=hide;
 if(!total)return;
 $$('[data-edit]').forEach(b=>b.onclick=()=>product(+b.dataset.edit[0],+b.dataset.edit[1]));
 function change(k,n){if(n<1)delete cart[k];else cart[k]=n;save();basket()}
 $$('[data-inc]').forEach(b=>b.onclick=()=>change(b.dataset.inc,cart[b.dataset.inc]+1));
 $$('[data-dec]').forEach(b=>b.onclick=()=>change(b.dataset.dec,cart[b.dataset.dec]-1));
 $$('[data-remove]').forEach(b=>b.onclick=()=>change(b.dataset.remove,0));
 $('#checkout').onclick=()=>{show(`<h2>Demo checkout</h2>${Object.entries(cart).map(([k,n])=>`<p>${models[k[0]].name} · ${models[k[0]].straps[k[1]]} × ${n}</p>`).join('')}<div class="row sum">Total<strong>${coin(total)}</strong></div><p>This is a demo. No payment will be taken and no order will be sent.</p><button class="btn solid" id="confirm">Finish demo</button><button class="btn" id="back">Back to bag</button>`,'basket');
 $('#back').onclick=basket;
 $('#confirm').onclick=()=>{cart={};save();show('<h2>Demo complete</h2><p>No payment or delivery has been arranged. Your bag is now empty.</p><button class="btn" id="finish">Back to collection</button>');$('#finish').onclick=hide}}
}
function infoPage(id){
 const data={
 about:['About Velmont','Velmont is a concept watch studio. Our first watch, Nocturne, leaves a small window over the balance wheel so you can see the part that keeps time.','The collection explores six approaches to reading time, from the railway minute track of Portico to the three counters of Apex. Each design has its own interactive 3D model.'],
 partner:['Partnerships','We imagine Velmont in independent watch boutiques and in collaborations with leatherworkers, textile designers and watchmakers.','This is a concept boutique. Partnership inquiries are currently closed.'],
 privacy:['Privacy','Your shopping bag is stored in this browser. It contains watch and strap selections and quantities. Remove items from your bag or clear this site’s local data in your browser settings to delete them.','The demo checkout does not collect contact or payment details or send your bag to a seller. The hosting platform manages access to this private site.']};
 let [title,a,b]=data[id];show(`<h2>${title}</h2><p>${a}</p><p>${b}</p>${id==='about'?'<a class="btn" href="#inside">See inside the Nocturne</a>':''}`)
}
route(true);

// iPhones only show the pressed look (:active) when someone listens for touches
document.addEventListener("touchstart", () => {}, { passive: true });
