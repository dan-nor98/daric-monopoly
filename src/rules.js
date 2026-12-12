function shuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [list[i],list[j]]=[list[j],list[i]];
 }
 return list;
}
function start(players){
 game={players:shuffle(players.map((name,id)=>({name,id,cash:R.startingCash,pos:0,GOLD:0,SILVER:0,out:0}))),
 round:1,turn:0,phase:'ROLL',land:slots.map(()=>null),deck:[],prices:{GOLD:250,SILVER:50},die:0,log:[],message:'',traded:false,built:false};
 selected=6;
}
const current=()=>game.players[game.turn];
const owned=p=>slots.filter(t=>game.land[t.index]?.id===p.id);
const owner=i=>game.players.find(p=>p.id===game.land[i]?.id);
const level=i=>game.land[i]?.level||0;
const cost=t=>Math.floor(t.price*R.upgradeCostPercent/100);
function fee(t,l=level(t.index)){
 const p=owner(t.index);
 const complete=p&&slots.filter(s=>s.category===t.category).every(s=>owner(s.index)===p);
 const base=t.baseFee*(l+1);
 return base+(complete?Math.floor(base*R.categoryFeeBonusPercent/100):0);
}
function worth(p){
 return p.cash+p.GOLD*game.prices.GOLD+p.SILVER*game.prices.SILVER+owned(p).reduce((v,t)=>v+t.price+level(t.index)*cost(t),0);
}
function note(msg){
 game.message=msg;
 game.log.unshift('دور '+money(game.round)+' · '+msg);
}
function pay(p,n,recipient){
 for(const m of ['SILVER','GOLD']){
  if(p.cash>=n)break;
  const price=Math.floor(game.prices[m]*.8);
  const count=Math.min(p[m],Math.ceil((n-p.cash)/price));
  if(count){p[m]-=count;p.cash+=count*price;note(p.name+' · فروش اجباری '+money(count)+' واحد '+metals[m])}
 }
 for(const t of owned(p)){
  if(p.cash>=n)break;
  p.cash+=Math.floor((t.price+level(t.index)*cost(t))*.6);
  game.land[t.index]=null;
  note(p.name+' · فروش اجباری '+label(t.index));
 }
 const paid=Math.min(n,p.cash);
 p.cash-=paid;
 if(recipient)recipient.cash+=paid;
 note(p.name+' · پرداخت '+money(paid)+' داریک به '+(recipient?.name||'بانک'));
 if(paid<n){
  p.out=game.players.filter(q=>q.out).length+1;
  note(p.name+' از بازی خارج شد');
 }
}
function draw(p){
 if(!game.deck.length)game.deck=shuffle([...R.eventDeck]);
 const card=game.deck.pop();
 note(L[card.messageKey]);
 if(card.type==='GRANT')p.cash+=card.amount;
 if(card.type==='TAX')pay(p,card.amount);
 if(card.type==='PRICE'){
  const m=card.metal,range=R.metals[m];
  game.prices[m]=Math.max(range.min,Math.min(range.max,Math.floor(game.prices[m]*(100+card.deltaPercent)/100)));
 }
}
function land(n){
 const p=current();
 game.die=n;
 if(p.pos+n>=20){p.cash+=R.lapBonus;note(p.name+' · پاداش عبور از دروازه ۳۰۰ داریک')}
 p.pos=(p.pos+n)%20;selected=p.pos;
 const t=slots[p.pos],host=owner(p.pos);
 note(p.name+' · '+money(n)+' خانه تا '+label(p.pos));
 game.phase='MANAGE';
 if(t.price&&!host){
  if(p.cash>=t.price)game.phase='PURCHASE';
  else note('موجودی برای خرید '+label(p.pos)+' کافی نیست');
 }
 if(host&&host!==p)pay(p,fee(t),host);
 if(t.amount)pay(p,t.amount);
 if(t.type==='EVENT')draw(p);
 if(p.out)advance();
}
function purchase(buy){
 const p=current(),t=slots[p.pos];
 if(game.phase!=='PURCHASE'||owner(p.pos)||!t.price)return;
 if(buy){
  if(p.cash<t.price)return;
  p.cash-=t.price;game.land[p.pos]={id:p.id,level:0};
 }
 note(p.name+' · '+(buy?'خرید ':'رد خرید ')+label(p.pos));
 game.phase='MANAGE';
}
function upgrade(i){
 const p=current(),t=slots[i];
 if(game.phase!=='MANAGE'||game.built||owner(i)!==p||level(i)>=2||p.cash<cost(t))return;
 p.cash-=cost(t);game.land[i].level++;game.built=true;
 note(p.name+' · ارتقای '+label(i)+' به سطح '+money(level(i)));
}
function trade(m,amount){
 const p=current(),total=amount*game.prices[m];
 if(game.phase!=='MANAGE'||game.traded||!(m in metals)||!Number.isInteger(amount)||!amount||Math.abs(amount)>100||total>p.cash||-amount>p[m])return false;
 p[m]+=amount;p.cash-=total;game.traded=true;
 note(p.name+' · '+(amount>0?'خرید ':'فروش ')+money(Math.abs(amount))+' واحد '+metals[m]);return true;
}
function advance(){
 const alive=game.players.filter(p=>!p.out);
 let next=game.turn+1;
 while(next<game.players.length&&game.players[next].out)next++;
 const end=next===game.players.length;
 if(end){
  for(const t of slots){
   const p=owner(t.index);
   if(p&&t.roundIncome){
    const income=t.roundIncome*(level(t.index)+1);
    p.cash+=income;note(p.name+' · درآمد '+label(t.index)+'، '+money(income)+' داریک');
   }
  }
 }
 if(alive.length<=1||(end&&game.round===R.rounds)){game.phase='FINISHED';return}
 if(end){game.round++;next=game.players.indexOf(alive[0])}
 game.turn=next;game.phase='ROLL';game.built=false;game.traded=false;game.die=0;
 selected=current().pos;game.message='';
}
function ranking(){
 return [...game.players].sort((a,b)=>a.out||b.out?(!a.out?-1:!b.out?1:b.out-a.out):worth(b)-worth(a)||b.cash-a.cash);
}
