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
  function launch(buffers){
    const tracks=buffers.map((buf,i)=>URL.createObjectURL(new Blob([buf],{type:i===1?'audio/wav':'audio/mpeg'})));
    stop?.();
    panel.remove();
    avviaCartolina(tracks);
  }
  async function offline(){
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
  }
  const ready=offline().then(()=>true,()=>false);
  try{
    const saved=await storage();
    if(saved){launch(saved);return}
  }catch{status.textContent='Memoria non disponibile. Riprova fuori dalla navigazione privata.';return}
  button.disabled=false;
  button.onclick=()=>file.click();
  file.onchange=async()=>{
    const zip=file.files[0];
    if(!zip)return;
    button.disabled=true;
    const buffers=[];
    try{
      for(const [offset,length,hash] of entries){
        status.textContent='Preparo il regalo… '+Math.round(100*buffers.length/entries.length)+'%';
        const buf=await zip.slice(offset,offset+length).arrayBuffer();
        const digest=await crypto.subtle.digest('SHA-256',buf);
        if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==hash)
          throw Error('zip');
        buffers.push(buf);
      }
      if(!await ready)throw Error('offline');
      await storage(buffers);
      navigator.storage?.persist?.().catch(()=>{});
    }catch(error){
      status.textContent=error.message==='zip'?'Scegli il file originale Per-'+mode+'.zip, senza estrarlo.':
        error.message==='offline'?'Riapri la pagina con Internet attivo per completare il salvataggio.':
        'Salvataggio non riuscito. Controlla lo spazio libero e riprova.';
      button.disabled=false;
      file.value='';
      return;
    }
    launch(buffers);
  };
})();
