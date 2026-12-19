// Miniature per il CRT, griglia 18 × 14.
function programma(ctx,lei,canale,t){
  ctx.save();
  ctx.translate(79,167);
  ctx.beginPath();ctx.rect(0,0,18,14);ctx.clip();
  const b=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(R(x),R(y),w,h)};
  const p=(x,y,c)=>b(x,y,1,1,c);
  const oro='#ffbe50',bianco='#fff5cf',nero='#151330';
  if(canale===0){
    // Canale di Natale (CH 01, comune a lei e lui): slitta di Babbo Natale e Rudolph sopra il villaggio innevato.
    b(0,0,18,10,'#0d1942');b(0,5,18,5,'#192d63');
    b(1,1,3,3,bianco);p(1,1,'#0d1942');p(3,3,'#ffe599');
    for(let i=0;i<6;i++)p((i*5+R(t*2))%18,(i*3+R(t*3))%11,'#d8eeff');
    b(0,11,18,3,'#e6f2ff');b(0,10,18,1,'#ffffff');
    // Casetta innevata a sinistra e alberello illuminato a destra.
    b(1,9,5,1,'#d93848');b(2,8,3,1,'#ffffff');b(1,10,5,3,'#9c5d3c');b(2,11,2,1,oro);
    p(15,7,oro);p(15,8,'#268c54');b(14,9,3,1,'#268c54');b(13,10,5,2,'#1e7545');p(15,12,'#6e4326');
    p(14,10,sin(t*5)>0?'#ff3b52':oro);p(16,11,sin(t*5+2)>0?oro:'#78eaff');
    // Slitta di Babbo Natale con Rudolph che vola nel cielo stellato.
    const sx=((R(t*4.5)+11)%28)-10,sy=4+R(sin(t*3)*.7);
    p(sx-2,sy+2,oro);p(sx-4,sy+1+(R(t*6)%2),bianco);
    b(sx,sy+3,5,1,oro);b(sx+1,sy+1,4,2,'#e63244');
    b(sx+2,sy,2,1,'#e63244');p(sx+3,sy,bianco);p(sx+1,sy,'#c47b3b');
    p(sx+5,sy+2,oro);
    b(sx+6,sy+1,3,2,'#9e6234');p(sx+6,sy+3,'#754420');p(sx+8,sy+3,'#754420');
    p(sx+8,sy,'#9e6234');p(sx+7,sy-1,'#c78c52');
    p(sx+9,sy+1,sin(t*10)>-.3?'#ff2b44':'#ff9aa8');
  }else if(lei){
    b(0,0,18,14,'#29195a');b(0,6,18,4,'#814786');b(0,10,18,4,'#314496');
    for(let i=0;i<7;i++)b((i*7+R(t*3))%18,10+i%4,2,1,'#a479ca');
    if(canale===2){
      // Lanterne sul lago, con i riflessi sull'acqua.
      for(let i=0;i<8;i++){
        const x=(i*7+1)%18,y=10-(i*5+t*(1+i%3*.4))%13;
        b(x,y,2,3,'#fb7351');b(x,y+1,2,1,bianco);
        p(x,11+i%3,oro);
      }
      const x=5+2*sin(t);
      b(x,10,8,1,nero);b(x+1,11,6,1,nero);
      b(x+2,8,2,2,nero);b(x+5,8,2,2,oro);
    }else if(canale===3){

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
      const fur='#a86434',tan='#e3b27d',paw=8+R(sin(5*t));
      b(2,11,6,3,fur);b(3,12,4,2,tan);
      b(7,10,2,2,fur);b(8,paw,2,12-paw,fur);b(8,paw,2,1,tan);
      for(const x of [1,6]){b(x,4,3,3,fur);p(x+1,5,tan)}
      b(1,6,8,5,fur);b(2,5,6,7,fur);b(2,6,6,1,tan);
      p(3,7,nero);p(7,7,nero);b(4,8,4,3,tan);b(5,8,2,1,nero);p(5,10,nero);
    }
    /* --- COPIA E DECOMMENTA PER AGGIUNGERE UN CANALE TV (lei.html) ---
    else if(canale===4){ // 4 = CH 05, 5 = CH 06, ecc. (stesso indice in `names` di controlli.js)
      // Schermo TV 18x14 px. Usa b(x, y, w, h, '#colore') per rettangoli e p(x, y, '#colore') per pixel.
      // `t` è il tempo in secondi (utile per animazioni con sin(t)).
      b(0,0,18,14,'#29195a'); // sfondo
      b(6+R(3*sin(t*2)),5,6,4,oro); // elemento animato di esempio
    }
    ------------------------------------------------------------------ */
  }else{
    if(canale===2){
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
    }else if(canale===3){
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
    else if(canale===4){ // 4 = CH 05, 5 = CH 06, ecc. (stesso indice in `names` di controlli.js)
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
    const glance=state.stupore?1:Math.max(pulse(phase,4.2,6.1),pulse(phase,13.4,14.7),pulse(phase,21,23.2));
    const nod=active?(a<.65?-2:R(.6*sin(t*24))):-R(glance);
    sprite([
      '.k.......k.','.khk...khk.','.kpgkskgpk.','.kgssgssgk.',
      'khggsgsgghk','ksgggggggsk','ggkkgggkkgg','kggllpllggk',
      '.kgllkllgk.','..kkkkkkk..'
    ],-11,-11+nod,gray);
    sprite(['kghhkgghk','kkllkkllk'],-10,-2,gray);
    if(active&&a<.6)b(-6,-3+nod,2,1,ink);
    if(state.stupore||(!active&&glance>.25)){
      for(const dx of [-9,-4]){
        b(dx-1,-6+nod,3,3,gray.k);
        const opening=glance>.78?2:1;
        b(dx-1,-5+nod,1,opening,'#bdd577');
        b(dx+1,-5+nod,1,opening,'#f2ce63');
        if(glance>.78)b(dx,-6+nod,1,1,'#fffada');
        if(state.stupore)b(dx+1,-6+nod,1,2,ink);
      }
    }else if(!active){
      const z=R(t*3)%6;
      b(-9,-12-z,3,1,gray.l);b(-8,-11-z,1,1,gray.l);b(-9,-10-z,3,1,gray.l);
    }
  }else{
    const dog={k:ink,o:'#f39b45',d:'#b65424',w:'#ffebbe',b:'#3187ff',p:'#ff6577'};
    const happy=!state.stupore&&(u>=0||active);
    // Brevi battiti separati da pause diverse, indipendenti dallo scodinzolio.
    const phase=u%21.7;
    const blink=u>=0&&[1.9,6.6,9.85,15.4,18.05].some(at=>phase>=at&&phase<at+.16);
    for(let i=0;i<7;i++){
      const v=-4-i*.64+sin(t*(happy?17:6)-i*.23)*i*(happy?.77:.3);
      b(-5-i,v,2,3,i>4?dog.w:dog.o);
    }
    sprite(['..kkkkkkkk..','.kooooooook.','koooooooowwk','kooodbbbbbbk','kdooodbwwwwk','kdoooowwwwwk','.kwwkkwwkkwk','..kk..kk..k.'],-6,-8,dog);
    const lift=state.stupore||active?-2:happy?R(.6*sin(t*10)):0;
    sprite(['..kkkkkkkkk..','.kdooooooodk.','kdooooooooodk','kdooooooooodk',
      'kdkoooooookdk','.kkoooooookk.','..koowwwwwk..','...kwwkkwwk..','....kwppwk...','.....kkkk....'],
      -4,-14+lift,dog);
    for(const dx of [0,5]){
      b(dx,-10+lift,2,2,ink);
      if(state.stupore){
        b(dx-1,-11+lift,3,3,'#fff');b(dx,-11+lift,2,2,ink);
        b(dx,-11+lift,1,1,'#fff');
      }else if(blink||(active&&u<0))b(dx,-9+lift,2,1,dog.o);
      else b(dx,-10+lift,1,1,'#fff');
    }
    if(state.stupore)b(2,-6+lift,2,2,ink);
    if(happy)b(2,-6+lift,2,2+R(.6*sin(t*14)),dog.p);
    if(state.pat)stamp('hand',state.pat[0]-2,state.pat[1]-1);
  }
  if(active)stamp('cuore',x-3,y-17-R(5*a));
}

// Brevi partite animate a 54 × 42, anche per l'anteprima ingrandita.
function partita(screen,game,seconds){
  const c=screen.getContext('2d'),white='#fffee2',ink='#10182f',blue='#23bfff',orange='#ff8027';
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),w,h)};
  const dot=(x,y,col)=>box(x,y,1,1,col);
  const t=seconds%8,reverse=Math.floor(seconds/8)%2;
  const team=reverse?orange:blue,other=reverse?blue:orange;
  const sport=game==='fifa'||game==='rocket';
  c.save();
  if(sport&&reverse){c.translate(54,0);c.scale(-1,1)}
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
  }else if(game==='hollow'){
    // Arena dorata contro The Radiance: piattaforme, raggi di luce, Chiodo e Abyss Shriek.
    box(0,0,54,9,'#fff3b8');box(0,9,54,8,'#f5d269');box(0,17,54,8,'#dd9c3d');
    box(0,25,54,7,'#9c6042');box(0,32,54,10,'#342236');
    for(let i=0;i<7;i++)box((i*9+R(t*2))%60-5,35+i%3,11,5,i%2?'#4c3148':'#634257');
    for(let i=0;i<10;i++)dot((i*11+R(sin(t+i)*2)+54)%54,(41-R(t*5+i*7)%42+42)%42,'#fffbe0');
    const rx=27,ry=12+R(sin(t*2.6));
    const hit=(t>3.35&&t<3.8)||(t>6.4&&t<6.95);
    const pulseR=R(sin(t*5));
    // Aura solare dietro The Radiance.
    box(rx-6-pulseR,ry-5,13+2*pulseR,10,'#ffe070');
    box(rx-4,ry-7-pulseR,9,14+2*pulseR,'#fff4b8');
    box(rx-3,ry-4,7,8,'#fffdf0');
    // The Radiance (corona a 3 punte, ali che battono e occhi luminosi).
    const wing=R(sin(t*6));
    const rc=hit?'#ffffff':'#fff8e0',rs=hit?'#fff5cc':'#dfc896',re=hit?'#ffe999':'#664a3b';
    box(rx-3,ry-9,1,3,rc);box(rx,ry-10,1,4,rc);box(rx+3,ry-9,1,3,rc);
    box(rx-3,ry-6,7,3,rc);box(rx-2,ry-5,5,2,'#1e162a');
    dot(rx-1,ry-5,'#ffffff');dot(rx+1,ry-5,'#ffffff');
    for(const d of [-1,1]){
      box(d<0?rx-6:rx+3,ry-3+wing,4,5,rc);box(d<0?rx-11:rx+7,ry-4-wing,5,4,rc);
      box(d<0?rx-9:rx+5,ry+1+wing,5,2,rs);box(d<0?rx-11:rx+8,ry-wing,4,1,re);
    }
    box(rx-2,ry-3,5,7,rc);box(rx-1,ry+4,3,3,rs);dot(rx,ry+7,re);
    // Tre piattaforme sospese.
    for(const [px,py,pw] of [[4,34,13],[20,28,15],[38,34,13]]){
      box(px,py,pw,4,'#181529');box(px+1,py+1,pw-2,2,'#555c78');box(px+1,py,pw-2,1,'#dbe2ef');
    }
    // Attacco 1: raggi di luce verticali (telegrafo poi raggio pieno).
    if(t>1.35&&t<2.95){
      const full=t>1.95;
      for(const bx of [11,26,41]){
        if(full){box(bx-1,0,3,42,'#ffbe3b');box(bx,0,1,42,'#ffffff')}
        else box(bx,0,1,42,'#fff7cc');
      }
    }
    // Attacco 2: spade di luce orizzontali.
    if(t>4.55&&t<6.15){
      const f=(t-4.55)/1.6;
      for(const [sy,off] of [[21,0],[29,.22],[36,.1]]){
        const sx=56-(f+off)*66;
        box(sx,sy,7,2,'#ffbe3b');box(sx,sy,5,1,'#ffffff');dot(sx+6,sy+1,'#fff6c2');
      }
    }
    // Movimento fluido del Cavaliere tra le piattaforme.
    const [kx,ky]=path([
      [0,10,34],[1.2,13,34],[1.85,17,27,5],[2.55,25,28,2],[3.1,27,28],
      [3.5,27,22,2],[4.0,32,28,3],[4.75,43,34,5],[5.35,44,26,4],
      [5.95,31,28,4],[6.25,27,28],[7.05,27,28],[7.65,16,29,4],[8.1,10,34]
    ]);
    // Scia del dash d'ombra.
    if((t>1.95&&t<2.55)||(t>7.15&&t<7.75)){
      const dir=t<4?-1:1;
      for(let i=1;i<=3;i++)box(kx+dir*i*3-2,ky-6,4,5,i===1?'#232842':'#141526');
    }
    // Sprite del Cavaliere (maschera bianca con corna, occhi vuoti, mantello scuro).
    box(kx-2,ky-2,1,2,'#10121e');box(kx+1,ky-2,1,2,'#10121e');
    box(kx-3,ky-6,6,4,'#181c30');box(kx-2,ky-6,4,3,'#354063');
    box(kx-2,ky-10,5,4,'#ffffff');
    dot(kx-2,ky-11,'#ffffff');dot(kx+2,ky-11,'#ffffff');
    dot(kx-1,ky-8,'#10121e');dot(kx+1,ky-8,'#10121e');
    // Fendente del Chiodo verso l'alto (attivo anche nella miniatura a t=3.5).
    if(t>3.25&&t<3.85){
      box(kx-6,ky-15,13,2,'#ffffff');box(kx-5,ky-16,11,1,'#cdeeff');
      box(kx-7,ky-13,2,3,'#ffffff');box(kx+6,ky-13,2,3,'#ffffff');
      for(let i=0;i<5;i++)dot(rx-4+i*2,ry+2+(i%2?2:-1),'#ffffff');
    }
    // Incantesimo Abyss Shriek verso The Radiance.
    if(t>6.25&&t<7.0){
      const sp=ease(t,6.25,6.6);
      const sh=R(16*sp);
      box(kx-5,ky-10-sh,11,sh,'#181529');
      box(kx-3,ky-11-sh,7,sh,'#ffffff');
      box(kx-6,ky-13-sh,13,3,'#141222');box(kx-4,ky-12-sh,9,2,'#e2f4ff');
    }
    // Mini-HUD Hollow Knight (sfera Anima + 5 Maschere).
    const soul=t>6.3&&t<7.5?1:3;
    box(2,2,5,5,'#181529');box(3,2,3,5,'#dce6f5');box(2,3,5,3,'#dce6f5');
    box(3,3,3,3,'#1e2136');box(3,6-soul,3,soul,'#ffffff');
    for(let i=0;i<5;i++)box(9+i*2,3,1,2,'#ffffff');
  }else if(game==='minecraft'){
    // Cottage accogliente su scogliera verde sotto la pioggia (prima persona).
    const walk=t<2.1||t>6.5;
    const bob=walk?R(sin(t*7)*.8):0;
    const pan=R(sin(t*.78)*1.5);
    // Cielo piovoso e nuvole a blocchi.
    box(0,0,54,11,'#566f8a');box(0,11,54,9,'#6c86a3');box(0,20,54,8,'#849db5');
    for(const [cx,cy,cw] of [[4,3,14],[27,5,16],[46,2,12]]){
      const x=((cx+R(t*1.6))%64)-10;
      box(x,cy,cw,3,'#b6c5d4');box(x+1,cy+2,cw-2,1,'#94a6b8');
    }
    // Collina lontana e scogliera a blocchi di pietra, terra ed erba.
    box(0,22,13,8,'#476168');box(0,25,10,6,'#3c545b');
    box(0,27+bob,54,15,'#5e666e');
    box(0,27+bob,54,4,'#7c5434');box(14,25+bob,40,4,'#7c5434');
    box(0,26+bob,15,2,'#5ca83a');box(14,24+bob,40,2,'#5ca83a');
    for(let x=0;x<54;x+=4){
      dot(x+1,27+bob+(x>=14?-1:0),'#478a2d');
      dot(x+2,30+bob,'#614025');
      dot(x,33+bob,'#79828a');
    }
    // Cottage accogliente in legno e pietra con camino fumante.
    const hx=10+pan,hy=13+bob;
    // Camino in pietra e fumo che sale.
    box(hx+15,hy-5,4,8,'#7b838a');box(hx+16,hy-5,2,7,'#636a71');
    for(let i=0;i<4;i++){
      const sy=hy-6-((t*4+i*2.5)%8);
      box(hx+16+R(sin(t*2+i)*1.5),sy,2,2,i%2?'#d5e0ea':'#a5b6c7');
    }
    // Tetto a scalini in abete scuro.
    box(hx+3,hy-2,14,2,'#362112');box(hx+1,hy,18,2,'#4b301b');box(hx-1,hy+2,22,2,'#3c2514');
    // Pareti in assi di quercia + tronchi agli angoli.
    box(hx+1,hy+4,18,9,'#b88750');
    for(let y=hy+5;y<hy+13;y+=2)box(hx+2,y,16,1,'#9d6f3d');
    box(hx+1,hy+4,2,9,'#694524');box(hx+17,hy+4,2,9,'#694524');
    // Finestra calda illuminata, porta e lanterna sul portico.
    box(hx+4,hy+6,5,4,'#4a301b');box(hx+5,hy+7,3,2,'#ffe47a');dot(hx+6,hy+7,'#fff8cc');
    box(hx+12,hy+6,4,7,'#6b4423');box(hx+13,hy+7,2,5,'#7f532c');dot(hx+14,hy+10,'#ffd25e');
    box(hx+10,hy+6,1,2,'#ffe98f');dot(hx+10,hy+7,'#ff9c2a');
    box(hx+4,hy+13,8,1,'#8bc754');
    // Albero di quercia a cubi sulla destra.
    const tx=39+pan,ty=10+bob;
    box(tx+3,ty+8,3,7,'#694524');box(tx+4,ty+8,1,7,'#52351a');
    box(tx,ty+2,9,6,'#2f661e');box(tx+1,ty,7,7,'#3f8229');
    for(let i=0;i<6;i++)dot(tx+1+(i*3)%7,ty+1+(i*2)%5,'#57a33a');
    // Torcia piazzata sul palo della scogliera (accesa da t=2.7, visibile a t=3.5).
    const px=33+pan,py=22+bob;
    box(px,py+2,2,3,'#6b4726');
    if(t>=2.7){
      box(px,py,1,3,'#8a5d32');
      box(px,py-1,1,1,'#ff941f');dot(px,py-2-R(sin(t*14)*.5),'#fff37a');
      dot(px-1,py+3,'#79b84a');dot(px+2,py+3,'#79b84a');
      if(t<3.3)for(let i=0;i<4;i++)dot(px-2+i*2,py-2-R((t-2.7)*8),'#ffd866');
    }
    // Blocco di legno scavato con crepe e particelle (t=4.6..6.4).
    if(t<6.1){
      const bx=5+pan,by=22+bob;
      box(bx,by,4,4,'#b5834c');box(bx,by,4,1,'#cfa067');box(bx,by+3,4,1,'#8c6032');
      if(t>4.6){
        dot(bx+1,by+1,'#241a12');dot(bx+2,by+2,'#241a12');
        if(t>5.3){dot(bx+2,by+1,'#241a12');dot(bx+1,by+2,'#241a12')}
      }
    }else if(t<6.65){
      const p=(t-6.1)/.55;
      for(let i=0;i<6;i++)dot(6+pan+sin(i*2.1)*6*p,23+bob-4*p+6*p*p,i%2?'#b5834c':'#7c5434');
    }
    // Pioggia sottile e spruzzi.
    for(let i=0;i<16;i++){
      const rx=(i*17+R(t*9))%54,ry=(i*11+R(t*28))%35;
      box(rx,ry,1,2,'#b7deff');
    }
    // Mano in prima persona e piccone di diamante in basso a destra.
    const swing=(t>2.55&&t<3.05)?sin((t-2.55)/.5*PI):(t>4.6&&t<6.1)?Math.abs(sin((t-4.6)*7)):0;
    const ax=45-R(swing*5),ay=29+bob-R(swing*4);
    box(ax+2,ay+5,6,7,'#2aa7b8');box(ax,ay+3,5,4,'#d69b6b');box(ax+1,ay+3,3,2,'#e8b488');
    // Piccone di diamante (o torcia durante il piazzamento).
    if(t>2.2&&t<2.95){
      box(ax-2,ay,2,5,'#8a5d32');box(ax-2,ay-1,2,2,'#ffaa2b');dot(ax-2,ay-1,'#fff58c');
    }else{
      for(let i=0;i<5;i++)box(ax-i,ay+2-i,2,2,'#754b27');
      box(ax-7,ay-4,5,2,'#46e6e6');box(ax-4,ay-5,3,2,'#28a8b8');dot(ax-6,ay-4,'#c2ffff');
    }
    // Mirino '+' e HUD Minecraft (cuori, fame, hotbar).
    box(26,20,3,1,'#ffffff');box(27,19,1,3,'#ffffff');
    for(let i=0;i<5;i++)box(10+i*3,34,2,2,'#e62929');
    for(let i=0;i<5;i++)box(30+i*3,34,2,2,'#c77f38');
    box(9,37,36,5,'#2a2a2a');
    const sel=t>2.2&&t<3.1?3:0;
    const icons=['#46e6e6','#cbd6e0','#b88750','#ffcf40','#7c5434','#858c94','#e83a3a'];
    for(let i=0;i<7;i++){
      const sx=10+i*5;
      box(sx,38,4,3,i===sel?'#ffffff':'#5a5a5a');
      box(sx+1,39,2,1,icons[i]);
    }
  }else if(game==='r6'){
    // Rainbow Six Siege: corridoio indoor, barricata con X gialla, lean aggressivo e 2 headshot.
    const lean=t<1.4?R(ease(t,.3,1.2)*4):t<2.7?4:t<4.1?R(mix(4,-3,ease(t,2.7,3.3))):t<6.2?R(mix(-3,3,ease(t,4.2,5.0))):0;
    const ads=t>1.45&&t<6.25;
    const fire=(t>1.8&&t<2.25)||(t>3.35&&t<3.65)||(t>5.45&&t<5.75);
    const kick=fire?R(sin(t*65)*1.5):0;
    const ox=lean,oy=kick;
    // Corridoio tattico indoor in prospettiva.
    box(0,0,54,10,'#1a202d');box(18+ox,3,18,2,'#cbe4ff');
    box(0,10,54,21,'#3c4452');box(0,31,54,11,'#252b36');
    for(let i=0;i<5;i++)box(6+i*11+ox,31,1,11,'#303846');
    box(0,8,12+ox,27,'#2c3340');box(44+ox,8,14,27,'#2c3340');
    // Stanza obiettivo e porta con barricata in legno e X gialla.
    const dx=17+ox,dy=11+oy;
    box(dx,dy,18,20,'#171d29');
    // Bomba giallo-rossa intravista dentro il sito.
    box(dx+2,dy+12,5,7,'#d4ab35');box(dx+3,dy+13,3,3,'#242936');
    dot(dx+4,dy+14,sin(t*12)>0?'#ff3647':'#5c151c');
    // Difensore 1 al centro (eliminato a t=3.55).
    if(t>2.55&&t<3.75){
      const ex=dx+8,ey=dy+7;
      box(ex-2,ey+4,5,7,'#272d3d');box(ex-1,ey+1,3,3,'#384154');
      box(ex-1,ey+2,3,1,'#ff8a3d');
      if(t>3.5)box(ex-2,ey,5,5,'#ff3347');
    }
    // Difensore 2 a destra dietro copertura (eliminato a t=5.65).
    if(t>4.45&&t<5.85){
      const ex=dx+14,ey=dy+8;
      box(ex-2,ey+4,5,6,'#272d3d');box(ex-1,ey+1,3,3,'#384154');
      box(ex-1,ey+2,3,1,'#ff8a3d');
      if(t>5.6)box(ex-2,ey,5,5,'#ff3347');
    }
    // Barricata in legno con X gialla (sfondata al centro da t=1.9).
    const broken=t>=1.9;
    for(let row=0;row<5;row++){
      const py=dy+row*4;
      if(broken&&(row===1||row===2)){
        box(dx,py,4,3,'#946b3b');box(dx+14,py,4,3,'#946b3b');
      }else{
        box(dx,py,18,3,row%2?'#9e7340':'#825b30');
      }
    }
    // Nastro giallo a X sulla barricata integra/laterale.
    for(let i=0;i<16;i++){
      const y1=dy+2+i,x1=dx+1+i,x2=dx+16-i;
      if(!broken||y1<dy+4||y1>dy+15){box(x1,y1,2,1,'#f5c82e');box(x2,y1,2,1,'#f5c82e')}
    }
    // Schegge di legno allo sfondamento della barricata.
    if(t>=1.9&&t<2.45){
      const p=(t-1.9)/.55;
      for(let i=0;i<8;i++)box(dx+8+sin(i*2.4)*14*p,dy+8+Math.cos(i*2.4)*9*p+6*p*p,2,1,i%3?'#9e7340':'#f5c82e');
    }
    // Copertura angolo muro in primo piano a sinistra (effetto quick-peek).
    box(0,6,Math.max(2,7-ox),36,'#1e232e');box(Math.max(2,7-ox),6,1,36,'#3a4354');
    // Arma FPS e mira ADS olografica.
    if(ads){
      const sx=27,sy=20+oy;
      if(fire){
        box(sx-4,sy-3,9,7,'#ff9429');box(sx-2,sy-2,5,5,'#fff7b8');
      }
      // Telaio mirino olografico + puntino rosso.
      box(sx-6,sy-5,13,1,'#141824');box(sx-6,sy+5,13,1,'#141824');
      box(sx-6,sy-5,1,11,'#141824');box(sx+6,sy-5,1,11,'#141824');
      box(sx-5,sy-4,11,1,'#3b4457');
      box(sx-2,sy+6,5,16,'#1a1f2b');box(sx-1,sy+7,3,15,'#2f3747');
      dot(sx,sy,'#ff2946');
      // Hit-marker rosso X sui due headshot (visibile anche a t=3.5).
      if((t>3.42&&t<3.82)||(t>5.52&&t<5.92)){
        for(const [hx,hy] of [[-2,-2],[2,-2],[-2,2],[2,2],[-3,-3],[3,-3],[-3,3],[3,3]])
          dot(sx+hx,sy+hy,'#ff2946');
      }
    }else{
      // Fucile in hip-fire / ricarica in basso a destra.
      const rld=t>6.8?R(sin((t-6.8)*5)*3):0;
      box(35,28+rld,19,4,'#181d29');box(36,29+rld,16,2,'#343d4f');
      box(39,26+rld,6,2,'#262d3d');box(40,32+rld,4,9,'#141822');
    }
    // Banner vittoria round (t=6.25..7.25).
    if(t>6.25&&t<7.25){
      box(12,15,30,9,'#122e5c');box(12,15,30,1,'#3bb2ff');box(12,23,30,1,'#3bb2ff');
      ['1...1.111.1..1','1...1..1..11.1','1.1.1..1..1.11','11.11..1..1..1','1...1.111.1..1'].forEach((row,j)=>{
        for(let i=0;i<row.length;i++)if(row[i]==='1')dot(20+i,17+j,'#ffffff');
      });
    }
    // Mini-HUD R6: barra Blu vs Arancione, timer, kill-feed e vita.
    box(1,1,21,3,'#1a65bd');box(23,1,8,3,'#111520');box(32,1,21,3,'#c9561c');
    box(25,2,4,1,'#dce8ff');
    for(let i=0;i<5;i++)box(3+i*4,2,2,1,'#b8e4ff');
    const alive=t<3.55?5:t<5.65?4:3;
    for(let i=0;i<5;i++)box(34+i*4,2,2,1,i<alive?'#ffd8a8':'#5c2810');
    if((t>3.55&&t<4.75)||(t>5.65&&t<6.85)){
      box(36,6,17,3,'#121722');box(37,7,5,1,'#38a3ff');dot(44,7,'#ff3347');box(47,7,5,1,'#ff8338');
    }
    box(2,38,10,3,'#121722');box(3,39,8,1,'#e6f2ff');
    box(43,38,9,3,'#121722');box(44,39,fire?4:7,1,'#b8dcff');
  }
  /* --- COPIA E DECOMMENTA PER AGGIUNGERE UN GIOCO ALLA PS5 (lui.html) ---
  else if(game==='id-gioco'){ // Stesso id inserito nell'array `games` in controlli.js
    // Schermo PS5 54x42 px. Usa box(x, y, w, h, '#colore') e dot(x, y, '#colore').
    // `t` va da 0 a 8 secondi in loop (il banner GOAL appare solo per fifa e rocket).
    box(0,0,54,42,'#14182e'); // sfondo
    box(20+R(10*sin(t*2)),18,14,6,team); // elemento animato di esempio
  }
  ------------------------------------------------------------------------ */
  if(sport&&t>6.45){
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
