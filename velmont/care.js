// Care: a Mariner stands beside the text and turns to the part in question.
const blocks=$$('.beside [data-view]');
const table=turntable($('.beside .viewer'),3,0,{
 scroll(){const b=blocks.find(x=>x.dataset.on==='1');if(!b)return 0;const r=b.getBoundingClientRect();return -.9*(clamp((innerHeight*.6-r.top)/Math.max(1,r.height))-.5)}
});
function look(){
 const line=innerWidth<=800?innerHeight*.74:innerHeight*.5;let best=blocks[0];
 for(const b of blocks)if(b.getBoundingClientRect().top<line)best=b;
 if(best.dataset.on==='1')return;
 blocks.forEach(b=>b.dataset.on=b===best?'1':'0');table.show(best.dataset.view)
}
addEventListener('scroll',look,{passive:true});addEventListener('resize',look);look();
