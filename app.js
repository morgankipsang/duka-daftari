const KEY='duka-v1',$=id=>document.getElementById(id);
let D={items:[],people:[],log:[]},tab='Sell',open=null;
try{D=JSON.parse(localStorage.getItem(KEY))||D}catch(e){}
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const ksh=n=>'KSh '+Number(n).toLocaleString('en-KE');
const say=(t,bad)=>{$('msg').textContent=t;$('msg').className=bad?'red':''};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){say('Could not save on this device. Copy a backup now.',1)}};
const owes=id=>D.log.filter(x=>x.who===id).reduce((a,x)=>a+(x.type==='credit'?x.amt:x.type==='repay'?-x.amt:0),0);
const opts=(a,f)=>a.map(x=>`<option value="${x.id}">${esc(f(x))}</option>`).join('');
const inp=(n,l,t='text',x='required')=>`<input name="${n}" type="${t}" placeholder="${l}" aria-label="${l}" ${t==='number'?'min="0" step="1" inputmode="numeric"':''} ${x}>`;
const form=(id,body,btn)=>`<form data-f="${id}">${body}<button class="p">${btn}</button></form>`;
const views={
Sell:()=>D.items.length?form('sell',`<select name="item" aria-label="Item">${opts(D.items,i=>`${i.name}, ${ksh(i.price)} (${i.qty} left)`)}</select>${inp('n','Quantity','number')}<select name="how" aria-label="Payment"><option value="cash">Cash</option><option value="mpesa">M-Pesa</option><option value="credit">Credit (deni)</option></select><select name="who" aria-label="Customer"><option value="">Customer (needed for credit)</option>${opts(D.people,p=>p.name)}</select>${inp('ref','M-Pesa code (optional)','text','')}`,'Record sale')+'<h2>Recent activity</h2>'+(D.log.slice(-8).reverse().map(x=>`<div class="row"><span>${esc(x.text)}<small>${new Date(x.at).toLocaleString('en-KE')}</small></span><b>${ksh(x.amt)}</b></div>`).join('')||'<small>No sales yet.</small>'):'<p>Add your first item under Stock.</p>',
Stock:()=>D.items.map(i=>`<div class="row"><span>${esc(i.name)}<small>${ksh(i.price)}</small></span><span class="${i.qty<=i.low?'red':''}">${i.qty} left${i.qty<=i.low?', restock':''}</span></div>`).join('')+'<h2>Add item</h2>'+form('item',inp('name','Item name')+inp('price','Selling price (KSh)','number')+inp('qty','Quantity in stock','number')+inp('low','Warn me when stock reaches','number'),'Add item')+(D.items.length?'<h2>Restock</h2>'+form('stock',`<select name="item" aria-label="Item">${opts(D.items,i=>i.name)}</select>`+inp('n','Quantity received','number'),'Add stock'):''),
Credit:()=>D.people.map(p=>{const b=owes(p.id);return `<div class="row"><span>${esc(p.name)}<small>${esc(p.phone)}, limit ${ksh(p.limit)}</small></span><button data-open="${p.id}" class="${b?'red':''}">${ksh(b)}</button></div>`+(open===p.id&&b?form('repay',`<input type="hidden" name="who" value="${p.id}">`+inp('amt','Amount paid (KSh)','number')+inp('ref','M-Pesa code (blank if cash)','text','')+`<small>Reminder to copy and send:</small><textarea readonly rows="3">Habari ${esc(p.name)}, your balance at our shop is ${ksh(b)}. Please pay when you can. Asante.</textarea>`,'Record repayment'):'')}).join('')+'<h2>Add customer</h2>'+form('person',inp('name','Name')+inp('phone','Phone number','tel')+inp('limit','Credit limit (KSh)','number'),'Add customer'),
Backup:()=>'<p><small>Records stay on this device only. Copy this text somewhere safe.</small></p><textarea readonly rows="6" aria-label="Backup">'+esc(JSON.stringify(D))+'</textarea><h2>Restore</h2>'+form('restore','<textarea name="data" rows="4" required aria-label="Backup to restore" placeholder="Paste a backup. It replaces current records."></textarea>','Replace records')
};
function draw(){
const today=new Date().toDateString(),t=D.log.filter(x=>new Date(x.at).toDateString()===today),s=k=>t.filter(x=>k.includes(x.type)).reduce((a,x)=>a+x.amt,0);
$('sum').textContent=`Today: ${ksh(s(['cash','mpesa','credit']))} sold, ${ksh(s(['cash','mpesa','repay']))} received. Owed to you: ${ksh(D.people.reduce((a,p)=>a+owes(p.id),0))}.`;
$('nav').innerHTML=Object.keys(views).map(k=>`<button data-tab="${k}" class="${k===tab?'on':''}">${k}</button>`).join('');
$('view').innerHTML=views[tab]();
}
document.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;say('');draw()}if(b.dataset.open){open=b.dataset.open;draw()}};
document.onsubmit=e=>{
e.preventDefault();
const k=e.target.dataset.f,v=Object.fromEntries(new FormData(e.target)),id=Date.now().toString(36),item=D.items.find(i=>i.id===v.item);
const add=(type,amt,text,who)=>D.log.push({type,amt,text,who,at:Date.now()});
if(k==='item')D.items.push({id,name:v.name,price:+v.price,qty:+v.qty,low:+v.low});
if(k==='person')D.people.push({id,name:v.name,phone:v.phone,limit:+v.limit});
if(k==='stock')item.qty+=+v.n;
if(k==='sell'){
const n=+v.n,amt=n*item.price,p=D.people.find(x=>x.id===v.who);
if(n<1||n>item.qty)return say(`Enter 1 to ${item.qty}.`,1);
if(v.how==='credit'){if(!p)return say('Choose a customer for credit.',1);if(owes(p.id)+amt>p.limit)return say(`This would pass ${p.name}’s credit limit.`,1)}
item.qty-=n;add(v.how,amt,`${n} × ${item.name}, ${v.how}${p?', '+p.name:''} ${v.ref}`,p&&p.id);
}
if(k==='repay'){
const amt=+v.amt;if(amt<1||amt>owes(v.who))return say(`Enter 1 to ${owes(v.who)}.`,1);
add('repay',amt,`Repayment, ${D.people.find(x=>x.id===v.who).name} ${v.ref}`,v.who);open=null;
}
if(k==='restore'){try{const r=JSON.parse(v.data);if(![r.items,r.people,r.log].every(Array.isArray))throw 0;D=r}catch(x){return say('That is not a valid backup.',1)}}
say('Saved.');save();draw();
};
draw();

if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
