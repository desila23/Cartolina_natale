// Caratteri disegnati sulla stessa griglia della stanza.
const abc={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'0e04040404040e',J:'1f02020202120c',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',
 O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',
 S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',
 Z:'1f01020408101f','!':'04040404040004','?':'0e110102040004',"'":'04040000000000',
 '.':'00000000000004',' ':'00000000000000'
};
function measure(text){
  return [...text].reduce((w,l)=>w+(l==='.'||l==="'"||l==='!'?3:l===' '?4:6),-1);
}
function lettering(c,text,x,y,size,color){
  let a=R(x-measure(text)*size/2);
  for(let l of text){
    const small=l==='.'||l==="'"||l==='!';
    for(let i=0;i<7;i++){
      const row=parseInt(abc[l].slice(i*2,i*2+2),16);
      c.fillStyle=Array.isArray(color)?color[i]:color;
      for(let j=0;j<5;j++)if(row&(16>>j))c.fillRect(a+(j-(small?2:0))*size,y+i*size,size,size);
    }
    a+=size*(small?3:l===' '?4:6);
  }
}
function label(c,txt,x,y){
  lettering(c,txt,x+1,y+1,1,'#180911');
  lettering(c,txt,x,y,1,'#ffdea2');
}
function arrow(c,x,y){
  for(let i=0;i<4;i++){c.fillStyle='#ffeaac';c.fillRect(x-i,y+i,2*i+1,1)}
  c.fillRect(x-1,y+4,3,3);
}
function star(c,x,y,k){
  c.fillStyle='#ffd176';c.fillRect(x-k,y,k*2+1,1);c.fillRect(x,y-k,1,k*2+1);
  c.fillStyle='white';c.fillRect(x,y,1,1);
}
function auguri(c,t,lei){
  let y=lei?19:11;
  if(lei){c.fillStyle='#190d1aea';c.fillRect(44,y-3,92,13);}
  const text='BUON NATALE';
  lettering(c,text,91,y+1,1,'#361421');
  lettering(c,text,90,y,1,'#ffe6b0');
  for(let i of [-1,1])star(c,90+i*40,y+3,1+R(1+sin(t*3+i)));
}
// Copertine animate. La scena nella stanza comincia solo al primo tocco.
function copertina(canvas,modo,menu=false,t=0){
  const c=canvas.getContext('2d'),s=canvas.width/180;
  const pirata=modo==='lui'&&!menu;
  const rosa=modo==='lei'&&!menu, dark=rosa?'#371632':pirata?'#0c1832':'#161438';
  const p=rosa?['#301932','#482041','#632c52','#91416a','#be5e79','#ea9289','#ffc68d']:
       pirata?['#091b36','#0d2f51','#164c68','#2d7891','#75b7bc','#f7a16b','#f37753']:
       ['#111437','#1e1e4a','#312866','#493c87','#7155a1','#b07bb3','#f8ae99'];
  const accent=rosa?'#ca365a':pirata?'#bd3237':'#7046bd',edge=rosa?'#832141':pirata?'#761e2b':'#40287d',light=rosa?'#ff8b99':pirata?'#ffa46c':'#b8a1fa';
  const paper='#fff1ca', gold='#ffc16c';
  c.save();c.imageSmoothingEnabled=false;c.scale(s,s);
  function b(x,y,w,h,col){c.fillStyle=col;c.fillRect(R(x),R(y),R(w),R(h))}
  function disk(x,y,r,col){for(let j=-r;j<=r;j++){let i=R(Math.sqrt(r*r-j*j));b(x-i,y+j,2*i+1,1,col)}}
  function pic(f,x,y,z=1,flip=false){
    const rows=forme[f]||f;
    rows.forEach((row,j)=>[...row].forEach((a,i)=>{if(a!=='.')b(x+(flip?row.length-1-i:i)*z,y+j*z,z,z,colori[a])}));
  }
  function line(x,y,xx,yy,col,w=1){
    const steps=Math.max(Math.abs(xx-x),Math.abs(yy-y),1);
    for(let i=0;i<=steps;i++)b(x+(xx-x)*i/steps,y+(yy-y)*i/steps,w,w,col)
  }
  b(0,0,180,320,dark);
  let seed=3187;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  for(let y=0;y<240;y++){
    const u=Math.max(0,Math.min(6,(y-8)/31)),i=Math.floor(u);
    b(0,y,180,1,p[i]);
    if(i<6)for(let x=y&1;x<180;x+=2)if(rand()<(u-i)*.8)b(x,y,1,1,p[i+1]);
  }
  for(let i=0;i<80;i++)b(9+rand()*162,14+rand()*153,1,1,rand()<.4?gold:p[5]);
  // Luna crescente, neige et étoiles.
  disk(90,29,12,'#ffc170');disk(90,28,11,paper);disk(95,25,10,p[0]);star(c,95,28,2);
  for(const [x,y,j] of [[24,69,2],[154,53,3],[52,37,2],[128,32,1],[142,113,2],[43,117,1],[115,116,2],[67,25,1],[33,138,2]]){
    star(c,x,y,j+R(sin(3*t+y)));
  }
  for(let x=0;x<180;x++){
    let y=172+8*sin(x/12)+4*sin(x/6);
    b(x,y,1,68,p[3]);b(x,y,1,2,p[5]);
  }
  function mare(){
    // Mare al tramonto. La rotta corre tra il veliero e l'isola del tesoro.
    b(0,164,180,67,'#10436a');
    for(let j=0;j<55;j++){
      b(0,j+164,180,1,j<4?'#72c9d6':j<14?'#2989a9':j<28?'#1a607f':'#163553');
      for(let i=0;i<4;i++)b((rand()*180+5*sin(j+t*2)+180)%180,164+j,2+rand()*9,1,
        i===0?'#99e3df':j<17?'#287498':'#2e7699');
    }
    c.save();c.translate(0,R(1.3*sin(2*t)));
    // Bandiera nera e vele gonfie.
    b(26,118,2,50,dark);b(15,136,2,29,dark);
    for(let i=0;i<13;i++)b(28+i,119+sin(i*.46+t*3),1,8,dark);
    b(31,121,5,4,paper);b(32,125,3,1,paper);
    b(32,123,1,1,dark);b(34,123,1,1,dark);
    for(const [x,y,w,h] of [[15,140,6,9],[15,151,6,9],[27,130,8,10],[27,142,10,16]]){
      b(x-w-1,y-1,w*2+3,1,dark);
      for(let i=0;i<h;i++){
        const a=R(2*sin(PI*i/h));
        b(x-w-a,y+i,w*2+1,1,'#c68657');
        b(x-w-a,y+i,w*2-1,1,paper);
        if(i===2)b(x-w-a,y+i,w*2,1,'#dc4244');
      }
    }
    b(22,150,9,2,'#ac5b25');b(24,147,5,3,gold);b(24,149,5,1,'#c3282f');
    b(9,161,33,3,dark);b(10,162,31,1,gold);
    for(let i=0;i<7;i++)b(11+i,164+i,30-i*2,1,i%3?'#693033':dark);
    for(let i=0;i<4;i++)b(17+5*i,165,2,2,gold);
    b(10,170,7,1,paper);b(15,171,24,1,'#71e6ee');c.restore();
    // Isola con un forziere.
    for(let i=0;i<9;i++)b(140-i,169+i,25+i*2,1,i<3?'#ffe09b':'#d18b53');
    for(let i=0;i<32;i++)b(158+4*sin(i/12),139+i,4,1,i%4?'#66323a':dark);
    for(const [dx,dy] of [[-17,-2],[-12,8],[-9,-10],[12,-9],[14,2],[9,9]]){
      for(let i=0;i<=12;i++){
        let u=i/12,w=R(2.6*sin(PI*u));
        b(159+dx*u,140+dy*u-4*sin(PI*u)-w,2,2*w+1,'#104535');
        b(159+dx*u,139+dy*u-4*sin(PI*u)-w,1,1+w,'#33a778');
      }
    }
    b(140,159,16,12,dark);b(141,160,14,10,'#974135');
    b(141,164,14,2,gold);b(143,160,2,10,gold);b(151,160,2,10,gold);
    b(146,164,4,4,dark);b(147,165,2,2,paper);star(c,154,158,2+R(sin(t*4)));
  }
  if(rosa){
    // Tours enneigées du château au loin.
    for(const [x,y,h] of [[20,146,11],[31,131,18],[42,150,9],[136,151,9],[153,133,16],[164,150,9]]){
      b(x-5,y,11,45,p[2]);b(x-4,y,3,44,p[3]);
      for(let j=0;j<h;j++){let w=R(j*6/h);b(x-w,y-h+j,2*w+1,1,p[1]);b(x-w,y-h+j,1,1,paper)}
      b(x-6,y,13,2,paper);b(x,y-h-6,1,7,p[1]);b(x+1,y-h-6,5,3,gold);
      for(let i=0;i<3;i++){b(x-2,y+5+i*9,2,4,gold);b(x+2,y+5+i*9,1,4,p[4])}
    }
    for(let x=0;x<180;x++){let y=175+6*sin(x/17);b(x,y,1,76,p[1]);b(x,y,1,3,'#ffb5a7')}
  }else if(pirata){
    mare();
  }else{
    // Mer au crépuscule, voilier et phare.
    b(0,169,180,70,p[2]);
    for(let i=0;i<185;i++)b(rand()*180,170+rand()*52,1+rand()*11,1,[p[3],p[4],p[1]][i%3]);
    const v=R(1.4*sin(t*2.6));c.save();c.translate(0,v);
    b(27,129,2,35,dark);b(28,129,9,4,'#ff635b');b(36,131,4,3,'#d33f50');
    for(let j=0;j<21;j++){
      const w=R(j*.65);
      b(26-w,136+j,w,1,paper);b(30,139+j,w,1,'#ffcf98');
    }
    b(18,161,22,4,'#723d55');b(11,164,35,2,gold);
    for(let j=0;j<6;j++)b(12+j,166+j,32-2*j,1,dark);
    for(let x=20;x<=36;x+=5)b(x,167,2,2,gold);
    c.restore();
    for(let i=0;i<32;i++){const w=4+Math.floor(i/10);b(151-w,141+i,w*2+1,1,i%14<7?paper:'#ce475e');b(151+w-2,141+i,3,1,'#a06987')}
    b(143,141,17,2,dark);b(146,133,11,8,dark);b(148,134,7,6,'#ffe488');b(151,134,1,6,p[1]);
    for(let i=0;i<7;i++)b(151-i,126+i,i*2+1,1,dark);
    disk(151,137,3,'#fff6b8');b(142,171,23,4,dark);
    for(let i=0;i<9;i++)b(133+rand()*30,177+i*3,rand()*8+1,1,gold);
  }
  // Primo piano con profilo innevato.
  for(let x=0;x<180;x++){const y=205+7*sin(x/22)+4*sin(x/8);b(x,y,1,60,p[1]);b(x,y,1,5,light);b(x,y,1,2,paper)}
  for(const d of [1,-1])for(const [r,h] of [[28,32],[17,48],[4,61],[37,20]]){
    let x=d>0?r:180-r;
    for(let tier=0;tier<3;tier++){
      let m=h*(.34+.055*tier);
      for(let j=0;j<m;j++){
        const w=R(j*.56),y=222-h+tier*h*.26+j;
        b(x-w,y,w*2+1,1,dark);if(j<m*.67)b(x-w,y,1+R(j*.29),1,j<3?paper:light)
      }
    }
  }
  for(let i=0;i<61;i++){
    let x=(rand()*180+4*sin(t+i)+180)%180,y=(rand()*244+t*(4+4*rand()))%244;
    if((y>45&&y<111)||(y>114&&x>40&&x<140))continue;
    b(x,y,1,1+(i%7===0),i%3?paper:light)
  }
  function title(txt,y,z){
    for(let [a,q] of [[-2,1],[2,1],[0,-2],[0,4],[-1,3],[1,3],[-1,-1],[1,-1]])lettering(c,txt,90+a,y+q,z,dark);
    lettering(c,txt,90,y+2,z,edge);
    lettering(c,txt,90,y,z,['#fffef3','#fff8de','#fff4d5','#ffebb9','#ffe2a1','#ffd58a','#ffc574']);
  }
  title('BUON',49,3);title('NATALE',78,4);
  // Il destinatario spunta dalla busta col sigillo.
  c.save();c.translate(0,R(1.7*sin(t*2.2)));
  function volto(id,x){
    if(id==='lei'){
      // Stessa posa felice del primo istante dello scarto, a scala doppia.
      const box=(i,j,w,h,col)=>b(x-1+2*i,117+2*j,2*w,2*h,colori[col]||col);
      const dot=(i,j,col)=>box(i,j,1,1,col);
      const stamp=(name,i,j,flip)=>pic(name,x-1+2*i,117+2*j,2,flip);
      function stroke(i,j,k,l,r,col){
        const n=Math.max(Math.abs(k-i),Math.abs(l-j),1);
        for(let q=0;q<=n;q++)box(R(mix(i,k,q/n))-(r>>1),R(mix(j,l,q/n))-(r>>1),r,r,col);
      }
      box(-6,12,12,4,'k');box(-5,12,10,4,'f');
      testa({box,dot,stamp,stroke},t,'lei',0,0,0,12,{dir:-1,mood:'happy'});
      return;
    }
    pic(id,x-21,117,2,true);
    b(x-11,137,22,6,dark);b(x-10,137,20,5,colori.S);
    b(x-8,142,16,2,colori.s);b(x-10,144,20,4,colori.V);
    b(x-4,138,8,2,colori.D);b(x-2,139,4,2,'#ee6b77');
    for(let d of [-1,1])b(x+d*7-2,137,4,2,'#f59690');
    if((t+.48)%3.8<.14){
      for(let dx of [-10,2]){b(x+dx,131,6,4,colori.S);b(x+dx,133,6,2,dark)}
    }
  }
  if(menu){volto('lei',68);volto('lui',112)}else volto(modo,90);
  b(42,147,96,59,dark);b(44,149,92,55,'#ad6848');b(44,149,92,52,'#ffcf89');
  for(let i=0;i<25;i++){
    b(45+i*1.82,200-i,90-i*3.64,1,'#ffe8b5');
    b(45+i*1.82,152+i,90-i*3.64,2,'#d4945c');
    b(45+i*1.82,149+i,90-i*3.64,1,paper);
  }
  for(let j=0;j<9;j++)for(let d of [-1,1])b(90+d*(41-4*j),153+2*j,2,1,accent);
  disk(90,177,12,'#be794b');disk(90,175,12,dark);disk(90,175,11,edge);disk(90,174,10,accent);disk(90,173,8,light);disk(90,174,8,accent);
  if(pirata){
    disk(90,175,12,dark);disk(90,175,11,'#194969');
    // Cappello di paglia ricamato sul sigillo.
    for(let j=0;j<9;j++){
      const w=Math.min(7,3+j);
      b(90-w,168+j,w*2+1,1,j<6?'#ffcb59':'#d02538');
      if(j<5)b(90-w+1,168+j,2,1,'#fff2a1');
    }
    b(79,177,23,2,'#f8ae39');b(81,179,19,1,'#ffe391');b(83,180,15,1,'#be6c26');
    star(c,99,167,1+R(sin(4*t)));
  }else pic(['.WW.WW.','WWWWWWW','WWWWWWW','.WWWWW.','..WWW..','...W...'],83,169,2);
  if(!menu){pic('hand',71,144,2);pic('hand',99,144,2)}
  star(c,43,156,2+R(sin(t*4)));star(c,134,201,2+R(sin(t*3)));
  c.restore();
  function button(txt,y,primary,shade,rim){
    function rect(x,y,w,h,r,col){b(x+r,y,w-2*r,h,col);b(x,y+r,w,h-2*r,col);b(x+2,y+2,w-4,h-4,col)}
    rect(24,y+2,132,28,5,'#0e0920');rect(24,y,132,28,5,gold);rect(26,y+2,128,24,4,shade);
    rect(27,y+3,126,20,3,primary);b(31,y+4,118,1,rim);
    lettering(c,txt,90,y+11,1,shade);lettering(c,txt,90,y+10,1,'#fff9dc');
    for(let d of [-1,1])star(c,90+d*57,y+13,1+R(.5+.5*sin(3*t)));
  }
  if(menu){button('PER MOSCA',219,'#ca365a','#832141','#ff8b99');button('PER JJ',254,accent,edge,light)}
  else{
    const nome=rosa?'MOSCA':'JJ';
    const dx=measure(nome)+8;
    for(const d of [-1,1]){
      b(90+d*(dx+9)-7,218,14,1,gold);
      star(c,90+d*(dx+18),218,2);
    }
    for(const [a,q] of [[-2,0],[2,0],[0,-2],[0,2],[0,3]])lettering(c,nome,90+a,211+q,2,dark);
    lettering(c,nome,90,211,2,['#fffbea','#fffbea','#fff4d5','#ffebb9','#ffe2a1','#ffd58a','#ffc574']);
    button('APRI LA CARTOLINA',232,accent,edge,light);
    // Piccola decorazione ricamata.
    for(let d of [-1,1])for(let i=0;i<6;i++)b(90+d*(12+i*7)-2,282,4,1,p[4]);
    pic('cuore',87,279);
  }
  // Bordo da francobollo e rami di abete.
  for(let d of [-1,1]){
    let x=d<0?5:174;
    b(x,6,1,308,gold);b(6,d<0?5:314,168,1,gold);
    for(let j=10;j<314;j+=6)b(x+3*(-d),j,1,2,p[4]);
    for(let j=11;j<174;j+=6)b(j,d<0?8:311,2,1,p[4]);
    for(let v of [1,-1]){
      const ax=d<0?3:176,ay=v>0?3:316;
      for(let m of [0,1])for(let j=0;j<7;j++){
        let dx=ax-d*(m?3+j*5:3+j),dy=ay+v*(m?3+j:3+j*5);
        for(let e of [-1,1])line(dx,dy,dx-d*(m?7:4*e),dy+v*(m?4*e:7),e>0?'#33795c':'#1e5348',2);
        b(dx,dy,2,2,'#77c792')
      }
      for(let [i,j] of [[7,6],[12,10],[6,13]]){
        let ox=ax-d*i,oy=ay+v*j;disk(ox,oy,3,'#9b2541');disk(ox,oy-1,2,'#eb4757');b(ox-1,oy-2,1,1,paper)
      }
    }
  }
  c.restore();
}
function animaCopertina(canvas,modo,menu=false){
  copertina(canvas,modo,menu);
  if(typeof window==='undefined'||!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
  let raf,last=-100,stop=false;
  function loop(now){
    if(stop)return;
    if(now-last>78){copertina(canvas,modo,menu,now/1000);last=now}
    raf=requestAnimationFrame(loop);
  }
  raf=requestAnimationFrame(loop);
  return ()=>{stop=true;cancelAnimationFrame(raf)};
}
