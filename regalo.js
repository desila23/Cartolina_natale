(async()=>{
  const mode=document.body.dataset.modo, entries=regali[mode];
  const panel=document.querySelector('#regalo'), file=panel.querySelector('input');
  const status=panel.querySelector('output'), button=panel.querySelector('button');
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
  function audioBlob(buffer,index){
    return new Blob([buffer],{type:index===1?'audio/wav':'audio/mpeg'});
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
  button.onclick=()=>file.click();
  file.onchange=async()=>{
    const zip=file.files[0];
    if(!zip)return;
    button.disabled=true;
    const blobs=[];
    try{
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
      status.textContent=error.message==='zip'?'Scegli il file originale Per-'+mode+'.zip, senza estrarlo.':
        error.message==='offline'?'Riapri la pagina con Internet attivo per completare il salvataggio.':
        'Salvataggio non riuscito. Controlla lo spazio libero e riprova.';
      button.disabled=false;
      file.value='';
      return;
    }
    launch(blobs);
  };
})();
