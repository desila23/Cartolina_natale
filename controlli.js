(()=>{
  'use strict';
  const get=id=>document.getElementById(id);
  const scene=new URLSearchParams(location.search).get('scene');
  const mode=['lei','lui'].includes(scene)?scene:document.body.dataset.modo;
  document.body.dataset.modo=mode;
  const canvas=get('stage'),start=get('inizio'),gift=get('pacco'),mute=get('audio'),again=get('ripeti');
  const tvAudio=get('musica');
  let music=tvAudio;
  const lei=mode==='lei';
  /* =========================================================================
   * TRACCE AUDIO (TV + STEREO)
   * Regole per i file audio:
   * - Copia il file .mp3 in Natale/audio/ usando solo lettere, numeri e trattini (es. mio-brano.mp3).
   * - Per `lei`: i primi N elementi sono i canali TV (stesso ordine di `names`),
   *   gli elementi successivi sono le canzoni dello stereo (stesso ordine di `songs`).
   *   -> Nuovo canale TV per `lei`: inserisci 'audio/nome.mp3' PRIMA delle canzoni dello stereo.
   *   -> Nuova canzone stereo per `lei`: aggiungi 'audio/nome.mp3' IN FONDO alla lista di `lei`.
   * - Per `lui`: tutti gli elementi sono i canali TV (stesso ordine di `names`).
   *   -> Nuovo canale TV per `lui`: aggiungi 'audio/nome.mp3' IN FONDO alla lista di `lui`.
   * Nota: non mettere commenti con parentesi quadre dentro `tracks` per Strumenti/offline.cjs.
   * ========================================================================= */
  const tracks=lei?['audio/natale.mp3','audio/lei.wav','audio/rapunzel.mp3','audio/goodbye.mp3','audio/per-dimenticare.mp3','audio/la-notte.mp3','audio/bruciasse-il-cielo.mp3','audio/il-giro-del-mondo.mp3','audio/veleno.mp3','audio/il-viaggio-di-conchiglia.mp3']:
    ['audio/natale.mp3','audio/lui.wav','audio/pokemon.mp3','audio/bluelock.mp3'];
  const names=lei?[
    'Natale',
    'Barbie e le 12 Principesse danzanti',
    'Rapunzel',
    'Orso Bear',
    /* --- COPIA E DECOMMENTA PER AGGIUNGERE UN CANALE TV (lei.html) ---
    'Nome Canale',
    // Ricorda:
    // 1) Inserisci 'audio/nome-canale.mp3' in `tracks` di `lei` PRIMA dei brani dello stereo
    //    (es. subito dopo 'audio/goodbye.mp3', nella stessa posizione di questo nome).
    // 2) Aggiungi l'animazione del canale in Natale/extra.js dentro programma()
    //    con `else if(canale===4){ ... }` (0=CH 01, 1=CH 02, 2=CH 03, 3=CH 04, 4=CH 05...).
    ------------------------------------------------------------------ */
  ]:[
    'Natale',
    'One Piece',
    'Pokémon',
    'Blue Lock',
    /* --- COPIA E DECOMMENTA PER AGGIUNGERE UN CANALE TV (lui.html) ---
    'Nome Canale',
    // Ricorda:
    // 1) Aggiungi 'audio/nome-canale.mp3' in fondo a `tracks` di `lui`.
    // 2) Aggiungi l'animazione del canale in Natale/extra.js dentro programma()
    //    con `else if(canale===4){ ... }` (0=CH 01, 1=CH 02, 2=CH 03, 3=CH 04, 4=CH 05...).
    ------------------------------------------------------------------ */
  ];
  tvAudio.src=tracks[0].startsWith('data:')?tracks[0]:tracks[0]+'?v=31';
  // Carica i primi fotogrammi MP3 separatamente per non aspettare tutto il brano.
  const songsAudio=[];
  let stereoGain,stereoRun;
  function prepareStereo(){
    if(!lei||songsAudio.length)return;
    if(ac){
      stereoGain=ac.createGain();
      stereoGain.connect(ac.destination);
    }
    for(const src of tracks.slice(names.length)){
      const embedded=src.startsWith('data:');
      const url=embedded?src:src+'?v=26';
      const song={url};
      songsAudio.push(song);
      if(!ac||(!embedded&&location.protocol==='file:'))continue;
      // Circa 10 secondi. Anche il file offline usa gli stessi campioni iniziali.
      const size=240000;
      const head=embedded?url.slice(0,url.indexOf(',')+1+size/3*4):url;
      song.intro=fetch(head,embedded?{}:{headers:{Range:'bytes=0-'+(size-1)}})
        .then(async response=>{
          if(!response.ok)throw Error('Intro MP3');
          const data=await response.arrayBuffer();
          if(!embedded&&response.status===200)song.data=data;
          return ac.decodeAudioData(data.slice(0,size));
        }).catch(()=>null);
    }
  }
  function stopStereo(){
    if(!stereoRun)return;
    stereoRun.abort.abort();
    for(const node of stereoRun.nodes){node.stop();node.disconnect()}
    stereoRun=null;
    stereoGain.gain.value=1;
  }
  function playNative(song,offset=0){
    music=tvAudio;
    music.src=song.url;
    music.currentTime=offset;
    music.muted=muted;
    if(!document.hidden)enableAudio();
  }
  async function startStereo(song){
    if(!song.intro)return playNative(song);
    const run={nodes:[],abort:new AbortController()};
    stereoRun=run;
    const target=ac.currentTime+.50-(ac.outputLatency||0);
    const intro=await song.intro;
    if(stereoRun!==run)return;
    if(!intro){stopStereo();playNative(song);return}
    // Individua la prima nota sul PCM decodificato dal dispositivo (-35 dB).
    const samples=intro.getChannelData(0);
    const first=samples.findIndex(v=>Math.abs(v)>.01778);
    const onset=first<0 ? .31 : first/intro.sampleRate;
    const origin=Math.max(target-onset,ac.currentTime+.01-onset);
    function schedule(buffer,when,offset,loop){
      const node=ac.createBufferSource();
      node.buffer=buffer;node.loop=loop;node.connect(stereoGain);
      node.start(when,offset);run.nodes.push(node);
      return node;
    }
    const start=Math.max(origin,ac.currentTime+.01);
    const lead=schedule(intro,start,Math.min(onset,start-origin),false);
    try{
      const data=song.data||await fetch(song.url,{signal:run.abort.signal}).then(r=>r.arrayBuffer());
      if(stereoRun!==run)return;
      const full=await ac.decodeAudioData(data);
      if(stereoRun!==run)return;
      // Passa al brano completo sullo stesso campione, prima della fine dell'anteprima.
      const position=Math.max(2,ac.currentTime+.1-origin);
      const handoff=Math.min(position,intro.duration-.1);
      const when=Math.max(ac.currentTime+.02,origin+handoff);
      lead.stop(when);
      schedule(full,when,handoff,true);
    }catch{
      if(stereoRun!==run)return;
      stopStereo();
      playNative(song,Math.max(0,ac.currentTime-origin));
    }
  }
  function changeMusic(index){
    stopStereo();
    music.pause();music.volume=1;
    if(index>=names.length){
      if(!muted)ac?.resume().catch(()=>{});
      startStereo(songsAudio[index-names.length]);
      return;
    }
    music=tvAudio;
    const trackSrc=tracks[index];
    music.src=trackSrc.startsWith('data:')?trackSrc:trackSrc+'?v=31';
    music.muted=muted;
    enableAudio();
  }

  const render=cartolina(canvas,mode);
  const chiudiCopertina=animaCopertina(canvas,mode);
  let t=0,nextFrame=0,last=null,opened=null,playing=false,muted=false,ac;
  const bank={};
  const state=render.state,dialog=get('ritratto');
  get('didascalia').textContent=lei?
    'Ritratto della migliore ballerina della storia.\n(Prima o poi tornerà a fare la spaccata)':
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
      if(state.game)powerOff();
      if(state.channel!==i||state.stereo){
        state.stereo=null;
        state.channel=i;state.tune=t;
        changeMusic(i);
        tv.setAttribute('aria-label','TV · '+name+' · Scegli canale');
      }
      menu.close();
    };
    menu.append(choice);
    return choice;
  });
  const tv=zone('tv','TV · '+names[0]+' · Scegli canale',[68,155,40,36],()=>{
    if(state.game){
      showDetail('Partita in corso',[0,0,54,42],state.screen);
      return;
    }
    selectMenu(false);
    choices.forEach((item,i)=>item.setAttribute('aria-pressed',String(!state.game&&i===state.channel)));
    menu.showModal();choices[state.channel].focus({preventScroll:true});
  });
  const consoleButtons=[],stereoButtons=[];
  let ps5;
  function selectMenu(consoleMode){
    stereoButtons.forEach(button=>button.hidden=true);
    get('titolo-tv').textContent=consoleMode?'PS5 · Scegli gioco':'Scegli canale';
    choices.forEach(button=>button.hidden=consoleMode);
    consoleButtons.forEach(button=>button.hidden=!consoleMode);
  }
  function powerOff(){
    state.game=null;
    ps5.setAttribute('aria-label','Accendi PS5');
    tv.setAttribute('aria-label','TV · '+names[state.channel]+' · Scegli canale');
  }
  if(lei){
    const songs=[
      ['Zero Assoluto','Per dimenticare'],
      ['Modà','La notte'],
      ['Blanco','Bruciasse il cielo'],
      ['Alfa ft. Yanomi','Il giro del mondo'],
      ['Tananai','Veleno'],
      ["Piccolo Coro dell'Antoniano",'Il viaggio di conchiglia'],
      /* --- COPIA E DECOMMENTA PER AGGIUNGERE UNA CANZONE ALLO STEREO (lei.html) ---
      ['Nome Artista','Titolo Canzone'],
      // Ricorda:
      // 1) Copia il file .mp3 in Natale/audio/ (solo lettere, numeri e trattini, es. titolo-canzone.mp3).
      // 2) Aggiungi 'audio/titolo-canzone.mp3' IN FONDO all'array `tracks` di `lei` (in cima a questo file)
      //    nello stesso ordine in cui appare qui.
      ----------------------------------------------------------------------------- */
    ];
    zone('stereo','Stereo · Scegli brano',[76,191,28,21],()=>{
      selectMenu(false);
      choices.forEach(button=>button.hidden=true);
      get('titolo-tv').textContent='Stereo · Musica';
      const selected=state.stereo?state.stereo-names.length:songs.length;
      stereoButtons.forEach((button,i)=>{
        button.hidden=false;
        button.setAttribute('aria-pressed',String(selected===i));
      });
      menu.showModal();
      stereoButtons[selected].focus({preventScroll:true});
    });
    [...songs,['TV','Musica del canale']].forEach(([artist,title],i)=>{
      const btn=document.createElement('button');
      const track=i<songs.length?names.length+i:null;
      btn.className='canale brano'+(track===null?' brano-tv':'');btn.id='brano'+i;btn.hidden=true;
      btn.innerHTML='<i aria-hidden="true"></i><span><small>'+artist+'</small>'+title+'</span><b>In ascolto</b>';
      btn.onclick=()=>{
        if((state.stereo||null)!==track){
          state.stereo=track;
          changeMusic(track??state.channel);
        }
        menu.close();
      };
      stereoButtons.push(btn);menu.append(btn);
    });
  }else{
    const games=[
      ['fifa','FIFA'],
      ['rocket','Rocket League'],
      ['hollow','Hollow Knight'],
      ['minecraft','Minecraft'],
      ['r6','Rainbow Six Siege'],
      /* --- COPIA E DECOMMENTA PER AGGIUNGERE UN GIOCO ALLA PS5 (lui.html) ---
      ['id-gioco','Nome del Gioco'],
      // Ricorda:
      // 1) Usa un id breve senza spazi (es. 'mario' o 'cod').
      // 2) Aggiungi la grafica animata in Natale/extra.js dentro partita()
      //    usando lo stesso id: `else if(game==='id-gioco'){ ... }`.
      ------------------------------------------------------------------------ */
    ];
    function playGame(game){
      if(state.game!==game){state.game=game;state.kickoff=t}
      ps5.setAttribute('aria-label','PS5 · Scegli gioco');
      tv.setAttribute('aria-label','TV · '+games.find(pair=>pair[0]===game)[1]+' · Ingrandisci partita');
      render(t,opened);
    }
    function consoleButton(id,label,action){
      const btn=document.createElement('button');
      btn.id=id;btn.textContent=label;btn.hidden=true;
      btn.onclick=()=>{menu.close();action()};
      menu.append(btn);consoleButtons.push(btn);
      return btn;
    }
    games.forEach(([id,label],i)=>{
      const btn=consoleButton(id,label,()=>playGame(id));
      btn.className='canale';
      btn.innerHTML='<canvas width="54" height="42"></canvas><span><small>0'+(i+1)+'</small>'+label+'</span><b>In gioco</b>';
      partita(btn.firstChild,id,i?3.5:2.4);
    });
    consoleButton('spegni','Spegni PS5',()=>{powerOff();sfx('clic');render(t,opened)});
    ps5=zone('ps5','Accendi PS5',[76,191,28,21],()=>{
      if(!state.game){sfx('accensione');playGame('fifa')}
      selectMenu(true);
      for(const [id] of games)get(id).setAttribute('aria-pressed',String(state.game===id));
      menu.showModal();get(state.game).focus({preventScroll:true});
    });
    for(const i of [0,1]){
      const btn=zone('pad'+i,'Luce controller '+(i+1),[128+15*i,215+5*i,15,17],()=>{
        state.pads[i]=!state.pads[i];
        btn.setAttribute('aria-pressed',String(state.pads[i]));
        sfx('tocco');
      });
      btn.setAttribute('aria-pressed','false');
    }
  }
  let storia=0, inizioBabbo=null, apriDopo=false;
  zone('camino','Fai scendere Babbo Natale dal camino',[121,182,54,32],()=>{
    if(playing&&inizioBabbo===null)inizioBabbo=t;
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
  const shelfLabel=lei?'Assembly Square, Downtown Diner e Parisian Restaurant':'Zoro e il peluche di Gengar';
  zone(lei?'modulari':'statuette','Ingrandisci '+shelfLabel,[119,132,46,26],
    ()=>showDetail(shelfLabel,[0,0,state.shelf.width,state.shelf.height],state.shelf));
  if(lei)zone('panettone','Ingrandisci il panettone Lindt',[42,201,20,15],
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
    const player=music;
    if(!stereoRun)player.play().catch(err=>{if(player===music&&err.name!=='AbortError'&&!document.hidden&&!music.ended&&music.paused)setMuted(true)});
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
    if(stereoGain)stereoGain.gain.value=muted?0:1;
    if(muted){music.volume=1;bellSource?.stop();music.pause();ac?.suspend().catch(()=>{})}
    else enableAudio();
  }
  function loop(now){
    if(!playing||document.hidden){last=null;return}
    if(last===null){last=now;nextFrame=now+1000/30}
    let dt=now-last;
    if(now>=nextFrame-.4){
      const prev=storia;
      last=now;
      nextFrame=Math.max(nextFrame+1000/30,now+1);
      const passo=Math.min(.15,dt/1000);
      t+=passo;
      if(inizioBabbo===null)storia+=passo;
      else{
        const a=t-inizioBabbo;
        for(const [at,nome] of [[impatto,'tonfo'],[scintilla,'magia']]){
          if(state.babbo<at&&a>=at)sfx(nome);
        }
        state.babbo=a;
        if(a>=durataBabbo){
          inizioBabbo=null;
          state.babbo=-1;
          if(apriDopo){opened=storia;apriDopo=false}
        }
      }
      state.storia=storia;
      // Lascia spazio al tintinnio e riporta il brano al volume normale.
      const age=t-state.ring;
      if(!muted&&age>=0&&age<1.3){
        const level=.48+.52*ease(age,.35,1.12);
        if(stereoRun)stereoGain.gain.value=level;
        else music.volume=level;
      }
      if(storia>prev)cues(mode,prev,storia,opened,sfx);
      render(t,opened);
      if(opened!==null&&storia-opened>5.8)again.hidden=false;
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
    playing=true;enableAudio();render(t);resume();prepareStereo();
  }
  function unwrap(){
    if(!playing||opened!==null||apriDopo||t<.45)return;
    if(inizioBabbo!==null){apriDopo=true;gift.hidden=true;return}
    opened=storia;
    gift.hidden=true;
    if(!muted&&music.paused)enableAudio();
    render(t,opened);
  }
  function replay(){
    if(!playing||again.hidden)return;
    t=storia=state.storia=0;last=null;opened=inizioBabbo=null;
    state.babbo=-1;apriDopo=false;
    again.hidden=true;gift.hidden=false;
    music.volume=1;state.socks=[];state.ring=state.touch=-Infinity;state.tune=0;state.kickoff=0;
    if(state.stereo)changeMusic(state.stereo);else music.currentTime=0;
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
