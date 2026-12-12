const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
const button=(s,fn,style='btn')=>'<button class="'+style+'" onclick="'+fn+'">'+s+'</button>';
const amount=n=>money(n)+' داریک';
function info(i){
 const t=slots[i],h=owner(i);
 if(!t.price)return '<p>'+({START:'پاداش عبور از دروازه ۳۰۰ داریک است.',MARKET:'در مرحلهٔ مدیریت می‌توانید طلا و نقره معامله کنید.',TAX:'پرداخت '+amount(t.amount||0)+' به بانک',REST:'در باغ استراحت کنید.',EVENT:'یک کارت از دستهٔ رویدادهای بازار اجرا می‌شود.'})[t.type]+'</p>';
 let s=row('مالک',h?h.name:'آزاد')+row('قیمت',money(t.price))+row('سطح بنا',money(level(i)))+row('اجاره',money(fee(t)));
 if(t.roundIncome)s+=row('درآمد هر دور',money(t.roundIncome*(level(i)+1)));
 if(level(i)<2)s+=row('هزینهٔ ارتقا',money(cost(t)))+row('اجارهٔ بعدی',money(fee(t,level(i)+1)));
 return s;
}
function actions(i){
 if(game.phase==='PURCHASE'&&current().pos===i)return button('خرید با '+amount(slots[i].price),'decide(true)')+button('رد کردن','decide(false)','btn gold');
 if(owner(i)===current()&&game.phase==='MANAGE'&&!game.built&&level(i)<2)return current().cash>=cost(slots[i])?button('ارتقای بنا','build('+i+')'):'موجودی کافی نیست';
 return '';
}
function modal(title,html){
 $('h2').textContent=title;body.innerHTML=html;if(!D.open)D.showModal();D.scrollTop=0;
}
function deed(i){
 if(busy)return;
 selected=i;render();
 modal(label(i),'<img src="'+paintings[i]+'" alt="">'+info(i)+actions(i));
}
function player(p){
 return '<button class="player '+(p===current()?'active':'')+'" style="--seat:'+colors[p.id]+'" onclick="holdings('+p.id+')"><img alt="" src="'+mini[20+p.id]+'"><span><strong>'+p.name+'</strong>'+(p.out?'حذف شد':money(p.cash))+'</span></button>';
}
function propertyList(p){
 return owned(p).map(t=>button(label(t.index)+' · سطح '+money(level(t.index)),'deed('+t.index+')','plain')).join('')||'<p>هنوز ملکی ندارید.</p>';
}
function render(){
 const p=current(),phase=game.phase;
 board();
 $('#cash').innerHTML='<div><span>داریک</span><b>'+money(p.cash)+'</b></div><i class="coin"></i>';
 $('#status').innerHTML='<span>'+(phase==='FINISHED'?'پایان بازی':'نوبت '+p.name)+'</span><small>دور '+money(game.round)+' از ۱۲</small>';
 $('#left').innerHTML='<div class="label">'+faShort[selected]+'</div><img class="hero" alt="" src="'+paintings[selected]+'">'+info(selected)+button('سند ملک','deed(selected)')+'<div class="foot">دور '+money(game.round)+' از ۱۲</div>';
 const ordered=[p,...game.players.filter(q=>q!==p)];
 $('#right').innerHTML='<div class="card players">'+ordered.map(player).join('')+'</div><div class="card second"><div class="label">دفتر املاک</div>'+owned(p).slice(0,3).map(t=>button(label(t.index),'deed('+t.index+')','plain')).join('')+row('ارزش کل دارایی',money(worth(p)))+'</div>';
 $('#main').textContent=({ROLL:'تاس بریز',PURCHASE:'خرید یا رد',MANAGE:'پایان نوبت',FINISHED:'نتیجهٔ بازی'})[phase];
 $('#die').textContent=String.fromCodePoint(9855+(game.die||5));
 $('#notice').textContent=game.message;
 $('#primary').textContent=$('#main').textContent;
 $('#summary').textContent=p.name+' · '+amount(p.cash)+' · دور '+money(game.round)+' از ۱۲'+(game.message?' — '+game.message:'');
}
function save(){
 try{localStorage.setItem(storage,JSON.stringify(game))}catch{game.message+=' · ذخیره در این مرورگر در دسترس نیست'}
}
function refresh(){
 D.close();save();render();
 if(game.phase==='FINISHED')results();
}
function decide(buy){purchase(buy);refresh()}
function build(i){upgrade(i);refresh()}
function next(){
 if(busy)return;
 if(game.phase==='FINISHED')return results();
 if(game.phase==='PURCHASE')return deed(current().pos);
 if(game.phase==='MANAGE'){advance();refresh();return}
 busy=true;
 const n=1+Math.floor(Math.random()*6);
 $('#die').classList.add('rolling');
 const mover=current(),origin=mover.pos;
 land(n);save();
 $('#die').textContent=String.fromCodePoint(9855+n);
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function move(step){
  if(!reduced&&step<n){
   board(mover.id,(origin+step)%20);
   setTimeout(()=>move(step+1),125);
   return;
  }
  busy=false;
  $('#die').classList.remove('rolling');
  render();
  if(game.phase==='PURCHASE')deed(current().pos);
  else if(game.phase==='FINISHED')results();
 }
 setTimeout(()=>move(1),reduced?0:280);
}
function holdings(id=current().id){
 const p=game.players.find(p=>p.id===id);
 modal('دارایی‌های '+p.name,row('موجودی',amount(p.cash))+row('طلا',money(p.GOLD)+' واحد')+row('نقره',money(p.SILVER)+' واحد')+propertyList(p)+row('ارزش کل',amount(worth(p))));
}
function building(){
 const p=current();
 let s=propertyList(p);
 if(game.phase!=='MANAGE')s='<p>بعد از تاس و تصمیم خرید، یک بنا را می‌توانید ارتقا بدهید.</p>'+s;
 else if(game.built)s='<p>ارتقای این نوبت انجام شد.</p>'+s;
 else s='<p>برای بررسی هزینه و ارتقا، ملک را انتخاب کنید.</p>'+s;
 modal('ساخت‌وساز',s);
}
function exchange(){
 const p=current();
 let s=row('هر واحد طلا',amount(game.prices.GOLD))+row('هر واحد نقره',amount(game.prices.SILVER))+row('موجودی',amount(p.cash));
 if(game.phase!=='MANAGE'||game.traded)return modal('بازار فلزات',s+'<p>'+(game.traded?'معاملهٔ این نوبت انجام شده است.':'معامله بعد از تاس و تصمیم خرید فعال می‌شود.')+'</p>');
 modal('بازار فلزات',s+'<select aria-label="فلز" id="metal"><option value="GOLD">طلا</option><option value="SILVER">نقره</option></select><select id="side" aria-label="نوع معامله"><option value="1">خرید</option><option value="-1">فروش</option></select><input id="units" aria-label="تعداد واحد" value="1" inputmode="numeric"><div id="preview"></div>'+button('تأیید معامله','submitTrade()'));
 for(const el of body.querySelectorAll('select,input'))el.oninput=quote;
 quote();
}
function quote(){
 const p=current(),m=$('#metal').value;
 const n=Number($('#units').value.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));
 const q=n*Number($('#side').value),v=q*game.prices[m];
 const ok=Number.isInteger(n)&&n>=1&&n<=100&&v<=p.cash&&p[m]+q>=0;
 $('#preview').innerHTML=row('دارایی فعلی',money(p[m])+' واحد')+(ok?row('مبلغ',amount(Math.abs(v)))+row('مانده پس از معامله',amount(p.cash-v)):'تعداد باید بین ۱ تا ۱۰۰ و در حد موجودی باشد.');
 body.querySelector('button').disabled=!ok;
 return ok?[m,q]:null;
}
function submitTrade(){const order=quote();if(order&&trade(...order))refresh()}
function historyView(){modal('تاریخچهٔ بازی',game.log.map(s=>'<p>'+s+'</p>').join('')||'بازی تازه شروع شده است.')}
function results(){
 modal('نتیجهٔ بازی',ranking().map((p,i)=>row(money(i+1)+' · '+p.name,p.out?'حذف شد':amount(worth(p)))).join('')+button('بازی تازه','setup()'));
}
function setup(){
 modal('بازی تازه','<p>تعداد بازیکنان روی همین دستگاه را انتخاب کنید. شروع بازی تازه جایگزین بازی فعلی می‌شود.</p><select id="count" aria-label="تعداد بازیکنان">'+[2,3,4].map(n=>'<option value="'+n+'" '+(n===game.players.length?'selected':'')+'>'+money(n)+' نفر</option>').join('')+'</select><div id="names"></div>'+button('شروع بازی','restart()'));
 $('#count').onchange=()=>{
 $('#names').innerHTML=names.slice(0,Number($('#count').value)).map((n,i)=>'<input maxlength="12" value="'+n+'" aria-label="نام بازیکن '+money(i+1)+'">').join('');
 };$('#count').onchange();
}
function restart(){
 const values=[...body.querySelectorAll('input')].map((el,i)=>el.value.replace(/[^\p{L}\p{M}\p{N} ‌]/gu,'').trim()||names[i]);
 if(new Set(values).size!==values.length){$('h2').textContent='نام‌ها باید متفاوت باشند';return}
 start(values);refresh();
}
function help(){
 modal('راهنمای داریک','<p>بازی محلی است. به نوبت دستگاه را به بازیکنی بدهید که نامش بالای صفحه است. هر نفر با ۵٬۰۰۰ داریک مجازی شروع می‌کند.</p><p>تاس بریزید. اگر ملک آزاد باشد می‌توانید آن را بخرید. اجاره، مالیات و کارت رویداد خودکار اعمال می‌شوند. در هر نوبت بعد از حرکت، یک معامله و یک ارتقا اختیاری است. سپس «پایان نوبت» را بزنید.</p><p>مالکیت سه ملک هم‌گروه، اجاره را ۲۰٪ افزایش می‌دهد. معادن پایان هر دور درآمد دارند. در صورت بدهی، نقره و طلا و سپس املاک به‌طور خودکار فروخته می‌شوند.</p><p>پس از ۱۲ دور بیشترین ارزش دارایی برنده است. از تنظیمات می‌توانید تعداد و نام بازیکنان را تغییر دهید و بازی تازه‌ای شروع کنید.</p>'+button('فهرست خانه‌ها','allTiles()'));
}
function allTiles(){modal('خانه‌های بازار',slots.map(t=>button(label(t.index)+(t.price?' · '+amount(t.price):''),'deed('+t.index+')','plain')).join(''))}
$('#close').onclick=()=>D.close();
$('#status').onclick=historyView;$('#cash').onclick=()=>holdings();
$('#board').addEventListener('click',e=>{const el=e.target.closest('[data-id]');if(el)deed(Number(el.dataset.id))});
$('#board').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.target.dispatchEvent(new Event('click',{bubbles:true}))}});
document.addEventListener('click',e=>{if(busy){e.stopPropagation();e.preventDefault()}},true);
try{game=JSON.parse(localStorage.getItem(storage))}catch{}
if(!game){start(names);save()}
selected=game.phase==='PURCHASE'?current().pos:6;
render();
if(game.phase==='PURCHASE')deed(current().pos);
