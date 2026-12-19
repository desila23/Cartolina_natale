// Parametri in secondi. Il tempo di apertura è indipendente dalla durata dell'attesa.
const impatto=.68, scintilla=3.55, durataBabbo=5.45;
const giroFoto = 12, giroSegreto = 10, giroOrso = 9.6, durataTaglio = 8.0, durataMostra = .93, fineScarto = 4.8;
const stili=['francese','pizzetto','italiana'];
const scatti = [.88,1.37,2.1,2.51,3.39,3.88,4.2,4.91,5.27,5.61,5.94,6.23];
const R = Math.round, sin = Math.sin, PI = Math.PI;
const unit = x => Math.min(1,Math.max(0,x));
function ease(t,a,b) { let u=unit((t-a)/(b-a)); return u*u*(3-2*u); }
const pulse=(t,a,b,d=.28)=>ease(t,a,a+d)-ease(t,b-d,b);
const mix=(x,y,u)=>x+(y-x)*u;
// Copertina e stanza usano gli stessi capelli, occhiali ed espressioni.
function testa({box,dot,stamp,stroke},time,id,hx,hy,bx,by,o){
  const dir=o.dir, d={lei:'{',tu:'/',lui:'/'}[id];
  const girl=id==='lei', blue=id==='tu', flip=girl?dir>0:dir<0;
  const cx=R(hx)+(flip?-1:1)*(girl?-1:blue?0:1);
  function face(id,x,y,o){
    x=R(x);y=R(y);
    if(o.back){
      stamp(id+'Back',x-10,y,false);
      return;
    }
    // La visiera sale di un pixel. Occhi e mento conservano gli ancoraggi delle pose.
    stamp(id,x-10,y-(blue?1:0),flip);
    const ey=y+(girl?6:7);
    const jx=girl||blue?cx:x;
    // Mento arrotondato e chiuso dal profilo scuro, così il volto resta intero in ogni posa.
    if(!girl&&!blue)box(jx-5,y+10,11,1,'S');
    box(jx-5,y+11,11,1,'k');box(jx-4,y+11,9,1,'S');
    box(jx-4,y+12,9,1,'k');box(jx-3,y+12,7,1,'S');
    dot(jx-3,y+12,'s');dot(jx+3,y+12,'s');
    box(jx-3,y+13,7,1,'k');
    const mood=o.mood||'open';
    for(let d of [-1,1]){
      const ex=cx+(girl?4:blue?3.5:3)*d;
      const exR=R(ex);
      box(exR-1,ey,3,2,'S');
      if(o.stupore){
        box(exR-1,ey-1,3,3,'W');box(exR,ey-1,2,2,'k');dot(exR,ey-1,'W');
      }else if(mood==='happy'||mood==='tears'||(mood==='wink'&&d>0)){
        if(!girl&&!blue){
          // Negli occhiali compatti di JJ la palpebra chiusa netta resta sempre leggibilissima.
          box(exR-1,ey+1,3,1,'k');
        }else{
          dot(exR,ey,'k');dot(exR-1,ey+1,'k');dot(exR+1,ey+1,'k');
        }
      }else if(mood==='proud'||mood==='hug'||(time*10+(girl?1:blue?17:9))%32<1.3){
        box(exR-1,ey+1,3,1,'k');
      }else{
        let r=exR+(o.dir||0);box(r,ey,1,2,'k');dot(exR,ey,'W');
      }
      if(mood!=='open')box(blue?exR-1:cx+4*d-1,ey+2,2,1,'i');
      if(o.cry){
        let drip=((time*1.6+(d>0?.5:0))%1);
        box(cx+d*4,ey+2,2,3,'8');dot(cx+d*4,ey+2,'W');
        if(drip<.78)box(cx+R(d*(4+drip*2)),ey+4+5*drip,1,2,'8');
      }
    }
    const my=ey+(girl||blue?4:3);
    if(o.bacio){
      box(cx-3,my,3,1,'X');box(cx-2,my+1,2,1,'R');
    }else if(o.ammicca){
      box(cx-2,my+1,3,1,'r');dot(cx+1,my,'r');
    }else if(o.talk){
      const shape=R(time*12)%5;
      if(shape===0)box(cx-2,my,4,1,'r');
      else{
        const w=shape===3?2:4;
        box(cx-w/2,my,w,2,'D');
        if(shape!==3)box(cx-1,my+1,2,1,'i');
      }
    }else if(mood==='oh')box(cx-1,my,2,2,'D');
    else if(mood==='tears'||mood==='happy'){
      box(cx-2,my,4,2,'D');box(cx-1,my+1,2,1,'i');
    }else{
      dot(cx-2,my,'r');dot(cx+1,my,'r');box(cx-1,my+1,2,1,'r');
    }
    // Le palpebre si chiudono verso il centro prima di rivelare gli occhiali.
    if(blue&&o.gatto>0){
      const apertura=R(o.gatto*4), ombra=R(o.gatto*8);
      if(apertura===4){
        box(x-8,y+5,16,6,'?');box(x-7,y+11,14,2,'?');
        stamp('occhi',x-7,y+5);
        return;
      }
      for(let j=0;j<8;j++){
        const r=j<4?3-j:j-4;
        if(r>=apertura)continue;
        const w=Math.min(j<6?8:7,ombra+2);
        box(x-w,y+5+j,2*w,1,'?');
        for(let i=0;i<14;i++){
          const c=forme.occhi[j][i];
          if(c!=='.'&&i>=7-w&&i<7+w)dot(x-7+i,y+5+j,c);
        }
      }
    }
  }
  // Collo sottile e centrato tra mento e scollo del maglione.
  const mento=o.back?R(hx):girl||blue?cx:R(hx), cima=R(hy)+11;
  // Per MOSCA i capelli scendono dietro il mento e lungo le spalle senza mai lasciare buchi sullo sfondo.
  if(girl){
    for(let j=R(hy)+7;j<=by+1;j++){
      const hc=R(mix(cx,bx,unit((j-(R(hy)+7))/Math.max(1,by+2-(R(hy)+7)))));
      box(hc-8,j,17,1,'k');
      box(hc-7,j,15,1,'D');
    }
    for(let a of [-1,1]){
      stroke(cx+8*a,R(hy)+7,bx+7*a,by+3,4,'k');
      stroke(cx+8*a,R(hy)+7,bx+7*a,by+3,2,'D');
    }
  }
  const altezza=Math.max(1,by+1-cima);
  for(let j=cima;j<=by+1;j++){
    const centro=R(mix(mento,bx,unit((j-cima)/altezza)));
    box(centro-2,j,5,1,'k');
    box(centro-1,j,3,1,j===by+1?d:'s');
    if(j===by&&hy<by-11&&!o.back)dot(centro,j,'S');
  }
  if(!o.back)box(bx-2,by+2,5,1,d);
  face(id,hx,hy,o);
}

