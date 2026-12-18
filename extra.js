// Miniature per il CRT, griglia 18 × 14.
function programma(ctx,lei,canale,t){
  ctx.save();
  ctx.translate(79,167);
  ctx.beginPath();ctx.rect(0,0,18,14);ctx.clip();
  const b=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(R(x),R(y),w,h)};
  const p=(x,y,c)=>b(x,y,1,1,c);
  const oro='#ffbe50',bianco='#fff5cf',nero='#151330';
  if(lei){
    b(0,0,18,14,'#29195a');b(0,6,18,4,'#814786');b(0,10,18,4,'#314496');
    for(let i=0;i<7;i++)b((i*7+R(t*3))%18,10+i%4,2,1,'#a479ca');
    if(canale===1){
      // Lanterne sul lago, con i riflessi sull'acqua.
      for(let i=0;i<8;i++){
        const x=(i*7+1)%18,y=10-(i*5+t*(1+i%3*.4))%13;
        b(x,y,2,3,'#fb7351');b(x,y+1,2,1,bianco);
        p(x,11+i%3,oro);
      }
      const x=5+2*sin(t);
      b(x,10,8,1,nero);b(x+1,11,6,1,nero);
      b(x+2,8,2,2,nero);b(x+5,8,2,2,oro);
    }else if(canale===2){

      // Un orsetto saluta la luna. Il muso resta leggibile anche sul CRT.
      ctx.translate(18,0);ctx.scale(-1,1);
      b(0,0,18,14,'#121643');b(0,9,18,5,'#392c71');
      for(const [x,y] of [[1,3],[6,1],[9,4],[12,10],[16,12]])
        p(x,y,sin(3*t+x)>0?bianco:'#928fda');
      const moon=R(.55*sin(t*2))+1;
      b(11,moon+1,6,6,bianco);b(12,moon,4,8,bianco);b(10,moon+2,8,4,bianco);
      for(const x of [12,15])b(x,moon+2,1,t%3<.15?1:2,nero);
      p(11,moon+4,'#ffb194');p(16,moon+4,'#ffb194');
      p(12,moon+4,nero);p(15,moon+4,nero);b(13,moon+5,2,1,nero);
      const blue='#288afa',sky='#78eaff',paw=8+R(sin(5*t));
      b(2,11,6,3,blue);b(3,12,4,2,sky);
      b(7,10,2,2,blue);b(8,paw,2,12-paw,blue);b(8,paw,2,1,sky);
      for(const x of [1,6]){b(x,4,3,3,blue);p(x+1,5,sky)}
      b(1,6,8,5,blue);b(2,5,6,7,blue);b(2,6,6,1,sky);
      p(3,7,nero);p(7,7,nero);b(4,8,4,3,sky);b(5,8,2,1,nero);p(5,10,nero);
    }
    /* --- COPIA E DECOMMENTA PER AGGIUNGERE UN CANALE TV (lei.html) ---
    else if(canale===3){ // 3 = CH 04, 4 = CH 05, ecc. (stesso indice in `names` di controlli.js)
      // Schermo TV 18x14 px. Usa b(x, y, w, h, '#colore') per rettangoli e p(x, y, '#colore') per pixel.
      // `t` è il tempo in secondi (utile per animazioni con sin(t)).
      b(0,0,18,14,'#29195a'); // sfondo
      b(6+R(3*sin(t*2)),5,6,4,oro); // elemento animato di esempio
    }
    ------------------------------------------------------------------ */
  }else{
    if(canale===1){
      // Una creatura elettrica salta dall'erba durante una tempesta.
      b(0,0,18,14,'#3570ba');b(0,8,18,6,'#408457');
      for(let i=0;i<6;i++)b((i*7-R(t*6)%18+18)%18,9+i%4,3,1,'#b4df5e');
      const y=6-4*Math.abs(sin(t*3));
      b(5,11,8,1,nero);
      b(6,y,6,5,oro);b(5,y+1,8,3,'#ffec53');
      b(7,y-2,1,3,oro);b(10,y-2,1,3,oro);
      p(7,y-2,nero);p(10,y-2,nero);
      p(7,y+2,nero);p(10,y+2,nero);b(8,y+3,2,1,'#eb504d');
      if(y<3)for(let i=0;i<10;i++)for(const d of [-1,1])b(8+d*(6+i%3),i,2,1,bianco);
    }else if(canale===2){
      const u=t%2;
      b(0,0,18,14,'#123779');b(0,9,18,5,'#269583');
      for(let i=0;i<4;i++)b(i*5,1,3,1,'#69dfff');
      b(8,3,10,1,bianco);b(8,4,1,6,bianco);b(17,4,1,6,bianco);
      for(let i=10;i<17;i+=2)b(i,4,1,5,'#4276a7');
      b(2,4,2,2,nero);b(1,6,3,4,'#37aaff');b(1,10,1,3,nero);
      b(3,10,3,1,nero);b(5,9,2,1,bianco);
      const f=ease(u,.3,.85),x=6+8*f,y=9-4*f-2*sin(f*PI);
      b(x-4,y+1,5,1,'#61deff');b(x,y,3,3,bianco);p(x+1,y+1,nero);
      if(u>.84)for(let i=0;i<10;i++)p(x+1+sin(i*4)*10*(u-.84),y+1+Math.cos(i*4)*10*(u-.84),bianco);
    }
    /* --- COPIA E DECOMMENTA PER AGGIUNGERE UN CANALE TV (lui.html) ---
    else if(canale===3){ // 3 = CH 04, 4 = CH 05, ecc. (stesso indice in `names` di controlli.js)
      // Schermo TV 18x14 px. Usa b(x, y, w, h, '#colore') per rettangoli e p(x, y, '#colore') per pixel.
      // `t` è il tempo in secondi (utile per animazioni con sin(t)).
      b(0,0,18,14,'#123779'); // sfondo
      b(6+R(3*sin(t*2)),5,6,4,oro); // elemento animato di esempio
    }
    ------------------------------------------------------------------ */
  }
  ctx.restore();
}

