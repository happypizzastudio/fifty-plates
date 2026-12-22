// Keeps plates and photos in this phone's IndexedDB. Nothing is sent anywhere.
const Store=(()=>{
  const open=new Promise((ok,no)=>{const r=indexedDB.open('fifty-plates',1);r.onupgradeneeded=()=>{r.result.createObjectStore('plates');r.result.createObjectStore('photos')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const tx=async(names,mode,fn)=>{const d=await open;return new Promise((ok,no)=>{const t=d.transaction(names,mode),out=fn(t);t.oncomplete=()=>ok(out?.result);t.onerror=t.onabort=()=>no(t.error)})};
  const urls={},key=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const photo=id=>tx(['photos'],'readonly',t=>t.objectStore('photos').get(id));
  const load=async id=>{if(!urls[id]){const b=await photo(id);if(b)urls[id]=URL.createObjectURL(new Blob([b],{type:'image/jpeg'}))}return urls[id]||''};
  const all=async()=>{const d=await open;return new Promise((ok,no)=>{const o={},r=d.transaction('plates').objectStore('plates').openCursor();r.onsuccess=()=>{const c=r.result;if(c){o[c.key]=c.value;c.continue()}else ok(o)};r.onerror=()=>no(r.error)})};
  // Plate record and its photos are written together, or not at all.
  const save=async(code,rec,files)=>{
    const old=(await all())[code],next={...rec};let bufs=null;
    if(files){bufs=await Promise.all(files.map(f=>f.arrayBuffer()));next.plate=key();next.full=key()}
    await tx(['plates','photos'],'readwrite',t=>{const p=t.objectStore('photos');if(bufs){p.put(bufs[0],next.plate);p.put(bufs[1],next.full);if(old){p.delete(old.plate);p.delete(old.full)}}t.objectStore('plates').put(next,code)});
    await load(next.plate);return next};
  const remove=async code=>{const o=(await all())[code];await tx(['plates','photos'],'readwrite',t=>{t.objectStore('plates').delete(code);if(o){t.objectStore('photos').delete(o.plate);t.objectStore('photos').delete(o.full)}})};
  const b64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]||'');r.onerror=()=>no(r.error);r.readAsDataURL(new Blob([b]))});
  const backup=async()=>{const P=await all(),parts=['{"app":"fifty-plates","version":1,"plates":['];let n=0;for(const[c,p]of Object.entries(P))parts.push((n++?',':'')+JSON.stringify({code:c,rec:p,photos:[await b64(await photo(p.plate)),await b64(await photo(p.full))]}));parts.push(']}');return{n,blob:new Blob(parts,{type:'application/json'})}};
  const bytes=s=>{const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new Blob([u],{type:'image/jpeg'})};
  const parse=async file=>{const j=JSON.parse(await file.text());if(j.app!=='fifty-plates'||!Array.isArray(j.plates))throw new Error('format');return j.plates};
  const restore=async(list,known)=>{let n=0;for(const x of list){if(!known(x.code)||x.photos?.length!==2)continue;const r=x.rec||{},s=v=>String(v??'').slice(0,300);await save(x.code,{place:s(r.place),date:s(r.date),note:s(r.note),added:+r.added||Date.now()},x.photos.map(bytes));n++}return n};
  return{all,load,url:id=>urls[id]||'',save,remove,backup,parse,restore}
})();
