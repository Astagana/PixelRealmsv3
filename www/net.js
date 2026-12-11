// Lapisan online: akun, world tersimpan, dan multiplayer (Realtime)
(()=>{
const C=window.PR_CONFIG||{},N=window.Net={on:false};
if(!(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase))return;
N.on=true;
const sb=supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY,{realtime:{params:{eventsPerSecond:20}}});
const mail=u=>u.toLowerCase()+'@'+(C.EMAIL_DOMAIN||'pixelrealm.app'),OKU=/^[A-Za-z0-9_]{3,16}$/;
const fail=e=>{if(e)throw new Error(e.message||String(e))};
async function prof(uid){const{data,error}=await sb.from('profiles').select('*').eq('id',uid).single();fail(error);return data}
const done=async u=>{N.uid=u.id;return{user:u,profile:await prof(u.id)}};

// ----- akun -----
N.session=async()=>{const{data}=await sb.auth.getSession();return data.session?done(data.session.user):null};
N.signUp=async(u,p)=>{
 if(!OKU.test(u))throw new Error('Username: 3-16 letters, numbers or _');
 if(p.length<6)throw new Error('Password needs 6+ characters');
 const{data,error}=await sb.auth.signUp({email:mail(u),password:p,options:{data:{username:u}}});
 if(error)throw new Error(/registered|exists|duplicate/i.test(error.message)?'That username is already taken':error.message);
 if(!data.session)throw new Error('Turn off "Confirm email" in Supabase > Auth > Providers > Email');
 return done(data.user)};
N.signIn=async(u,p)=>{const{data,error}=await sb.auth.signInWithPassword({email:mail(u),password:p});
 if(error)throw new Error('Wrong username or password');return done(data.user)};
N.signOut=()=>sb.auth.signOut();
N.saveProfile=async s=>fail((await sb.from('profiles').update({gems:s.gems,inv:s.inv,look:s.look}).eq('id',N.uid)).error);

// ----- world & casino (dijaga di database lewat RLS/RPC) -----
N.getWorld=async n=>{const{data,error}=await sb.from('worlds').select('*').eq('name',n).maybeSingle();fail(error);return data};
N.saveWorld=async(n,d)=>fail((await sb.rpc('save_world',{p_name:n,p_data:d})).error);
N.claim=async(n,d)=>fail((await sb.rpc('claim_world',{p_name:n,p_data:d})).error);
N.setAccess=async(n,a,b)=>fail((await sb.rpc('set_world_access',{p_name:n,p_access:a,p_banned:b})).error);
N.worldMeta=async n=>{const{data,error}=await sb.from('worlds').select('updated_at,owner,owner_name,locked,access,banned').eq('name',n).maybeSingle();fail(error);return data};
N.token='';sb.auth.getSession().then(({data})=>{N.token=data.session?data.session.access_token:''});sb.auth.onAuthStateChange((_e,ss)=>{N.token=ss?ss.access_token:''});
// best-effort save while the tab is closing (keepalive requests survive page unload)
N.flush=(name,data,prof)=>{if(!N.token||!N.uid)return;const h={apikey:C.SUPABASE_ANON_KEY,Authorization:'Bearer '+N.token,'Content-Type':'application/json'};
 if(data&&name)fetch(C.SUPABASE_URL+'/rest/v1/rpc/save_world',{method:'POST',headers:h,body:JSON.stringify({p_name:name,p_data:data}),keepalive:true}).catch(()=>{});
 if(prof)fetch(C.SUPABASE_URL+'/rest/v1/profiles?id=eq.'+N.uid,{method:'PATCH',headers:Object.assign({Prefer:'return=minimal'},h),body:JSON.stringify(prof),keepalive:true}).catch(()=>{})};
N.unlock=async n=>fail((await sb.rpc('unlock_world',{p_name:n})).error);
// ----- hutan pribadi & guild (supabase/update_v14.sql) -----
N.myForest=async()=>{const{data,error}=await sb.rpc('my_forest');fail(error);return data};
N.myGuild=async()=>{const{data,error}=await sb.rpc('my_guild');fail(error);return data||null};
N.createGuild=async n=>{const{data,error}=await sb.rpc('create_guild',{p_name:n});fail(error);return data};
N.joinGuild=async c=>{const{data,error}=await sb.rpc('join_guild',{p_code:c});fail(error);return data};
N.leaveGuild=async()=>fail((await sb.rpc('leave_guild')).error);
N.kickGuild=async u=>fail((await sb.rpc('kick_guild_member',{p_username:u})).error);
N.spin=async(k,num,a)=>{const{data,error}=await sb.rpc('spin_roulette',{p_kind:k,p_num:num,p_amount:a});fail(error);return data};

// ----- room: presence + broadcast -----
let ch=null,meta=null,H={},peers={},stream=null;const auds={};
N.join=async(name,m,h)=>{
 await N.leave();meta=m;H=h;
 const c=ch=sb.channel('pr:'+name,{config:{broadcast:{self:false},presence:{key:m.id}}});
 c.on('presence',{event:'sync'},()=>{H.presence&&H.presence(c.presenceState())});
 ['pos','edit','chat','lock','cmd','trade','vend'].forEach(ev=>c.on('broadcast',{event:ev},({payload})=>H[ev]&&H[ev](payload)));
 c.subscribe(s=>{if(s==='SUBSCRIBED')c.track(meta)})};
N.leave=async()=>{if(ch){const c=ch;ch=null;try{await sb.removeChannel(c)}catch(e){}}};
N.send=(ev,p)=>{if(ch)ch.send({type:'broadcast',event:ev,payload:p})};
N.track=o=>{if(!meta)return;Object.assign(meta,o);if(ch)ch.track(meta)};

// ----- teman, lobby (siapa online), top world -----
N.friends=async()=>{const{data,error}=await sb.rpc('list_friends');fail(error);return data||[]};
N.addFriend=async u=>{const{data,error}=await sb.rpc('add_friend',{p_username:u});fail(error);return data};
N.respondFriend=async(u,a)=>fail((await sb.rpc('respond_friend',{p_username:u,p_action:a})).error);
N.top=async()=>{const{data,error}=await sb.rpc('top_worlds');fail(error);return data||[]};
N.visit=async n=>{fail((await sb.rpc('visit_world',{p_name:n})).error)};
let lob=null,lmeta=null;
N.lobby=(m,cb,h)=>{if(lob)return;lmeta=m;lob=sb.channel('pr:lobby',{config:{presence:{key:m.id}}});
 lob.on('presence',{event:'sync'},()=>cb(lob.presenceState()));
 ['dm','sb'].forEach(ev=>lob.on('broadcast',{event:ev},({payload})=>h&&h[ev]&&h[ev](payload)));lob.subscribe(s=>{if(s==='SUBSCRIBED')lob.track(lmeta)})};
N.lobbySend=(ev,p)=>{if(lob)lob.send({type:'broadcast',event:ev,payload:p})};
N.lobbyTrack=o=>{if(lob){Object.assign(lmeta,o);lob.track(lmeta)}};

})();
window.Net=window.Net||{on:false};