function cartolina(canvas,modo) {
  const lei=modo==='lei', hero=modo, toy='orso';
  const world=document.createElement('canvas');
  world.width=180;world.height=320;
  const state={babbo:-1,channel:0,lights:0,touch:-Infinity,socks:[]};
  if(!lei){
    state.pads=[false,false];
    state.screen=document.createElement('canvas');
    state.screen.width=54;state.screen.height=42;
  }
  const room=creaStanza(world,modo,state), ctx=world.getContext('2d');
  const view=canvas.getContext('2d');
  const scale=canvas.width/180;
  view.imageSmoothingEnabled=false;
  const X=116, Y=245, regalo=X-10, fondo=256, postoTu=52, postoAmico=75;
  let time=0;
  const carta=lei?{R:'#ff83bc',X:'#cd3a83',i:'#ffd6e6'}:{R:'#9745e3',X:'#6023a8',i:'#d8a6ff'};
  function cartaPixel(c){return carta[c]||c}
  function box(x,y,w,h,col) {
    x=R(x); y=R(y); w=R(w); h=R(h);
    if(w<1||h<1)return;
    ctx.fillStyle=colori[col]||col;ctx.fillRect(x,y,w,h);
    if(x>=0&&x+w<=180) for(let j=y;j<y+h;j++)room.mask.fill(1,180*j+x,180*j+x+w);
  }
  function dot(x,y,c){box(x,y,1,1,c)}
  function stamp(name,x,y,flip=false,zoom=1,clip=100){
    const rows=typeof name==='string'?forme[name]:name;
    x=R(x);y=R(y);
    let w=rows[0].length;
    for(let i=0;i<Math.min(clip,rows.length);i++){
      const row=rows[i];
      for(let j=0;j<row.length;j++){
        const c=row[j]; if(c==='.')continue;
        const a=flip?w-1-j:j;
        box(x+R(a*zoom),y+R(i*zoom),R((a+1)*zoom)-R(a*zoom),R((i+1)*zoom)-R(i*zoom),name==='lid'?cartaPixel(c):c);
      }
    }
  }
  function stroke(x,y,a,b,size,c){
    let n=Math.max(Math.abs(R(a)-R(x)),Math.abs(R(b)-R(y)),1);
    for(let i=0;i<=n;i++)box(mix(x,a,i/n)-(size>>1),mix(y,b,i/n)-(size>>1),size,size,c);
  }
  const shirt={lei:'W){',lui:'_-/',tu:'_-/'};
  function miniRex(x,y){
    x=R(x);y=R(y);
    dot(x,y-1,'!');dot(x+1,y-1,'!');dot(x,y,'#');dot(x-1,y,'!');
  }
  function arm(id,x,y,tx,ty,bend=0,hand=true) {
    let [l,m,d]=shirt[id], ex=(x+tx)/2+bend,ey=(y+ty)/2+(bend?2:1);
    for(let [size,c] of [[5,'k'],[3,d],[2,m]]){
      stroke(x,y,ex,ey,size,c);stroke(ex,ey,tx,ty,size,c);
    }
    stroke(x-1,y-1,ex-1,ey-1,1,l);
    if(id==='lei'&&Math.hypot(tx-x,ty-y)>5)miniRex(ex,ey);
    if(hand)stamp('hand',tx-2,ty-1);
  }
  const pennello={box,dot,stamp,stroke};
  function actor(id,x,floor,o={}){
    const dir=o.dir??1, lean=Math.max(-2,Math.min(2,R(o.lean||0))), sway=R(o.sway||0);
    const rawNod=R(o.nod||0);
    // Il molleggio verticale muove insieme busto e testa così restano vivi senza allungare il collo.
    const lift=Math.min(0,rawNod+1);
    const nod=Math.min(2,rawNod-lift);
    const y=R(floor-27+(o.duck||0)+lift);
    const bx=R(x+sway), by=y+11, hx=bx+lean, hy=y-1+nod;
    x=R(x);
    stamp(id+'Sit',x-10,floor-8,id===hero);
    const [l,m,d]=shirt[id];
    const spalla=lean*.45;
    const rows=10+Math.max(0,R(floor-8)-(by+9));
    for(let i=0;i<rows;i++){
      const f=Math.min(1,i/Math.max(9,rows-1));
      let xx=R(mix(bx+spalla*(1-f)*(1-f),x,f)), w=i===0?5:i<4?6:7;
      box(xx-w-1,by+i,2*w+2,1,'k');box(xx-w,by+i,2*w,1,i>rows-3?d:m);
      if(i<rows-3)box(xx-w,by+i,2,1,l);
      box(xx+w-2,by+i,2,1,d);
    }
    // Stampe sulle maglie: Gengar su JJ, motivo dinosauri Rex su MOSCA, logo Batman su TU.
    const gx=R(bx+spalla*.35);
    if(id==='lui'){
      if(o.back)stamp('gengarBack',gx-6,by+1);
      else stamp('gengarFront',gx-4,by+2);
    }else if(id==='lei'){
      stamp('rexPattern',gx-5,by+1);
    }else if(id==='tu'){
      stamp('batmanLogo',gx-5,by+2);
    }
    testa(pennello,time,id,hx,hy,R(bx+spalla),by,{...o,dir});
    const arms=o.arms||[[-8,18],[8,18]];
    if(!o.skip)for(let i=0;i<2;i++){
      const a=arms[i], d=i*2-1;
      if(a)arm(id,bx+5*d,by+2,bx+a[0],y+a[1],a[2]||0);
    }
    return {x:bx,y,hx,hy};
  }
  function sparkle(x,y,u){
    u=(u%1+1)%1;
    if(u<.28)stamp('shine',x-2,y-2);
    else if(u<.56)stamp('spark',x-3,y-3);
    else if(u<.8)dot(x,y,'6');
  }
  function love(x,y,t,d=1){
    const p=(t%1+1)%1;
    if(p<.85)stamp('cuore',x-3+d*sin(p*4)*2,y-p*10-5);
  }
  function confetti(cx,cy,t){
    if(t<0||t>2.2)return;
    for(let i=0;i<35;i++){
      const u=t-.03*(i%7);
      if(u<0)continue;
      let a=i*2.4, x=cx+sin(a)*46*u+2*sin(12*u+i),y=cy-(40+i%8*8)*u+56*u*u;
      if(y>259||x<4||x>176)continue;
      let w=1+(R(u*9+i)%2);
      box(x,y,w,3-w,['Y','i','W','8','3'][i%5]);
    }
  }
  // Seduti sul tappeto. La macchina scende in grembo e torna su nel giro successivo.
  function fotografi(t,u=-1){
    const s=t%giroFoto, anticipo=u<0?0:ease(u,0,.62);
    const mano=pulse(s,5.97,11.63,.51)*(1-anticipo);
    const stop=ease(s,6.42,7.14);
    const riponi=mix(pulse(s,7.96,11.99,.64),1,anticipo);
    const flash=u<0&&scatti.some(q=>s>=q&&s<q+.118);
    const alza=pulse(s,.12,7.16,.54)*(1-stop)*(1-anticipo);
    const sguardo=pulse(s,6.59,8.08,.32)*(1-anticipo);
    // Dopo lo scarto entrambi alternano applausi vivaci e brevi pause in cui la guardano sorridendo.
    let clap=0;
    if(u>=3.45){
      if(u<fineScarto)clap=ease(u,3.45,3.85);
      else{
        const c=(u-fineScarto)%giroOrso;
        clap=(1-ease(c,1.15,1.55))+pulse(c,2.55,5.25,.35)+pulse(c,6.15,8.55,.35)+ease(c,9.25,giroOrso);
      }
    }
    const battitoTu=sin(time*14-.8), battitoLui=sin(time*14+.6);
    const saltaTu=clap*Math.max(0,battitoTu), saltaLui=clap*Math.max(0,battitoLui);
    const kTu=mix(7,2.2+1.8*battitoTu,clap), kLui=mix(6,2.2+1.8*battitoLui,clap);
    room.shadow(postoTu,244,10);room.shadow(postoAmico,244,10);
    const tu=actor('tu',postoTu,244,{dir:1,
      sway:mano+clap*sin(time*6)*.8,lean:1+mano,duck:-saltaTu,
      nod:sin(time*3.5)*.9-1.1*saltaTu,
      mood:clap>.2?'happy':(u>2.5&&u<3.5)||(s>4.5&&stop<1&&u<0)?'oh':'open',
      arms:[[-kTu,mix(18,15,clap),-1],null]});
    const p=actor('lui',postoAmico,244,{dir:sguardo>.46?-1:1,
      sway:1.55*sin(time*2.7)*alza+clap*sin(time*6+1)*.8,
      lean:2*alza-2*sguardo+(u>=0?1:0),duck:-saltaLui,
      nod:flash?1:sin(time*3.2)*.85-1.1*saltaLui,skip:true,
      mood:clap>.2||sguardo>.7?'happy':u>2.5&&u<3.5?'oh':flash?'wink':'open'});
    const cx=p.x+8*alza,cy=p.y+15-9*alza+(flash?1:0)+4*riponi;
    for(let d of [-1,1]){
      arm('lui',p.x+5*d,p.y+13,mix(cx+2.5*d,p.x+d*kLui,riponi),mix(cy+2.5+(d<0?1:0),p.y+mix(19,15,clap),riponi),d);
    }
    if(riponi<1){
      ctx.save();ctx.globalAlpha=1-riponi;
      stamp('telefono',cx-3,cy-5);ctx.restore();
      if(flash){
        stamp('spark',cx+3,cy-6);
        for(let d of [-1,1])stroke(cx+5,cy-2+3*d,cx+10,cy-2+6*d,1,'6');
        box(cx+6,cy-2,5,1,'W');
      }
    }
    const destX=mix(tu.x+kTu,p.x-7,mano),destY=mix(tu.y+mix(18,15,clap),p.y+12,mano)-3*sin(PI*mano);
    arm('tu',tu.x+5,tu.y+13,destX,destY,mano>.1?-1:1);
    if(mano>.9&&u<0){
      stamp(['.kkkkk.','kSSSSSk','kSssssk','.kk...k'],destX-2,destY-1);
      if(s>6.49&&s<6.87)segni(p.hx-8,p.hy-3,-1);
    }
    if(s>3.7&&s<4.65&&u<0)segni(tu.hx-7,tu.hy-2,-1);
    if(clap>.5){
      sparkle(p.x+11,p.hy+2,time*1.6);
      sparkle(tu.x-10,tu.hy+2,time*1.6+.45);
      if(battitoLui>.35)segni(p.hx+8,p.hy-1,1);
      if(battitoTu>.35)segni(tu.hx-8,tu.hy-1,-1);
    }
  }
  function segni(x,y,d){
    stroke(x+3*d,y-1,x+6*d,y-4,1,'6');
    box(x+d*5-1,y+2,3,1,'Y');
    stroke(x+d,y-3,x+d,y-5,1,'W');
  }
  // Ogni posa ha una posizione per il gomito e una per il polso.
  function foto(t){
    fotografi(t);
    const riposo=[-8,16,-7,18,8,16,7,18,0,0,0];
    const bacio=ease(t,3.54,4.07);
    const pose=[
      [-9,17,-3,12,10,16,6,18,-2,-1,1],          // Mento sul dorso della mano
      [-10,16,-6,18,11,14,10,6,2,-1,-1],         // Capelli dietro l'orecchio
      [-10,16,-4-10*bacio,11-bacio,9,16,5,18,-1,0,1],
      [-10,16,-6,10,10,16,6,10,1,-1,-1]          // Incornicia il viso
    ];
    const tempi=[.09,1.59,2.84,4.43,6.53];
    let a=riposo;
    for(let i=0;i<tempi.length;i++){
      const b=pose[i]||riposo, p=ease(t,tempi[i],tempi[i]+(i===4?.5:.36));
      a=a.map((v,j)=>mix(v,b[j],p));
    }
    const posa=t<1.78?0:t<3.03?1:t<4.64?2:3;
    const attiva=t>.31&&t<6.79;
    room.shadow(X,Y,11);
    const h=actor('lei',X,Y,{dir:-1,skip:true,lean:a[8],nod:a[9]+.55*sin(time*3.6),sway:a[10],
      bacio:posa===2&&t>3.18&&t<4.28,
      mood:attiva?['proud','wink','happy','wink'][posa]:t>6.5&&t<8.5?'happy':'open'});
    for(const d of [-1,1]){
      const j=d<0?0:4, ex=h.x+a[j],ey=h.y+a[j+1],wx=h.x+a[j+2],wy=h.y+a[j+3];
      for(const [w,c] of [[5,'k'],[3,'{'],[2,')']]){
        stroke(h.x+5*d,h.y+13,ex,ey,w,c);
        stroke(ex,ey,wx,wy,w,c);
      }
      stroke(ex-1,ey-1,wx-1,wy-1,1,'W');
      miniRex(mix(ex,wx,.35),mix(ey,wy,.35));
      if(wy<h.y+14&&d>0&&posa===1)stamp('ciocca',wx-2,wy-2);
      else stamp('dita',wx-2,wy-1,d>0||(posa===2&&bacio>.46));
    }
    if(t>3.88&&t<4.82){
      const p=unit((t-3.88)/.94);
      const x=h.x-16-9*p,y=h.y+6-9*p;
      if(p<.83)stamp('cuore',x-3,y-3);
      else sparkle(x,y,p-.83);
    }
    if(attiva)sparkle(h.hx+12,h.hy-1,t*1.25);
    if(t>8.5)sparkle(h.hx+11,h.hy+1,t*.63);
    pacco(regalo,fondo,-1);
  }
  // TU allunga le mani tre volte, MOSCA protegge il cucciolo.
  function seduti(s,u=-1,show=0){
    const attesa=u<0, quiet=attesa?1:1-ease(u,0,.4);
    const reach=quiet*(pulse(s,.5,1.58,.42)+pulse(s,1.65,2.77,.4)+pulse(s,2.85,4.34,.42));
    const pet=quiet*(1-pulse(s,3.38,5.25,.36));
    const gira=pulse(s,2.52,6.16,.55)*quiet;
    const carica=pulse(s,3.55,4.32,.19)*quiet;
    const colpo=pulse(s,4.14,4.69,.15)*quiet;
    const reazione=pulse(s,4.29,4.89,.1)*quiet;
    // Se viene toccato il pacco durante la gag, completa comunque il rientro.
    const fase=s>=4.43&&s<9.35?(attesa?s:Math.max(s,7.05)+u):0;
    const gatto=fase?1-ease(fase,7.21,7.69):0;
    const chiudi=pulse(fase,7.09,7.97,.28);
    const scuoti=pulse(fase,7.49,8.31,.19)*sin((fase-7.49)*PI*4.6);
    const sistema=pulse(fase,7.65,8.96,.4);
    const sorpresa=pulse(fase,7.94,8.96,.19);
    const blink=(fase>=7.32&&fase<7.94)||(fase>=8.39&&fase<8.54);
    const beat=sin(time*11), clap=u>3.7&&(u<5.68||show>.64);
    room.shadow(postoTu,244,10);room.shadow(postoAmico,244,10);
    const k=clap?2+1.5*beat:7;
    const mano=d=>[d*mix(k-2*gatto,8,sistema)+2*scuoti,
      mix(clap?15:18,8+chiudi,sistema),d*(1+gatto+2*sistema)];
    const tu=actor('tu',postoTu,244,{dir:1,lean:2*reach-2*reazione+2*scuoti,
      nod:mix(sin(time*3)*.65,1,gatto)+2*chiudi-sorpresa+reach,
      sway:4*reach-2*reazione+scuoti,gatto,
      mood:blink?'hug':sorpresa>.38||reazione>.4?'oh':clap||reach>.5?'happy':'open',
      arms:[-1,1].map(d=>{
        const [ax,ay,bend]=mano(d);
        return [mix(ax,d<0?10:14,reach),mix(ay,d<0?22:17,reach),mix(bend,d<0?3:0,reach)];
      })});
    if(gatto>.45)for(let d of [-1,1])stamp('guanto',tu.x+mano(d)[0]-2,tu.y+17);
    if(fase>8.52&&fase<8.93)sparkle(tu.hx-6,tu.hy+5,(fase-8.52)*2);
    const l=actor('lei',postoAmico,244,{dir:gira>.46?-1:1,lean:-gira+show,sway:-2*colpo,
      mood:clap?'happy':gira>.7?'wink':attesa?'proud':'open',nod:sin(time*3.6)*.62-(attesa?1:0),
      arms:[null,null]});
    state.lap=[l.x,l.y+26];
    const px=l.x+mix(6,2+3*sin(time*5),pet);
    const py=l.y+mix(21,12-Math.abs(sin(time*5)),pet);
    arm('lei',l.x+5,l.y+13,px,py,3);
    state.pat=[px,py];
    const tx=mix(l.x-6+3*carica,tu.x+7,colpo);
    const ty=mix(l.y+18-7*carica,tu.y+14,colpo);
    arm('lei',l.x-5,l.y+13,tx,ty,-1);
    if(colpo>.45)stamp(['.kkkk.','kSSSSk','kSsSsk','.kkkk.'],tx-3,ty-1);
    if(attesa&&s>=4.29&&s<4.56){
      stamp(s<4.43?'spark':'shine',tx-2,ty-4);
      segni(tu.hx-9,tu.hy-1,-1);
    }else if(gatto){
      if(s<5.12)segni(tu.hx-7,tu.hy-2,-1);
      if(s>6.52)sparkle(l.hx+10,l.hy,s);
    }else if(attesa&&gira<.2){
      sparkle(l.hx+10,l.hy,s);sparkle(l.hx+13,l.hy+5,s+.47);
    }else if(show>.5){
      sparkle(l.hx+9,l.hy-2,time*1.32);
    }
  }
  function segreto(s){
    seduti(s);
    room.shadow(X,Y,11);
    const peek=pulse(s,2.57,6.89,.43);
    const p=actor('lui',X,Y,{dir:-1,sway:-1.3*peek,lean:-1.4*peek,nod:sin(3*time)*.9+.4-peek*1.8,
      mood:peek>.6?'oh':s>6.92&&s<8.58?'happy':'open',arms:[[-7,18],[7,18]]});
    if(s>4.33&&s<5.12)segni(p.hx+8,p.hy,1);
    pacco(regalo,fondo,-1);
  }
  // Il coperchio, il fiocco e il nastro si possono muovere separatamente.
  function pacco(x,y,u,inside=null){
    function wrap(x,y,w,h,c){box(x,y,w,h,cartaPixel(c))}
    const ribbon=ease(u,.86,1.64),lid=ease(u,1.65,2.55);
    x=R(x); y=R(y);
    room.shadow(x,y,11);
    box(x-9,y-12,18,13,'k');box(x-8,y-11,16,4,'D');
    if(inside)inside();
    box(x-9,y-9,18,10,'k');wrap(x-8,y-8,16,8,'R');
    wrap(x+5,y-8,3,8,'X');wrap(x-8,y-2,16,2,'X');
    wrap(x-8,y-8,1,6,'i');
    if(ribbon<.94){
      box(x-2,y-8,4,8,'Y');box(x,y-8,2,8,'7');
      box(x-8,y-6,16,2,'Y');
    }else{
      box(x-2,y-8,4,8,'7');box(x-1,y-8,2,8,'Y');
    }
    if(u<0){
      stamp('lid',x-10,y-14);stamp('nodo',x-7,y-19);
      sparkle(x+10,y-14,time*1.4);sparkle(x-11,y-6,time*1.4+.5);
      return;
    }
    let sign=lei?-1:1;
    let ly=y-14-17*sin(lid*PI)+lid*12, lx=x+sign*lid*(lei?26:24);
    if(!lei&&lid>0&&lid<1){
      let frame=R(4*lid)%4;
      if(frame===1||frame===3){
        box(lx-2,ly-8,5,21,'k');wrap(lx-1,ly-7,3,19,'R');box(lx-1,ly,3,4,'Y');
      }else stamp('lid',lx-10,ly);
    }else stamp('lid',lx-10,ly);
    if(ribbon<.27)stamp('nodo',x-7,y-19-ribbon*10);
    else for(let j of [-1,1]){
      const k=(ribbon-.27)/.73, xx=x+j*(6+12*k),yy=y-17+17*k-10*sin(k*PI);
      for(let i=0;i<11;i++)box(xx+j*(i-5),yy-1+sin(i*.76+k*PI)*1.6,2,2,i%5?'Y':'7');
    }
  }
  function pubblico(u,start,show=0){
    if(lei)fotografi(start,u);
    else seduti(start%giroSegreto,u,show);
  }
  function centroPacco(u){
    return R(mix(regalo,X-4,ease(u,.54,.88)));
  }
  function apri(u){
    const dip=pulse(u,2.29,4.12,.62), rise=ease(u,3.15,4.51);
    const wobble=lei?0:sin(u*28)*pulse(u,.75,1.52,.23);
    const tx=centroPacco(u)+R(wobble*2);
    const prendi=ease(u,.11,.58), piega=prendi*(1-ease(u,3.3,4.52));
    const oggetto=R(mix(tx,X,ease(rise,.36,1)));
    room.shadow(X,Y,11);
    const h=actor(hero,X,Y,{dir:-1,skip:true,duck:dip*3,sway:-piega*(X-tx)*.58,lean:-2*piega,nod:dip*1.6,
      mood:u<.8?'happy':u<3.1?'open':u<4?'oh':lei?'tears':'happy',cry:lei&&u>3.9});
    const oy=R(mix(fondo-10,228,rise));
    const obj=()=>{if(lei&&rise>0)stamp(toy,oggetto-9,oy,false,1,fondo-9-oy)};
    const lid=ease(u,1.65,2.55),pull=ease(u,.86,1.58);
    function hands(front){
      for(let d of [-1,1]){
        let a=R(mix(X,tx,prendi)+d*mix(7,3,prendi)),b=h.y+18;
        b=mix(b,fondo-17,prendi);
        if(u>.86&&u<1.65){
          a=tx+d*(3+pull*6); b=fondo-17-5*sin(pull*PI)+3*pull;
        }else if(u>=1.65&&u<2.55){
          const slide=lei?-1:1, lift=sin(PI*lid);
          a=tx+d*(9-4*lid)+slide*7*lift;
          b=fondo-14-10*lift+3*lid;
        }else if(u>=2.55){
          a=oggetto+d*(5+3*rise);
          b=mix(fondo-11,fondo-9,ease(u,2.55,3.1));
          if(u>=3.15)b=mix(fondo-9,oy+11,rise);
        }
        if(!front)arm(hero,h.x+5*d,h.y+13,a,b,d);
        else if(u<2.55||rise>.22)stamp('hand',a-2,b-1);
      }
    }
    if(!lei&&u>=3.15){
      estraiRasoio(h,u,rise);
      confetti(centroPacco(u),fondo-16,u-3.45);
      return;
    }
    hands(false);
    pacco(tx,fondo,u,obj);
    hands(true);
    if(u>2.66&&u<3.69){sparkle(tx-10,fondo-21,u*2);sparkle(tx+9,fondo-22,u*2+.42)}
    confetti(centroPacco(u),fondo-16,u-3.45);
    if(rise>.3){sparkle(oggetto-13,oy,u*2);sparkle(oggetto+12,oy+3,u*2+.4)}
  }
  // Il pupazzo si avvicina al destinatario. Le mani seguono i lati durante tutto il gesto.
  function tieni(h,px,py,zoom=1,hug=0){
    px=R(px);py=R(py);
    const vicino=R(9*zoom)>=14;
    const rows=forme[vicino?'orsoVicino':toy];
    const mx=rows[0].length>>1, my=rows.length>>1;
    const w=R(9*zoom), r=w;
    let fingers=[];
    for(let d of [-1,1]){
      const hx=px+d*(w-1),hy=py+R(zoom*2);
      arm(hero,h.x+d*5,h.y+13,hx,hy,d*1.6,false);
      fingers.push([hx,hy,d]);
    }
    // Nel primo piano si leggono le tasche, i polsini e le cuciture del giubbotto.
    for(let j=-r;j<=r;j++)for(let i=-w;i<=w;i++){
      const color=rows[my+R(j*my/r)][mx+R(i*mx/w)];
      if(color&&color!=='.')dot(px+i,py+j,color);
    }
    for(let [hx,hy,d] of fingers){
      if(hug>.08){
        arm(hero,hx+d,hy-2,hx-d*4*hug,hy+d,0);
      }else{
        stamp('hand',hx-2,hy-1);
        if(zoom>1.3)box(hx-d*2,hy,1,1,'S');
      }
    }
  }
  function abbracci(u){
    const t=u-fineScarto, s=t%giroOrso;
    const baci=pulse(s,2.55,5.95,.42);
    const show=pulse(s,5.75,9.05,.68);
    const hug=unit(1-baci-show)*ease(t,0,.52);
    const sway=sin(4.09*t)*hug*2.7;
    const stretto=hug*(.86+.14*sin(6.5*t));
    // 5 baci chiari e ritmati: MOSCA porta l'orsetto leggermente a sinistra e lo avvicina dolcemente a ogni bacio.
    const spots=[-1,1,0,-1,1];
    let smack=0, spot=0;
    if(s>=2.85&&s<5.95){
      const kIdx=Math.min(spots.length-1,Math.floor((s-2.85)/.62));
      const kp=((s-2.85)%.62)/.62;
      smack=sin(PI*unit(kp/.55))*baci;
      spot=spots[kIdx];
    }
    room.shadow(X,Y,11);
    let h=actor('lei',X,Y,{dir:-1,skip:true,
      lean:sway*.57-1*show-1.8*smack,
      sway:sway+1.6*baci-1*smack,
      nod:stretto*1.6-show+(.9+spot*.5)*smack-.4*baci*(1-smack),
      bacio:baci>.35,
      mood:show>.52?'tears':baci>.35?'happy':'hug',cry:true});
    // Movimento leggero: orsetto leggermente a sinistra, poi avvicinato dolcemente al viso per il bacio.
    const px=h.x+sway*.42-5*show-10.5*baci+3.2*smack;
    const py=h.y+19-stretto+6*show+show*.6*sin(5*t)-1.4*baci-1*smack+spot*.8*baci;
    tieni(h,px,py,1+.75*show,stretto);
    if(hug>.55){
      love(h.hx-8,h.hy,t*.71,-1);
      love(h.hx+10,h.hy+1,t*.71+.31);
    }
    // Cuori classici che escono direttamente dal punto di ogni singolo bacio, senza sovrapporsi a quelli dell'abbraccio.
    for(let k=0;k<spots.length;k++){
      const age=s-(2.99+k*.62);
      if(age<0||age>1.15)continue;
      const dirK=k%2?1:-1;
      const kx=px+4, ky=py-5+spots[k]*1.5;
      const hx=kx+dirK*(2+(k%3)*2.5)*age+sin(age*7+k)*1.4;
      const hy=ky-2-age*16;
      stamp('cuore',hx-3,hy-3);
      if(age<.18)sparkle(kx+dirK*2,ky-3,age*5);
    }
    if(show>.35){
      sparkle(px-15,py-6,t*1.25);
      sparkle(px+16,py-4,t*1.25+.41);
      sparkle(px+13,py+11,t+.63);
    }
  }
  // Il palmo si muove insieme al manico anche nelle due passate sul viso.
  function oneBlade(x,y,grande=false,clip=100){
    stamp(grande?'rasoioGrande':'rasoio',x-(grande?4:3),y,false,1,clip);
  }
  function estraiRasoio(h,u,rise){
    const mostra=ease(u,4.03,4.68);
    const x=R(mix(centroPacco(u),X+12,mostra)),y=R(mix(fondo-10,227,rise)-8*mostra);
    const presa=Math.min(fondo-8,y+11);
    for(let d of [-1,1]){
      const hx=d>0?x:mix(x-3,X-7,mostra), hy=d>0?presa:mix(presa+2,235,mostra);
      arm('lui',h.x+d*5,h.y+13,hx,hy,d,false);
    }
    pacco(centroPacco(u),fondo,u,()=>{oneBlade(x,y,false,fondo-9-y)});
    if(presa<fondo-10){
      stamp('hand',x-2,presa-1);
      stamp('hand',mix(x-3,X-7,mostra)-2,mix(presa+2,235,mostra)-1);
    }
    if(mostra>.5){sparkle(x+5,y-2,time*1.6);sparkle(x-4,y+6,time*1.6+.5)}
  }
  function barba(x,y,stile,crescita,taglio,prima,inizio){
    const lunga=forme.lunga, nuova=forme[stile], vecchia=forme[prima];
    for(let j=0;j<lunga.length;j++){
      for(let i=0;i<17;i++){
        const d=i-8, sinistra=d<0;
        // Il bordo tagliato segue la testina, prima a sinistra e poi a destra.
        const passata=sinistra?ease(taglio,0,.435):ease(taglio,.56,1);
        const corto=passata>0 && j>=Math.ceil(12-12*passata);
        const preso=crescita>0 && j<=Math.round(12*crescita);
        let c=corto?nuova[j]?.[i]:preso?lunga[j][i]:inizio?'.':vecchia[j]?.[i];
        if(!c||c==='.')continue;
        dot(x+d,y+j,c);
      }
    }
    // Piccoli ciuffi cadono soltanto durante il taglio.
    for(let k=0;k<14;k++){
      const side=k<7?-1:1, z=taglio*2-(side>0?1:0)-.1-(k%7)*.115;
      if(z<=0||z>=.6)continue;
      const xx=x+side*(1+(k*5)%6+4*z),yy=y+10-(k%7)+18*z*z;
      box(xx,yy,2,1,k%2?'l':'L');dot(xx+1,yy+1,'k');
    }
  }
  function fan(t,i){
    const r=pulse(t,3.98,7.78,.32), risata=pulse(t,.87,2.38,.29);
    for(const [id,x,d] of [['tu',postoTu,-1],['lei',postoAmico,1]]){
      const battito=sin(14*time+d), salta=(r+risata)*Math.max(0,battito);
      const ride=r>.12||risata>.3;
      // Entrambi applaudono a due mani, a turni leggermente sfalsati.
      const clap=r*ease(t,3.98+((i%2===0)===(d===1)?0:.27),4.59);
      const a=7-(3.5+2*battito)*clap;
      room.shadow(x,244,10);
      const h=actor(id,x,244,{dir:1,lean:ride?d:1,nod:.6*sin(5*time+d)-1.6*salta,
        duck:-salta,sway:r*sin(6*time+d),mood:ride?'happy':t>2&&t<3.96?'oh':'open',
        arms:[[-a,18-3*clap,-1],[a,18-3*clap,1]]});
      if(id==='lei')state.lap=[h.x,h.y+26];
      if(ride&&battito>.22)segni(h.hx+d*8,h.hy-1,d);
      if(r>.5&&d===1)love(h.hx+3,h.hy-1,t*.84,d);
      if(r>.5&&d===-1)sparkle(h.hx-11,h.hy+1,t*1.75);
    }
  }
  // Coordinate locali rispetto al mento. Le mani tornano ai fianchi prima della rasatura.
  function modellaBarba(i,t){
    const u=ease(t,.78,1.58);
    if(i===0){
      // Due mani sulle guance, poi un unico tiro verso il basso.
      const x=6-4*u+sin(2*PI*u), y=12*u;
      return {crescita:u,sx:-x,sy:y,dx:x,dy:y,cenno:1-2*u,inclina:0};
    }
    if(i===1){
      // Due tirate alternate. Una mano tiene la guancia, l'altra prende la punta.
      const prima=ease(t,.73,1.09), seconda=ease(t,1.17,1.59);
      const cambia=ease(t,1.03,1.31), prendi=ease(t,.85,1.16);
      const crescita=(prima+seconda)*.5;
      return {crescita,
        sx:mix(-1.5,-6,cambia),sy:mix(6*prima,0,cambia),
        dx:mix(6,1.5,prendi),dy:12*crescita*prendi,
        cenno:1-2*prima+2*cambia-2*seconda,
        inclina:1.55*(1-2*cambia)};
    }
    // Friziona le guance, poi apre i palmi e lascia scattare la barba.
    const sfrega=ease(t,.68,1.32), scatto=ease(t,1.32,1.56);
    const giro=4*PI*sfrega;
    const x=5.5+1.6*sin(giro)+4*scatto;
    const y=1.5-2*Math.cos(giro)+3*scatto;
    return {crescita:.28*sfrega+.72*scatto,
      sx:-x,sy:y,dx:x,dy:y,cenno:Math.cos(giro)-2*scatto,inclina:sin(giro)};
  }
  function specchio(u,start){
    const elapsed=u-fineScarto, intro=durataMostra;
    const passati=Math.max(0,elapsed-intro);
    const ciclo=Math.floor(passati/durataTaglio);
    const i=ciclo%stili.length,t=passati%durataTaglio;
    const stile=stili[i];
    // Appoggia il OneBlade, prende le guance e tira la barba fino alla punta.
    const back=i===2&&t>=4.63&&t<6.33;
    const tele=i===2?Math.max(pulse(t,4.5,4.76,.09),pulse(t,6.2,6.46,.09)):0;
    const ammicca=i===2&&t>=6.33&&t<7.85;
    const abbassa=i===2?pulse(t,6.62,7.62,.22):0;
    const appoggia=Math.max(pulse(t,0,2.27,.39),i===2?pulse(t,4.35,7.85,.28):0);
    const mani=ease(t,.39,.78)-ease(t,1.58,1.88);
    const gesto=modellaBarba(i,t), tira=gesto.crescita;
    const taglio=unit((t-2.27)/1.62);
    const posa=pulse(t,4.03,7.85,.39), gira=pulse(t,4.6,7.4,.42);
    const usa=pulse(t,1.88,4.28,.39);
    const alza=pulse(elapsed,0,intro,.3);
    const esordio=ciclo===0;
    if(elapsed<intro)pubblico(u,start);else fan(t,i);
    const px=R(X-gira*(i===0?2:i===1?4:ammicca?2:0));
    room.shadow(px,Y,11);
    const tic=sin(time*6), stupore=t>1.5&&t<2.1;
    let h=actor('lui',px,Y,{dir:-1,back,ammicca,skip:true,
      lean:back?0:ammicca?-1.6:posa*(i===0?2:i===1?-2:1)-usa+mani*gesto.inclina,
      nod:back?.5*sin(time*4):ammicca?-1+.3*sin(time*5):-posa*2+usa+tic*.58+mani*gesto.cenno,
      sway:back?.7*sin(time*4):ammicca?-1:(-gira+posa*sin(time*4)*.68),
      mood:stupore?'oh':usa>.5||mani>.8?'hug':ammicca?(abbassa>.28?'wink':'happy'):posa>.4?(i===2?'happy':'wink'):'open'});
    const cx=h.hx-1,cy=h.hy+10;
    const side=taglio<.5?-1:1;
    const pass=ease(taglio,0,.435)-ease(taglio,.435,.56)+ease(taglio,.56,1);
    const shift=ease(taglio,.435,.56);
    const pianoX=X+14,pianoY=Y-12;
    const bx=R(mix(mix(px+12+alza*2,cx-3+shift*7,usa),pianoX,appoggia));
    const by=R(mix(mix(219+4*posa-3*alza,cy+10-10*pass,usa),pianoY,appoggia));
    const grande=alza>.42;
    const presa=by+(grande?14:11)-R(3*Math.max(usa,appoggia));
    const pose=[[-7,12],[-10,15],[-10,10]][i];
    const fx=px+mix(-7,pose[0]+(i===0?sin(t*11):0),posa);
    const fy=h.y+mix(17,pose[1]+(i===2?2*tic:0),posa);
    const sx=R(back?h.x-9:ammicca?mix(h.x-8,cx-6,abbassa):mix(fx,cx+gesto.sx,mani));
    const sy=R(back?h.y+18:ammicca?mix(h.y+17,h.hy+7+abbassa,abbassa):mix(fy,cy+gesto.sy,mani));
    const dx=R(back?h.x+9:ammicca?h.x+8:mix(bx,cx+gesto.dx,mani));
    const dy=R(back?h.y+18:ammicca?h.y+18:mix(presa,cy+gesto.dy,mani));
    if(appoggia>.8)room.shadow(pianoX,Y+4,5);
    arm('lui',h.x-(back?6:5),h.y+13,sx,sy,back?-2:ammicca?-2:-1-2*Math.max(mani,posa),false);
    arm('lui',h.x+(back?6:5),h.y+13,dx,dy,back?2:ammicca?1:2+2*usa+mani,false);
    if(!back)barba(cx,cy,stile,tira,taglio,stili[(i+2)%3],esordio);
    if(i===2&&!back&&posa>.15){
      const occhiali=pulse(t,4.08,7.78,.24);
      const yy=h.hy+6-R((1-occhiali)*6)+R(abbassa*2);
      if(occhiali>.5)box(cx-7,h.hy+9,15,1,'S');
      if(abbassa>.35){
        // Sguardo ammiccante sopra la montatura abbassata: occhi che guardano verso MOSCA e TU con strizzata d'occhio.
        box(cx-6,h.hy+6,13,2,'S');
        // Occhio sinistro (verso MOSCA e TU): aperto che guarda a sinistra.
        box(cx-4,h.hy+6,2,2,'k');dot(cx-3,h.hy+6,'W');
        // Occhio destro: strizzata d'occhio ammiccante!
        dot(cx+3,h.hy+6,'k');dot(cx+2,h.hy+7,'k');dot(cx+4,h.hy+7,'k');
      }
      if(occhiali>.03)stamp('occhialiFoto',cx-8,yy);
      if(abbassa>.35&&t>6.72&&t<7.5)sparkle(cx-7,yy+1,t*2.8);
    }
    oneBlade(bx,by,grande);
    if(mani>.55){
      stamp('palmo',sx-3,sy-2);
      stamp('palmo',dx-2,dy-2,true);
      if(i===0&&tira>.05&&tira<.98){
        for(const [x,y,d] of [[sx,sy,-1],[dx,dy,1]]){
          stroke(x+d*5,y-3,x+d*6,y-6,1,'6');
          dot(x+7*d,y-2,'W');
        }
      }else if(i===1){
        if(t>.80&&t<1.09)segni(sx-3,sy,-1);
        if(t>1.24&&t<1.59)segni(dx+3,dy,1);
      }else if(i===2&&t>.72){
        if(t<1.33){
          for(const [x,y,d] of [[sx,sy,-1],[dx,dy,1]]){
            stroke(x+4*d,y-2,x+5*d,y,1,'W');
            dot(x+5*d,y+1,'6');
          }
        }else{
          for(const d of [-1,1])stamp('shine',cx+8*d-2,cy+R(9*tira)-2);
        }
      }
    }else{
      stamp('hand',sx-2,sy-1);
      stamp('hand',dx-2,dy-1);
    }
    // Lampo di teletrasporto viola stile Gengar durante la girata di schiena e il ritorno.
    if(tele>.08){
      for(let k=-8;k<=8;k+=4){
        const hBar=R(24*tele);
        box(px+k,Y-24+(k&4?2:0),2,hBar,k%8===0?'W':'*');
      }
      stamp('spark',px-3,Y-16);
      stamp('shine',px+6,Y-22);
    }
    if(elapsed<intro){sparkle(bx-5,by-1,elapsed*1.4);sparkle(bx+5,by+6,elapsed*1.4+.5)}
    if(stupore)segni(h.hx-9,h.hy-1,-1);
    if(usa>.6){
      const q=R(2*sin(time*35));
      for(let j=0;j<2;j++)box(bx+side*(5+j),by+4+q+3*j,1,2,j?'6':'W');
    }
    if(back){
      sparkle(px-9,h.y+14,t*1.5);sparkle(px+9,h.y+18,t*1.5+.5);
    }else if(posa>.45){
      sparkle(h.hx-10,h.hy+4,t*1.15);sparkle(h.hx+9,h.hy-2,t*1.15+.56);
      if(i!==2)sparkle(bx+3,by-3,t*1.15+.2);
      if(t>4.2&&t<4.55)stamp('shine',h.hx-6+R(7*(t-4.2)),h.hy+4);
    }
  }
  function dopo(u,start){
    if(lei){pubblico(u,start);abbracci(u)}
    else specchio(u,start);
    const shrink=ease(u,4.81,5.53);
    if(shrink<1){
      ctx.save();ctx.globalAlpha=1-shrink;
      pacco(centroPacco(u),fondo,5);ctx.restore();
    }
    confetti(centroPacco(u),fondo-16,u-3.45);
  }
  function stupore(a,u){
    const eta=a-impatto;
    for(const [i,id] of ['tu',lei?'lui':'lei',hero].entries()){
      const x=[postoTu,postoAmico,X][i], y=i===2?Y:244;
      const sobbalzo=pulse(eta-i*.05,0,.42,.18);
      const tiene=i===2&&u>=4;
      room.shadow(x,y,10);
      const p=actor(id,x,y,{dir:1,lean:2,sway:1,nod:-1-3*sobbalzo,
        mood:'oh',stupore:true,skip:tiene&&lei,
        arms:[-1,1].map(d=>[d*8,17-6*sobbalzo,d])});
      if(!lei&&id==='lei')state.lap=[p.x,p.y+26];
      if(tiene){
        if(lei)tieni(p,p.x,p.y+21);
        else oneBlade(p.x-8,p.y+9);
      }
      if(sobbalzo>.15)segni(p.hx+8,p.hy,1);
    }
    if(u<4)pacco(u<0?regalo:centroPacco(u),fondo,u);
  }

  function babbo(a){
    const b=a-impatto, stordito=b>=0&&b<1.12;
    const spavento=pulse(b,1.12,1.98,.16);
    const lato=ease(a,2.52,3.04)-ease(a,4.08,4.52);
    const gesto=pulse(a,3,3.97,.3);
    const salita=unit((a-4.52)/.55);
    const x=148-R(20*lato);
    // I piedi entrano per primi. Il bordo del condotto nasconde il cappello.
    const caduta=unit((a-.2)/(impatto-.2));
    const y=R(205-32*(1-caduta*caduta)-34*salita*salita
      -3*pulse(b,0,.26,.12)-3*spavento-9*sin(PI*lato)+2*lato);
    const testaX=x+(stordito?R(1.3*sin(13*b)):R(gesto));
    const testaY=y-24+R(2*pulse(b,-.04,.18,.08)+(stordito?1:0));
    const volo=b<0||a>=4.52;
    if(y+3<180)return;
    ctx.save();
    if(volo){
      ctx.beginPath();ctx.rect(133,180,31,34);ctx.clip();
    }
    for(const d of [-1,1]){
      const alza=volo?1:Math.max(spavento,d===1?gesto*.58:0);
      const punta=d===1?gesto:0;
      const mx=x+d*R(9+alza*2+2*punta),my=y-3-R(12*alza)+R(4*punta);
      stroke(x+5*d,y-9,mx,my,5,'k');stroke(x+5*d,y-9,mx,my,3,'R');
      box(mx-2,my-2,5,3,'W');
      stamp(['.kkk.','kRRXk','kRXXk','.kkk.'],mx-2,my-(alza>.8?5:0));
    }
    stamp([
      '...kkkkkkkkkkk...','..kRRRRWWRRRXXk..','.kRRRRRWWRRRRXXk.',
      '.kRRRRRWWRRRRXXk.','kRRRRRRWWRRRRXXXk','kkkkkkYYYYYkkkkkk',
      'kpppppYkkkYpppppk','kkkkkkYYYYYkkkkkk','kRRRRRRWWRRRRXXXk',
      'kWWWWWWWWWWWWWWZk','.kZZZZZZZZZZZZZk.','..kkkkkkkkkkkkk..'
    ],x-8,y-11);
    for(const d of [-1,1]){
      const fx=x+d*R(6-3*lato),fy=y+R(2*lato)-(volo?2:0);
      stamp(['.kkkk..','kRRRXk.','kRRXXk.','kppppkk','kLLpppk','kkkkkkk'],fx-3,fy-2,d<0);
    }
    stamp([
      '.....kkkkkkkk....','...kkRRRRRRXXk...','..kRRRRRRRRRXXk..',
      '.kRRRXRRRRRRRXk..','.kXXkkkkkkkkkkkk.','kkkkWWWWWWWWWWWk.',
      'kWWkWWWWWWWWWWZk.','kWZkZZZZZZZZZZZk.','.kkkWSSSSSSSSSWk.',
      '...kWSSSSSSSSSWk.','...kWSiSSSSSiSWk.','..kWWWSSiiiSSWWWk',
      '..kWWWWWWWWWWWWZk','...kWWWWWWWWWWZk.','...kZWWWWWWWWZZk.',
      '....kZWWWWWWZZk..','.....kkZZZZZkk...','.......kkkkk.....'
    ],testaX-9,testaY);
    for(const d of [-1,1]){
      const ex=testaX+d*3,ey=testaY+9;
      if(stordito){
        for(let i=-1;i<=1;i++){dot(ex+i,ey+i,'k');dot(ex+i,ey-i,'k')}
      }else{
        box(ex-1,ey-1,3,3,'W');box(ex+R(gesto),ey-1+R(gesto),2,2,'k');
      }
    }
    if(spavento>.1||stordito)box(testaX-1,testaY+13,2,2,'D');
    else box(testaX-1,testaY+13,3,1,'r');
    ctx.restore();
    if(stordito){
      for(let i=0;i<3;i++){
        const q=b*8+i*2*PI/3;
        const bx=R(x+11*sin(q)),by=R(testaY-4+3*Math.cos(q));
        stamp(['..kkkk..','.k|||k..','k|||kkO.','k7|||k..','.kkkk...'],bx-3,by-2,Math.cos(q)<0);
        box(bx+(Math.cos(q)<0?0:-3),by+(sin(q*4)>0?-2:0),3,2,'6');
      }
    }
    if(b>=0&&b<.58)for(const d of [-1,1])for(let i=0;i<4;i++){
      const v=b/.58, size=R((1-v)*(5-i*.6));
      box(x+d*(8+13*v+i),204-v*(8+i*5),size,size,i%2?'Z':'I');
    }
    if(spavento>.3){
      box(x+10,y-27,4,10,'k');box(x+11,y-26,2,5,'Y');box(x+11,y-20,2,2,'Y');
    }
    const p=unit((a-3.18)/(scintilla-3.18));
    if(p>0&&p<1){
      const sx=140+8*p,sy=202+3*p-7*sin(PI*p);
      box(sx-2,sy,5,1,'Y');box(sx,sy-2,1,5,'Y');dot(sx,sy,'W');
    }
    if(state.fiamma>0&&state.fiamma<1)
      for(let i=-1;i<=1;i++)sparkle(148+8*i,201-12*state.fiamma+4*Math.abs(i),state.fiamma);
  }

  function render(ambiente,opened=null,video=false){
    const t=state.storia??ambiente, a=state.babbo;
    state.stupore=a>=impatto&&a<5.13;
    state.fiamma=a<impatto?1:ease(a,scintilla,4.03);
    time=t;
    let u=opened==null?-1:t-opened;
    state.pat=null;
    if(state.game)partita(state.screen,state.game,ambiente-state.kickoff);
    room.start(ambiente);
    if(a>=0)babbo(a);
    if(state.stupore)stupore(a,u);
    else if(u<0){if(lei)foto(t%giroFoto);else segreto(t%giroSegreto)}
    else if(u<fineScarto){pubblico(u,opened);apri(u)}
    else dopo(u,opened);
    animale(pennello,lei,ambiente,u,state);
    room.finish(ambiente);
    const base=1+.22*ease(t,.18,2.46);
    let zoom=base+.36*ease(u,0,1.53);
    if(!lei)zoom+=.23*ease(u,3.35,5.92);
    const campo=pulse(a,0,durataBabbo,.38);
    zoom=mix(zoom,1.19,campo);
    const w=180/zoom,h=320/zoom;
    const sx=(180-w)*mix(.482,.59,campo),sy=(320-h)*(.917+(lei?0:.026*ease(u,3.35,5.92)));
    view.drawImage(world,sx,sy,w,h,0,0,canvas.width,canvas.height);
    view.save();view.scale(scale,scale);
    view.drawImage(state.models,(121-sx)*zoom,(135.4-sy)*zoom,42*zoom,24*zoom);
    if(state.game)view.drawImage(state.screen,(79-sx)*zoom,(167-sy)*zoom,18*zoom,14*zoom);
    state.layout?.(sx,sy,zoom,world);
    if(u>6){view.globalAlpha=ease(u,6,6.4)*(1-campo);auguri(view,t,true)}
    view.restore();
  }
  render.state=state;
  render.preview=room.preview;
  render.picture=room.picture;
  return render;
}
