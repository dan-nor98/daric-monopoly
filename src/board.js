const faShort=['دروازه','طلای کوه','فلزات','نقره','عوارض','پالایش','کاروان‌سرا','ضرابخانه','رویداد','بازارچه','باغ','زرگری','ابریشم','خزانه','رویداد','مالیات','مبادله','بانک','رویداد','طلای دشت'];
const groupColor={mining:'#057458',commerce:'#b92f4b',craft:'#c58317',finance:'#634192',EVENT:'#be8021',TAX:'#4366ab'};
// Each pair joins an outer vertex to its matching inner vertex in the painted plate.
const edges=[
 [579,576,522,479],[527,621,465,527],[463,621,431,527],[399,621,397,527],[335,621,362,527],
 [271,621,326,527],[217,574,272,482],[161,525,218,436],[161,385,218,372],
 [161,249,218,306],[213,214,264,275],[264,181,309,245],[315,148,354,215],
 [367,114,399,184],[431,114,400,184],[483,148,444,215],[535,181,488,245],
 [587,214,531,276],[638,249,575,307],[638,385,575,372],[638,525,575,436]
];
const vertices=edges.filter((_,i)=>i!==13);
vertices[2]=[463,621,437,527];
vertices[4]=[335,621,357,527];
const pos=vertices.map((a,i)=>{
 const b=vertices[(i+1)%20];
 const outer=[[a[0],a[1]],[b[0],b[1]]];
 if(i===12)outer.splice(1,0,[367,114],[400,136]);
 const points=[...outer,[b[2],b[3]],[a[2],a[3]]];
 const band=[...outer,...outer.slice().reverse().map(([x,y],k)=>{
  const v=k===0?b:a;
  return [x+(v[2]-x)*.125,y+(v[3]-y)*.125];
 })];
 return {points:points.join(' '),band:band.join(' '),x:(a[0]+a[2]+b[0]+b[2])/4,y:(a[1]+a[3]+b[1]+b[3])/4};
});
function board(movingId=-1,position=-1){
 let svg='<defs><linearGradient id="ivory" x2=".28" y2="1"><stop stop-color="#fff5d5"/><stop offset=".6" stop-color="#ffedbd"/><stop offset="1" stop-color="#ffe2a3"/></linearGradient></defs>';
 slots.forEach((t,i)=>{
  const {x,y,points,band}=pos[i],host=owner(i);
  const price=t.price||-t.amount||0;
  const narrow=[1,2,3,4].includes(i);
  const tall=[7,8,17,18].includes(i);
  const w=tall?48:narrow?37:46;
  const h=tall?46:narrow?38:33;
  const off=tall?-3:narrow?5:3;
  const name=faShort[i],size=Math.min(narrow?10:12,54/Math.max(4,name.length)*1.44);
  svg+='<g class="space" role="button" tabindex="0" data-id="'+i+'" aria-label="'+label(i)+'"><polygon class="face" points="'+points+'" fill="'+(selected===i?'#ddffdc':'url(#ivory)')+'" stroke="#745426" stroke-width="1.4"/>';
  if(i!==12)svg+='<polygon points="'+band+'" fill="'+(groupColor[t.category||t.type]||'#007653')+'" stroke="#795422" stroke-width=".7"/>';
  svg+='<g transform="translate('+x+' '+y+')" text-anchor="middle" pointer-events="none"><text y="'+(off-h/2-2)+'" font-size="'+size+'">'+name+'</text><image href="'+mini[i]+'" x="'+(-w/2)+'" y="'+(off-h/2)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/>';
  if(price)svg+='<text x="4" y="'+(off+h/2+10)+'" font-size="10">'+money(price)+'</text><circle cx="-14" cy="'+(off+h/2+6)+'" r="3.6" fill="#efb627" stroke="#a16614"/>';
  if(host)svg+='<circle cx="16" cy="3" r="9" fill="'+colors[host.id]+'" stroke="#ffdc74" stroke-width="1.5"/><text x="16" y="7" style="fill:white" font-size="10">'+money(level(i))+'</text>';
  svg+='</g></g>';
 });
 slots.forEach((_,i)=>{
  const on=game.players.filter(p=>(!p.out||p.id===movingId)&&(p.id===movingId?position:p.pos)===i);
  on.sort((p,q)=>Number(p===current())-Number(q===current()));
  on.forEach((p,k)=>{
   const {x,y}=pos[i],dx=(k-(on.length-1)/2)*21;
   const size=on.length>1?59:84;
   svg+='<image pointer-events="none" href="'+mini[p.id+20]+'" x="'+(x+dx-size/2)+'" y="'+(y-size+6)+'" width="'+size+'" height="'+size+'"/>';
  });
 });
 $('#board').innerHTML=svg;
}