// Il gatto rimane sul tappeto. Il cane segue il busto di MOSCA.
function animale({box,stamp},lei,t,u,state){
  const [x,y]=lei?[135,255]:state.lap;
  state.pos=[x,y];
  const a=t-state.touch, active=a>=0&&a<(lei?2.45:.48);
  const b=(dx,dy,w,h,c)=>box(x+dx,y+dy,w,h,c);
  const sprite=(rows,dx,dy,colors)=>rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++)if(colors[row[i]])b(i+dx,j+dy,1,1,colors[row[i]]);
  });
  const ink='#241d30';
  if(lei){
    const gray={k:'#100f19',s:'#20202a',g:'#545663',h:'#777886',l:'#a6a4aa',p:'#d39394'};
    b(-10,0,21,1,'#482036');
    const lift=sin(t*3)>.5?1:0;
    sprite([
      '.....kkkkkkkk....',
      '...kkhhsshgsskk..',
      '..khgsgssgggssgk.',
      '.khggssgsggggssgk',
      'khggggsgggssggggk',
      'kggsgggggggssgggk',
      'kggssggssgggsgssk',
      'kgggsgggssggggggk',
      '.kgggggggggggggk.'
    ],-6,-10-lift,gray);
    // La coda ad anelli si avvolge attorno alle zampe.
    sprite(['.............gsk','...kkkkkkkkkgssk','..kssggssggssggk','...kkkkkkkkkkkk.'],-5,-4,gray);
    // Lo sguardo segue il tempo della stanza anche durante e dopo lo scarto.
    const phase=t%26;
    const glance=Math.max(pulse(phase,4.2,6.1),pulse(phase,13.4,14.7),pulse(phase,21,23.2));
    const nod=active?(a<.65?-2:R(.6*sin(t*24))):-R(glance);
    sprite([
      '.k.......k.','.khk...khk.','.kpgkskgpk.','.kgssgssgk.',
      'khggsgsgghk','ksgggggggsk','ggkkgggkkgg','kggllpllggk',
      '.kgllkllgk.','..kkkkkkk..'
    ],-11,-11+nod,gray);
    sprite(['kghhkgghk','kkllkkllk'],-10,-2,gray);
    if(active&&a<.6)b(-6,-3+nod,2,1,ink);
    if(!active&&glance>.25){
      for(const dx of [-9,-4]){
        b(dx-1,-6+nod,3,3,gray.k);
        const opening=glance>.78?2:1;
        b(dx-1,-5+nod,1,opening,'#bdd577');
        b(dx+1,-5+nod,1,opening,'#f2ce63');
        if(glance>.78)b(dx,-6+nod,1,1,'#fffada');
      }
    }else if(!active){
      const z=R(t*3)%6;
      b(-9,-12-z,3,1,gray.l);b(-8,-11-z,1,1,gray.l);b(-9,-10-z,3,1,gray.l);
    }
  }else{
    const dog={k:ink,o:'#f39b45',d:'#b65424',w:'#ffebbe',b:'#3187ff',p:'#ff6577'};
    const happy=u>=0||active;
    // Brevi battiti separati da pause diverse, indipendenti dallo scodinzolio.
    const phase=u%21.7;
    const blink=u>=0&&[1.9,6.6,9.85,15.4,18.05].some(at=>phase>=at&&phase<at+.16);
    for(let i=0;i<7;i++){
      const v=-4-i*.64+sin(t*(happy?17:6)-i*.23)*i*(happy?.77:.3);
      b(-5-i,v,2,3,i>4?dog.w:dog.o);
    }
    sprite(['..kkkkkkkk..','.kooooooook.','koooooooowwk','kooodbbbbbbk','kdooodbwwwwk','kdoooowwwwwk','.kwwkkwwkkwk','..kk..kk..k.'],-6,-8,dog);
    const lift=active?-2:happy?R(.6*sin(t*10)):0;
    sprite(['..kkkkkkkkk..','.kdooooooodk.','kdooooooooodk','kdooooooooodk',
      'kdkoooooookdk','.kkoooooookk.','..koowwwwwk..','...kwwkkwwk..','....kwppwk...','.....kkkk....'],
      -4,-14+lift,dog);
    for(const dx of [0,5]){
      b(dx,-10+lift,2,2,ink);
      if(blink||(active&&u<0))b(dx,-9+lift,2,1,dog.o);
      else b(dx,-10+lift,1,1,'#fff');
    }
    if(happy)b(2,-6+lift,2,2+R(.6*sin(t*14)),dog.p);
    if(state.pat)stamp('hand',state.pat[0]-2,state.pat[1]-1);
  }
  if(active)stamp('cuore',x-3,y-17-R(5*a));
}

