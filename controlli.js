(()=>{
  'use strict';
  const get=id=>document.getElementById(id);
  const scene=new URLSearchParams(location.search).get('scene');
  const mode=['lei','lui'].includes(scene)?scene:document.body.dataset.modo;
  document.body.dataset.modo=mode;
  const canvas=get('stage'),start=get('inizio'),gift=get('pacco'),mute=get('audio'),again=get('ripeti');
  const music=get('musica');
  const lei=mode==='lei';
  const tracks=lei?['audio/lei.wav','audio/rapunzel.mp3','audio/goodbye.mp3']:
    ['audio/lui.wav','audio/pokemon.mp3','audio/bluelock.mp3'];
  const names=lei?['Barbie','Rapunzel','Orso Bear']:['One Piece','Pokémon','Blue Lock'];
  music.src=tracks[0];
  const render=cartolina(canvas,mode);
  const chiudiCopertina=animaCopertina(canvas,mode);
  let t=0,nextFrame=0,last=null,opened=null,playing=false,muted=false,ac;
  const bank={};
  const state=render.state,dialog=get('ritratto');
  get('didascalia').textContent=lei?
    'Migliore ballerina della storia.\n(Prima o poi tornerà a fare la spaccata)':
    'Il più grande ricercato del mondo.\n(Ricercato per troppa bellezza)';
  render.picture(dialog.querySelector('canvas'));
  dialog.onclick=()=>dialog.close();
  const zones=[];
  function zone(id,title,rect,action){
    const btn=document.createElement('button');
    btn.id=id;btn.hidden=true;btn.setAttribute('aria-label',title);
    btn.onclick=action;canvas.parentNode.insertBefore(btn,gift);
    zones.push({btn,rect});
    return btn;
  }
  const menu=get('canali');
  menu.querySelector('button').onclick=()=>menu.close();
  menu.onclick=e=>{if(e.target===menu)menu.close()};
  const choices=names.map((name,i)=>{
    const choice=document.createElement('button');
    choice.className='canale';
    choice.innerHTML='<canvas width="18" height="14"></canvas><span><small>CH 0'+(i+1)+'</small>'+name+'</span><b>In onda</b>';
    render.preview(choice.firstChild,i);
    choice.onclick=()=>{
      if(state.channel!==i){
        state.channel=i;state.tune=t;
        music.src=tracks[i];enableAudio();
        tv.setAttribute('aria-label','TV · '+name+' · Scegli canale');
      }
      menu.close();
    };
    menu.append(choice);
    return choice;
  });
  const tv=zone('tv','TV · '+names[0]+' · Scegli canale',[68,155,40,36],()=>{
    choices.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===state.channel)));
    menu.showModal();choices[state.channel].focus({preventScroll:true});
  });
  zone('albero','Cambia luci',[7,101,52,101],()=>state.lights=(state.lights+1)%5);
  zone('ghirlanda','Suona la campanella',[128,81,40,40],ringBell);
  zone('quadro','Ingrandisci quadro',[13,57,38,43],()=>dialog.showModal());
  zone('animale',lei?'Accarezza il gatto':'Saluta il cane',null,()=>{
    if(t-state.touch<.38)return;
    state.touch=t;sfx(lei?'gatto':'cane');
  });
  for(let i=0;i<3;i++)zone('calza'+i,'Muovi calza '+(i+1),[123+i*17,158,17,25],()=>state.socks[i]=t);
  const detail=get('dettaglio'), closeup=detail.querySelector('canvas');
  const magnifier=closeup.getContext('2d');
  let crop,source;
  function showDetail(label,region,image=null){
    crop=region;source=image;
    const sky=!image;
    detail.classList.toggle('cake',image===state.cake&&lei);
    detail.setAttribute('aria-label',label);
    detail.classList.toggle('sky',sky);
    if(sky)state.skyStart=t;
    if(region){
      closeup.width=region[2];closeup.height=region[3];
    }
    detail.showModal();
    render(t,opened);
  }
  detail.onclick=()=>detail.close();
  detail.onclose=()=>{state.skyStart=null};
  zone('finestra','Ingrandisci la finestra',[62,62,56,92],
    ()=>showDetail('La notte di Natale',[60,62,60,93]));
  const shelfLabel=lei?'Assembly Square, Downtown Diner e Parisian Restaurant':'Zoro e Rayquaza';
  zone(lei?'modulari':'statuette','Ingrandisci '+shelfLabel,[119,132,46,26],
    ()=>showDetail(shelfLabel,[0,0,62,32],state.shelf));
  if(lei)zone('panettone','Ingrandisci il panettone Lindt',[26,199,19,16],
    ()=>showDetail('Panettone Lindt',[0,0,36,28],state.cake));
  state.layout=(sx,sy,z,world)=>{
    if(detail.open&&crop)magnifier.drawImage(source||world,...crop,0,0,crop[2],crop[3]);
    const [x,y]=state.pos;
    for(const {btn,rect} of zones){
      const [a,b,w,h]=rect||[x-12,y-17,24,22];
      const l=Math.max(0,(a-sx)*z),r=Math.min(180,(a+w-sx)*z);
      const top=Math.max(0,(b-sy)*z),bottom=Math.min(320,(b+h-sy)*z);
      btn.hidden=r<=l||bottom<=top;
      if(!btn.hidden)btn.style.cssText='left:'+l/1.8+'%;top:'+top/3.2+'%;width:'+(r-l)/1.8+'%;height:'+(bottom-top)/3.2+'%';
    }
  };
  function enableAudio(){
    if(muted)return;
    music.play().catch(err=>{if(err.name!=='AbortError'&&!document.hidden&&!music.ended&&music.paused)setMuted(true)});
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!ac&&AC)ac=new AC();
      if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
    }catch{ac=null}
  }
  let bellSource;
  function ringBell(){
    state.ring=t;
    if(muted)return;
    if(!ac||ac.state!=='running')enableAudio();
    if(ac)sfx('campana');
  }
  function sfx(name){
    if(!ac||muted||(ac.state!=='running'&&name!=='campana'))return;
    if(!bank[name]){
      const raw=suono(name,ac.sampleRate);
      const b=ac.createBuffer(1,raw.length,ac.sampleRate);
      b.getChannelData(0).set(raw);
      bank[name]=b;
    }
    const s=ac.createBufferSource();
    if(name==='campana'){
      bellSource?.stop();
      bellSource=s;
      s.onended=()=>{if(bellSource===s)bellSource=null};
    }
    s.buffer=bank[name];s.connect(ac.destination);s.start();
  }
  function setMuted(value){
    muted=value;
    mute.setAttribute('aria-pressed',String(!muted));
    mute.setAttribute('aria-label',muted?'Attiva audio':'Disattiva audio');
    music.muted=muted;
    if(muted){music.volume=1;bellSource?.stop();music.pause();ac?.suspend().catch(()=>{})}
    else enableAudio();
  }
  function loop(now){
    if(!playing||document.hidden){last=null;return}
    if(last===null){last=now;nextFrame=now+1000/30}
    let dt=now-last;
    if(now>=nextFrame-.4){
      const prev=t;
      last=now;
      nextFrame=Math.max(nextFrame+1000/30,now+1);
      t+=Math.min(.15,dt/1000);
      // Lascia spazio al tintinnio e riporta il brano al volume normale.
      const age=t-state.ring;
      if(!muted&&age>=0&&age<1.3)music.volume=.48+.52*ease(age,.35,1.12);
      cues(mode,prev,t,opened,sfx);
      render(t,opened);
      if(opened!==null&&t-opened>5.8)again.hidden=false;
    }
    raf=requestAnimationFrame(loop);
  }
  let raf;
  function resume(){
    last=null;
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(loop);
  }
  function begin(){
    if(playing)return;
    chiudiCopertina();start.hidden=true;gift.hidden=false;mute.hidden=false;
    playing=true;enableAudio();render(t);resume();
  }
  function unwrap(){
    if(!playing||opened!==null||t<.45)return;
    opened=t;
    gift.hidden=true;
    if(!muted&&music.paused)enableAudio();
    render(t,opened);
  }
  function replay(){
    if(!playing||again.hidden)return;
    t=0;last=null;opened=null;
    again.hidden=true;gift.hidden=false;
    music.volume=1;state.socks=[];state.ring=state.touch=-Infinity;state.tune=0;music.currentTime=0;
    enableAudio();render(t);
  }
  start.addEventListener('click',begin);
  gift.addEventListener('click',unwrap);
  mute.addEventListener('click',()=>setMuted(!muted));
  again.addEventListener('click',replay);
  document.addEventListener('visibilitychange',()=>{
    if(!playing)return;
    if(document.hidden){cancelAnimationFrame(raf);music.pause();ac?.suspend().catch(()=>{})}
    else{enableAudio();resume()}
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open||menu.open||detail.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(playing&&e.key.toLowerCase()==='m')setMuted(!muted);
    if(e.target.tagName==='BUTTON')return;
    if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!playing)begin();else unwrap()}
  });
})();
