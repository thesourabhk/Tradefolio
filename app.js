
const $=id=>document.getElementById(id),fmt=n=>(n>0?'+':'')+(n/100).toLocaleString('en-US',{maximumFractionDigits:2}),cls=n=>n>0?'pos':n<0?'neg':'',sum=a=>a.reduce((s,t)=>s+t.v,0)
let data,unit,timer,days,index
async function readFile(file){
let bytes=new Uint8Array(await file.arrayBuffer()),bom=bytes[0]===255&&bytes[1]==254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':bytes[0]===239&&bytes[1]===187&&bytes[2]===191?'utf-8':''
if(!bom){
let sample=bytes.slice(0,512),even=0,odd=0
for(let i=0;i<sample.length;i++)if(sample[i]===0){if(i%2)odd++;else even++}
bom=odd>even*2?'utf-16le':even>odd*2?'utf-16be':'utf-8'}
return new TextDecoder(bom).decode(bytes)
}
function parseHtmlReport(raw){
let doc=new DOMParser().parseFromString(raw,'text/html'),tables=[...doc.querySelectorAll('table')]
for(let table of tables){
let rows=[...table.rows],header=rows.find(r=>[...r.cells].some(c=>/^commission$/i.test(c.textContent.trim())))
if(!header)continue
let trades=[],start=rows.indexOf(header)+1
for(let r of rows.slice(start)){
let cells=[...r.cells],date=cells[0]?.textContent.trim(),symbol=cells[2]?.textContent.trim(),profit=cells.at(-1)?.textContent.trim()
if(!/^\d{4}\.\d{2}\.\d{2}/.test(date)||!symbol||!profit)continue
let value=Number(profit.replace(/\u00a0|[,\s]/g,''))
if(!Number.isFinite(value))continue
trades.push(date.slice(0,10).replace(/\./g,'-')+','+symbol+','+value)}
if(trades.length){
let account=doc.body.textContent.match(/Account:\s*[\s\S]*?\((USD|INR|EUR|GBP)\b/i)
return{csv:trades.join('\n'),unit:account?account[1].toUpperCase():$('unit').value}}
}
throw Error('No closed trades found. Use an MT5 HTML trade history report.')
}
function loadData(raw,u,sample=false){
let list=[]
raw.trim().split(/\r?\n/).forEach((line,i)=>{
if(!line.trim())return
let [d,s,v,...extra]=line.split(/[,\t;]/).map(x=>x.trim().replace(/^"|"$/g,'').trim())
if(!i&&/^date$/i.test(d))return
if(extra.length||!/^\d{4}-\d\d-\d\d$/.test(d)||!isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!=d||!s||!/^[-+]?\d+(\.\d{1,2})?$/.test(v)||!Number.isSafeInteger(Math.round(v*100)))throw Error('Check row '+(i+1)+'. Use YYYY-MM-DD, symbol and a number with up to two decimal places.')
list.push({d,s,v:Math.round(v*100)})})
if(!list.length)throw Error('Add at least one trade.')
data=list.sort((a,b)=>a.d.localeCompare(b.d));unit=u
$('month').replaceChildren(...[...new Set(data.map(t=>t.d.slice(0,7)))].reverse().map(m=>new Option(m,m)))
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
$('net').textContent='Cumulative net P&L · '+unit
$('total').textContent=fmt(total);$('total').className=cls(total)
$('stats').innerHTML=[['Trades',a.length],['Win rate',(100*wins/a.length).toFixed(1)+'%'],['Best trade',fmt(Math.max(...a.map(t=>t.v)))],['Worst trade',fmt(Math.min(...a.map(t=>t.v)))]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')
function show(i){
document.querySelector('.active')?.classList.remove('active');$('d'+i).classList.add('active')
let t=a.filter(r=>+r.d.slice(-2)==i),box=$('detail')
box.innerHTML='<small>'+m+'-'+String(i).padStart(2,'0')+' · '+t.length+' trades</small><p>Day net <span class="'+cls(sum(t))+'">'+fmt(sum(t))+' '+unit+'</span> &nbsp; · &nbsp; Month to date '+fmt(seq[days.indexOf(i)+1])+'</p>'
for(let r of t){let row=document.createElement('div');row.textContent=r.s;let val=document.createElement('span');val.className=cls(r.v);val.textContent=fmt(r.v);row.append(val);box.append(row)}}
show(days.at(-1))
$('play').onclick=()=>{if(timer)return stop();index=0;show(days[0]);$('play').textContent='Ⅱ Pause';timer=setInterval(()=>{if(++index>=days.length)return stop();show(days[index])},1600)}
}
$('month').onchange=render
$('edit').onclick=()=>{$('editor').hidden=!$('editor').hidden;stop()}
$('file').onchange=async e=>{if(e.target.files.length){try{$('err').textContent='';$('rows').value=await readFile(e.target.files[0])}catch(error){$('err').textContent=error.message||'Could not read this file.'}}}
function generateReport(){
try{
$('err').textContent=''
let raw=$('rows').value,html=/^\s*(?:<\?xml[^>]*>)?\s*(?:<!doctype\s+html|<html)\b/i.test(raw)
if(html){let report=parseHtmlReport(raw);loadData(report.csv,report.unit)}
else loadData(raw,$('unit').value)
}catch(e){$('err').textContent=e.message}}
$('generate').onclick=generateReport
loadData('2026-12-01,XAUUSD,72\n2026-12-01,XAUUSD,116.30\n'+[145,-166.8,-61.1,-116.3,190,87,-45,120,198,-78,0,142,-65,93,170].map((v,i)=>'2026-12-'+String([2,4,7,8,9,10,11,14,15,16,17,18,21,22,23][i]).padStart(2,'0')+',XAUUSD,'+v).join('\n'),'USD',true)
