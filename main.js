(() => {
  const root = document.getElementById('app');

  const W=4, H=4; // 16 cards
  let cards, flipped, matched, moves, startTime, timerId, locked;

  function shuffle(a){
    for (let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }

  function reset(){
    const pairs = (W*H)/2;
    const vals = [];
    for (let i=1;i<=pairs;i++){ vals.push(i,i); }
    shuffle(vals);
    cards = vals.map(v=>({v, open:false, done:false}));
    flipped=[];
    matched=0;
    moves=0;
    locked=false;
    startTime=Date.now();
    if (timerId) clearInterval(timerId);
    timerId=setInterval(render, 250);
    render();
  }

  function timeSec(){ return Math.floor((Date.now()-startTime)/1000); }

  function click(i){
    if (locked) return;
    const c=cards[i];
    if (c.open||c.done) return;
    c.open=true;
    flipped.push(i);
    if (flipped.length===2){
      moves++;
      const [a,b]=flipped;
      if (cards[a].v===cards[b].v){
        cards[a].done=cards[b].done=true;
        flipped=[];
        matched+=2;
        if (matched===cards.length){
          locked=true;
          setTimeout(()=>{ locked=false; render(); }, 100);
        }
      } else {
        locked=true;
        setTimeout(()=>{
          cards[a].open=false;
          cards[b].open=false;
          flipped=[];
          locked=false;
          render();
        }, 650);
      }
    }
    render();
  }

  function render(){
    const sec=timeSec();
    const clear = matched===cards.length;
    root.innerHTML = `
      <div class="card">
        <div class="row" style="justify-content:space-between">
          <div class="kpi">
            <span>Time: <b style="color:var(--text)">${sec}s</b></span>
            <span>Moves: <b style="color:var(--text)">${moves}</b></span>
            <span>Matched: <b style="color:var(--text)">${matched}/${cards.length}</b></span>
            <span>Status: <b style="color:${clear?'var(--good)':'var(--accent)'}">${clear?'CLEAR':'PLAY'}</b></span>
          </div>
          <button id="btnReset">Restart</button>
        </div>
        <hr/>
        <div style="display:grid; grid-template-columns: repeat(${W}, 1fr); gap:10px;">
          ${cards.map((c,i)=>`
            <button data-i="${i}" style="
              height:110px;
              border-radius:14px;
              border:1px solid rgba(255,255,255,.14);
              background:${c.done?'rgba(99,255,155,.12)': c.open?'rgba(255,255,255,.08)':'rgba(255,255,255,.04)'};
              font-size:28px;
              cursor:pointer;
            ">${c.open||c.done ? c.v : '？'}</button>
          `).join('')}
        </div>
        <p class="note" style="text-align:center; margin-top:10px;">クリックでめくる（ペアを全部当てたらクリア）</p>
      </div>
    `;
    document.getElementById('btnReset').onclick = reset;
    root.querySelectorAll('button[data-i]').forEach(b=>{
      b.onclick=()=>click(parseInt(b.dataset.i,10));
    });
  }

  reset();
})();
