const $=q=>document.querySelector(q);
const D=$('dialog'), body=$('section');
const slots=R.tiles, money=n=>n.toLocaleString('fa-IR'), label=i=>L['tile.'+i];
const colors=['#01985c','#2268c4','#d03261','#ad65ce'];
const names=['آناهیتا','داریوش','آرتمیس','شاپور'];
const metals={GOLD:'طلا',SILVER:'نقره'};
const storage='daric-local-1';
let game,selected=6,busy=false;
