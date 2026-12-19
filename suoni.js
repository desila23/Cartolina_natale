// Gli stessi brevi effetti vengono sintetizzati nel browser e nei filmati.
function suono(nome,sr){
  const audio=new Float32Array(R(sr*(nome==='gatto'?2.5:1.35)));
  let seed=127;
  function nota(start,dur,vol,f,g=f,type='tri'){
    let phase=0,old=0;
    for(let i=0;i<dur*sr;i++){
      const u=i/(sr*dur);
      phase+=(f+(g-f)*u)/sr;
      const v=phase%1;
      let y=4*Math.abs(v-.5)-1;
      if(type==='pulse')y=v<.5?1:-1;
      if(type==='noise'){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const w=seed/2147483648-1;y=w*.65-old*.38;old=w;
      }
      audio[R(start*sr)+i]+=vol*y*Math.min(1,i/(.002*sr))*Math.pow(1-u,2);
    }
  }
  switch(nome){
    case 'tonfo':
      nota(0,.35,.32,155,37);nota(0,.24,.1,80,40,'noise');
      for(let i=0;i<5;i++)nota(.17+i*.18,.12,.064,1250+i%2*350,2200);
      break;
    case 'magia':
      [784,988,1175,1568].forEach((f,i)=>nota(i*.07,.45,.085,f));break;
    case 'accensione':
      nota(0,.15,.082,784);nota(.085,.35,.094,1175);break;
    case 'campana':
      for(let i=0;i<sr*1.3;i++){
        const t=i/sr;
        audio[i]=.24*Math.min(1,t*110)*Math.exp(-3.3*t)*
          (sin(2*PI*988*t)+.32*sin(2*PI*1486*t)+.13*sin(2*PI*2271*t));
      }
      break;
    case 'gatto':
    case 'cane':{
      const cat=nome==='gatto',dur=cat?.69:.29;
      let phase=0,noise=0;
      for(let i=0;i<audio.length;i++){
        const t=i/sr,v=Math.min(1,t/dur);
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        noise=.87*noise+.13*(seed/2147483648-1);
        const f=cat?520+240*sin(PI*Math.pow(v,.68))-165*v:295+188*sin(PI*Math.pow(v,.55))-80*v;
        phase+=2*PI*f*(1+noise*(cat?.04:.28))/sr;
        const voice=sin(phase)+(.68-.49*v)*sin(2*phase)+.29*sin(3*phase)+.12*sin(5*phase);
        audio[i]=.108*voice*Math.pow(sin(PI*v),cat?.7:1.25)*(cat?1:1+noise);
        if(cat&&t>.49){
          const breath=.72+.27*sin(t*9);
          const trill=2*PI*25*t+.55*sin(9*t);
          audio[i]+=.087*breath*Math.min(1,(t-.49)*4,(2.5-t)*3)*
            (.5+.5*sin(trill))*(sin(trill*5)+.46*sin(trill*8)+noise);
        }
      }
      break;
    }
    case 'clic':
      nota(0,.039,.155,980,240);nota(.01,.065,.27,0,0,'noise');
      nota(.059,.046,.128,620,190);nota(.06,.069,.21,0,0,'noise');break;
    case 'tocco':
      nota(0,.085,.097,222,72);nota(.01,.048,.075,0,0,'noise');
      nota(.07,.17,.047,310,134);break;
    case 'occhi':
      nota(.012,.153,.068,650,791);nota(.093,.179,.046,958,840);break;
    case 'ronzio':{
      let phase=0;
      for(let j=0;j<sr*.76;j++){
        const t=j/sr, env=Math.min(1,t/.038,(.76-t)/.09);
        phase+=PI*2*(129+7*sin(t*16)+2*sin(t*77))/sr;
        audio[j]=env*.022*(sin(phase)+.64*sin(phase*2)+.36*sin(phase*5)+.2*sin(phase*8));
      }
      break;
    }
    case 'via':
      [523,659,784].forEach((n,i)=>nota(i*.073,.29,.097,n));break;
    case 'carta':
      for(let j=0;j<12;j++)nota(j*.031,.078+.028*sin(j),.073+.045*sin(j*4),0,0,'noise');break;
    case 'pop':
      nota(0,.15,.13,260,700);nota(.08,.14,.08,120,62);break;
    case 'voce':
      nota(0,.085,.044,360,470);
      nota(.09,.079,.041,485,430);
      nota(.17,.082,.041,395,300);break;
    case 'luce':
      [523,659,784,1047,1319,1568].forEach((n,i)=>{
        nota(i*.097,.74,.134,n);nota(i*.097,.38,.034,n*2);
      });break;
    case 'stelle':
      [1047,1319,1568].forEach((n,i)=>nota(i*.078,.36,.076,n));break;
    case 'bacio':
      nota(0,.055,.08,540,1080);nota(.04,.06,.055,920,640);break;
  }
  return audio;
}
function cues(modo,da,a,open,play){
  const lei=modo==='lei';
  let at=(t,n)=>{if(da<t&&t<=a)play(n,t)};
  if(open==null){
    const period=lei?giroFoto:giroSegreto;
    for(let i=Math.floor(Math.max(0,da)/period)*period;i<=a;i+=period){
      if(lei){
        for(const q of scatti)at(i+q,'clic');
        at(i+6.51,'pop');
      }else{
        at(i+4.29,'tocco');at(i+4.47,'occhi');
      }
    }
  }else{
    for(const [dt,n] of [[.08,'via'],[.82,'carta'],[1.46,'carta'],[1.92,'pop'],[2.62,'carta'],[3.43,'luce']])at(open+dt,n);
    const period=lei?giroOrso:durataTaglio;
    const start=open+fineScarto+(lei?0:durataMostra);
    const current=Math.max(0,Math.floor((da-start)/period));
    for(let n=current;start+n*period<=a;n++){
      const i=start+n*period;
      if(lei){
        for(let k=0;k<5;k++)at(i+2.95+k*.62,'bacio');
        at(i+6.15,'stelle');
      }else{
        at(i+2.25,'ronzio');at(i+3.09,'ronzio');
        at(i+4.27,'stelle');
        if(n%3===2){
          at(i+4.62,'pop');
          at(i+6.32,'pop');
          at(i+6.68,'stelle');
        }
      }
    }
  }
}
