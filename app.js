const $=id=>document.getElementById(id),fmt=n=>(n>0?'+':'')+(n/100).toLocaleString('en-US',{maximumFractionDigits:2}),cls=n=>n>0?'pos':n<0?'neg':'',sum=a=>a.reduce((s,t)=>s+t.v,0)
let data,unit,timer,days,index
function loadData(raw,u,sample=false){
let list=[]
raw.trim().split(/\r?\n/).forEach((line,i)=>{
if(!line.trim())return
let [d,s,v,...extra]=line.split(/[,\t;]/).map(x=>x.trim().replace(/^"|"$/g,'').trim())
if(!i&&/^date$/i.test(d))return
if(extra.length||!/^\d{4}-\d\d-\d\d$/.test(d)||!isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!=d||!s||!/^[-+]?\d+(\.\d{1,2})?$/.test(v)||!Number.isSafeInteger(Math.round(v*100)))throw Error('Check row '+(i+1)+'. Use YYYY-MM-DD, symbol and a number with up to two decimal places.')
list.push({d,s,v:Math.round(v*100)})})
if(!list.length)throw Error('Add at least one trade.')
commit(list,u,sample)}
function commit(list,u,sample=false,month){
demo=sample;data=list.sort((a,b)=>a.d.localeCompare(b.d));unit=u
$('month').replaceChildren(...[...new Set(data.map(t=>t.d.slice(0,7)))].reverse().map(m=>new Option(m,m)))
if(month)$('month').value=month
$('entry').hidden=true
$('status').textContent='Session only · export to keep changes'
if(!sample)try{localStorage.setItem(key,JSON.stringify({data,unit}));$('status').textContent='Saved in this browser'}catch{}
$('mode').textContent=sample?'Sample data · monthly recap':'Monthly recap'
$('editor').hidden=true;render()
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ Replay month'}
function render(){
stop()
let m=$('month').value,a=data.filter(t=>t.d.startsWith(m)),date=new Date(m+'-01T12:00:00'),n=new Date(date.getFullYear(),date.getMonth()+1,0).getDate()
$('title').textContent=date.toLocaleString('en-US',{month:'long',year:'numeric'})
days=[...new Set(a.map(t=>+t.d.slice(-2)))]
let g=$('grid');g.innerHTML='Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(x=>'<small>'+x+'</small>').join('')+'<div></div>'.repeat((date.getDay()+6)%7)
for(let i=1;i<=n;i++){
let b=document.createElement('button'),tr=a.filter(t=>+t.d.slice(-2)==i),v=sum(tr)
b.disabled=!tr.length;b.className=cls(v);b.id='d'+i;b.title=fmt(v)+' '+unit
b.innerHTML='<span>'+i+'</span>'+(tr.length?(fmt(v).length>6?Intl.NumberFormat('en',{notation:'compact',signDisplay:'exceptZero',maximumSignificantDigits:2}).format(v/100):fmt(v)):'')
b.onclick=()=>{stop();show(i)};g.append(b)}
let total=sum(a),wins=a.filter(t=>t.v>0).length,seq=[0]
for(let d of days)seq.push(seq.at(-1)+sum(a.filter(t=>+t.d.slice(-2)==d)))
let lo=Math.min(...seq),hi=Math.max(...seq),y=v=>100-90*(v-lo)/(hi-lo||1),path=seq.map((v,i)=>i*620/days.length+','+y(v)).join(' L'),color=total>=0?'#68e1b4':'#ff9084'
$('chart').innerHTML='<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".3"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs><path d="M0 '+y(0)+'H620" stroke="#666" stroke-dasharray="4 5"/><path d="M'+path+' L620 110H0Z" fill="url(#fill)"/><path d="M'+path+'" fill="none" stroke="'+color+'" stroke-width="2.5"/>'