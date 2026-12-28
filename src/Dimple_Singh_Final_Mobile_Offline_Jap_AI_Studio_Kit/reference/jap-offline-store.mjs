// Standalone IndexedDB reference. Import into the real PWA and test on devices.
// No phone numbers or remote authentication here. All records use opaque local profile IDs.
import {apply,display,emptySnapshot,manualDelta,localDay} from './jap-core.mjs';
const req = r => new Promise((resolve,reject) => {r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const done = t => new Promise((resolve,reject) => {t.oncomplete=resolve;t.onabort=()=>reject(t.error||new Error('Transaction aborted'));t.onerror=()=>reject(t.error)});
export async function openJapDB() {
  const r = indexedDB.open('private-jap-reference',1);
  r.onupgradeneeded=()=>{
    const d=r.result;
    d.createObjectStore('profiles',{keyPath:'id'});
    d.createObjectStore('snapshots',{keyPath:['profileId','mantraId']});
    d.createObjectStore('events',{keyPath:['profileId','eventId']});
    d.createObjectStore('meta');
  };
  return req(r);
}
export async function createProfile(db, firstName='') {
  const t=db.transaction(['profiles','meta'],'readwrite'), completion=done(t);
  const p={id:crypto.randomUUID(),displayName:String(firstName).trim().slice(0,80),lastMantraId:'om-namah-shivaya',haptics:true};
  t.objectStore('profiles').add(p);t.objectStore('meta').put(p.id,'activeProfile');
  await completion;return p;
}
export async function resume(db) {
  const t=db.transaction(['profiles','snapshots','meta'],'readonly'), completion=done(t);
  const id=await req(t.objectStore('meta').get('activeProfile'));
  if(!id){await completion;return null}
  const p=await req(t.objectStore('profiles').get(id));
  if(!p){await completion;return null}
  const s=await req(t.objectStore('snapshots').get([id,p.lastMantraId]));
  await completion;return {profile:p,...display(s?.total||0)};
}
export async function selectMantra(db,profileId,mantraId){
  const t=db.transaction(['profiles','meta','snapshots'],'readwrite'), completion=done(t);
  try{
    const p=await req(t.objectStore('profiles').get(profileId));if(!p)throw new Error('Unknown profile');
    p.lastMantraId=mantraId;t.objectStore('profiles').put(p);t.objectStore('meta').put(profileId,'activeProfile');
    const s=await req(t.objectStore('snapshots').get([profileId,mantraId]));await completion;
    return display(s?.total||0);
  }catch(e){try{t.abort()}catch{};await completion.catch(()=>{});throw e}
}
export async function record(db,{profileId,mantraId,type='chant',malas=0,extra=0,eventId=crypto.randomUUID()}){
  // IDB serializes these overlapping readwrite transactions across tabs.
  // Keep eventId stable when retrying a tap after a failed/unknown write.
  const delta=type==='manual'?manualDelta(malas,extra):type==='undo'?-1:1;
  const t=db.transaction(['profiles','snapshots','events','meta'],'readwrite'), completion=done(t);
  try {
    const profiles=t.objectStore('profiles'),snap=t.objectStore('snapshots'),events=t.objectStore('events');
    const p=await req(profiles.get(profileId));if(!p)throw new Error('Unknown profile');
    const key=[profileId,mantraId],prior=(await req(snap.get(key)))||emptySnapshot();
    const duplicate=await req(events.get([profileId,eventId]));
    if(duplicate){
      if(duplicate.mantraId!==mantraId||duplicate.type!==type||duplicate.delta!==delta)throw new Error('Event ID conflict');
      await completion;return {...display(prior.total), duplicate:true};
    }
    const now=new Date(), e={eventId,profileId,mantraId,type,delta,source:type==='manual'?'manual':'digital',
       timestamp:now.toISOString(),localDay:localDay(now),reversesEventId:type==='undo'?prior.digitalStack.at(-1):null};
    const next=apply(prior,e);
    events.add(e);snap.put({...next,profileId,mantraId});
    profiles.put({...p,lastMantraId:mantraId});t.objectStore('meta').put(profileId,'activeProfile');
    await completion;
    return {...display(next.total),completed:type==='chant'&&next.total%108===0,eventId};
  } catch(e){try{t.abort()}catch{};await completion.catch(()=>{});throw e;}
}
