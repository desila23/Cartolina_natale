(()=>{
  'use strict';
  const get=id=>document.getElementById(id);
  const scene=new URLSearchParams(location.search).get('scene');
  const mode=['lei','lui'].includes(scene)?scene:document.body.dataset.modo;
  document.body.dataset.modo=mode;
  const canvas=get('stage'),start=get('inizio'),gift=get('pacco'),mute=get('audio'),again=get('ripeti');
  const music=get('musica');
  music.src='audio/'+mode+'.wav';
  const render=cartolina(canvas,mode);
  const chiudiCopertina=animaCopertina(canvas,mode);
  let t=0,nextFrame=0,last=null,opened=null,playing=false,muted=false,ac;
  const bank={};
  function enableAudio(){
    if(muted)return;
    music.play().catch(()=>{if(!document.hidden&&!music.ended&&music.paused)setMuted(true)});
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!ac&&AC)ac=new AC();
      if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
    }catch{ac=null}
  }
  function sfx(name){
    if(!ac||muted||ac.state!=='running')return;
    if(!bank[name]){
      const raw=suono(name,ac.sampleRate);
      const b=ac.createBuffer(1,raw.length,ac.sampleRate);
      b.getChannelData(0).set(raw);
      bank[name]=b;
    }
    const s=ac.createBufferSource();
    s.buffer=bank[name];s.connect(ac.destination);s.start();
  }
  function setMuted(value){
    muted=value;
    mute.setAttribute('aria-pressed',String(!muted));
    mute.setAttribute('aria-label',muted?'Attiva audio':'Disattiva audio');
    music.muted=muted;
    if(muted){music.pause();ac?.suspend().catch(()=>{})}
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
    music.currentTime=0;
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
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(playing&&e.key.toLowerCase()==='m')setMuted(!muted);
    if(e.target.tagName==='BUTTON')return;
    if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!playing)begin();else unwrap()}
  });
})();
