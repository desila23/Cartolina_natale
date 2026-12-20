(async()=>{
  const mode=document.body.dataset.modo, entries=regali[mode];
  const panel=document.querySelector('#regalo'), file=panel.querySelector('input');
  const status=panel.querySelector('output'), button=panel.querySelector('button');
  const hint=status.textContent;
  const invitation=new URLSearchParams(location.hash.slice(1)).get('regalo');
  window.addEventListener('hashchange',()=>{
    if(new URLSearchParams(location.hash.slice(1)).has('regalo'))location.reload();
  });
  let downloadUrl=null;
  if(invitation){
    try{
      const url=new URL(invitation);
      const cloudflare=/^(?:[a-z0-9-]+\.)?[a-f0-9]{32}(?:\.(?:eu|fedramp))?\.r2\.cloudflarestorage\.com$/.test(url.hostname)
        && url.searchParams.has('X-Amz-Signature');
      const supabase=/^[a-z0-9]+\.supabase\.co$/.test(url.hostname)
        && url.pathname.startsWith('/storage/v1/object/sign/')
        && url.searchParams.has('token');
      if(url.protocol==='https:' && !url.username && !url.password && !url.port && (cloudflare || supabase)){
        downloadUrl=url.href;
      }
    }catch{}
  }
  function forgetInvitation(){
    if(!invitation)return;
    history.replaceState(history.state,'',location.pathname+location.search);
  }
  const standalone=navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const stop=animaCopertina(document.querySelector('#stage'),mode);
  if(standalone)panel.querySelector('p').hidden=true;
  const key=mode+'-'+entries.map(e=>e[2]).join('.');
  function database(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('cartoline-natale',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('regali');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>resolve(req.result);
    });
  }
  async function storage(data){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('regali',data?'readwrite':'readonly');
      const store=tx.objectStore('regali');
      const req=data?store.put(data,key):store.get(key);
      tx.oncomplete=()=>{db.close();resolve(req.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    });
  }
  function audioBlob(buffer){
    const head=new Uint8Array(buffer,0,Math.min(12,buffer.byteLength));
    const wav=head.length===12&&head[0]===82&&head[1]===73&&head[2]===70&&head[3]===70
      &&head[8]===87&&head[9]===65&&head[10]===86&&head[11]===69;
    return new Blob([buffer],{type:wav?'audio/wav':'audio/mpeg'});
  }
  function launch(blobs){
    const tracks=blobs.map(blob=>URL.createObjectURL(blob));
    avviaCartolina(tracks,stop);
    panel.remove();
  }
  async function offline(){
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
  }
  const ready=offline().then(()=>true,()=>false);
  try{
    const saved=await storage();
    if(saved){
      // Le cartoline già importate usavano ArrayBuffer. Conserviamo lo stesso
      // archivio e passiamo ai Blob per evitare di rileggere tutti gli MP3 in memoria.
      const legacy=!(saved[0] instanceof Blob);
      const blobs=legacy?saved.map(audioBlob):saved;
      launch(blobs);
      forgetInvitation();
      if(legacy)setTimeout(()=>storage(blobs).catch(()=>{}),0);
      return;
    }
  }catch{
    panel.hidden=false;
    button.hidden=true;
    status.textContent='Non riesco ad accedere al regalo salvato. Chiudi e riapri la cartolina.';
    return;
  }
  panel.hidden=false;
  button.disabled=false;
  if(downloadUrl)status.textContent='Tocca per scaricare e salvare la cartolina sul dispositivo.';
  else if(invitation)status.textContent='Link non valido. '+hint;
  button.onclick=()=>{
    if(downloadUrl)importGift();
    else file.click();
  };
  file.onchange=()=>{
    if(file.files[0])importGift(file.files[0]);
  };
  async function importGift(zip){
    button.disabled=true;
    const blobs=[];
    try{
      if(!zip){
        status.textContent='Scarico il regalo…';
        const response=await fetch(downloadUrl,{
          cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'
        });
        if(response.status===401 || response.status===403 || response.status===404)
          throw Error('invitation');
        if(!response.ok)throw Error('download');
        zip=await response.blob();
      }
      for(const [offset,length,hash] of entries){
        status.textContent='Preparo il regalo… '+Math.round(100*blobs.length/entries.length)+'%';
        const buf=await zip.slice(offset,offset+length).arrayBuffer();
        const digest=await crypto.subtle.digest('SHA-256',buf);
        if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==hash)
          throw Error('zip');
        blobs.push(audioBlob(buf,blobs.length));
      }
      if(!await ready)throw Error('offline');
      await storage(blobs);
      navigator.storage?.persist?.().catch(()=>{});
    }catch(error){
      if(error.message==='invitation'){
        downloadUrl=null;
        forgetInvitation();
        status.textContent='Il link è scaduto o non è più attivo. Chiedi un nuovo link. '+hint;
      }else if(!file.files[0] && (error instanceof TypeError || error.message==='download')){
        status.textContent='Scaricamento non riuscito. Controlla la connessione e riprova.';
      }else status.textContent=error.message==='zip'?'Scegli il file '+panel.dataset.archivio+' senza estrarlo.':
        error.message==='offline'?'Riapri la pagina con Internet attivo per completare il salvataggio.':
        'Salvataggio non riuscito. Controlla lo spazio libero e riprova.';
      button.disabled=false;
      file.value='';
      return;
    }
    launch(blobs);
    forgetInvitation();
  }
})();
