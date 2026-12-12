'use strict';
const $ = id => document.getElementById(id);
const DAY = 86400000, WEEK = 7 * DAY, KEY = 'memento-mori-v1';
let config = null, lastWeek = -1;
function parseDate(value) { const [y,m,d] = value.split('-').map(Number); return new Date(y,m-1,d); }
function endpoint(birth, years) { const end = new Date(birth); const month = end.getMonth(); end.setFullYear(end.getFullYear()+years); if(end.getMonth()!==month) end.setDate(0); return end; }
function valid(c) { if(!c || !/^\d{4}-\d{2}-\d{2}$/.test(c.birth) || !Number.isInteger(c.span) || c.span<1 || c.span>120) return false; const b=parseDate(c.birth); return Number.isFinite(+b) && b<=new Date(); }
function draw(total, elapsed) { const canvas=$('weeks'), cols=52, rows=Math.ceil(total/cols), w=canvas.clientWidth, h=canvas.clientHeight, dpr=window.devicePixelRatio||1; canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);const dx=w/cols,dy=h/rows;for(let i=0;i<total;i++){ctx.fillStyle=i<elapsed?'#b79a60':'#49432d';ctx.fillRect((i%cols)*dx,Math.floor(i/cols)*dy,Math.max(.3,dx-.9),Math.max(.3,dy-.45));}canvas.setAttribute('aria-label',`${elapsed} of ${total} weeks lived`); }
function tick(force=false) { if(!config || $('display').hidden)return;const birth=parseDate(config.birth),end=endpoint(birth,config.span),now=Date.now(),duration=end-birth,elapsed=Math.max(0,now-birth),left=Math.max(0,end-now),pct=Math.min(100,elapsed/duration*100),seconds=Math.floor(left/1000);$('days').textContent=Math.floor(seconds/86400).toLocaleString();for(const [id,v] of [['hours',Math.floor(seconds/3600)%24],['minutes',Math.floor(seconds/60)%60],['seconds',seconds%60]])$(id).textContent=String(v).padStart(2,'0');$('lived').textContent=`${pct.toFixed(2)}% lived`;$('remaining').textContent=`${(100-pct).toFixed(2)}% remaining`;$('progress').value=pct;$('reference').textContent=left>0?`${config.span}-year reference lifespan · not a prediction`:'Reference lifespan reached · every day is valuable';const total=Math.ceil(duration/WEEK),weeks=Math.min(total,Math.floor(elapsed/WEEK));if(force||weeks!==lastWeek){draw(total,weeks);lastWeek=weeks;} }
function show(){ $('config').hidden=true;$('display').hidden=false;tick(true); }
try{const saved=JSON.parse(localStorage.getItem(KEY));if(valid(saved))config=saved;}catch{}
$('birth').max=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
if(config){$('birth').value=config.birth;$('span').value=config.span;show();}
$('settings').addEventListener('click',()=>{if(!$('config').hidden&&config){show();return;}$('config').hidden=false;$('display').hidden=true;});
$('config').addEventListener('submit',e=>{e.preventDefault();const next={birth:$('birth').value,span:Number($('span').value)};if(!valid(next)){$('message').textContent='Enter a valid past birth date and lifespan.';return;}try{localStorage.setItem(KEY,JSON.stringify(next));}catch{$('message').textContent='Browser storage is unavailable; settings may reset on reload.';return;}config=next;$('message').textContent='';show();});
setInterval(tick,1000);window.addEventListener('resize',()=>tick(true));
