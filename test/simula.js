const E=require('../engine.js');
let games=0,hands=0,stats={scope:0,buone:0,tav:0,capotto:0,monte:0};
for(const mode of [1,2])for(let g=0;g<300;g++){
  const st=E.newGame({mode,mattaSuit:g%3?'C':null});
  let guard=0;
  while(st.phase!=='gameOver'&&guard++<200){
    st.events.forEach(e=>{if(e.type==='buona')stats.buone++;if(e.type==='tavola')stats.tav++;if(e.type==='monte')stats.monte++;});
    while(st.phase==='play'){
      const s=st.hand.turn;const m=E.chooseMove(st,s);
      const c=st.hand.hands[s].find(x=>x.id===m.cardId);
      const opts=E.options(st,c);
      const mv=E.play(st,s,m.cardId,m.opt);
      if(mv.scopa)stats.scope++;
    }
    const h=st.hand;const tot=h.piles[0].length+h.piles[1].length+h.table.length;
    if(tot!==40) throw new Error('carte '+tot);
    hands++;
    if(st.phase==='handEnd')E.startHand(st);
  }
  if(st.capotto)stats.capotto++;
  if(st.phase!=='gameOver')throw new Error('non finita');
  games++;
}
console.log({games,hands,handsPerGame:(hands/games).toFixed(1),...stats});
// unit checks
const st={mattaSuit:'C'};
console.log(E.buona(st,[{s:'F',v:1},{s:'P',v:1},{s:'C',v:7}]), E.buona(st,[{s:'F',v:2},{s:'P',v:3},{s:'C',v:7}]), E.buona(st,[{s:'F',v:2},{s:'P',v:3},{s:'Q',v:7}]));
console.log(E.initialTable(st,[{s:'F',v:10},{s:'P',v:10},{s:'C',v:7},{s:'Q',v:2}]));
