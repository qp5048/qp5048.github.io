// The shop's front page: the Nocturne to turn, the shelf of six and the size guide.
{
 const m=models[0],box=$('#hero .showcase');let band=0;
 // the page turns the watch: one full turn while the first screen scrolls away
 const hero=turntable($('#hero .viewer'),0,0,{scroll:()=>-clamp(scrollY/Math.max(1,$('#hero').offsetHeight-(innerWidth<=800?box.offsetHeight:0)))*2*Math.PI});
 $('#hero .price').textContent=coin(m.price);
 $('#hero .swatches').innerHTML=swatches(m,0);
 $('#hero .swatches').onclick=e=>{const b=e.target.closest('[data-strap]');if(!b)return;
  band=+b.dataset.strap;hero.strap(band);
  $$('#hero [data-strap]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#hero .strapName span').textContent=m.straps[band]};
 $('#hero .solid').onclick=()=>addToBag(0,band)
}
shelf($('.items'),[0,1,2,3,4,5]);
$('#compareAll').onclick=compare;

// ---------- The size guide: the visitor's wrist picks the watches ----------
// each picture is as many millimetres wide as --mm says, so the cases stand at their true sizes
$('.sizes').innerHTML=[2,4,5,0,1,3].map(i=>{const m=models[i];return `<li data-wrist="${m.wrist}"><a href="${pageOf(i)}"><span class="plate"><img src="dial${i}.webp" style="--mm:${m.frame}" width="1200" height="1200" loading="lazy" alt=""></span><b>${m.name}</b><span>${m.size}</span><span class="fit"></span></a></li>`}).join('');
{
 const wrist=$('#wrist');
 const fit=()=>{
  const v=+wrist.value;let n=0;
  $$('.sizes li').forEach(li=>{
   const [a,b]=li.dataset.wrist.split('–').map(Number),ok=v>=a&&v<=b;n+=ok;
   li.classList.toggle('off',!ok);li.querySelector('.fit').textContent=ok?'Fits you':v<a?'Too large for you':'Too small for you'
  });
  $('#wristOut').textContent=v.toLocaleString('en',{minimumFractionDigits:1})+' cm';
  $('#wristSay').textContent=n===6?'All six fit.':n===1?'One watch fits.':n?n+' watches fit.':'None of the six is made for this wrist.'
 };
 wrist.oninput=fit;fit()
}