// Due brevi partite animate a 54 × 42, anche per l'anteprima ingrandita.
function partita(screen,game,seconds){
  const c=screen.getContext('2d'),white='#fffee2',ink='#10182f',blue='#23bfff',orange='#ff8027';
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),w,h)};
  const dot=(x,y,col)=>box(x,y,1,1,col);
  const t=seconds%8,reverse=Math.floor(seconds/8)%2;
  const team=reverse?orange:blue,other=reverse?blue:orange;
  c.save();
  if(reverse){c.translate(54,0);c.scale(-1,1)}
  // Ogni tratto può essere un passaggio rasoterra o un pallonetto.
  function path(points){
    const i=points.findIndex(p=>p[0]>t);
    const [start,x,y]=points[i-1],[end,bx,by,height=0]=points[i];
    const u=(t-start)/(end-start);
    return [mix(x,bx,u),mix(y,by,u)-4*u*(1-u)*height];
  }
  if(game==='fifa'){
    box(0,0,54,42,'#136942');
    for(let i=0;i<54;i+=12)box(i,0,6,42,'#21854c');
    const line='#a5dea1';
    box(2,2,50,38,line);box(3,3,48,36,'#197941');
    for(let i=3;i<51;i+=12)box(i,3,6,36,'#21884a');
    box(26,2,1,38,line);
    for(let i=0;i<40;i++)dot(26+6*sin(i*.157),21+6*Math.cos(i*.157),line);
    for(const x of [2,43]){
      box(x,10,9,1,line);box(x,31,9,1,line);
      box(x===2?10:43,10,1,22,line);
      box(x===2?0:51,16,3,10,white);box(x===2?0:52,17,2,8,'#81aaba');
    }
    function player(x,y,color,phase){
      const step=R(sin(14*t+phase));
      box(x-2,y,5,1,'#10442c');box(x-1,y-2,1,2+step,ink);box(x+1,y-2,1,2-step,ink);
      box(x-1,y-3,3,1,white);box(x-2,y-5,5,1,color);box(x-1,y-5,3,2,color);
      box(x-1,y-7,3,2,phase%2?'#b66a40':'#ffc588');box(x-1,y-8,3,1,ink);
    }
    const rush=ease(t,0,5.9);
    player(5,24+sin(3*t)*3,'#f4df35',2);
    player(48,22+3*sin(2*t)+4*ease(t,5.8,6.45),'#ee4f8e',4);
    player(14+21*rush,20+sin(t*2)*2,team,1);
    player(21+15*rush,33+sin(t*2.7),team,2);
    player(27+14*rush,12+sin(t*3),team,3);
    player(24+11*rush,14+3*sin(t*2),other,2);
    player(34+8*rush,27+3*sin(t*3),other,1);
    player(16+6*rush,30-5*sin(t),other,3);
    const [x,y]=path([[0,16,21],[1.2,19,22],[2.1,27,33],[3,32,34],[4.4,40,13,4],[5.3,42,13],[5.9,37,21],[6.45,52,18,2],[8.1,52,19]]);
    box(x-1,y-1,3,3,white);dot(x,y,ink);
  }else if(game==='rocket'){
    // Arena notturna, due macchine e un tiro in volo.
    box(0,0,54,42,'#101735');
    for(let j=0;j<4;j++)for(let i=0;i<18;i++)box(i*3+j%2,3+j*2,2,1,sin(i*j+4*t)>.7?'#d9e7ff':'#495caa');
    box(0,12,54,20,'#20376a');box(0,32,54,10,'#1c5273');
    for(let x=0;x<54;x+=6)box(x,14,1,18,'#2e4680');
    for(const [x,col] of [[0,team],[27,other]]){
      box(x,11,27,1,col);box(x,32,27,1,col);
      box(x?48:0,19,6,14,col);box(x?49:0,20,5,12,ink);
      box(x?48:0,18,6,1,white);
    }
    box(26,33,2,9,'#94d4ec');
    function car(x,y,d,col){
      c.save();c.translate(R(x),R(y));c.scale(d,1);
      box(-7-R(2*sin(23*t)),-1,6,2,col);box(-5,-1,3,1,white);
      box(-4,-2,9,3,col);box(-2,-4,5,2,col);box(0,-3,2,1,ink);
      box(-5,-4,2,2,col);dot(4,-2,white);
      for(const wheel of [-3,2]){box(wheel-1,0,3,3,ink);dot(wheel,1,white)}
      c.restore();
    }
    const [cx,cy]=path([[0,5,32],[1.4,19,32],[2.8,28,32],[4.2,16,32],[5.6,32,19,4],[6.6,40,32],[8.1,44,32]]);
    car(cx,cy,1,team);car(41+6*sin(t*1.6),36-8*Math.max(0,sin(2.2*t)), -1,other);
    const [x,y]=path([[0,24,14],[1.4,23,29],[3,37,27,17],[4.1,29,30,7],[5.6,36,16,3],[6.45,51,24],[8.1,51,30]]);
    box(x-3,y-2,7,5,white);box(x-2,y-3,5,7,white);
    box(x-1,y-1,3,3,'#273b60');dot(x+2*sin(6*t),y+2*Math.cos(6*t),ink);
  }
  /* --- COPIA E DECOMMENTA PER AGGIUNGERE UN GIOCO ALLA PS5 (lui.html) ---
  else if(game==='id-gioco'){ // Stesso id inserito nell'array `games` in controlli.js
    // Schermo PS5 54x42 px. Usa box(x, y, w, h, '#colore') e dot(x, y, '#colore').
    // `t` va da 0 a 8 secondi in loop (dopo t>6.45 appare la scritta GOAL; se non la vuoi, racchiudila in if(game==='fifa'||game==='rocket')).
    box(0,0,54,42,'#14182e'); // sfondo
    box(20+R(10*sin(t*2)),18,14,6,team); // elemento animato di esempio
  }
  ------------------------------------------------------------------------ */
  if(t>6.45){
    for(let i=0;i<26;i++){
      const radius=(t-6.45)*(9+i%9);
      box(51-radius*Math.abs(sin(i*3)),21+radius*Math.cos(i*3),2,2,i%2?white:team);
    }
    c.save();c.setTransform(1,0,0,1,0,0);
    box(15,15,24,11,ink);box(15,25,24,1,team);
    ['111.111.1...1','1...1.1.1...1','1.1.1.1.1...1','1.1.1.1.1....','111.111.111.1'].forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='1')dot(20+i,18+j,white);
    });
    c.restore();
  }
  c.restore();
}
