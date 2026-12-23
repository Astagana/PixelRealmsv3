'use strict';
(()=>{
const T=16,H=60,REACH=5.5,GROW=90,PW=.28,PH=.98,W_NORM=80,W_FOREST=640;let W=W_NORM;   // W_FOREST: lebar world hutan (8x world biasa)
const $=s=>document.querySelector(s),cv=$('#c'),ctx=cv.getContext('2d');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+(Math.random()*(b-a+1)|0);

// ---------- block data ----------
const DEF={
1:{n:'Grass',h:2,s:1,p:1,g:[.2,1,1],sd:.14,c:'#68b03e'},
2:{n:'Dirt',h:2,s:1,p:1,g:[.15,1,1],sd:.1,c:'#74503a'},
3:{n:'Rock',h:4,s:1,p:1,g:[.35,1,3],c:'#6f727c'},
4:{n:'Bedrock',s:1,c:'#26262e'},
5:{n:'Lava',h:2,c:'#ff6e1e'},
6:{n:'Sand',h:2,s:1,p:1,g:[.2,1,1],c:'#e2ca84'},
7:{n:'Wood',h:3,s:1,p:1,g:[.25,1,2],c:'#a5703c'},
8:{n:'Glass',h:1,s:1,p:1,c:'#b6e8ff'},
9:{n:'Brick',h:5,s:1,p:1,g:[.3,1,2],c:'#b0483e'},
10:{n:'Door',c:'#f4f4fc'},
12:{n:'Sapling',h:1,c:'#78d654'},
13:{n:'Tree',h:3,c:'#348a3a'},
40:{n:'Gold Lock',h:8,s:1,p:1,c:'#ffc247'},
41:{n:'Diamond Lock',h:8,s:1,p:1,c:'#4fd8ff'},
16:{n:'Pepper Sprout',h:1,c:'#7bc043'},
17:{n:'Pepper Tree',h:2,c:'#2f8f3a'},
31:{n:'Pepper',p:1,c:'#d92f2f'},
18:{n:'Ladder',h:1,p:1,c:'#a5703c'},
19:{n:'Jump Pad',h:2,s:1,p:1,c:'#3fb34d'},
20:{n:'Lantern',h:1,p:1,c:'#ffd66b'},
43:{n:'Pickaxe',perm:1,cur:1,c:'#c9d4f2'},
44:{n:'Wing',perm:1,cur:1,c:'#e8f4ff'},
45:{n:'Speed Boots',perm:1,cur:1,c:'#8a5a2b'},
46:{n:'Fertilizer',p:1,c:'#8a6a3a'},
14:{n:'Gate',h:3,s:1,p:1,c:'#8a5a2b'},
15:{n:'Open Gate',h:3,c:'#8a5a2b'},
42:{n:'Wrench',p:1,nopl:1,perm:1,c:'#c9d4f2'},
48:{n:'Roulette Wheel',h:4,s:1,p:1,roul:1,c:'#b02a2a'},   // pukul (Fist) = putar roda & merusaknya (5x Pickaxe / 7x tangan kosong)
47:{n:'Move WDoor',p:1,c:'#f4f4fc'},   // alat SEKALI PAKAI: ketuk tempat kosong -> White Door + bedrock-nya pindah ke sana, item habis
30:{n:'Seed',p:1,c:'#96dc5a'}};
const CAVE={n:'Cave',h:2,c:'#1b1311'};   // black cave tile (dug out or natural): breakable, drops Dirt or a Seed
const DAYLEN=360,LANT=[];
const GROWS={12:[13,GROW],16:[17,45]};   // leftover of a broken block: breakable, drops a Dirt block or a Seed
const SHOP=[[8,10,15],[7,10,25],[6,20,10],[3,20,30],[9,10,40],[30,5,20],[40,1,500],[31,1,10,5],[43,1,800],[44,1,2000],[45,1,600],[46,3,25],[18,10,10],[19,3,30],[20,3,40],[47,1,15000],[48,1,1000]];

// ---------- rng / noise ----------
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(a,b,s)=>{let h=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(s,2147483647);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const strHash=s=>{let h=5381;for(const c of s)h=(h*33+c.charCodeAt(0))%1000003;return h};

// ---------- tile atlas (drawn in code, no image files) ----------
const mk=f=>{const c=document.createElement('canvas');c.width=c.height=T;f(c.getContext('2d'));return c};
const F=(x,a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
const sp=(x,r,cols,n,y0=0,y1=T)=>{for(let i=0;i<n;i++)F(x,r()*T|0,y0+(r()*(y1-y0)|0),1,1,cols[r()*cols.length|0])};
const bevel=x=>{F(x,0,0,T,1,'rgba(255,255,255,.14)');F(x,0,0,1,T,'rgba(255,255,255,.1)');F(x,0,T-1,T,1,'rgba(0,0,0,.22)');F(x,T-1,0,1,T,'rgba(0,0,0,.18)')};
const A={};
A[2]=mk(x=>{const r=mb(2);F(x,0,0,T,T,'#74503a');sp(x,r,['#5e3f2d','#8a6044','#4d3324'],46);bevel(x)});
A[1]=mk(x=>{const r=mb(1);x.drawImage(A[2],0,0);F(x,0,0,T,5,'#68b03e');sp(x,r,['#86cc54','#4f8f2e','#5aa032'],14,0,5);for(let i=0;i<T;i++)if(r()<.6)F(x,i,5,1,1+(r()*2|0),'#68b03e');F(x,0,0,T,1,'#93d65e')});
A[3]=mk(x=>{const r=mb(3);F(x,0,0,T,T,'#6f727c');sp(x,r,['#5d606a','#82858f','#4e515a'],44);F(x,3,4,4,1,'#4a4d56');F(x,6,5,1,3,'#4a4d56');F(x,10,10,4,1,'#4a4d56');F(x,10,10,1,3,'#4a4d56');bevel(x)});
A[4]=mk(x=>{const r=mb(4);F(x,0,0,T,T,'#26262e');sp(x,r,['#1a1a20','#33333c','#3b3b46'],50);bevel(x)});
A[6]=mk(x=>{const r=mb(6);F(x,0,0,T,T,'#e2ca84');sp(x,r,['#d1b673','#efd998','#c7ab68'],40);bevel(x)});
A[7]=mk(x=>{const r=mb(7);F(x,0,0,T,T,'#a5703c');for(let y=0;y<T;y+=4)F(x,0,y,T,1,'#7d5128');for(let y=0;y<T;y+=4)F(x,(y/4%2)*8+2,y+1,1,3,'#8d5d31');sp(x,r,['#b98349','#946030'],22);bevel(x)});
A[8]=mk(x=>{x.globalAlpha=.3;F(x,0,0,T,T,'#cfefff');x.globalAlpha=1;F(x,0,0,T,1,'#e8f8ff');F(x,0,0,1,T,'#e8f8ff');F(x,0,T-1,T,1,'#9fd0e8');F(x,T-1,0,1,T,'#9fd0e8');for(let i=0;i<5;i++)F(x,3+i,3+i,1,1,'#fff');F(x,3,10,1,1,'#fff');F(x,4,11,1,1,'#fff')});
A[9]=mk(x=>{const r=mb(9);F(x,0,0,T,T,'#b0483e');sp(x,r,['#9a3b32','#c25a4e'],26);for(let k=0;k<4;k++){const y=k*4;F(x,0,y+3,T,1,'#dccbb8');for(let j=0;j<2;j++)F(x,((k%2)*4+j*8)%T,y,1,3,'#dccbb8')}bevel(x)});
A[10]=mk(x=>{F(x,0,0,T,T,'#8a93b8');F(x,1,1,14,14,'#f4f4fc');F(x,3,3,10,5,'#c9d4f2');F(x,3,9,10,5,'#c9d4f2');F(x,11,8,2,2,'#ffc247');F(x,0,0,T,1,'#b4bcdc')});
A[14]=mk(x=>{const r=mb(14);F(x,0,0,T,T,'#8a5a2b');for(let i=2;i<T;i+=4)F(x,i,0,2,T,'#5e3b1d');F(x,0,3,T,2,'#b98349');F(x,0,11,T,2,'#b98349');sp(x,r,['#a5703c','#7d5128'],14);bevel(x)});
A[15]=mk(x=>{F(x,0,0,2,T,'#8a5a2b');F(x,T-2,0,2,T,'#8a5a2b');F(x,0,0,T,2,'#5e3b1d');F(x,2,0,1,T,'#b98349');F(x,T-3,0,1,T,'#b98349')});
A[42]=mk(x=>{F(x,2,11,3,3,'#8a93b8');F(x,4,9,3,3,'#c9d4f2');F(x,6,7,3,3,'#c9d4f2');F(x,8,5,3,3,'#c9d4f2');F(x,9,2,5,3,'#c9d4f2');F(x,12,2,2,6,'#c9d4f2');F(x,10,4,2,2,'#2b1d14')});
A[12]=mk(x=>{F(x,7,9,2,7,'#4f8f2e');F(x,4,8,4,2,'#78d654');F(x,8,5,4,2,'#78d654');F(x,5,7,2,1,'#9be67a');F(x,9,4,2,1,'#9be67a')});
A[13]=mk(x=>{const r=mb(13);F(x,6,9,4,7,'#7a4f2a');F(x,6,9,1,7,'#5e3b1d');for(let yy=0;yy<12;yy++)for(let xx=0;xx<16;xx++){const d=(xx-7.5)**2+(yy-5.5)**2;if(d<=30)F(x,xx,yy,1,1,['#348a3a','#2a7430','#43a248'][r()*3|0])}F(x,5,3,2,1,'#6cc66e');F(x,9,2,2,1,'#6cc66e');F(x,10,6,2,2,'#d9402e')});
A[5]=[0,1].map(f=>mk(x=>{const r=mb(50+f);F(x,0,0,T,T,'#e8501a');sp(x,r,['#ff8a2a','#ffd24a','#c43a10','#ff9a3a'],70)}));
A[30]=mk(x=>{F(x,6,5,4,6,'#96dc5a');F(x,5,6,6,4,'#96dc5a');F(x,6,5,2,2,'#c6f08f');F(x,9,9,1,2,'#5f9a30')});
A[40]=mk(x=>{F(x,0,0,T,T,'#d9a62a');sp(x,mb(40),['#f2c94c','#b98a1c','#e8b83a'],40);F(x,6,2,1,6,'#c9d4f2');F(x,9,2,1,6,'#c9d4f2');F(x,6,2,4,1,'#c9d4f2');F(x,4,7,8,7,'#7a5410');F(x,5,8,6,5,'#ffc247');F(x,7,9,2,2,'#2b1d14');F(x,7,11,2,1,'#2b1d14');bevel(x)});
A[41]=mk(x=>{F(x,0,0,T,T,'#2aa8d8');sp(x,mb(41),['#7fe0ff','#1b8fc0','#4fd8ff'],40);F(x,6,2,1,6,'#e8f8ff');F(x,9,2,1,6,'#e8f8ff');F(x,6,2,4,1,'#e8f8ff');F(x,4,7,8,7,'#0f5f80');F(x,5,8,6,5,'#4fd8ff');F(x,7,9,2,2,'#0b2d3d');F(x,7,11,2,1,'#0b2d3d');bevel(x)});
A[18]=mk(x=>{F(x,3,0,2,T,'#a5703c');F(x,11,0,2,T,'#a5703c');F(x,3,0,1,T,'#c28a4a');F(x,11,0,1,T,'#c28a4a');for(let y=2;y<T;y+=4)F(x,5,y,6,2,'#7d5128')});
A[19]=mk(x=>{F(x,0,0,T,T,'#2f9a40');F(x,0,0,T,3,'#7be07b');F(x,7,5,2,7,'#fff');F(x,5,7,2,2,'#fff');F(x,9,7,2,2,'#fff');F(x,3,9,2,2,'#fff');F(x,11,9,2,2,'#fff');bevel(x)});
A[48]=mk(x=>{for(let py=0;py<T;py++)for(let px=0;px<T;px++){const dx=px+.5-8,dy=py+.5-8,r=Math.hypot(dx,dy);if(r>7.9)continue;let col;
 if(r>7)col='#5a3a1b';else if(r>6)col='#e0b341';else if(r<1.8)col='#e0b341';else if(r<3)col='#5a3a1b';
 else{const k=Math.floor((Math.atan2(dy,dx)+Math.PI)/(Math.PI*2)*8);col=k===0?'#2f9a40':(k%2?'#1b1b22':'#c0392b')}F(x,px,py,1,1,col)}F(x,7,7,2,2,'#fff2b0');F(x,12,5,1,1,'#fff')});
A[20]=mk(x=>{F(x,6,1,4,2,'#5a3a1b');F(x,4,3,8,10,'#c28a2a');F(x,5,4,6,8,'#ffd66b');F(x,7,5,2,5,'#fff2b0');F(x,5,13,6,2,'#5a3a1b')});
A[47]=mk(x=>{F(x,1,2,8,12,'#8a93b8');F(x,2,3,6,10,'#f4f4fc');F(x,3,4,4,3,'#c9d4f2');F(x,3,8,4,3,'#c9d4f2');F(x,7,9,1,1,'#8a93b8');F(x,10,7,4,2,'#ff6ec7');F(x,12,5,1,6,'#ff6ec7');F(x,13,6,1,4,'#ff6ec7');F(x,14,7,1,2,'#ff6ec7')});
A[43]=mk(x=>{F(x,3,12,2,2,'#7a4f2a');F(x,5,10,2,2,'#7a4f2a');F(x,7,8,2,2,'#7a4f2a');F(x,9,6,2,2,'#7a4f2a');F(x,5,3,8,2,'#c9d4f2');F(x,11,3,2,6,'#c9d4f2');F(x,4,4,2,2,'#8a93b8');F(x,6,3,6,1,'#eef3ff')});
A[44]=mk(x=>{F(x,2,4,10,2,'#fff');F(x,3,6,9,2,'#dbe8ff');F(x,4,8,8,2,'#fff');F(x,5,10,6,2,'#c4d8fa');F(x,12,3,2,4,'#bcd0ee')});
A[45]=mk(x=>{F(x,3,4,5,8,'#8a5a2b');F(x,3,11,9,3,'#5a3a1b');F(x,3,4,5,2,'#c9d4f2');F(x,9,12,3,1,'#c9a06a')});
A[46]=mk(x=>{F(x,4,5,8,9,'#8a6a3a');F(x,5,3,6,3,'#a58450');F(x,6,8,4,3,'#6fbf4a');F(x,7,9,2,1,'#b6f08a')});
A[16]=mk(x=>{F(x,7,10,2,6,'#4f8f2e');F(x,5,8,3,2,'#7bc043');F(x,8,6,3,2,'#7bc043');F(x,6,7,1,1,'#a5e06b')});
A[17]=mk(x=>{const r=mb(17);F(x,7,9,2,7,'#7a4f2a');for(let yy=0;yy<12;yy++)for(let xx=0;xx<16;xx++){const d=(xx-8)**2+(yy-6)**2;if(d<=25)F(x,xx,yy,1,1,['#2f8f3a','#287a31','#3fa648'][r()*3|0])}F(x,4,7,2,2,'#d92f2f');F(x,10,5,2,2,'#d92f2f');F(x,8,9,2,2,'#e8402e');F(x,6,4,1,1,'#ff7a5a')});
A[31]=mk(x=>{F(x,7,3,2,2,'#4f8f2e');F(x,5,5,6,7,'#d92f2f');F(x,6,12,4,2,'#d92f2f');F(x,6,6,1,3,'#ff7a5a')});
A.wall=mk(x=>{const r=mb(77);F(x,0,0,T,T,'#0a0608');sp(x,r,['#150e0d','#1b1311','#120b0a'],26);F(x,0,0,T,1,'rgba(255,255,255,.04)')});
// ---------- custom items & skins (data lives in items.js) ----------
const ATT={head:[0,35],body:[0,18],hand:[9,11],legs:[0,8],feet:[0,2]},HEADK=1,   // karakter gaya lama (bukan chibi)
 SLOTAT={hair:'head',hat:'head',face:'head',wing:'body',back:'body',hand:'hand',pants:'legs',shoes:'feet'};
const CIT=new Map(),NOW=()=>performance.now()/1000;
function repaintIcons(id){document.querySelectorAll('canvas[data-it="'+id+'"]').forEach(c=>{c.width=c.height=A[id].width;c.getContext('2d').drawImage(A[id],0,0)})}
function fitInto(cv,img,sw,sh,pad){const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);const k=Math.min((cv.width-pad*2)/sw,(cv.height-pad*2)/sh),w=sw*k,h=sh*k;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(img,0,0,sw,sh,(cv.width-w)/2,(cv.height-h)/2,w,h)}
(window.PR_ITEMS||[]).forEach(it=>{
 if(!it||!Number.isInteger(it.id)||it.id<100||DEF[it.id]){console.warn('items.js: id harus angka unik >= 100',it&&it.id);return}
 Object.assign(it,{cols:it.cols||1,rows:it.rows||1,fps:it.fps||8,scale:it.scale||.15,layer:it.layer||'back',trail:it.trail||'none',slot:it.slot||'hair'});
 it.frames=it.frames||it.cols*it.rows;DEF[it.id]={n:it.name,perm:1,cur:1,c:it.color||'#7b4fd0',ci:1};
 const ic=document.createElement('canvas');ic.width=ic.height=32;A[it.id]=ic;if(it.price>0)SHOP.push([it.id,1,it.price]);
 const img=it.img=new Image();img.onload=()=>{it.fw=Math.floor(img.naturalWidth/it.cols);it.fh=Math.floor(img.naturalHeight/it.rows);fitInto(ic,img,it.fw,it.fh,2);repaintIcons(it.id)};
 img.onerror=()=>console.warn('items.js: gambar tidak ditemukan',it.sheet);img.src=it.sheet;CIT.set(it.id,it);
 if(it.lwing){const W=it.lwing;Object.assign(W,{cols:W.cols||1,rows:W.rows||1,fps:W.fps||8,scale:W.scale||.15,layer:'back',trail:W.trail||'left',slot:'back',attach:'body'});W.frames=W.frames||W.cols*W.rows;   // sayap bawaan senjata (mode sayap)
  const wi=W.img=new Image();wi.onload=()=>{W.fw=Math.floor(wi.naturalWidth/W.cols);W.fh=Math.floor(wi.naturalHeight/W.rows)};wi.src=W.sheet}});
// ---------- custom blocks & crops (data lives in items.js: PR_BLOCKS, PR_CROPS) ----------
const PLANTS=new Set([12,13,16,17]),SEEDS={30:12,31:16},SPR_SEED={},CROPS={};
(window.PR_BLOCKS||[]).forEach(b=>{
 if(!b||!Number.isInteger(b.id)||b.id<50||b.id>99||DEF[b.id]){console.warn('items.js: id blok harus angka unik 50-99',b&&b.id);return}
 const d=DEF[b.id]={n:b.name,h:b.hard||2,s:b.solid===false||b.platform?0:1,p:1,c:b.color||'#888888'};if(b.platform)d.pf=1;if(b.container){d.ct=b.container;d.slots=b.slots||(b.container==='display'?5:20)}if(b.gacha)d.gacha=1;if(b.gem)d.g=b.gem;if(b.seedChance)d.sd=b.seedChance;
 A[b.id]=mk(x=>{const r=mb(b.id);if(b.art)b.art(x,F,sp,bevel,r);else{F(x,0,0,T,T,d.c);sp(x,r,b.speck||['rgba(255,255,255,.2)','rgba(0,0,0,.2)'],40);bevel(x)}});
 if(b.price>0)SHOP.push([b.id,b.qty||1,b.price])});
(window.PR_CROPS||[]).forEach(c=>{
 if(!c){return}const ids=[c.seed,c.sprout,c.tree];
 if(ids.some(i=>!Number.isInteger(i)||i<50||i>99||DEF[i])){console.warn('items.js: id tanaman harus angka unik 50-99',c&&c.name);return}
 const col=c.color||'#7bc043';
 DEF[c.seed]={n:c.name+' Seed',p:1,c:col};DEF[c.sprout]={n:c.name+' Sprout',h:1,c:'#7bc043'};DEF[c.tree]={n:c.name+' Plant',h:2,c:col};
 A[c.seed]=mk(x=>{const r=mb(c.seed);if(c.seedArt)c.seedArt(x,F,sp,bevel,r);else{F(x,6,5,4,6,col);F(x,5,6,6,4,col);F(x,6,5,2,2,'rgba(255,255,255,.45)');F(x,9,9,1,2,'rgba(0,0,0,.3)')}});
 A[c.sprout]=mk(x=>{const r=mb(c.sprout);if(c.sproutArt)c.sproutArt(x,F,sp,bevel,r);else{F(x,7,10,2,6,'#4f8f2e');F(x,5,8,3,2,'#7bc043');F(x,8,6,3,2,'#7bc043');F(x,6,7,1,1,'#a5e06b')}});
 A[c.tree]=mk(x=>{const r=mb(c.tree);if(c.treeArt)c.treeArt(x,F,sp,bevel,r);else{F(x,7,9,2,7,'#7a4f2a');F(x,4,3,8,7,col);F(x,5,2,6,1,col);F(x,5,4,2,2,'rgba(255,255,255,.35)')}});
 GROWS[c.sprout]=[c.tree,c.grow||90];SEEDS[c.seed]=c.sprout;SPR_SEED[c.sprout]=c.seed;PLANTS.add(c.sprout);PLANTS.add(c.tree);CROPS[c.tree]=c;
 if(c.price>0)SHOP.push([c.seed,c.qty||3,c.price])});

// ---------- paket Growtopia: blok baru, seed tiap blok, drop gua, splice 2 seed ----------
const BSEED={},SEEDBLK={},GT_SPLICE=[[2,3,218],[6,3,219],[6,2,220],[8,6,221],[8,3,222],[1,7,157],[2,7,159],[7,8,224],[8,1,158],[9,6,225],[3,9,223],[218,219,156],[9,218,226],[225,222,163],[156,226,164],[164,222,165]];
const CAVEB=166;
const GT_ART={
 cobble:(x,r)=>{F(x,0,0,T,T,'#6a6d77');sp(x,r,['#5d606a','#82858f'],24);[[0,0,7,5],[8,0,8,5],[0,6,5,5],[6,6,10,5],[0,12,9,4],[10,12,6,4]].forEach(([a,b,w,h])=>{F(x,a,b,w,h,'#8e919b');F(x,a,b,w,1,'#a8abb5');F(x,a,b+h-1,w,1,'#5d606a')});bevel(x)},
 sandstone:(x,r)=>{F(x,0,0,T,T,'#d9bd7a');sp(x,r,['#c9ad68','#e6cc8c'],30);[3,7,11].forEach(y=>F(x,0,y,T,1,'#c4a560'));bevel(x)},
 clay:(x,r)=>{F(x,0,0,T,T,'#b5653c');sp(x,r,['#9c5430','#c8774b','#a85c36'],44);bevel(x)},
 snow:(x,r)=>{F(x,0,0,T,T,'#f2f7fb');sp(x,r,['#d5e4f0','#ffffff'],34);F(x,0,T-3,T,3,'#dce9f4');bevel(x)},
 ice:(x,r)=>{F(x,0,0,T,T,'#9fdcf5');sp(x,r,['#7cc5e6','#b8ecff'],26);for(let i=0;i<4;i++)F(x,3+i*3,10-i*3,3,1,'#e8fbff');F(x,2,2,3,1,'#ffffff');bevel(x)},
 obsidian:(x,r)=>{F(x,0,0,T,T,'#2a1740');sp(x,r,['#3d2460','#1a0d2a'],40);F(x,3,3,2,1,'#7a4cc0');F(x,3,3,1,3,'#7a4cc0');F(x,10,9,3,1,'#5b3a94');bevel(x)},
 marble:(x,r)=>{F(x,0,0,T,T,'#e8e6ee');sp(x,r,['#d9d6e2','#f6f5fa'],26);let vx=2,vy=0;for(;vy<T;vy++){F(x,vx,vy,1,1,'#a9a6b8');if(r()<.5)vx=Math.max(0,Math.min(T-1,vx+(r()<.5?-1:1)))}bevel(x)},
 hay:(x,r)=>{F(x,0,0,T,T,'#d9b23c');for(let i=0;i<T;i+=2)F(x,i,0,1,T,r()<.5?'#b8902a':'#efd266');F(x,0,5,T,1,'#8a6a1f');F(x,0,10,T,1,'#8a6a1f');bevel(x)},
 cloud:(x,r)=>{F(x,0,0,T,T,'#dbe9ff');F(x,2,6,12,8,'#ffffff');F(x,4,4,5,4,'#ffffff');F(x,8,3,5,5,'#ffffff');F(x,2,12,12,2,'#c5d8f2');bevel(x)},
 mushroom:(x,r)=>{F(x,0,0,T,T,'#c8372d');sp(x,r,['#a52a22','#d9503f'],24);[[3,3,3],[10,5,2],[6,10,3],[12,11,2]].forEach(([a,b,s])=>F(x,a,b,s,s,'#f6e7d5'));bevel(x)},
 bookshelf:(x,r)=>{F(x,0,0,T,T,'#7a4f2a');[1,9].forEach(y=>{F(x,1,y,14,6,'#4a2f18');let bx=1;while(bx<14){const w=2+(r()*2|0);F(x,bx,y,Math.min(w,14-bx),6,['#b03a3a','#3a6fb0','#3fa05a','#d9a23c','#8a4fb0'][r()*5|0]);bx+=w+0}});bevel(x)},
 candy:(x,r)=>{for(let py=0;py<T;py++)for(let px=0;px<T;px++)F(x,px,py,1,1,((px+py)%6<3)?'#e8445a':'#fff1f4');bevel(x)},
 steel:(x,r)=>{F(x,0,0,T,T,'#8d96a3');sp(x,r,['#7e8794','#9ca5b1'],20);F(x,0,7,T,2,'#6d7580');F(x,7,0,2,T,'#6d7580');[[2,2],[12,2],[2,12],[12,12]].forEach(([a,b])=>F(x,a,b,2,2,'#d3dae3'));bevel(x)},
 neon:(x,r)=>{F(x,0,0,T,T,'#12121c');F(x,2,2,12,1,'#39ffb0');F(x,2,13,12,1,'#39ffb0');F(x,2,2,1,12,'#39ffb0');F(x,13,2,1,12,'#39ffb0');F(x,6,6,4,4,'#39ffb0');F(x,7,7,2,2,'#e6fff6');bevel(x)},
 gold:(x,r)=>{F(x,0,0,T,T,'#e6b422');sp(x,r,['#f7d24a','#b88a14'],34);F(x,2,2,4,1,'#fff3a8');F(x,2,2,1,4,'#fff3a8');bevel(x)},
 diamond:(x,r)=>{F(x,0,0,T,T,'#53d6f0');sp(x,r,['#8ae8fb','#32b4d0'],22);for(let i=0;i<7;i++){F(x,2+i,2+i,1,1,'#e8fbff');F(x,13-i,2+i,1,1,'#2a9ab5')}F(x,3,3,2,1,'#ffffff');bevel(x)},
 cave:(x,r)=>{F(x,0,0,T,T,'#241a17');sp(x,r,['#1a110f','#33261f','#2b201c'],46);bevel(x)}};
const GT_BLOCKS=[   // [id,nama,hardness,warna,seni,gem[peluang,min,max]]
 [218,'Cobblestone',3,'#8e919b','cobble'],[219,'Sandstone',2,'#d9bd7a','sandstone'],[220,'Clay',2,'#b5653c','clay'],[221,'Snow',1,'#f2f7fb','snow'],
 [222,'Ice',1,'#9fdcf5','ice'],[223,'Obsidian',6,'#4a2d73','obsidian',[.3,1,3]],[156,'Marble',4,'#e8e6ee','marble',[.25,1,2]],[157,'Hay Bale',2,'#d9b23c','hay'],
 [158,'Cloud',1,'#ffffff','cloud'],[159,'Mushroom',2,'#c8372d','mushroom'],[224,'Bookshelf',3,'#7a4f2a','bookshelf'],[225,'Candy',2,'#e8445a','candy'],
 [226,'Steel Block',6,'#8d96a3','steel',[.2,1,2]],[163,'Neon Block',3,'#39ffb0','neon'],[164,'Gold Block',5,'#e6b422','gold',[.6,2,5]],[165,'Diamond Block',7,'#53d6f0','diamond',[.6,4,9]],
 [CAVEB,'Cave Block',2,'#241a17','cave']];
GT_BLOCKS.forEach(([id,n,h,c,art,gm])=>{if(DEF[id]){console.warn('GT id bentrok',id);return}
 const d=DEF[id]={n,h,s:1,p:1,c,sd:.2,gt:1};if(gm)d.g=gm;A[id]=mk(x=>GT_ART[art](x,mb(id)))});
let gtTile=170;
function addBlockSeed(bid,price){const d=DEF[bid],sid=1000+bid,sps=gtTile++,trt=gtTile++,c=d.c,grow=60+(d.h||2)*20;
 DEF[sid]={n:d.n+' Seed',p:1,c};DEF[sps]={n:d.n+' Sprout',h:1,c:'#7bc043'};DEF[trt]={n:d.n+' Tree',h:2,c};
 const ic=(x,a,b,s)=>{x.imageSmoothingEnabled=false;x.drawImage(A[bid],a,b,s,s)};
 A[sid]=mk(x=>{F(x,5,5,6,8,'#2b1d14');F(x,4,7,8,4,'#2b1d14');F(x,6,5,4,7,'#a8e06a');F(x,5,7,6,3,'#a8e06a');F(x,6,5,2,2,'rgba(255,255,255,.55)');ic(x,6,8,4)});
 A[sps]=mk(x=>{F(x,7,9,2,7,'#4f8f2e');F(x,4,8,3,2,'#7bc043');F(x,9,7,3,2,'#7bc043');F(x,6,4,4,4,'#2b1d14');ic(x,7,5,2)});
 A[trt]=mk(x=>{F(x,7,9,2,7,'#7a4f2a');F(x,2,1,12,10,'#2f7a36');F(x,3,2,10,8,'#43a248');F(x,3,2,10,1,'#6fd070');ic(x,5,3,6)});
 GROWS[sps]=[trt,grow];SEEDS[sid]=sps;SPR_SEED[sps]=sid;PLANTS.add(sps);PLANTS.add(trt);
 CROPS[trt]={seed:sid,name:d.n,gems:[1,4],seeds:[0,1],produce:bid,produceQty:[2,4],produceChance:1};
 BSEED[bid]=sid;SEEDBLK[sid]=bid;d.sd=d.sd||.12;if(price>0)SHOP.push([sid,3,price])}
[[2,15],[1,20],[3,30],[6,20],[7,30],[8,25],[9,40]].forEach(([b,pr])=>addBlockSeed(b,pr));
GT_BLOCKS.forEach(([id])=>{if(DEF[id]&&DEF[id].gt)addBlockSeed(id,0)});
const GT_POOL=[[2,3,218,220,219],[3,218,223,156,226,225],[223,156,226,164,165,163]];
function caveLoot(cx,cy,y){spawnDrop(CAVEB,1,cx,cy);if(Math.random()<.35)spawnDrop(BSEED[CAVEB],1,cx,cy);
 if(Math.random()<.3){const rel=y-(AVG||30),pool=GT_POOL[rel<10?0:rel<28?1:2].filter(i=>DEF[i]&&(DEF[i].gt||i<10)),b=pool[Math.random()*pool.length|0];spawnDrop(b,1,cx,cy);if(BSEED[b]&&Math.random()<.25)spawnDrop(BSEED[b],1,cx,cy)}}
function spliceResult(a,b){const x=SEEDBLK[a],y=SEEDBLK[b];if(x==null||y==null)return null;const r=GT_SPLICE.find(([p,q])=>(p===x&&q===y)||(p===y&&q===x));return r?BSEED[r[2]]:null}

// ---------- Sign & Vending Machine (ala Growtopia) ----------
DEF[167]={n:'Sign',h:2,p:1,ct:'sign',slots:0,c:'#a5703c'};
A[167]=mk(x=>{F(x,7,9,2,7,'#6b4a2a');F(x,2,2,12,8,'#2b1d14');F(x,3,3,10,6,'#b8803f');F(x,3,3,10,1,'#d49a52');F(x,4,5,8,1,'#3b2614');F(x,4,7,6,1,'#3b2614')});
DEF[168]={n:'Vending Machine',h:4,s:1,p:1,ct:'vend',slots:1,c:'#b03a2e'};
A[168]=mk(x=>{F(x,0,0,T,T,'#8e2d24');F(x,1,1,14,14,'#b03a2e');F(x,3,2,10,8,'#1b2733');F(x,3,2,10,1,'#6aa7d0');F(x,4,3,1,5,'rgba(255,255,255,.18)');F(x,11,11,3,3,'#e8d27a');F(x,12,12,1,1,'#2b1d14');F(x,3,12,6,3,'#111');bevel(x)});
SHOP.push([167,1,20],[168,1,1500]);
function drawVend(c,cc,px,py,ts,Z){if(!cc||!cc.it.length)return;const id=cc.it[0][0],a=A[id];if(a)c.drawImage(a,px+ts*.28,py+ts*.17,ts*.44,ts*.44);
 if(cc.vp>0&&ts>=24){c.font=`${Math.max(5,Math.round(ts*.17))}px "Press Start 2P",monospace`;c.textAlign='center';c.fillStyle='#000';c.fillText(cc.vp,px+ts*.5+1,py+ts*.93+1);c.fillStyle=cc.vc===41?'#8ff0ff':'#ffd25a';c.fillText(cc.vp,px+ts*.5,py+ts*.93);c.textAlign='left'}}
function drawSignRead(c,ts,Z,OX,OY){const sx=Math.floor(P.x),sy=Math.floor(P.y-.4),k=sx*H+sy,cc=CT[k],d=DEF[M[k]];if(!cc||!cc.tx||!d||d.ct!=='sign')return;
 c.font=`${Math.round(3.1*Z)}px "Press Start 2P",monospace`;
 const words=[];cc.tx.split(' ').forEach(w=>{while(w.length>14){words.push(w.slice(0,14));w=w.slice(14)}if(w)words.push(w)});
 const maxW=Z*60,L=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(c.measureText(t).width>maxW&&cur){L.push(cur);cur=w}else cur=t}if(cur)L.push(cur);
 const lines=L.slice(0,5),lh=Z*5,wd=Math.max(...lines.map(l=>c.measureText(l).width))+Z*6,ht=lines.length*lh+Z*4,cx=sx*ts+OX+ts/2,by=sy*ts+OY-Z*3,bx=cx-wd/2,byy=by-ht;
 c.fillStyle='#14100c';c.fillRect(bx-Z,byy-Z,wd+Z*2,ht+Z*2);c.fillStyle='#f4e6c8';c.fillRect(bx,byy,wd,ht);
 c.fillStyle='#14100c';c.textAlign='center';lines.forEach((l,i)=>c.fillText(l,cx,byy+Z*2+lh*(i+.8)));c.textAlign='left'}
let sK=-1,vK=-1;const LKN=v=>v===41?'Diamond Lock':'Gold Lock';
function openSign(k){const c=CT[k],d=DEF[M[k]];if(!c||!d||d.ct!=='sign')return;
 if(!boxOwner(k)){toast(c.tx?'Sign: '+c.tx:'This sign is empty');return}
 sK=k;$('#tTx').value=c.tx||'';modal('#mT');setTimeout(()=>$('#tTx').focus(),40)}
$('#tSave').onclick=()=>{const c=CT[sK];if(!c||!boxOwner(sK)){closeModals();return}
 c.tx=$('#tTx').value.replace(/\s+/g,' ').trim().slice(0,100);contQ(sK);saveAll();closeModals();toast(c.tx?'Sign saved. Stand on it to read.':'Sign cleared')};
function openVend(tx,ty){const k=tx*H+ty,d=DEF[get(tx,ty)];if(!d||d.ct!=='vend')return;if(!CT[k])CT[k]={o:'',it:[],tx:'',vp:1,ve:0,vd:0,vc:40};vK=k;modal('#mV');renderVend()}
function ownerHere(){return canEdit()||Object.keys(RP).some(id=>{const r=RP[id];return r&&r.name&&(id===WS.owner||WS.access.includes(String(r.name).toLowerCase()))})}
function renderVend(){const k=vK,c=CT[k],d=DEF[M[k]];if(!c||!d||d.ct!=='vend'){closeModals();return}
 const own=boxOwner(k),it=c.it[0];$('#vIcon').textContent='';if(it)$('#vIcon').append(icon(it[0]));
 $('#vName').textContent=it?DEF[it[0]].n:'Empty';
 const cn=LKN(c.vc);$('#vInfo').textContent=it?('Stock: '+it[1]+'  |  Price: '+(c.vp||0)+' '+cn+(c.vp>1?'s':'')+' each'+(own?'  |  Earnings: '+(c.ve||0)+' Gold, '+(c.vd||0)+' Diamond':'')):(own?'Stock an item to start selling.':'Nothing for sale.');
 $('#vBuy').hidden=own||!it;$('#vOwn').hidden=!own;$('#vPrice').value=c.vp||1;$('#vCur').value=c.vc===41?'41':'40';
 if(own){const sel=$('#vSel');sel.textContent='';Object.keys(inv).map(Number).filter(i=>inv[i]>0&&DEF[i]&&!DEF[i].perm&&(!it||it[0]===i)).sort((a,b)=>a-b).forEach(i=>{const o=document.createElement('option');o.value=i;o.textContent=DEF[i].n+' x'+inv[i];sel.append(o)})}}
$('#vAdd').onclick=()=>{const k=vK,c=CT[k];if(!c||!boxOwner(k))return;const id=+$('#vSel').value,n=Math.floor(+$('#vAddQ').value);
 if(!DEF[id]||DEF[id].perm||!(n>=1)||!(inv[id]>=n))return toast('Not enough items');
 if(c.it.length&&c.it[0][0]!==id)return toast('Take the current stock first');
 const cur=c.it.length?c.it[0][1]:0;if(cur+n>99999)return toast('Machine is full');
 c.it=[[id,cur+n]];inv[id]-=n;if(inv[id]<=0)delete inv[id];if(!(c.vp>0))c.vp=1;contQ(k);refreshHotbar();saveAll();snd(240,.07,'triangle',.05,330);renderVend()};
$('#vSet').onclick=()=>{const k=vK,c=CT[k];if(!c||!boxOwner(k))return;c.vp=clamp(Math.floor(+$('#vPrice').value)||1,1,9999);c.vc=+$('#vCur').value===41?41:40;contQ(k);saveAll();toast('Price set to '+c.vp+' '+LKN(c.vc)+(c.vp>1?'s':''));renderVend()};
$('#vTake').onclick=()=>{const k=vK,c=CT[k];if(!c||!boxOwner(k)||!c.it.length)return;const[id,n]=c.it[0];add(id,n);c.it=[];contQ(k);refreshHotbar();saveAll();snd(760,.07,'triangle',.05,980);renderVend()};
$('#vCol').onclick=()=>{const k=vK,c=CT[k];if(!c||!boxOwner(k)||!(c.ve>0||c.vd>0))return toast('No earnings yet');const ge=c.ve|0,di=c.vd|0;if(ge)add(40,ge);if(di)add(41,di);toast('Collected '+ge+' Gold Lock, '+di+' Diamond Lock');c.ve=0;c.vd=0;contQ(k);refreshHotbar();saveAll();snd(760,.07,'triangle',.05,980);renderVend()};
$('#vBuyB').onclick=()=>{const k=vK,c=CT[k];if(!c||!c.it.length||boxOwner(k))return;const[id,stock]=c.it[0],n=Math.floor(+$('#vQty').value),cur=c.vc===41?41:40,cost=n*(c.vp||0);
 if(!(n>=1)||n>stock)return toast('Only '+stock+' in stock');if(!(c.vp>0))return toast('Not for sale');if((inv[cur]||0)<cost)return toast('You need '+cost+' '+LKN(cur)+(cost>1?'s':''));
 if(!ownerHere())return toast('The owner must be in this world for you to buy');
 inv[cur]-=cost;if(inv[cur]<=0)delete inv[cur];add(id,n);c.it[0][1]-=n;if(c.it[0][1]<=0)c.it=[];if(cur===41)c.vd=(c.vd||0)+cost;else c.ve=(c.ve||0)+cost;if(canEdit()){dirty=true;ldirty=true}
 if(me)Net.send('vend',{id:me.id,k,n,vp:c.vp,vc:cur});toast('Bought '+n+' '+DEF[id].n+' for '+cost+' '+LKN(cur)+(cost>1?'s':''));snd(660,.12,'triangle',.06,990);refreshHotbar();saveAll();renderVend()};
function onVend(p){if(!p||!Number.isInteger(p.k)||!Number.isInteger(p.n)||p.n<1||!RP[p.id])return;const c=CT[p.k],d=DEF[M[p.k]];if(!c||!d||d.ct!=='vend'||!c.it.length||c.vp!==p.vp||(c.vc===41?41:40)!==p.vc||p.n>c.it[0][1])return;
 c.it[0][1]-=p.n;if(c.it[0][1]<=0)c.it=[];if(p.vc===41)c.vd=(c.vd||0)+p.n*c.vp;else c.ve=(c.ve||0)+p.n*c.vp;if(canEdit()){dirty=true;ldirty=true}if(!$('#mV').hidden&&vK===p.k)renderVend()}

// ---------- Paket Growtopia 2: Provider, Portal Door, Music Note, Daily Quest ----------
const PROV={230:{n:'Cow Provider',min:12,out:[53,3],c:'#e9e2d2'},231:{n:'Chicken Provider',min:8,out:[54,2],c:'#f3d98a'},232:{n:'Gem Provider',min:20,gem:[150,300],c:'#4a5568'}};
const NOTEB=[[234,'C',262,'#e8445a'],[235,'D',294,'#f08a3a'],[236,'E',330,'#f2d03c'],[237,'F',349,'#6cc04a'],[238,'G',392,'#39b6a5'],[239,'A',440,'#4a8de0'],[240,'B',494,'#7a5ae0'],[241,'C2',523,'#c24ad0']],NOTEF={};
for(const id in PROV){DEF[id]={n:PROV[id].n,h:3,s:1,p:1,ct:'prov',slots:0,c:PROV[id].c}}
A[230]=mk(x=>{F(x,0,0,T,T,'#8a5a32');F(x,0,0,T,2,'#a8743f');F(x,3,3,10,9,'#f6f2e8');F(x,3,3,10,1,'#ffffff');F(x,4,4,2,2,'#222');F(x,9,6,3,3,'#222');F(x,5,9,6,3,'#f2a8a8');F(x,6,10,1,1,'#7a3a3a');F(x,9,10,1,1,'#7a3a3a');F(x,2,2,2,2,'#e8d8a8');F(x,12,2,2,2,'#e8d8a8');F(x,5,7,1,1,'#111');F(x,10,5,1,1,'#111');bevel(x)});
A[231]=mk(x=>{F(x,0,0,T,T,'#b8863a');F(x,0,0,T,2,'#d4a24e');F(x,4,5,8,8,'#ffffff');F(x,4,12,8,1,'#d8d8d8');F(x,7,3,3,2,'#d8322a');F(x,6,4,1,1,'#d8322a');F(x,11,7,3,2,'#f08a1a');F(x,9,6,1,1,'#111');F(x,3,8,2,3,'#ececec');bevel(x)});
A[232]=mk(x=>{F(x,0,0,T,T,'#3a4452');F(x,1,1,14,14,'#4a5568');F(x,3,3,10,10,'#1d2733');F(x,7,4,2,1,'#8ae8fb');F(x,6,5,4,1,'#53d6f0');F(x,5,6,6,3,'#53d6f0');F(x,6,9,4,1,'#32b4d0');F(x,7,10,2,1,'#2a9ab5');F(x,7,5,1,1,'#ffffff');F(x,2,13,12,1,'#ffd25a');bevel(x)});
DEF[233]={n:'Portal Door',h:4,p:1,ct:'door',slots:0,c:'#6a3cff'};
A[233]=mk(x=>{F(x,2,0,12,16,'#2a1760');F(x,3,1,10,15,'#4a2ab0');F(x,5,3,6,13,'#9b6bff');F(x,6,4,4,12,'#d6b8ff');F(x,7,6,2,8,'#ffffff');F(x,3,1,10,1,'#c9a8ff');F(x,2,0,1,16,'#c9a8ff');F(x,13,0,1,16,'#150a38');F(x,4,2,1,1,'#fff');F(x,11,5,1,1,'#fff');F(x,5,12,1,1,'#fff')});
NOTEB.forEach(([id,nm,f,col])=>{NOTEF[id]=f;DEF[id]={n:'Note Block '+nm,h:2,s:1,p:1,c:col};
 A[id]=mk(x=>{F(x,0,0,T,T,col);F(x,0,0,T,2,'rgba(255,255,255,.35)');F(x,5,10,4,3,'#1b1b24');F(x,4,11,1,1,'#1b1b24');F(x,8,3,1,9,'#1b1b24');F(x,9,3,3,2,'#1b1b24');F(x,11,5,1,1,'#1b1b24');bevel(x)});SHOP.push([id,1,60])});
SHOP.push([230,1,3000],[231,1,2500],[232,1,12000],[233,1,1500]);
const minNow=()=>Math.floor(Date.now()/60000),provLeft=(c,id)=>{const p=PROV[id];return c&&(c.ve|0)?Math.max(0,(c.ve|0)+p.min-minNow()):0};
function drawProv(c,cc,id,px,py,ts,t){if(!PROV[id])return;const ready=!provLeft(cc,id);
 if(ready){const by=py-ts*.12+Math.sin(t*4+px)*ts*.05,r=ts*.17;c.fillStyle='#000';c.beginPath();c.arc(px+ts*.5+1,by+1,r,0,7);c.fill();c.fillStyle='#ffd25a';c.beginPath();c.arc(px+ts*.5,by,r,0,7);c.fill();
  if(ts>=22){c.fillStyle='#3a2a08';c.font=Math.round(ts*.22)+'px "Press Start 2P",monospace';c.textAlign='center';c.fillText('!',px+ts*.5,by+ts*.08);c.textAlign='left'}}
 else if(ts>=26){c.font=Math.round(ts*.16)+'px "Press Start 2P",monospace';c.textAlign='center';const m=provLeft(cc,id)+'m';c.fillStyle='#000';c.fillText(m,px+ts*.5+1,py+ts*.94+1);c.fillStyle='#bfe4ff';c.fillText(m,px+ts*.5,py+ts*.94);c.textAlign='left'}}
function provTap(tx,ty){const k=tx*H+ty,id=get(tx,ty),p=PROV[id];if(!p)return;if(!canEdit()){deny();return}
 const c=CT[k]||(CT[k]={o:me?me.id:'g',it:[],tx:'',vp:0,ve:0,vd:0,vc:40}),left=provLeft(c,id);
 if(left>0){toast(p.n+': ready in '+left+' min');return}
 if(p.gem){const g=Math.round(rnd(p.gem[0],p.gem[1])*evNow().gem);gems+=g;toast('Gem Provider: +'+g+' gems')}else{add(p.out[0],p.out[1]);toast('Harvested '+p.out[1]+' '+DEF[p.out[0]].n)}
 c.ve=minNow();contQ(k);burst(tx+.5,ty+.5,'#ffd25a',12);snd(620,.12,'triangle',.06,980);qAdd('prov',1);refreshHotbar();saveAll()}
// ---- modal sederhana lewat JS (tidak perlu ubah index.html) ----
function mkModal(id,title){const m=document.createElement('div');m.className='modal';m.id=id;m.hidden=true;const b=document.createElement('div');b.className='pn box';const h=document.createElement('h2');h.textContent=title;b.append(h);m.append(b);document.body.append(m);return b}
let dK=-1;const doorBox=mkModal('mDoor','Portal Door');
{const p=document.createElement('p');p.textContent='Players who stand on this door can press E (or the Enter button) to travel to the world below.';p.style.cssText='font-size:11px;opacity:.85;margin:4px 0 8px';const i=document.createElement('input');i.id='dDest';i.maxLength=16;i.placeholder='World name';i.autocomplete='off';i.spellcheck=false;
 const r=document.createElement('div');r.className='row';const sv=document.createElement('button');sv.className='btn go';sv.textContent='Save';const cl=document.createElement('button');cl.className='btn';cl.textContent='Close';cl.onclick=()=>closeModals();
 sv.onclick=()=>{const c=CT[dK];if(!c||!boxOwner(dK)){closeModals();return}c.tx=i.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16);contQ(dK);saveAll();closeModals();toast(c.tx?'Door linked to '+c.tx:'Door cleared')};
 i.addEventListener('keydown',e=>{if(e.key==='Enter')sv.click()});r.append(sv,cl);doorBox.append(p,i,r)}
function doorTap(tx,ty){const k=tx*H+ty,c=CT[k]||(CT[k]={o:me?me.id:'g',it:[],tx:'',vp:0,ve:0,vd:0,vc:40});
 if(!boxOwner(k)){toast(c.tx?'This door leads to '+c.tx:'This door leads nowhere yet');return}dK=k;$('#dDest').value=c.tx||'';modal('#mDoor');setTimeout(()=>$('#dDest').focus(),40)}
function doorHere(){const k=Math.floor(P.x)*H+Math.floor(P.y-.4),d=DEF[M[k]];return d&&d.ct==='door'?k:-1}
function doorEnter(){const k=doorHere();if(k<0||!playing||anyModal())return;const dest=(CT[k]&&CT[k].tx)||'';if(!dest){toast('This door leads nowhere. Use the Wrench to set a world');return}
 toast('Entering '+dest+'...');saveAll().then(()=>enterWorld(dest))}
// ---- Daily Quest: 3 misi per hari, bonus semua selesai = 1 blok Gacha Anime Suit ----
const QPOOL=[['fish','Catch {n} fish',2,6,90,200],['sb','Break {n} blocks',40,120,60,160],['sp','Plant {n} seeds',6,18,60,150],['sh','Harvest {n} trees',4,12,70,170],['sc','Dig {n} cave tiles',15,40,80,180],['kill','Defeat {n} monsters',8,25,100,220],['ss','Splice seeds {n} times',1,3,80,160],['prov','Harvest {n} providers',1,3,80,160]];
const qKey=()=>'pr1q:'+(me?me.id:'g'),qDay=()=>new Date().toISOString().slice(0,10);
function qState(){let S=lsGet(qKey());if(S&&S.day===qDay()&&Array.isArray(S.q))return S;
 let h=strHash(qDay()+(me?me.id:'g'));const rn=()=>{h=(Math.imul(h,1103515245)+12345)>>>0;return h/4294967296};
 const pool=QPOOL.slice(),q=[];while(q.length<3){const e=pool.splice(Math.floor(rn()*pool.length),1)[0],n=e[2]+Math.floor(rn()*(e[3]-e[2]+1));q.push({t:e[0],n,v:0,r:e[4]+Math.floor(rn()*(e[5]-e[4]+1)),c:0})}
 S={day:qDay(),q,b:0};lsSet(qKey(),S);return S}
function qAdd(k,n){const S=qState();let ch=0;S.q.forEach(o=>{if(o.t===k&&o.v<o.n){o.v=Math.min(o.n,o.v+(n||1));ch=1;if(o.v>=o.n){const e=QPOOL.find(z=>z[0]===k);toast('Quest complete: '+e[1].replace('{n}',o.n)+'  (claim in Quests)');snd(720,.15,'triangle',.06,1200)}}});
 if(ch){lsSet(qKey(),S);qBadge()}}
const qClaimable=S=>S.q.some(o=>o.v>=o.n&&!o.c)||(S.q.every(o=>o.c)&&!S.b);
function qBadge(){const b=$('#bQst');if(b)b.classList.toggle('qdot',qClaimable(qState()))}
const questBox=mkModal('mQ','Daily Quests'),qList=document.createElement('div');questBox.append(qList);
{const r=document.createElement('div');r.className='row';const cl=document.createElement('button');cl.className='btn';cl.textContent='Close';cl.onclick=()=>closeModals();r.append(cl);questBox.append(r)}
function renderQuests(){const S=qState();qList.textContent='';
 S.q.forEach((o,i)=>{const e=QPOOL.find(z=>z[0]===o.t),d=document.createElement('div');d.className='frow';d.style.cssText='display:flex;gap:8px;align-items:center;margin:6px 0';
  const a=document.createElement('span');a.style.flex='1';a.textContent=e[1].replace('{n}',o.n)+'  ('+o.v+'/'+o.n+')';const b=document.createElement('button');b.className='btn'+(o.v>=o.n&&!o.c?' go':'');b.textContent=o.c?'Claimed':(o.v>=o.n?'Claim +'+o.r:'+'+o.r);b.disabled=o.c||o.v<o.n;
  b.onclick=()=>{o.c=1;gems+=o.r;lsSet(qKey(),S);refreshHotbar();saveAll();snd(760,.12,'triangle',.06,1000);toast('+'+o.r+' gems');renderQuests();qBadge()};d.append(a,b);qList.append(d)});
 const all=S.q.every(o=>o.c),f=document.createElement('div');f.style.cssText='margin:10px 0;display:flex;gap:8px;align-items:center';const t=document.createElement('span');t.style.flex='1';t.textContent='All 3 done: +300 gems and 1 Gacha Anime Suit block';const bb=document.createElement('button');bb.className='btn'+(all&&!S.b?' go':'');bb.textContent=S.b?'Claimed':'Claim';bb.disabled=!all||!!S.b;
 bb.onclick=()=>{S.b=1;gems+=300;add(82,1);lsSet(qKey(),S);refreshHotbar();saveAll();snd(880,.3,'triangle',.07,1500);toast('Bonus: +300 gems and a Gacha Anime Suit block!');renderQuests();qBadge()};f.append(t,bb);qList.append(f)}
function openQuests(){renderQuests();modal('#mQ')}
let noteLast=-1;
let lastRd=0,pgT=0;
function pgUpd(dt){
 fishUpd();fishUI();
 {const rdn=ROD[sel]&&playing?sel:0;if(rdn!==lastRd){lastRd=rdn;if(me)Net.track({look:lookPub()})}if((pgT+=dt)>1){pgT=0;fishReconcile()}}
 // berenang: jatuh melambat & bisa lompat di dalam air
 if(playing&&get(Math.floor(P.x),Math.floor(P.y-.4))===243){P.vy=Math.min(P.vy,3.2);P.co=.09;P.vx*=.97}
 if(EMO.k&&performance.now()/1000>=EMO.until){EMO.k='';if(me)Net.track({look:lookPub()})}
 // tombol Quest (sidebar)
 if(!$('#bQst')){const sd=$('#side');if(sd){const b=document.createElement('button');b.className='sb';b.id='bQst';b.title='Daily Quests';const cv=document.createElement('canvas');cv.width=cv.height=32;const g=cv.getContext('2d'),R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  R(0,0,32,32,'#2a1d3a');R(3,3,26,26,'#f4e6c8');R(3,3,26,3,'#d9b878');R(3,26,26,3,'#d9b878');R(8,10,16,2,'#7a5a2a');R(8,15,16,2,'#7a5a2a');R(8,20,10,2,'#7a5a2a');R(21,19,5,5,'#e8445a');R(22,20,3,3,'#fff');
  const im=document.createElement('img');im.src=cv.toDataURL();im.alt='Quests';im.draggable=false;b.append(im);b.onclick=openQuests;sd.insertBefore(b,$('#bGd')||null);qBadge()}}
 // portal door: tombol Enter
 let db=$('#doorBtn');if(!db){db=document.createElement('button');db.id='doorBtn';db.className='btn go';db.style.cssText='position:fixed;left:50%;bottom:112px;transform:translateX(-50%);z-index:50;display:none';db.onpointerdown=e=>{e.preventDefault();doorEnter()};document.body.append(db)}
 const dk=playing&&!anyModal()?doorHere():-1;if(dk>=0){const dest=(CT[dk]&&CT[dk].tx)||'';db.textContent=dest?'ENTER > '+dest+' (E)':'Door: set a world with the Wrench';db.style.display='block'}else db.style.display='none';
 // music note: bunyi saat diinjak
 if(P.g){const nk=Math.floor(P.x)*H+Math.floor(P.y+.1),nid=M[nk];if(NOTEF[nid]){if(noteLast!==nk){noteLast=nk;snd(NOTEF[nid],.4,'triangle',.08,NOTEF[nid])}}else noteLast=-1}}


// ---------- Growtopia UI: Item Info, Trash, pencarian backpack, Achievements, Death Spikes, Checkpoint ----------
DEF[142]={n:'Death Spikes',h:3,p:1,haz:1,c:'#aab4be'};
A[142]=mk(x=>{F(x,0,13,T,3,'#4a5058');[1,6,11].forEach(a=>{F(x,a+1,3,2,10,'#c9d3dc');F(x,a,7,4,6,'#aab4be');F(x,a+1,1,1,3,'#eef3f7');F(x,a+2,3,1,10,'#8a95a1')})});
DEF[143]={n:'Checkpoint',h:2,p:1,chk:1,c:'#ffd25a'};
A[143]=mk(x=>{F(x,7,2,2,14,'#6b4a2a');F(x,9,3,6,4,'#ffd25a');F(x,9,3,6,1,'#fff0a0');F(x,9,6,6,1,'#c9a23a');F(x,4,14,8,2,'#4a3a22')});
SHOP.push([142,1,300],[143,1,500]);
const ACH=[['sb',1,'First Break','Break 1 block',10],['sb',100,'Block Breaker','Break 100 blocks',50],['sb',1000,'Demolition Expert','Break 1000 blocks',300],
 ['sp',1,'Green Thumb','Plant your first seed',10],['sp',25,'Farmer','Plant 25 seeds',60],['sh',1,'First Harvest','Harvest a tree',15],['sh',25,'Master Farmer','Harvest 25 trees',80],
 ['ss',1,'Mad Scientist','Splice two seeds',25],['ss',10,'Genetic Engineer','Splice seeds 10 times',120],['sc',10,'Spelunker','Dig 10 cave tiles',30],
 ['sl',1,'Land Owner','Lock a world',100],['lv',10,'Rising Star','Reach level 10',100],['lv',25,'Veteran','Reach level 25',300],['lv',50,'Legend','Reach level 50',800]];
const achVal=k=>k==='lv'?myLvl():((look.ak&&look.ak[k])|0);
function ak(k,v,set){look.ak=look.ak&&typeof look.ak==='object'?look.ak:{};look.ak[k]=set?v:(look.ak[k]|0)+(v||1);if(!set)qAdd(k,v||1);achCheck()}
function trackBreak(id){ak(CROPS[id]?'sh':id===-1?'sc':'sb')}
function achCheck(){let got=0;ACH.forEach((a,i)=>{const bit=1<<i;if((look.ac|0)&bit||achVal(a[0])<a[1])return;look.ac=(look.ac|0)|bit;gems+=a[4];got++;
  toast('Achievement unlocked: '+a[2]+'  +'+a[4]+' gems');sysMsg('Achievement unlocked: '+a[2]+' (+'+a[4]+' gems)');snd(660,.2,'triangle',.06,1100)});
 if(got){refreshHotbar();saveAll();if(!$('#mA').hidden)renderAch()}}
function renderAch(){const L=$('#aList');L.textContent='';let n=0;
 ACH.forEach((a,i)=>{const done=!!((look.ac|0)&(1<<i));if(done)n++;const v=Math.min(achVal(a[0]),a[1]),r=document.createElement('div');r.className='ach'+(done?' done':'');
  r.innerHTML='<i>'+(done?'&#10003;':'')+'</i><div><b></b><p></p></div><em></em>';r.querySelector('b').textContent=a[2];r.querySelector('p').textContent=a[3]+(done?'':'  ('+v+'/'+a[1]+')');r.querySelector('em').textContent='+'+a[4];L.append(r)});
 $('#aTitle').textContent='Achievements '+n+'/'+ACH.length}
function openAch(){modal('#mA');renderAch()}
$('#gAch').onclick=openAch;
const rarityOf=id=>{const e=SHOP.find(s=>s[0]===id),d=DEF[id],p=e?e[2]/e[1]:(d.h||2)*18;return Math.max(1,Math.round(Math.log2(p/10+1)*5))};
function itemInfo(id){const d=DEF[id];if(!d)return;$('#iIcon').textContent='';$('#iIcon').append(icon(id));$('#iName').textContent=d.n;
 $('#iRar').textContent='Rarity: '+rarityOf(id)+'   |   '+shCat(id);
 const L=[shDesc(id)];
 if(d.h&&!d.perm&&!SEEDS[id])L.push('Takes '+d.h+' hit'+(d.h>1?'s':'')+' to break.');
 if(SEEDS[id]){const gr=GROWS[SEEDS[id]],bk=SEEDBLK[id];if(gr)L.push('Grows in '+gr[1]+' seconds.');if(bk!=null){L.push('Harvest: 2-4 '+DEF[bk].n+', some gems, maybe a seed.');
  GT_SPLICE.filter(r=>r[0]===bk||r[1]===bk).forEach(r=>L.push('Splice: '+DEF[r[0]].n+' + '+DEF[r[1]].n+' = '+DEF[r[2]].n))}
  GT_SPLICE.filter(r=>r[2]===bk).forEach(r=>L.push('Made by splicing '+DEF[r[0]].n+' + '+DEF[r[1]].n))}
 else if(BSEED[id]!=null)L.push('Breaking it can drop a '+DEF[BSEED[id]].n+'.');
 const e=SHOP.find(s=>s[0]===id);if(e)L.push('Store: '+e[2]+' gems'+(e[1]>1?' for '+e[1]:'')+'.');
 L.push('You own: '+(id==='g'?gems:inv[id]||0));
 $('#iBody').textContent='';L.forEach(t=>{const p=document.createElement('p');p.textContent=t;$('#iBody').append(p)});modal('#mI')}
$('#pinfo').onclick=()=>{if(packSel==null)return toast('Tap an item first');if(packSel==='g'){toast('Gems are the main currency.');return}itemInfo(packSel)};
let txId=null;
$('#ptr').onclick=()=>{if(packSel==null||packSel==='g'||packSel===42)return toast(packSel===42?'The Wrench cannot be trashed':'Tap an item first');
 txId=packSel;const d=DEF[txId];$('#xIcon').textContent='';$('#xIcon').append(icon(txId));$('#xName').textContent=d.n;$('#xHave').textContent='You have '+(inv[txId]||0);$('#xQty').value=1;modal('#mX')};
$('#xMax').onclick=()=>{$('#xQty').value=inv[txId]||1};
$('#xGo').onclick=()=>{const id=txId,d=DEF[id];if(!d||id===42)return closeModals();const have=inv[id]||0,n=Math.min(have,Math.max(1,Math.floor(+$('#xQty').value)||1));if(n<1)return closeModals();
 inv[id]=have-n;if(inv[id]<=0)delete inv[id];closeModals();toast('Trashed '+n+' '+d.n);snd(180,.15,'sawtooth',.05,90);refreshHotbar();saveAll()};
$('#psearch').oninput=()=>renderPack(Object.keys(inv).map(Number).filter(i=>inv[i]>0&&DEF[i]&&(DEF[i].p||DEF[i].cur)).sort((a,b)=>a-b));
(window.PR_SKINS||[]).forEach(sk=>{const old=A[sk.id];if(!old)return;const cv=document.createElement('canvas');cv.width=cv.height=64;cv.getContext('2d').drawImage(old,0,0,64,64);A[sk.id]=cv;
 const img=new Image();img.onload=()=>{fitInto(cv,img,img.naturalWidth,img.naturalHeight,2);repaintIcons(sk.id)};img.src=sk.src});
const CR=[1,2,3,4].map(s=>mk(x=>{const r=mb(99);for(let i=0;i<s*9;i++)F(x,r()*T|0,r()*T|0,1+(r()*2|0),1,'rgba(10,6,10,.75)')}));
const GEM=document.createElement('canvas');GEM.width=GEM.height=8;
(x=>{['..0000..','.001111.','01111112','11111122','.111122.','..1122..','...22...'].forEach((row,y)=>[...row].forEach((ch,xx)=>{if(ch!='.')F(x,xx,y,1,1,{0:'#c4f4ff',1:'#4fd8ff',2:'#1b8fc0'}[ch])}))})(GEM.getContext('2d'));
$('#gi').getContext('2d').drawImage(GEM,0,0);

// ---------- character (traced from the kit, see sprite.js) ----------
const{HAIR,SHIRT,PANTS,SHOES,SKINN}=PRSprite;
const SPR=new Map(),look0=()=>({h:0,s:0,p:0,k:1,o:0});let look=look0();
function djFx(){const w=eqItems(look).find(i=>i.djFx);if(w)IMPX.push({x:P.x,y:P.y-.9,t0:NOW(),f:P.f,w:w.djFx})}   // efek ledakan saat double jump (item.djFx)
const runSpeed=()=>7*narSpd()*(owns(45)?1.29:1)*eqItems(look).reduce((m,i)=>m*(i.speed||1),1),canDJ=()=>owns(44)||eqItems(look).some(i=>i.doubleJump);
function eqItems(L){if(!L||!L.e)return[];const r=[];for(const k in L.e){const it=CIT.get(L.e[k]);if(it)r.push(it)}return r}
function sprite(L,fr,fw,xp){xp=xp>=0?xp:-1;const nh=eqItems(L).some(i=>i.hideBaseHair)?1:0,nw=(fw||eqItems(L).some(i=>i.slot==='wing'))?1:0,key=[L.h|0,L.s|0,L.p|0,L.k|0,L.o|0,L.w|0,nh,nw,fr,xp].join();let c=SPR.get(key);if(c)return c;
 const b=PRSprite.build(nh||nw||xp>=0?Object.assign({},L,{nh,nw,xp}):L,fr);c=document.createElement('canvas');c.width=b.w;c.height=b.h;c.getContext('2d').putImageData(new ImageData(b.data,b.w,b.h),0,0);
 if(SPR.size>300)SPR.clear();SPR.set(key,c);return c}
// fx,fy = feet centre, u = Z, f = facing, an = gait, pt = punch timer (0.3 -> 0)
// "face window": a hole punched in the art so the face is never covered (cached per frame)
function cutFrame(it,fr,col,row,an){it._fc=it._fc||[];let c=it._fc[fr];if(c)return c;
 c=document.createElement('canvas');c.width=it.fw;c.height=it.fh;const g=c.getContext('2d');
 g.drawImage(it.img,col*it.fw,row*it.fh,it.fw,it.fh,0,0,it.fw,it.fh);
 const[rx,ry,dx,dy]=it.faceCut;g.globalCompositeOperation='destination-out';g.beginPath();g.ellipse(an[0]*it.fw+dx/it.scale,an[1]*it.fh+dy/it.scale,rx/it.scale,ry/it.scale,0,0,Math.PI*2);g.fill();
 return it._fc[fr]=c}
function drawItem(c,it,fx,fy,s,f,st){
 const img=it.img;if(!it.fw||!img.complete)return;
 const SS=it.states&&it.states[['idle','jump','dj'][st|0]],fr=SS?SS.f[Math.floor(NOW()*(SS.fps||it.fps))%SS.f.length]:it.frames>1?Math.floor(NOW()*it.fps)%it.frames:0,col=fr%it.cols,row=Math.floor(fr/it.cols);
 const an=Array.isArray(it.anchor&&it.anchor[0])?it.anchor[fr%it.anchor.length]:(it.anchor||[.5,.5]),k=s*it.scale*((it.attach||SLOTAT[it.slot]||'head')==='head'?HEADK:1),off=it.offset||[0,0];
 const flip=it.trail==='left'?f<0:it.trail==='right'?f>0:false;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const at=ATT[it.attach||SLOTAT[it.slot]||'head'];c.translate(fx+(at[0]+off[0])*s*(f>0?1:-1),fy-(it.headY||at[1])*s+off[1]*s);if(flip)c.scale(-1,1);
 const fc=it.faceCut?cutFrame(it,fr,col,row,an):null;
 c.drawImage(fc||img,fc?0:col*it.fw,fc?0:row*it.fh,it.fw,it.fh,-an[0]*it.fw*k,-an[1]*it.fh*k,it.fw*k,it.fh*k);
 if(it.fxp)drawFxp(c,it,s);c.restore()}
// partikel void yang melayang pelan di sekitar sayap (it.fxp = {sheet, cols, rows, count, size, spread:[x,y], fps})
function drawFxp(c,it,s){const X=it.fxp,im=X.im||(X.im=Object.assign(new Image(),{src:X.sheet}));if(!im.complete||!im.naturalWidth)return;
 const cw=im.naturalWidth/X.cols,ch=im.naturalHeight/X.rows,N=X.cols*X.rows,t=NOW(),sz=X.size*s;
 c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;
 for(let i=0;i<X.count;i++){const ph=i*2.399,fi=Math.floor(t*(X.fps||3)+i*5)%N,a=t*.55+ph,x=Math.cos(a)*X.spread[0]*s,y=Math.sin(a*1.3+ph)*X.spread[1]*s;
  c.globalAlpha=.3+.5*(.5+.5*Math.sin(t*2.1+ph));c.drawImage(im,(fi%X.cols)*cw,Math.floor(fi/X.cols)*ch,cw,ch,x-sz/2,y-sz/2,sz,sz)}
 c.restore()}
// ---------- ekspresi wajah: command /biasa /senyum /tawa ... ; Belphegor Lizard = selalu mengantuk ----------
const XNAMES=[['biasa','neutral'],['senyum','smile'],['tawa','laugh'],['senang','happy'],['marah','angry'],['murka','rage'],['nangis','menangis','cry'],['sedih','sad'],['haru','laughcry'],['panik','panic'],['khawatir','worry'],['kecewa','disappointed'],['kaget','shock'],['ngantuk','sleep'],['serius','serious'],['bingung','confused']];
const FACE={idx:-1,until:0};
function faceFor(eq,who){if(eq.some(i=>i.style==='mount'))return 13;return who&&who.xp>=0?who.xp:-1}
function setFace(i){FACE.idx=i;FACE.until=i<0?0:NOW()+25;P.xp=i;toast(i<0?'Wajah normal':'Ekspresi: '+XNAMES[i][0]+' (25 detik)')}
const lerp=(a,b,k)=>a+(b-a)*k;
// ---------- Drakenkroon Sword: melayang / skateboard / terbang menyerang ----------
const DRIM={};const dimg=src=>DRIM[src]||(DRIM[src]=Object.assign(new Image(),{src}));
let FLY=null;const DUM={};
const flyHover=()=>({x:P.x-P.f*1.05,y:P.y-.85+Math.sin(NOW()*2.2)*.08});
function drawDrake(c,it,fx,fy,s,f,wk,who,layer){
 who=who||DUM;const now=NOW(),dt=Math.min(.1,Math.max(0,now-(who.d0||now)));
 if(layer==='back'){who.d0=now;who.bp=clamp((who.bp||0)+(wk?1:-1)*dt/.3,0,1)}
 const p=who.bp||0,board=p>=.4;if(layer==='back'?!board:board)return;
 if(who===P&&FLY)return;
 const tile=44*s,ib=it.img,bi=dimg(it.board);if(!it.fw||!ib.complete||!bi.complete||!bi.naturalWidth)return;
 c.save();c.imageSmoothingEnabled=false;
 if(!board){ // melayang di samping, lalu berputar & turun ke bawah kaki saat mulai jalan
  const t=p/.4,e=t*t*(3-2*t),h0=1.5*tile,L=lerp(1.5,1.9,e)*tile,k=L/it.fh,cx=lerp(fx-f*1.05*tile,fx,e),cy=lerp(fy-(.85+Math.sin(now*2.2)*.08)*tile,fy-.25*tile,e);
  c.translate(cx,cy);c.scale(f,1);c.rotate(e*Math.PI/2+(1-e)*.1);c.drawImage(ib,0,0,it.fw,it.fh,-it.fw*k/2,-L/2,it.fw*k,L)}
 else{ // skateboard di bawah kaki (frame 4 tahap perubahan)
  const fr=Math.min(3,Math.floor((p-.4)/.6*4)),W=2*tile,H=W*it.boardCh/it.boardCw,bob=p>=1?Math.sin(now*16)*.018*tile:0;
  c.translate(fx,fy+.1*tile+bob);c.scale(f,1);c.drawImage(bi,fr*it.boardCw,0,it.boardCw,it.boardCh,-W/2,-H,W,H)}
 c.restore()}
const FXH=[];
function startFlyAt(tx,ty,n,fx,fy){const dx=tx-P.x;if(Math.abs(dx)>.15)P.f=dx>0?1:-1;
 const cur=FLY?flyPos():flyHover();FLY={n:n||null,t:0,ph:0,dur:.17,sx:cur.x,sy:cur.y,tx,ty,rx:0,ry:0,ex:fx??tx,ey:fy??ty};
 if(me&&FXQ.length<30)FXQ.push(['d',+tx.toFixed(2),+ty.toFixed(2),+(fx??tx).toFixed(2),+(fy??ty).toFixed(2)])}
function startFly(n){P.aim=0;RNG=.7;startFlyAt(n.x,n.y-n.t.h*.5,n,n.x,n.y);FLY.fn=1}
// dipakai saat memukul pemain / menghancurkan blok: pedang tetap terbang ke sasaran
function drakeJab(x,y,fx,fy){const w=wpn();if(!w||w.style!=='drake'){return}if(FLY&&FLY.ph===0)return;startFlyAt(x,y,null,fx,fy)}
function flyPos(){const F=FLY;
 if(F.ph===0){const k=Math.min(1,F.t/F.dur),e=Math.pow(k,1.5);return{x:lerp(F.sx,F.tx,e),y:lerp(F.sy,F.ty,e)}}
 const k=Math.min(1,F.t/.3),e=k*k*(3-2*k),h=flyHover();return{x:lerp(F.rx,h.x,e),y:lerp(F.ry,h.y,e)}}
function updFly(dt){if(FACE.idx>=0&&NOW()>FACE.until){FACE.idx=-1;P.xp=-1}projUpd(dt);caelUpd(dt);for(let i=FXH.length-1;i>=0;i--){FXH[i].t+=dt;if(FXH[i].t>.42)FXH.splice(i,1)}
 if(!FLY)return;const w=wpn();if(!w||w.style!=='drake'){FLY=null;return}
 const F=FLY;F.t+=dt;
 if(F.ph===0){if(F.n&&F.n.st!=='die'){F.tx=F.n.x;F.ty=F.n.y-F.n.t.h*.5;F.ex=F.n.x;F.ey=F.n.y}
  if(F.t>=F.dur){if(F.n&&F.n.st!=='die')npcStrike(F.n);FXH.push({x:F.ex,y:F.ey,t:0});F.rx=F.tx;F.ry=F.ty;F.ph=2;F.t=0;snd(180,.1,'triangle',.06,420)}}
 else if(F.t>=.3)FLY=null}
function drawFly(c,ts){const w=wpn();if(!w||w.style!=='drake'){return}
 if(FLY){const F=FLY;c.save();c.imageSmoothingEnabled=false;
 const p=flyPos(),px=p.x*ts+OX,py=p.y*ts+OY;
 if(F.ph===0){const im=dimg(w.fly);if(im.complete&&im.naturalWidth){const h=ts*1.7,wd=h*im.naturalWidth/im.naturalHeight;
   c.translate(px,py);c.rotate(Math.atan2(F.ty-F.sy,F.tx-F.sx)-Math.PI/2);c.drawImage(im,-wd/2,-h/2,wd,h)}}
 else if(w.img.complete){const hv=flyHover(),k=Math.min(1,F.t/.3),ang=Math.atan2(hv.y-F.ry,hv.x-F.rx)+Math.PI/2,h=ts*1.5,wd=h*w.fw/w.fh;
  c.translate(px,py);c.rotate(ang*(1-k));c.drawImage(w.img,0,0,w.fw,w.fh,-wd/2,-h/2,wd,h)}
 c.restore()}
 const hi=dimg(w.hit);if(hi.complete&&hi.naturalWidth)for(const e of FXH){const fr=Math.min(w.hitCols-1,Math.floor(e.t/.14)),W2=ts*2.6,H2=W2*w.hitCh/w.hitCw;
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=clamp(1.4-e.t/.42*1.1,0,1);c.drawImage(hi,fr*w.hitCols*0+fr*w.hitCw,0,w.hitCw,w.hitCh,e.x*ts+OX-W2/2,e.y*ts+OY-H2+ts*.1,W2,H2);c.restore()}}
// ---------- efek senjata & item custom milik pemain lain (hanya visual, tanpa damage) ----------
const RFXH=[];
const wpnOf=L=>eqItems(L).find(i=>i.weapon&&i.dmg);
const rHome=(r,side)=>({x:r.x+(side?1.15:-1.15),y:r.y-1}),rHover=r=>({x:r.x-r.f*1.05,y:r.y-.85+Math.sin(NOW()*2.2)*.08});
function djRemote(r){if(!r.look)return;const dw=eqItems(r.look).find(i=>i.djFx);if(dw)IMPX.push({x:r.x,y:r.y-.9,t0:NOW(),f:r.f,w:dw.djFx})}
function remoteFx(r,e){if(!r.look||!Array.isArray(e))return;const w=wpnOf(r.look);if(!w)return;const k=e[0],tx=+e[1],ty=+e[2];
 if(!isFinite(tx)||!isFinite(ty)||Math.abs(tx-r.x)>40||Math.abs(ty-r.y)>40)return;
 if(k==='i'){const sp=w.slashDir?dirImp(w,dirFrame(+e[4]||0,e[5]|0)):w.impact;if(sp&&IMPX.length<80)IMPX.push({x:tx,y:ty,t0:NOW()+clamp(+e[3]||0,0,1),f:r.f,w:sp})}
 else if(k==='p'&&w.proj){const sx=r.x+r.f*.7,sy=r.y-.95;if(PROJ.length<40)PROJ.push({w,x:sx,y:sy,sx,sy,tx,ty,n:null,rem:1,t:0,dur:clamp(Math.hypot(tx-sx,ty-sy)/18,.14,.34)})}
 else if(k==='c'&&w.style==='caelus'){const side=e[4]?1:0,h=rHome(r,side);r.cb={w,el:e[3]==='L'?'light':'dark',side,crit:!!e[5],rel:+e[6]||0,t:0,ph:0,dur:.16,sx:h.x,sy:h.y,tx,ty,rx:0,ry:0}}
 else if(k==='d'&&w.style==='drake'){const h=rHover(r),ex=+e[3],ey=+e[4];r.fly={w,t:0,ph:0,dur:.17,sx:h.x,sy:h.y,tx,ty,rx:0,ry:0,ex:isFinite(ex)?ex:tx,ey:isFinite(ey)?ey:ty}}}
function rCaelPos(r){const B=r.cb;if(B.ph===0){const k=Math.min(1,B.t/B.dur),e=Math.pow(k,1.4);return{x:lerp(B.sx,B.tx,e),y:lerp(B.sy,B.ty,e)}}
 const k=Math.min(1,B.t/.3),e=k*k*(3-2*k),h=rHome(r,B.side);return{x:lerp(B.rx,h.x,e),y:lerp(B.ry,h.y,e)}}
function rFlyPos(r){const F=r.fly;if(F.ph===0){const k=Math.min(1,F.t/F.dur),e=Math.pow(k,1.5);return{x:lerp(F.sx,F.tx,e),y:lerp(F.sy,F.ty,e)}}
 const k=Math.min(1,F.t/.3),e=k*k*(3-2*k),h=rHover(r);return{x:lerp(F.rx,h.x,e),y:lerp(F.ry,h.y,e)}}
function updRemFx(r,dt){
 if(r.cb){const B=r.cb;if(!r.look||!wpnOf(r.look))r.cb=null;else{B.t+=dt;if(B.ph===0){if(B.t>=B.dur){caelFx(B.tx,B.ty,B.el,B.crit,B.w,B.rel,r.f);B.rx=B.tx;B.ry=B.ty;B.ph=2;B.t=0}}else if(B.t>=.32)r.cb=null}}
 if(r.fly){const F=r.fly;if(!r.look||!wpnOf(r.look))r.fly=null;else{F.t+=dt;if(F.ph===0){if(F.t>=F.dur){RFXH.push({x:F.ex,y:F.ey,t:0,w:F.w});F.rx=F.tx;F.ry=F.ty;F.ph=2;F.t=0}}else if(F.t>=.3)r.fly=null}}}
function drawRemoteFx(c,ts){
 for(const id in RP){const r=RP[id];if(!r.look)continue;
  if(r.fly){const F=r.fly,w=F.w,p=rFlyPos(r),px=p.x*ts+OX,py=p.y*ts+OY;c.save();c.imageSmoothingEnabled=false;
   if(F.ph===0){const im=dimg(w.fly);if(im.complete&&im.naturalWidth){const h=ts*1.7,wd=h*im.naturalWidth/im.naturalHeight;c.translate(px,py);c.rotate(Math.atan2(F.ty-F.sy,F.tx-F.sx)-Math.PI/2);c.drawImage(im,-wd/2,-h/2,wd,h)}}
   else if(w.img.complete){const hv=rHover(r),k=Math.min(1,F.t/.3),ang=Math.atan2(hv.y-F.ry,hv.x-F.rx)+Math.PI/2,h=ts*1.5,wd=h*w.fw/w.fh;c.translate(px,py);c.rotate(ang*(1-k));c.drawImage(w.img,0,0,w.fw,w.fh,-wd/2,-h/2,wd,h)}
   c.restore()}
  if(r.cb){const B=r.cb,w=B.w,p=rCaelPos(r),px=p.x*ts+OX,py=p.y*ts+OY,hv=rHome(r,B.side),dx=(B.ph===0?B.tx-B.sx:hv.x-B.rx),dy=(B.ph===0?B.ty-B.sy:hv.y-B.ry),ang=Math.atan2(dy,dx)+Math.PI/2,k=B.ph===2?Math.min(1,B.t/.3):0;
   if(B.ph===0)for(let i=3;i>=1;i--){const q=Math.max(0,B.t-i*.025)/B.dur,e=Math.pow(Math.min(1,q),1.4);cBlade(c,w,B.el,lerp(B.sx,B.tx,e)*ts+OX,lerp(B.sy,B.ty,e)*ts+OY,ts,ang,.18)}
   cBlade(c,w,B.el,px,py,ts,ang*(1-k),1)}}
 for(const e of RFXH){const w=e.w,hi=dimg(w.hit);if(!hi.complete||!hi.naturalWidth)continue;const fr=Math.min(w.hitCols-1,Math.floor(e.t/.14)),W2=ts*2.6,H2=W2*w.hitCh/w.hitCw;
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=clamp(1.4-e.t/.42*1.1,0,1);c.drawImage(hi,fr*w.hitCw,0,w.hitCw,w.hitCh,e.x*ts+OX-W2/2,e.y*ts+OY-H2+ts*.1,W2,H2);c.restore()}}
function attackNpc(n){const w=wpn();
 if(w&&w.style==='mount'){const m=P.mt;if(m){const dx=n.x-P.x;if(Math.abs(dx)>.15)P.f=dx>0?1:-1;P.aim=0;m.n=n;m.has=1;m.d=clamp(Math.abs(dx),1.4,4.5);m.dy=(n.y-n.t.h*.5)-(P.y-.5)}return}
 if(w&&w.style==='drake')startFly(n);
 else if(w&&w.style==='caelus')caelAttack(n.x,n.y-n.t.h*.5,n)
 else if(w&&w.proj){aimTo(n.x,n.y-n.t.h*.5);startProj(n.x,n.y-n.t.h*.5,n)}
 else if(w&&w.hit&&w.hit.hitAt){const dx=n.x-P.x,dyc=(n.y-n.t.h*.5)-(P.y-.8);if(Math.abs(dx)>.15)P.f=dx>0?1:-1;P.aim=clamp(Math.atan2(dyc,Math.max(Math.abs(dx),.5)),-1.25,1.25);P.aimD=Math.hypot(dx,dyc);RNG=.7;DHIT.push({n,t:NOW()+w.hit.hitAt})}
 else npcStrike(n)}

// ---------- Mount: Belphegor Lizard (style:'mount') ----------
// Pemain menunggangi kadal. Urutan serangan: pukulan 1-2 lidah, 3-4 ekor, 5-6 ludah, lalu mengulang (reset bila jeda > 3 detik).
const MDEF=[2.3,1.6,3.5],mountOn=()=>{const w=wpn();return!!w&&w.style==='mount'};   // jarak efek bawaan (lidah, ekor, ludah) bila tidak ada sasaran
const MSEQ=[
 {dur:.56,hit:.22,mul:1,fr:[[0,'F7'],[.08,'F8'],[.2,'F10'],[.36,'F12'],[.46,'F13']]},
 {dur:.64,hit:.3,mul:1.4,fr:[[0,'F14'],[.1,'F15'],[.22,'F17'],[.36,'F18'],[.5,'F19']]},
 {dur:.9,hit:.7,mul:2,fr:[[0,'F20'],[.1,'F21'],[.2,'F22'],[.3,'F23'],[.42,'F24'],[.62,'F21'],[.76,'F20']]}];
// ---------- Lucifer Great Sword: diam -> pedang menghilang jadi sayap ----------
function lucMorph(who,it,active){const now=NOW(),dt=Math.min(.1,Math.max(0,now-(who.lt0||now)));who.lt0=now;
 if(active)who.lidle=0;else who.lidle=(who.lidle||0)+dt;
 const tg=who.lidle>=(it.lwing.after||1.5)?1:0;who.lm=clamp((who.lm||0)+(tg?dt/.55:-dt/.18),0,1);return who.lm}
// serangan tertunda (damage mengenai di tengah tebasan) + efek benturan di sasaran
const DHIT=[],IMPX=[];
function delayUpd(){for(let i=DHIT.length-1;i>=0;i--){const e=DHIT[i];if(NOW()<e.t)continue;DHIT.splice(i,1);const w=wpn();if(w&&w.hit&&e.n.st!=='die'&&inBox(e.n))npcStrike(e.n)}}
function drawImpact(c,ts){for(let i=IMPX.length-1;i>=0;i--){const e=IMPX[i],t=NOW()-e.t0,w=e.w;if(t<0)continue;if(t>w.dur){IMPX.splice(i,1);continue}
  const im=w.im||(w.im=Object.assign(new Image(),{src:w.atlas}));if(!im.complete||!im.naturalWidth)continue;
  let fi=0;for(let j=0;j<w.times.length;j++)if(t>=w.times[j])fi=j;const q=w.rects[fi],k=ts/60*(w.scale||1);
  c.save();c.imageSmoothingEnabled=true;c.globalAlpha=clamp((w.dur-t)/.18,0,1);c.translate(e.x*ts+OX,e.y*ts+OY);c.scale(e.f,1);
  c.drawImage(im,q[0],q[1],q[2],q[3],-q[4]*k,-q[5]*k,q[2]*k,q[3]*k);c.restore()}}
function wdur(L){const w=eqItems(L).find(i=>i.weapon&&i.hit);return w?w.hit.dur:.3}
function mountStart(){const t=NOW();if(!(P.mc>=0)||t-(P.mcT||0)>3)P.mc=0;P.mcT=t;const k=Math.floor((P.mc%6)/2);P.mc++;
 P.mt={k,t0:t,hit:false,n:null,d:MDEF[k],dy:0};pcd=MSEQ[k].dur;P.pt=.3;P.arm=.15;snd([300,130,420][k],.1,k===1?'sawtooth':'square',.05,k===2?900:80)}
// sasaran selain monster: blok yang dihancurkan / pemain lain. Efek mengarah ke sasaran, blok pecah / pemain terpukul saat serangan mengenai
function mountAim(m,x,y){if(m.has)return;m.has=1;const dx=x-P.x;m.d=clamp(Math.abs(dx),1.2,4.5);m.dy=y-(P.y-.5)}
function mountBlk(x,y){const m=P.mt;if(!m)return;const dx=x+.5-P.x;if(Math.abs(dx)>.15)P.f=dx>0?1:-1;P.aim=0;m.blk=[x,y];if(!m.n){m.has=0;mountAim(m,x+.5,y+.5)}}
function mountUpd(){const m=P.mt;if(!m)return;const w=wpn(),S=MSEQ[m.k],t=NOW()-m.t0;
 if(!S||!w||w.style!=='mount'||t>S.dur+.4){P.mt=null;return}
 if(!m.hit&&t>=S.hit){m.hit=true;const n=m.n;if(n&&n.st!=='die'&&inBox(n))npcStrike(n);
  if(m.blk){const o=sel;sel=0;const bx=m.blk[0],by=m.blk[1],had=get(bx,by)>0;act(bx,by);sel=o;if(had){burst(bx+.5,by+.5,['#b57cff','#7b4fd0','#d9b6ff'][m.k],9);snd(160,.09,'square',.05,70)}}
  if(m.pl&&me){const r=RP[m.pl];if(r){const dx=(r.x-P.x)*P.f;if(dx>0&&dx<3.2&&Math.abs(r.y-P.y)<1.3){Net.send('cmd',{k:'knock',to:m.pl,from:me.id,fn:me.username,d:P.f});burst(r.x,r.y-.5,'#b57cff',10);snd(200,.1,'sawtooth',.05,60)}}}}}
function mountInfo(it,fx,fyb,s,f,st,wk,who){
 const M=it.mount,im=it.matl||(it.matl=Object.assign(new Image(),{src:M.atlas}));if(!M||!im.complete||!im.naturalWidth)return null;
 const now=NOW(),m=who.mt&&MSEQ[who.mt.k]?who.mt:null,S=m&&MSEQ[m.k],t=m?now-m.t0:99,atk=!!m&&t<S.dur;
 let key;if(atk){key=S.fr[0][1];for(const e of S.fr)if(t>=e[0])key=e[1]}else key=st?M.idle[0]:M.idle[Math.floor(now*(wk?12:5))%M.idle.length];
 const k=44*s/M.ppt,bob=wk&&!st&&!atk?-Math.abs(Math.sin(now*12))*.035*44*s:0,adj=(M.seatAdj&&M.seatAdj[key])||[0,0];
 return{im,M,key,k,t,m,atk,bob,rx:fx+f*(M.seat[0]+adj[0])*k,ry:fyb+bob-(M.seat[1]+adj[1])*k+9*s}}
function drawMountBody(c,mp,fx,fyb,f,over){const r=mp.M.rects[mp.key+(over?'o':'')];if(!r)return;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(fx,fyb+mp.bob);c.scale(f,1);
 c.drawImage(mp.im,r[0],r[1],r[2],r[3],-r[4]*mp.k,-r[5]*mp.k,r[2]*mp.k,r[3]*mp.k);c.restore()}
function drawMountFx(c,mp,fx,fyb,s,f){
 drawMountBody(c,mp,fx,fyb,f,true);   // lapisan terang (busur ekor, ledakan) digambar di depan penunggang
 const m=mp.m;if(!m||mp.t>MSEQ[m.k].dur+.25)return;const M=mp.M,k=mp.k,t=mp.t,tile=44*s;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(fx,fyb);c.scale(f,1);
 const ty=(-.5+m.dy)*tile;
 if(m.k===0&&t>=.22&&t<.55){const r=M.rects.F11,bx=m.has?Math.min(m.d*tile,M.tip[0]*k+.35*tile):M.tip[0]*k,by=m.has?ty:-M.tip[1]*k;c.globalAlpha=clamp(1-(t-.22)/.33,0,1);c.drawImage(mp.im,r[0],r[1],r[2],r[3],bx-r[4]*k,by-r[5]*k,r[2]*k,r[3]*k)}
 if(m.k===1&&m.has&&t>=.3&&t<.62){const r=M.rects.F18o,z=k*.8,bx=Math.min(m.d,2.2)*tile;c.globalAlpha=clamp(1-(t-.3)/.32,0,1);c.drawImage(mp.im,r[0],r[1],r[2],r[3],bx-r[4]*z,ty-r[5]*z+r[5]*z*.55,r[2]*z,r[3]*z)}
 if(m.k===2){const x0=M.mouth[0]*k,y0=-M.mouth[1]*k,x1=m.d*tile,y1=(-.5+m.dy)*tile;
  if(t>=.46&&t<.7){const r=M.rects.F25,u=clamp((t-.46)/.22,0,1),px=lerp(x0,x1,u),py=lerp(y0,y1,u);c.translate(px,py);c.rotate(Math.atan2(y1-y0,x1-x0));c.drawImage(mp.im,r[0],r[1],r[2],r[3],-r[4]*k,-r[5]*k,r[2]*k,r[3]*k)}
  else if(t>=.7){const r=M.rects.F26,u=clamp((t-.7)/.35,0,1),z=k*.85*(.7+.3*Math.min(1,u*4));c.globalAlpha=1-u;c.translate(x1,y1);c.drawImage(mp.im,r[0],r[1],r[2],r[3],-r[4]*z,-r[5]*z,r[2]*z,r[3]*z)}}
 c.restore()}

// ---------- The Caelus: dua pedang cahaya & gelap ----------
const CMODES=['dual','light','dark'],CNAME={dual:'Dual: cahaya & gelap bergantian',light:'Cahaya',dark:'Gelap'};
const CAEL={mode:(()=>{try{const m=localStorage.getItem('pr1cael');return CMODES.includes(m)?m:'dual'}catch(e){return'dual'}})(),n:0,crit:false,vis:null};
let CB=null;const CGLOW={};
const caelOn=()=>{const w=wpn();return!!w&&w.style==='caelus'};
function caelBtnIcon(){const im=$('#tW').querySelector('img');if(im)im.src='icons/caelus_'+CAEL.mode+'.png'}
function caelSwitch(){if(!caelOn()||!playing)return;CAEL.mode=CMODES[(CMODES.indexOf(CAEL.mode)+1)%3];try{localStorage.setItem('pr1cael',CAEL.mode)}catch(e){}caelBtnIcon();toast('The Caelus: '+CNAME[CAEL.mode]);snd(CAEL.mode==='dark'?120:CAEL.mode==='light'?520:300,.12,'triangle',.06,CAEL.mode==='dark'?60:700)}
function cGlow(el){return CGLOW[el]||(CGLOW[el]=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32),c=el==='light'?'255,244,196':'160,90,255';r.addColorStop(0,`rgba(${c},.7)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,64,64);return k})())}
function cBlade(c,it,el,x,y,tile,rot,alpha){   // gambar satu pedang (ujung ke atas) berpusat di x,y
 const im=it.img;if(!it.fw||!im.complete)return;const h=1.5*tile,k=h/it.fh,w=it.fw*k,gl=cGlow(el),gs=tile*1.5;
 c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=alpha==null?1:alpha;
 c.globalCompositeOperation='lighter';c.drawImage(gl,-gs/2,-gs/2,gs,gs);c.globalCompositeOperation='source-over';
 c.imageSmoothingEnabled=false;c.drawImage(im,(el==='light'?0:1)*it.fw,0,it.fw,it.fh,-w/2,-h/2,w,h);c.restore()}
function drawCaelus(c,it,fx,fy,s,f,wk,who){
 who=who||DUM;const now=NOW(),dt=Math.min(.1,Math.max(0,now-(who.c0||now)));who.c0=now;
 who.ci=wk?0:(who.ci||0)+dt;const tg=(!wk&&who.ci>.35)?1:0;who.cp=clamp((who.cp||0)+(tg?dt/.5:-dt/.25),0,1);   // diam = terbelah ke samping
 const p=who.cp,e=p*p*(3-2*p),tile=44*s,mode=who===P?CAEL.mode:'dual',E=mode==='dual'?['light','dark']:[mode,mode];
 for(let sd=0;sd<2;sd++){{const cbb=who===P?CB:who.cb;if(cbb&&cbb.side===sd)continue}
  const sx=fx+(sd?1:-1)*1.15*tile,sy=fy-(1+Math.sin(now*2+sd*2.1)*.07)*tile,mx=fx-f*.7*tile,my=fy-1.05*tile;
  cBlade(c,it,E[sd],lerp(mx,sx,e),lerp(my,sy,e),tile,lerp(sd?.3:-.3,sd?.1:-.1,e),1)}}
function caelHome(side){return{x:P.x+(side?1.15:-1.15),y:P.y-1.0}}
function caelAttack(tx,ty,n){const w=wpn();if(!w)return;aimTo(tx,ty);CAEL.n++;
 const el=CAEL.mode==='dual'?((CAEL.n&1)?'light':'dark'):CAEL.mode,side=CAEL.mode==='dual'?(el==='light'?0:1):(CAEL.n&1),h=caelHome(side),
  st=CB?caelPos():h;
 CB={el,side,crit:Math.random()<.12,t:0,ph:0,dur:.16,sx:st.x,sy:st.y,tx,ty,n,rx:0,ry:0};
 if(me&&FXQ.length<30)FXQ.push(['c',+tx.toFixed(2),+ty.toFixed(2),el==='light'?'L':'D',side,CB.crit?1:0,+(P.aim||0).toFixed(2)]);snd(el==='light'?640:110,.1,'sawtooth',.05,el==='light'?1200:50)}
function caelPos(){const B=CB;if(B.ph===0){const k=Math.min(1,B.t/B.dur),e=Math.pow(k,1.4);return{x:lerp(B.sx,B.tx,e),y:lerp(B.sy,B.ty,e)}}
 const k=Math.min(1,B.t/.3),e=k*k*(3-2*k),h=caelHome(B.side);return{x:lerp(B.rx,h.x,e),y:lerp(B.ry,h.y,e)}}
function caelUpd(dt){const on=caelOn();if(on!==CAEL.vis){CAEL.vis=on;document.body.classList.toggle('caelus',on);if(on)caelBtnIcon()}
 if(!CB)return;if(!on){CB=null;return}const B=CB;B.t+=dt;
 if(B.ph===0){if(B.n&&B.n.st!=='die'){B.tx=B.n.x;B.ty=B.n.y-B.n.t.h*.5}
  if(B.t>=B.dur){CAEL.crit=B.crit;if(B.n&&B.n.st!=='die')npcStrike(B.n);CAEL.crit=false;caelFx(B.tx,B.ty,B.el,B.crit);B.rx=B.tx;B.ry=B.ty;B.ph=2;B.t=0}}
 else if(B.t>=.32)CB=null}
function caelFx(tx,ty,el,crit,w0,rel0,f0){const w=w0||wpn();if(!w||!w.cael)return;const F=w.cael,sp=F.sp||(F.sp={}),L=el==='light'?'L':'D',O=L==='L'?'D':'L';
 const mk=(k,dur,scale)=>{const key=k+dur+scale;if(sp[key])return sp[key];const q=F.pos[k];return sp[key]={atlas:F.fx,rects:[[q[0],q[1],q[2],q[3],q[2]/2,q[3]/2]],times:[0],dur,scale}};
 const add=(x,y,spec)=>IMPX.push({x,y,t0:NOW(),f:1,w:spec});
 if(crit){add(tx,ty,mk('impC',.55,1.7));add(tx,ty,mk('imp'+O,.4,1))}
 add(tx,ty,mk('imp'+L,.45,1.25));
 const rel=rel0!=null?rel0:(P.aim||0),FF=f0||P.f,vert=rel<-.4?'up':rel>.4?'down':'';
 add(tx,ty,mk('d'+L+'_'+vert+(FF>0?'right':'left'),.35,1.3));
 add(tx+(Math.random()-.5)*.6,ty+(Math.random()-.5)*.5,mk('s'+L+(1+((Math.random()*3)|0)),.4,1));
 if(crit&&!w0)DMGT.push({x:tx,y:ty-1.4,t:0,v:'CRIT!'})}
function drawCaelFly(c,ts){if(!CB)return;const w=wpn();if(!w||w.style!=='caelus')return;const B=CB,p=caelPos(),px=p.x*ts+OX,py=p.y*ts+OY;
 const hv=caelHome(B.side),dx=(B.ph===0?B.tx-B.sx:hv.x-B.rx),dy=(B.ph===0?B.ty-B.sy:hv.y-B.ry),ang=Math.atan2(dy,dx)+Math.PI/2,k=B.ph===2?Math.min(1,B.t/.3):0;
 if(B.ph===0)for(let i=3;i>=1;i--){const q=Math.max(0,B.t-i*.025)/B.dur,e=Math.pow(Math.min(1,q),1.4);cBlade(c,w,B.el,lerp(B.sx,B.tx,e)*ts+OX,lerp(B.sy,B.ty,e)*ts+OY,ts,ang,.18)}
 cBlade(c,w,B.el,px,py,ts,ang*(1-k),1)}
// ---------- Senjata baru: arah tebasan, efek di sasaran (NPC/pemain/blok/gua), proyektil, mahkota ----------
const DIRIMP={},PROJ=[],FXQ=[];let CURSC=0,AIMD=2;
function dirFrame(rel,q0){const q=q0==null?(P.sc|0):q0;if(q%6===5)return 7;if(rel>.55)return q&1?0:2;if(rel<-.55)return q&1?3:5;if(Math.abs(rel)<.28)return q&1?6:1;return rel>0?2:4}
function dirImp(w,i){const k=w.id+':'+i;return DIRIMP[k]||(DIRIMP[k]={atlas:w.slash,rects:[[i*w.slashCw,0,w.slashCw,w.slashCh,w.slashCw/2,w.slashCh/2]],times:[0],dur:.42,scale:1.05})}
function slashDir(c,it,im,sx,sy,s,f,sw,rel,dist){   // satu tebasan, dipilih sesuai arah sasaran
 if(sw<.2)return;const tile=44*s,u=clamp((sw-.2)/.8,0,1),e=1-Math.pow(1-u,2.2),i=dirFrame(rel,CURSC),w=tile*lerp(2.4,3.1,e),h=w*it.slashCh/it.slashCw;
 c.save();c.translate(sx,sy);c.scale(f,1);c.rotate(rel*.55);c.translate(tile*(1+.3*Math.min(dist||2,3))*lerp(.75,1,e),0);
 c.globalAlpha=clamp(2.4-u*1.9,0,1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(im,i*it.slashCw,0,it.slashCw,it.slashCh,-w/2,-h/2,w,h);c.restore()}
function aimTo(tx,ty){const dx=tx-P.x,dyc=ty-(P.y-.8);if(Math.abs(dx)>.15)P.f=dx>0?1:-1;
 P.aim=clamp(Math.atan2(dyc,Math.max(Math.abs(dx),.5)),-1.25,1.25);P.aimD=Math.hypot(dx,dyc);RNG=.7}
function impactAt(tx,ty,delay){const w=wpn();if(!w)return;const sp=w.slashDir?dirImp(w,dirFrame(P.aim||0)):w.impact;if(!sp)return;
 IMPX.push({x:tx,y:ty,t0:NOW()+(delay||0),f:P.f,w:sp});
 if(me&&FXQ.length<30)FXQ.push(['i',+tx.toFixed(2),+ty.toFixed(2),+(delay||0).toFixed(2),+(P.aim||0).toFixed(2),P.sc|0])}
// pukulan ke pemain / blok / gua: arah tebasan + efek di sasaran
function wHit(tx,ty,fx,fy){const w=wpn();if(!w)return;aimTo(tx,ty);
 if(w.style==='drake'){drakeJab(tx,ty,fx,fy);return}
 if(w.style==='mount')return;
 if(w.style==='caelus'){caelAttack(tx,ty,null);return}
 if(w.proj){startProj(tx,ty,null);return}
 impactAt(tx,ty,w.hit&&w.hit.hitAt||0)}
function startProj(tx,ty,n){const w=wpn();if(!w||!w.proj)return;const sx=P.x+P.f*.7,sy=P.y-.95;
 PROJ.push({w,x:sx,y:sy,sx,sy,tx,ty,n,t:0,dur:clamp(Math.hypot(tx-sx,ty-sy)/18,.14,.34)});snd(150,.12,'sawtooth',.06,500);
 if(me&&FXQ.length<30)FXQ.push(['p',+tx.toFixed(2),+ty.toFixed(2)])}
function projUpd(dt){for(let i=PROJ.length-1;i>=0;i--){const p=PROJ[i];p.t+=dt;
  if(p.n&&p.n.st!=='die'){p.tx=p.n.x;p.ty=p.n.y-p.n.t.h*.5}
  const k=Math.min(1,p.t/p.dur);p.x=lerp(p.sx,p.tx,k);p.y=lerp(p.sy,p.ty,k);
  if(k>=1){PROJ.splice(i,1);if(p.rem){}else if(p.n&&p.n.st!=='die')npcStrike(p.n);else impactAt(p.tx,p.ty)}}}
function drawProj(c,ts){for(const p of PROJ){const Pj=p.w.proj,im=Pj.im||(Pj.im=Object.assign(new Image(),{src:Pj.atlas}));if(!im.complete||!im.naturalWidth)continue;
  const k=Math.min(1,p.t/p.dur),fi=Pj.seq[Math.min(Pj.seq.length-1,Math.floor(k*Pj.seq.length))],kk=ts/60*Pj.scale*lerp(.8,1.15,k);
  c.save();c.imageSmoothingEnabled=true;c.translate(p.x*ts+OX,p.y*ts+OY);c.rotate(Math.atan2(p.ty-p.sy,p.tx-p.sx));
  c.drawImage(im,fi*Pj.cw,0,Pj.cw,Pj.ch,-Pj.cw*.62*kk,-Pj.ch*.5*kk,Pj.cw*kk,Pj.ch*kk);c.restore()}}
function drawCrown(c,it,fx,fy,s){const C=it.crown,im=C.im||(C.im=Object.assign(new Image(),{src:C.sheet}));if(!im.complete||!im.naturalWidth)return;
 const fw=im.naturalWidth/C.cols,fh=im.naturalHeight,fr=Math.floor(NOW()*C.fps)%C.cols,k=s*C.scale;
 c.save();c.imageSmoothingEnabled=true;const hov=Math.sin(NOW()*2.6)*1.3*s;   // melayang naik-turun di atas kepala
 c.drawImage(im,fr*fw,0,fw,fh,fx-fw*k/2,fy-(C.y||33)*s-fh*k*.8+hov,fw*k,fh*k);c.restore()}
function drawSlash(c,it,sx,sy,s,f,sw,rel,dist){
 const im=it.slimg||(it.slimg=Object.assign(new Image(),{src:it.slash}));if(!im.complete||!im.naturalWidth||(sw<.3&&!it.slashDir))return;
 if(it.slashDir)return slashDir(c,it,im,sx,sy,s,f,sw,rel,dist);
 const tile=44*s,u=clamp((sw-.3)/.7,0,1),e=1-Math.pow(1-u,2.2),N=it.slashCols,fi=Math.min(N-1.001,u*(N-1)),i0=Math.floor(fi),fr=fi-i0,
  w=tile*3.2*lerp(.8,1.2,e),h=w*it.slashCh/it.slashCw,A=clamp(2.4-u*1.9,0,1),ang=rel+lerp(-.95,.75,e),rad=tile*(.9+.3*Math.min(dist||2,3))*lerp(.8,1.05,e);
 c.save();c.translate(sx,sy);c.scale(f,1);c.rotate(ang);c.translate(rad,0);c.rotate(lerp(.5,-.15,e));   // menyapu mengikuti ayunan
 if(it.slashFlip)c.scale(-1,1);   // balik gambar tebasan (busur sabit harus menonjol ke arah serangan, bukan huruf C terbalik)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.globalAlpha=A*(1-fr);c.drawImage(im,i0*it.slashCw,0,it.slashCw,it.slashCh,-w/2,-h/2,w,h);
 if(i0<N-1){c.globalAlpha=A*fr;c.drawImage(im,(i0+1)*it.slashCw,0,it.slashCw,it.slashCh,-w/2,-h/2,w,h)}
 c.restore()}
function drawWeapon(c,it,fx,fy,s,f,pt,aim,skin,shirt,wk,part){   // part: kosong = semua, 1 = sprite+efek (di BELAKANG pemain), 2 = lengan+kepalan (di depan)
 const img=it.img;if(!it.fw||!img.complete)return;
 const H=it.hit,sw=pt>0?clamp(1-pt/(H?H.dur:.3),0,1):-1,fr=Math.floor(NOW()*it.fps)%it.frames,an=it.anchor||[.5,.5],k=s*it.scale,rel=aim||0,bs=it.base,rotv=bs!=null?-.98-bs:(it.rot||0),B=bs!=null?-bs:.98;
 const lh=it.hand==='left',sx=fx+(lh?-1:1)*f*2*s,sy=fy-19*s;            // bahu (tangan kiri = bahu sisi jauh)
 const PT=part||0,ID=it.idle;let phi,r,wlk=false;                      // phi = arah lengan, r = rotasi pedang
 if(sw<0){phi=.96;r=.3+Math.sin(NOW()*2.4)*.04+rotv;if(ID){phi=ID.phi!=null?ID.phi:.96;r=(ID.rot||0)+Math.sin(NOW()*2.4)*.03}   // 'idle': sarung tangan tegak, menempel di tangan
 if(wk&&it.walk){wlk=true;phi=.75;r=it.walk.rot||.1}}
 else if(H){phi=.96;r=.3+rotv}
 else if(it.punch){const t=Math.min(1,sw*3.2),e=t*t*(3-2*t),p0=ID&&ID.phi!=null?ID.phi:.96;phi=lerp(p0,rel*.8,e);r=ID?lerp(ID.rot||0,phi+B,e):phi+B}   // senjata 'hit': tanpa ayunan, lengan tetap
 else if(sw<.3){const t=sw/.3,e=t*t*(3-2*t);phi=lerp(.96,-2+rel*.3,e);r=lerp(.3+rotv,phi+B,e)}   // angkat pedang
 else{const t=(sw-.3)/.7,e=1-Math.pow(1-t,3);phi=lerp(-2+rel*.3,.12+rel*.7,e);r=phi+B}      // tebas ke arah target
 const AL=7.6*s,hx=sx+f*AL*Math.cos(phi),hy=sy+AL*Math.sin(phi);
 // lengan dari bahu ke tangan
 if(sw>=0&&!H&&PT!==1){c.save();c.lineCap='round';c.strokeStyle=shirt||'#2f6fd0';c.lineWidth=3.6*s;c.beginPath();c.moveTo(sx,sy);c.lineTo(hx,hy);c.stroke();c.restore()}
 if(PT!==2){c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const hm=H&&sw>=0?(H.im||(H.im=Object.assign(new Image(),{src:H.atlas}))):null;
 c.translate(hx,hy);c.scale(f,1);
 if(hm&&hm.complete&&hm.naturalWidth){   // efek serangan: golok jadi rahang raksasa, memuntahkan daging
  let i=0;for(let j=0;j<H.times.length;j++)if(sw>=H.times[j])i=j;
  const q=H.rects[i],kk=k*(H.scale||1);c.rotate(clamp(rel,-.9,.9)*.8);c.globalAlpha=clamp((1-sw)/.16,0,1);
  c.drawImage(hm,q[0],q[1],q[2],q[3],-q[4]*kk,-q[5]*kk,q[2]*kk,q[3]*kk)}
 else if(wlk){const W=it.walk,wi=W.im||(W.im=Object.assign(new Image(),{src:W.sheet}));if(wi.complete&&wi.naturalWidth){const kk=s*W.scale,ww=wi.naturalWidth,wh=wi.naturalHeight;c.rotate(r);c.drawImage(wi,0,0,ww,wh,-W.anchor[0]*ww*kk,-W.anchor[1]*wh*kk,ww*kk,wh*kk)}}
 else{c.rotate(r);c.drawImage(img,fr*it.fw,0,it.fw,it.fh,-an[0]*it.fw*k,-an[1]*it.fh*k,it.fw*k,it.fh*k)}
 c.restore()}
 // kepalan tangan menggenggam gagang
 if(PT!==1&&!it.nofist){c.fillStyle=skin||'#ecab89';c.fillRect(Math.round(hx-1.8*s),Math.round(hy-1.6*s),Math.round(3.6*s),Math.round(3.2*s));c.fillStyle='rgba(0,0,0,.28)';c.fillRect(Math.round(hx-1.8*s),Math.round(hy+1.0*s),Math.round(3.6*s),Math.max(1,Math.round(.6*s)))}
 if(sw>=0&&it.slash&&(PT===0||(it.behind&&PT===1)))drawSlash(c,it,sx,sy,s,f,sw,rel,aim?AIMD:2)}
// ---------- SKIN COLLAB (Naruto, Kaneki): animasi, efek hit, buff, scene KILL 100 -> bentuk spesial (Kyubi / Kakuja) ----------
// Skin didapat dari blok "Gacha Anime Suit" (id 82). Data frame: indeks sel pada sheet (cols x rows) tiap skin.
const NAR_KILLS=100,NAR={kills:0,mode:0,t:0,dust:0,hud:null};   // mode: 0 normal, 1 tubuh bersinar (scene), 2 bentuk spesial
const SK={
 naruto:{cell:[100,100],k:.68,pv:[50,96],form:'KYUBI',aura:'255,160,20',flash:'255,190,40',dust:'#d6c6a4',sparkN:'#ffe45a',spark:'#ffd34a',
  idle:[0],run:[1],jump:[2],fall:[2],atk:[3,4,5,6],hurt:[7,8],glow:9,fidle:[10],frun:[10],fatk:null,
  fx:{hit:[0,1],form:[2],hurt:[1]},
  p:{spd:1.12,dmg:1.5,reg:2,jump:1,reach:0,vamp:0,armor:0,heal:10},f:{spd:1.35,dmg:3,reg:5,jump:1.12,reach:0,vamp:0,armor:.5,heal:10},
  tp:'DMG x1.5 | SPEED +12% | DOUBLE JUMP | REGEN',tf:'DMG x3 | SPEED +35% | ARMOR | REGEN'},
 kaneki:{cell:[256,200],k:.365,pv:[128,196],form:'KAKUJA',aura:'210,20,50',flash:'255,40,70',dust:'#8a8f99',sparkN:'#ff2b3b',spark:'#d01838',
  idle:[0,1,2,3],idleFps:5,run:[4,5,6,7,8],runFps:13,jump:[21,22],fall:[24],atk:[10,12,11,13],hurt:[16,17],glow:26,fidle:[27],frun:[28,29],fatk:[30,29,28,30],
  fx:{hit:[4,7,8],form:[5,6],hurt:[8,7]},
  p:{spd:1.08,dmg:1.4,reg:3,jump:1,reach:1.2,vamp:2,armor:0,heal:0},f:{spd:1.25,dmg:3.5,reg:6,jump:1.08,reach:2.5,vamp:6,armor:.5,heal:0},
  tp:'DMG x1.4 | REACH +1.2 | LIFESTEAL | GHOUL REGEN',tf:'DMG x3.5 | REACH +2.5 | LIFESTEAL | ARMOR | REGEN'},
 anos:{cell:[200,143],k:.377,pv:[100,142],form:'DEMON KING',aura:'190,20,60',flash:'255,40,90',dust:'#6a4a4a',sparkN:'#ff3a6a',spark:'#c0204a',
  idle:[0,1,2,3,4],idleFps:5,run:[5,6,7,8,9,10,11,12],runFps:14,jump:[14,15,13],fall:[13],atk:[17,18,19,20],hurt:[21,22],glow:19,fidle:[0,1,2,3,4],frun:[5,6,7,8,9,10,11,12],fatk:[19,20,19,20],
  fx:{hit:[0,1,2,3],form:[1,2,3],hurt:[0]},fxSrc:'assets/fx_anos.png',
  p:{spd:1.1,dmg:1.5,reg:3,jump:1.05,reach:1.2,vamp:1,armor:.1,heal:0,cdk:1},f:{spd:1.3,dmg:3.5,reg:6,jump:1.15,reach:3,vamp:4,armor:.4,heal:0,cdk:1},
  tp:'DMG x1.5 | REACH +1.2 | LIFESTEAL | REGEN x3',tf:'DMG x3.5 | REACH +3 | SPEED +30% | ARMOR | LIFESTEAL'},
 asta:{cell:[328,123],k:.41,pv:[164,122],form:'DEMON UNION',aura:'150,60,220',flash:'140,60,255',dust:'#5a4a6a',sparkN:'#b04cff',spark:'#8a3cff',
  idle:[0,1,2,3],idleFps:4,run:[4,5,6,7,8],runFps:14,jump:[9,10,11],fall:[12],atk:[14,15,16,15],hurt:[13],glow:11,fidle:[0,1,2,3],frun:[4,5,6,7,8],fatk:[15,16,15,16],
  fx:{hit:[0],form:[1,0],hurt:[1]},fxSrc:'assets/fx_asta.png',
  p:{spd:1.06,dmg:1.45,reg:2,jump:1.05,reach:1.5,vamp:0,armor:.1,heal:0,cdk:1},f:{spd:1.25,dmg:3.2,reg:5,jump:1.15,reach:3,vamp:3,armor:.45,heal:0,cdk:1},
  tp:'DMG x1.45 | REACH +1.5 | ANTI-MAGIC ARMOR | REGEN',tf:'DMG x3.2 | REACH +3 | SPEED +25% | ARMOR | LIFESTEAL'},
 killua:{cell:[148,114],k:.415,pv:[74,113],form:'GODSPEED',aura:'90,170,255',flash:'120,200,255',dust:'#cdbb9a',sparkN:'#9be7ff',spark:'#5ab0ff',
  noForm:true,idle:[30,31,32,33],idleFps:8,run:[8,9,10,11],runFps:13,jump:[15,14,13],fall:[16],atk:[18,20,19,23],hurt:[34,37],glow:30,fidle:[30,31,32,33],frun:[8,9,10,11],fatk:[20,23,20,23],
  fx:{hit:[0],form:[0],hurt:[0]},fxSrc:'assets/fx_killua.png',beam:{src:'assets/beam_killua.png',frames:{20:0,23:1},info:[{"rx": 73.7, "ry": -61.0, "w": 176, "h": 50, "sy": 0}, {"rx": 67.4, "ry": -62.5, "w": 210, "h": 60, "sy": 56}]},
  p:{spd:1.4,dmg:1.2,reg:2,jump:1.1,reach:2,vamp:0,armor:0,heal:0,cdk:1},f:{spd:1.4,dmg:1.2,reg:2,jump:1.1,reach:2,vamp:0,armor:0,heal:0,cdk:1},
  tp:'SKATEBOARD | SPEED +40% | YO-YO REACH +2 | DOUBLE JUMP | DMG x1.2'},
 tengen:{cell:[176,126],k:.377,pv:[88,125],form:'SOUND HASHIRA',aura:'255,190,40',flash:'255,200,60',dust:'#d6c6a4',sparkN:'#ffe45a',spark:'#ffb020',
  idle:[0,1,2,3,4],idleFps:6,run:[5,6,7,8,9,10,11,12,13,14,15,16],runFps:18,jump:[17,18,19],fall:[21],atk:[26,27,29,30],hurt:[22],glow:24,fidle:[0,1,2,3,4],frun:[5,6,7,8,9,10,11,12,13,14,15,16],fatk:[25,27,30,31],
  fx:{hit:[0,2,5,6],form:[3,2,5],hurt:[1]},fxSrc:'assets/fx_tengen.png',
  p:{spd:1.15,dmg:1.5,reg:2,jump:1.1,reach:1.5,vamp:0,armor:.1,heal:0,cdk:1},f:{spd:1.35,dmg:3.3,reg:5,jump:1.2,reach:3,vamp:2,armor:.4,heal:0,cdk:1},
  tp:'DMG x1.5 | REACH +1.5 | DOUBLE JUMP | SPEED +15%',tf:'DMG x3.3 | REACH +3 | SPEED +35% | ARMOR'},
 shinobu:{cell:[254,124],k:.383,pv:[127,123],form:'BUTTERFLY STORM',aura:'210,110,255',flash:'220,130,255',dust:'#cdbb9a',sparkN:'#e0a0ff',spark:'#c070ff',
  idle:[0,1,2,3,4,5],idleFps:6,run:[6,7,8,9,10,11,12,13,14],runFps:16,jump:[19,18,17],fall:[20],atk:[22,23,24,25],hurt:[27,28],glow:26,fidle:[0,1,2,3,4,5],frun:[6,7,8,9,10,11,12,13,14],fatk:[24,25,24,25],
  fx:{hit:[0,1,2,3],form:[1,2,4],hurt:[3]},fxSrc:'assets/fx_shinobu.png',beam:{src:'assets/beam_shinobu.png',frames:{24:0,25:1},info:[{"rx": 77.7, "ry": -65.8, "w": 42, "h": 68, "sy": 0}, {"rx": 62.9, "ry": -65.8, "w": 113, "h": 125, "sy": 76}, {"rx": 186.4, "ry": -66.5, "w": 210, "h": 114, "sy": 209}]},
  p:{spd:1.2,dmg:1.3,reg:3,jump:1.15,reach:2,vamp:1,armor:0,heal:0,cdk:1},f:{spd:1.4,dmg:2.8,reg:6,jump:1.25,reach:3.5,vamp:3,armor:.3,heal:0,cdk:1},
  tp:'SPEED +20% | SWORD REACH +2 | LIFESTEAL | REGEN x3',tf:'DMG x2.8 | SPEED +40% | REACH +3.5 | LIFESTEAL | ARMOR'},
 yuji:{cell:[150,145],k:.386,pv:[75,144],form:'BLACK FLASH',aura:'230,30,50',flash:'255,60,60',dust:'#8a8f99',sparkN:'#ff5040',spark:'#e02030',
  idle:[0,1,2,3,4,5],idleFps:6,run:[6,7,8,9,10,11,12],runFps:16,jump:[13,14,15],fall:[16],atk:[24,26,28,30],hurt:[33,34],glow:22,fidle:[0,1,2,3,4,5],frun:[6,7,8,9,10,11,12],fatk:[22,26,22,30],
  fx:{hit:[2,3,4,0],form:[0,1],hurt:[4]},fxSrc:'assets/fx_yuji.png',beam:{src:'assets/beam_yuji.png',frames:{22:0},info:[{"rx": 50.4, "ry": -83.5, "w": 195, "h": 130, "sy": 0}]},
  p:{spd:1.15,dmg:1.55,reg:2.5,jump:1.05,reach:.8,vamp:0,armor:.15,heal:0,cdk:1},f:{spd:1.3,dmg:3.6,reg:5,jump:1.15,reach:3.5,vamp:2,armor:.35,heal:0,cdk:1},
  tp:'DMG x1.55 | SPEED +15% | ARMOR 15% | REGEN x2.5',tf:'DMG x3.6 | REACH +3.5 | SPEED +30% | ARMOR | LIFESTEAL'}};
for(const k in SK){const K=SK[k];if(K.fxSrc){K.fxI=new Image();K.fxI.src=K.fxSrc}if(K.beam){K.beam.img=new Image();K.beam.img.src=K.beam.src}}   // gambar efek per skin
const skItem=()=>eqItems(look).find(i=>i.skin&&SK[i.skin]),skCur=()=>{const i=skItem();return i?SK[i.skin]:null};
const narOn=()=>!!skItem(),narK=()=>narOn()?(NAR.mode===2?2:1):0;
const skB=()=>{const K=skCur();return K?(NAR.mode===2?K.f:K.p):null};
const narSpd=()=>{const b=skB();return b?b.spd:1},narDmgK=()=>{const b=skB();return b?b.dmg:1},narRegen=()=>{const b=skB();return b?b.reg:1},narJump=()=>{const b=skB();return b?b.jump:1},narArmor=()=>{const b=skB();return b?b.armor:0},atkR=()=>3+(skB()?skB().reach:0);
// efek hit (sheet efek: 0 ledakan kuning, 1 abu-abu, 2 ledakan besar, 3 percik merah, 4 cakar, 5-6 ungu, 7-8 noda darah)
const FXIMG=new Image();FXIMG.src='assets/fx_hit.png';const HFX=[];
function hitFx(x,y,list,sz,im){const fi=list[Math.floor(Math.random()*list.length)];HFX.push({x,y,t:0,fi,sz:sz||2.2,r:(Math.random()-.5)*.9,dur:.38,im})}
function skHitFx(n){const K=skCur();if(!K)return;const f=NAR.mode===2,y=n.y-n.t.h*.5;hitFx(n.x,y,f?K.fx.form:K.fx.hit,f?3.2:2.2,K.fxI);if(f&&Math.random()<.6)hitFx(n.x+(Math.random()-.5)*.9,y-.2,K.fx.hit,1.8,K.fxI)}
function skHurtFx(){const K=skCur();if(K)hitFx(P.x,P.y-.9,K.fx.hurt,1.7,K.fxI)}
function skVamp(){const b=skB();if(b&&b.vamp&&hp>0&&hp<HPMAX){hp=Math.min(HPMAX,hp+b.vamp);drawHp();burst(P.x,P.y-.8,'#ff4a6a',2)}}
function narHud(){
 if(!NAR.hud){const d=document.createElement('div');d.id='narHud';d.style.cssText='position:fixed;top:52px;left:50%;transform:translateX(-50%);z-index:60;pointer-events:none;font:700 13px/1.3 monospace;color:#fff;background:rgba(20,16,12,.78);border:2px solid #ff9a2e;border-radius:8px;padding:6px 12px;letter-spacing:1px;text-shadow:0 1px 0 #000;transition:all .25s;text-align:center';document.body.append(d);NAR.hud=d}
 const d=NAR.hud,K=skCur();d.style.display=K?'block':'none';if(!K)return;
 const sm=t=>'<br><span style="font-size:10px;opacity:.88">'+t+'</span>',ac='rgb('+K.aura+')';
 if(K.noForm){d.innerHTML='<span style="font-size:10px;opacity:.9">'+K.tp+'</span>';d.style.color='#fff';d.style.borderColor=ac}
 else if(NAR.mode===2){d.innerHTML=K.form+' MODE '+Math.ceil(45-NAR.t)+'s'+sm(K.tf);d.style.color='#ffd34a';d.style.borderColor=ac}
 else if(NAR.mode===1){d.textContent='KILL: '+NAR_KILLS;d.style.color='#ff3b3b';d.style.borderColor='#ff3b3b'}
 else{d.innerHTML='KILL: '+NAR.kills+' / '+NAR_KILLS+sm(K.tp);d.style.color='#fff';d.style.borderColor=ac}}
function narFlash(col,ms){const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;z-index:70;pointer-events:none;background:radial-gradient(circle,'+col+' 0%,rgba(255,140,20,.0) 75%);opacity:.9;transition:opacity '+ms+'ms ease-out';document.body.append(f);requestAnimationFrame(()=>requestAnimationFrame(()=>f.style.opacity=0));setTimeout(()=>f.remove(),ms+80)}
function narKill(){const K=skCur();if(!K||K.noForm||NAR.mode)return;NAR.kills++;
 if(K.p.heal&&NAR.kills%10===0&&hp<HPMAX&&NAR.kills<NAR_KILLS){hp=Math.min(HPMAX,hp+K.p.heal);drawHp()}
 if(NAR.kills>=NAR_KILLS){NAR.mode=1;NAR.t=0;hp=HPMAX;drawHp();narFlash('rgba(255,255,255,.95)',900);snd(180,.9,'sawtooth',.08,1200);if(me)Net.track({look:lookPub()})}narHud()}
function narSwing(){const K=skCur();if(!K)return;const x=P.x+P.f*.95,y=P.y-.75;burst(x,y,K.sparkN,7);burst(x,y,'#ffffff',3)}
function narUpd(dt){
 const K=skCur();
 if(!K){if(NAR.mode){NAR.mode=0;NAR.kills=0;if(me)Net.track({look:lookPub()})}if(NAR.hud)NAR.hud.style.display='none';return}
 if(!NAR.hud||NAR.hud.style.display==='none')narHud();
 NAR.dust-=dt;if(P.g&&Math.abs(P.vx)>.8&&NAR.dust<=0){NAR.dust=.09;burst(P.x-P.f*.35,P.y-.05,K.dust,2)}
 if(NAR.mode===1){NAR.t+=dt;if(Math.random()<dt*40)burst(P.x,P.y-.7,K.spark,2);if(NAR.t>2.4){NAR.mode=2;NAR.t=0;narFlash('rgba('+K.flash+',.9)',700);snd(120,.7,'square',.07,500);if(me)Net.track({look:lookPub()});narHud()}}
 else if(NAR.mode===2){NAR.t+=dt;if(Math.random()<dt*14)burst(P.x+(Math.random()-.5)*.8,P.y-.2,K.spark,1);if(NAR.t>45){NAR.mode=0;NAR.kills=0;if(me)Net.track({look:lookPub()});narHud()}else if((NAR.t*4|0)!==((NAR.t-dt)*4|0))narHud()}}
function drawNaruto(c,it,fx,fy,s,f,pt,st,wk,who){
 const K=SK[it.skin],im=it.img;if(!K||!im||!im.complete||!im.naturalWidth)return;
 const self=who===P,mode=self?NAR.mode:(who&&who.look&&who.look.ky?2:0),t=performance.now()/1000,CWd=it.fw||K.cell[0],CHd=it.fh||K.cell[1],cols=Math.max(1,Math.round(im.naturalWidth/CWd)),kk=s*K.k;
 const pick=(a,fps)=>a.length<2?a[0]:a[Math.floor(t*(fps||8))%a.length];
 let fi;
 if(mode===1)fi=K.glow;
 else if(self&&hurtT>0)fi=K.hurt[(hurtT*10|0)%K.hurt.length];
 else if(pt>0){const A=mode===2&&K.fatk?K.fatk:K.atk;fi=A[(CURSC|0)%A.length]}
 else if(st>0){const vy=self?P.vy:-3;fi=vy>2?K.fall[0]:K.jump[Math.min(K.jump.length-1,vy<-9?0:vy<-3?1:2)]}
 else if(wk)fi=mode===2?pick(K.frun,12):pick(K.run,K.runFps||10);
 else fi=mode===2?pick(K.fidle,6):pick(K.idle,K.idleFps||4);
 const run=wk&&st===0&&pt<=0,single=K.run.length<2,bob=run?-Math.abs(Math.sin(t*16))*(single?1.6:.5)*s:0,tilt=run&&single?Math.sin(t*16)*.045:0,br=!pt&&!wk&&st===0&&K.idle.length<2&&mode!==2?1+Math.sin(t*3)*.012:1;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(fx,fy+bob);c.scale(f>0?1:-1,br);c.rotate(tilt);
 const dx=-K.pv[0]*kk,dy=-K.pv[1]*kk,dw=CWd*kk,dh=CHd*kk,sx=(fi%cols)*CWd,sy=Math.floor(fi/cols)*CHd;
 if(mode>0){c.shadowColor='rgba('+K.aura+',.95)';c.shadowBlur=(mode===2?14:20+Math.sin(t*12)*6)*Math.max(1,s/3)}
 c.drawImage(im,sx,sy,CWd,CHd,dx,dy,dw,dh);
 if(K.beam&&K.beam.frames[fi]!=null&&K.beam.img.complete&&K.beam.img.naturalWidth&&pt>0){const bi=K.beam.info[K.beam.frames[fi]],fl=.85+.15*Math.sin(t*40);c.globalAlpha=fl;c.drawImage(K.beam.img,0,bi.sy,bi.w,bi.h,bi.rx*kk,(bi.ry-bi.h/2)*kk,bi.w*kk*(1+.06*Math.sin(t*30)),bi.h*kk);c.globalAlpha=1}   // sinar yo-yo
 if(mode>0){c.shadowBlur=0;c.globalCompositeOperation='lighter';c.globalAlpha=mode===2?.14+.1*Math.sin(t*9):.28+.18*Math.sin(t*14);c.drawImage(im,sx,sy,CWd,CHd,dx,dy,dw,dh)}
 c.restore()}

// ---------- Paket Growtopia 3: Emote (/dance /wave /sleep /love /laugh), Pet pengikut, Party Popper ----------
const EMO={k:'',until:0},EMOS={dance:{xp:1,g:'\u266A',dur:9},wave:{xp:1,g:'~',dur:5},sleep:{xp:13,g:'Zzz',dur:12},love:{xp:3,g:'\u2665',dur:8},laugh:{xp:2,g:'HA',dur:6}};
function emote(k){if(!EMOS[k])return;if(!inWorld){toast('Enter a world first');return}EMO.k=k;EMO.until=performance.now()/1000+EMOS[k].dur;if(me)Net.track({look:lookPub()});toast('/'+k)}
const petS=new WeakMap();
function drawChar(c,fx,fy,u,L,f,an,pt,st,aim,wk,who){
 const t=performance.now()/1000,self=who===P,em=self?(EMO.k&&t<EMO.until?EMO.k:''):((who&&who.look&&who.look.em)||''),E=EMOS[em];
 let dx=0,dy=0,f2=f,L2=L;
 if(E){const u3=u*3;if(em==='dance'){dx=Math.sin(t*8)*u3;dy=-Math.abs(Math.sin(t*8))*u3*1.4;f2=Math.floor(t*4)%2?1:-1}else if(em==='laugh'){dx=Math.sin(t*40)*u;dy=-Math.abs(Math.sin(t*14))*u}else if(em==='wave'){dy=-Math.abs(Math.sin(t*5))*u}else if(em==='love'){dy=-Math.abs(Math.sin(t*4))*u*1.5}
  if((L&&L.xp)!==E.xp)L2=Object.assign({},L,{xp:E.xp})}
 const rodId=self?((typeof sel==='number'&&ROD[sel]&&playing)?sel:0):((who&&who.look&&who.look.rd)|0);
 if(rodId&&ROD[rodId]&&L&&L.e&&L.e.hand!==undefined){L2=Object.assign({},L2,{e:Object.assign({},L.e)});delete L2.e.hand}   // pedang di slot hand dilepas saat memancing
 c.save();c.translate(Math.round(dx),Math.round(dy));drawChar0(c,fx,fy,u,L2,f2,an,pt,st,aim,wk,who);c.restore();
 if(rodId&&ROD[rodId])drawRodHand(c,fx+Math.round(dx),fy+Math.round(dy),u*.3636,f2,rodId,self?FS.st:0,t);
 if(E){c.save();c.font=Math.round(u*5)+'px "Press Start 2P",monospace';c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<3;i++){const ph=((t*.8+i/3)%1),x=fx+Math.sin(ph*6+i*2)*u*8,y=fy-u*52-ph*u*26;c.globalAlpha=Math.max(0,1-ph);c.fillStyle='#000';c.fillText(E.g,x+1,y+1);c.fillStyle=em==='love'?'#ff5c8a':em==='sleep'?'#bfe4ff':'#ffd25a';c.fillText(E.g,x,y)}c.restore()}
 // pet pengikut (item slot 'pet')
 const pit=eqItems(L).find(i=>i.pet);if(pit&&pit.img&&pit.img.complete&&who){
  let ps=petS.get(who);const now=t;if(!ps){ps={x:who.x-(who.f||1),y:who.y,t:now};petS.set(who,ps)}
  const dt=Math.min(.1,Math.max(0,now-ps.t));ps.t=now;const tx=who.x-(who.f||1)*1.1;
  if(Math.abs(ps.x-who.x)>9){ps.x=tx;ps.y=who.y}
  const mv=Math.abs(tx-ps.x)>.25;ps.x+=(tx-ps.x)*Math.min(1,dt*5);ps.y+=(who.y-ps.y)*Math.min(1,dt*8);
  const px=fx+(ps.x-who.x)*u*16,py=fy+(ps.y-who.y)*u*16-(mv?Math.abs(Math.sin(now*11))*u*4:0),sz=u*16*.8,fr=Math.floor(now*3)%2;
  c.save();c.imageSmoothingEnabled=false;c.translate(px,py);c.scale((who.f||1)>=0?1:-1,1);
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,0,sz*.3,sz*.07,0,0,7);c.fill();
  const cw=pit.fw||32,ch=pit.fh||32;c.drawImage(pit.img,fr*cw,0,cw,ch,-sz/2,-sz+2,sz,sz);c.restore()}}
// ---- Party Popper (item 242): konfeti + suara, semua pemain di world melihatnya ----
DEF[242]={n:'Party Popper',p:1,c:'#ff5ca8'};   // alat habis-pakai: ketuk untuk konfeti
A[242]=mk(x=>{F(x,0,0,T,T,'#2a1d3a');F(x,6,7,5,8,'#ff5ca8');F(x,6,6,5,1,'#ffd25a');F(x,7,3,1,1,'#6cc04a');F(x,9,2,1,1,'#4a8de0');F(x,10,4,1,1,'#ffd25a');F(x,5,2,1,1,'#e8445a');F(x,11,6,1,1,'#fff');bevel(x)});
SHOP.push([242,5,100]);
function confetti(x,y){const cs=['#ff5c8a','#ffd25a','#6cc04a','#4a8de0','#c24ad0','#ffffff'];for(let i=0;i<cs.length;i++)burst(x,y,cs[i],8);snd(900,.08,'square',.06,300);setTimeout(()=>snd(660,.1,'triangle',.05,1200),70)}
function popper(){if((inv[242]|0)<1)return;inv[242]--;refreshHotbar();const x=P.x+P.f*.8,y=P.y-1.2;confetti(x,y);if(me)Net.send('pop',{x,y});saveAll()}
function onPop(p){if(!p||typeof p.x!=='number'||typeof p.y!=='number'||Math.abs(p.x-P.x)>40)return;confetti(clamp(p.x,0,W),clamp(p.y,0,H))}

// ---------- Paket Growtopia 4: Fishing (Water + Fishing Rod), hadiah level-up, chat /me /roll /ignore ----------
DEF[243]={n:'Water',h:2,p:1,c:'#3a7bd5'};   // tidak solid: bisa direnangi, tempat memancing
A[243]=mk(x=>{F(x,0,0,T,T,'rgba(58,123,213,.62)');F(x,0,0,T,2,'rgba(200,230,255,.8)');F(x,3,6,4,1,'rgba(255,255,255,.35)');F(x,9,11,5,1,'rgba(255,255,255,.3)');F(x,2,13,3,1,'rgba(255,255,255,.25)')});
// joran: reach = jarak lempar (petak), bite = rentang waktu gigitan (detik), win = waktu menarik, luck = peluang ikan langka/dalam, mul = pengali gems
const ricon=()=>{const c=document.createElement('canvas');c.width=c.height=64;return c};
const ROD={
 244:{n:'Fishing Rod',c:'#c8964a',reach:7,bite:[2.5,7],win:1.4,luck:0,mul:1,pr:600},
 245:{n:'Fiberglass Rod',c:'#4ac0b8',reach:8,bite:[2,5.5],win:1.7,luck:.12,mul:1.15,pr:2500},
 246:{n:'Carbon Rod',c:'#8aa0c8',reach:9,bite:[1.6,4.5],win:2,luck:.28,mul:1.35,pr:9000},
 247:{n:'Golden Rod',c:'#f0c64a',reach:10,bite:[1.2,3.6],win:2.4,luck:.5,mul:1.7,pr:30000},
 248:{n:'Leviathan Rod',c:'#a04cff',reach:12,bite:[.8,2.6],win:2.8,luck:1,mul:2.3,pr:100000}};
// umpan (habis-pakai, 1 per lemparan): bite = pengali waktu tunggu, win = tambahan waktu menarik, luck = tambahan peluang langka, mul = pengali gems
const BAITS={
 2001:{n:'Worm Bait',c:'#d98a6a',bite:.75,win:.3,luck:0,mul:1,pr:200,q:10,d:'Fish bite 25% sooner and you get more time to reel.'},
 2002:{n:'Glow Worm',c:'#8cff5a',bite:1,win:0,luck:.35,mul:1,pr:600,q:10,d:'Attracts rarer fish.'},
 2003:{n:'Shiny Lure',c:'#e6e6f6',bite:1,win:0,luck:0,mul:1.4,pr:1200,q:10,d:'Catches are worth 40% more gems.'},
 2004:{n:'Chum Bait',c:'#b05050',bite:.5,win:0,luck:0,mul:1,noJunk:1,pr:400,q:10,d:'Fish bite twice as fast and no more Old Boots.'},
 2005:{n:'Golden Bait',c:'#ffd24a',bite:.85,win:.2,luck:.7,mul:1.6,pr:5000,q:5,d:'Rare fish, big prizes, treasure chests more likely.'}};
for(const id in ROD){ROD[id].id=+id;DEF[id]={n:ROD[id].n,p:1,c:ROD[id].c};SHOP.push([+id,1,ROD[id].pr]);const col=ROD[id].c;
 A[id]=ricon()}
for(const id in BAITS){const b=BAITS[id];DEF[id]={n:b.n,p:1,c:b.c};SHOP.push([+id,b.q,b.pr]);const col=b.c;
 A[id]=ricon()}
SHOP.push([243,5,150]);
// ikon joran & umpan diambil dari sprite sheet (assets/ricons.png: 5 joran lalu 5 pelampung)
const RICON=new Image(),RICMAP={244:0,245:1,246:2,247:3,248:4,2001:5,2003:6,2004:7,2005:8,2002:9};RICON.src='assets/ricons.png';
RICON.onload=()=>{for(const id in RICMAP){const cv=A[id];if(!cv||!cv.getContext)continue;const g=cv.getContext('2d');g.clearRect(0,0,64,64);g.imageSmoothingEnabled=false;g.drawImage(RICON,RICMAP[id]*64,0,64,64,0,0,64,64)}try{refreshHotbar()}catch(e){}};
const FISHT=[['Minnow',40,8,25,0],['Carp',28,30,70,0],['Catfish',14,60,120,0],['Bass',9,90,170,0],['Pufferfish',5,150,260,1],['Golden Koi',1.5,450,900,1],['Old Boot',2,1,5,-1],['Treasure Chest',.5,0,0,1],['Swordfish',4,220,400,2],['Electric Eel',2.5,300,550,2],['Shark',1.2,600,1000,2],['Leviathan',.1,2500,5000,2]];
const FS={st:0,bx:0,by:0,t:0,at:0,bt:0,rod:null,bait:null,win:1.4};let BAIT=0;   // st: 0 diam, 1 menunggu, 2 ikan menggigit
const isWater=(x,y)=>get(x,y)===243;
function fishW(f,luck,noJunk){const k=Math.min(luck,1.2);return f[4]===0?f[1]*(1-.3*Math.min(k,1)):f[4]===1?f[1]*(1+2*k):f[4]===-1?(noJunk?0:f[1]*Math.max(0,1-.8*k)):f[1]*Math.max(0,k-.05)*3}
function fishCancel(m){if(FS.st&&m)toast(m);FS.st=0}
function fishTap(tx,ty){const rod=ROD[sel];if(!rod)return;
 if(FS.st===2){fishReel();return}
 if(FS.st===1){fishCancel('You reeled in too early.');return}
 if(!isWater(tx,ty)){toast('Cast the rod into water.');return}
 if(Math.hypot(tx+.5-P.x,ty-P.y)>rod.reach){toast('The water is too far for this rod.');return}
 let y=ty;while(y>0&&isWater(tx,y-1))y--;
 const bt=BAITS[BAIT]&&(inv[BAIT]|0)>0?BAITS[BAIT]:null;if(bt){inv[BAIT]--;if(!(inv[BAIT]>0))BAIT=0;refreshHotbar()}
 const now=performance.now()/1000;FS.st=1;FS.rod=rod;FS.bait=bt;FS.bx=tx+.5;FS.by=y+.2;FS.t=now;FS.at=now+(rod.bite[0]+Math.random()*(rod.bite[1]-rod.bite[0]))*(bt?bt.bite:1);FS.win=rod.win+(bt?bt.win:0);
 P.f=FS.bx>=P.x?1:-1;snd(300,.15,'triangle',.05,160);toast('Cast with '+(bt?bt.n:'no bait')+'. Wait for the "!" then tap.')}
// ---- ikan: masuk backpack (1 per jenis, lengkap dengan berat lb), dijual lewat /sellfish; harga naik sesuai berat ----
const RODM=[{"w": 112, "h": 97, "tx": 110, "ty": 4, "ox": 2, "oy": 2}, {"w": 109, "h": 97, "tx": 108, "ty": 3, "ox": 2, "oy": 2}, {"w": 109, "h": 96, "tx": 108, "ty": 3, "ox": 2, "oy": 3}, {"w": 110, "h": 96, "tx": 109, "ty": 3, "ox": 2, "oy": 3}, {"w": 112, "h": 96, "tx": 110, "ty": 8, "ox": 2, "oy": 3}],RODCW=116,RODIMG=new Image(),RODFX=new Image(),FISHIMG=new Image();RODIMG.src='assets/rods.png';RODFX.src='assets/rodfx.png';FISHIMG.src='assets/fish.png';
// [id, nama, lb min, lb maks, harga per lb (gems), indeks sprite]
const FISHDB=[[2010,'Minnow',.4,1.2,20,0],[2011,'Carp',3,7,10,1],[2012,'Catfish',6,12,10,2],[2013,'Bass',3,6,28,3],[2014,'Pufferfish',2,4,65,4],[2015,'Golden Koi',5,10,90,5],[2016,'Old Boot',1,3,1.7,6],[2017,'Swordfish',80,160,2.5,8],[2018,'Electric Eel',15,30,18,9],[2019,'Shark',150,300,4,10],[2020,'Leviathan',500,1000,5,11]];
const FISH={},FNAME={},WLV=500;
for(const f of FISHDB){FISH[f[0]]={id:f[0],n:f[1],lo:f[2],hi:f[3],ppl:f[4],sp:f[5]};FNAME[f[1]]=f[0];DEF[f[0]]={n:f[1],cur:1,c:'#4a8de0',fish:1};const cv=document.createElement('canvas');cv.width=48;cv.height=48;A[f[0]]=cv}
function fishSprite(g,sp,w,h){if(!FISHIMG.complete||!FISHIMG.naturalWidth)return;const sx=(sp%6)*128,sy=Math.floor(sp/6)*96,k=Math.min(w/128,h/96);g.imageSmoothingEnabled=false;g.drawImage(FISHIMG,sx,sy,128,96,(w-128*k)/2,(h-96*k)/2,128*k,96*k)}
FISHIMG.onload=()=>{for(const id in FISH){const cv=A[id];const g=cv.getContext('2d');g.clearRect(0,0,48,48);fishSprite(g,FISH[id].sp,48,48)}try{refreshHotbar()}catch(e){}};
let AUTOSELL=null;const autoSell=()=>AUTOSELL===null?(AUTOSELL=lsGet('pr1fa')===1):AUTOSELL;
const fbag=()=>look.fb&&typeof look.fb==='object'?look.fb:(look.fb={});
const fmtPay=v=>{const wl=Math.floor(v/WLV),g=v-wl*WLV;return (wl?wl+' WL':'')+(wl&&g?' + ':'')+(g||!wl?g+' gems':'')};
const fishLabel=id=>{const b=fbag()[id],f=FISH[id];return b?f.n+' '+b[0]+' lb | worth '+fmtPay(b[1]):f.n};
function fishPayout(v){const wl=Math.floor(v/WLV),g=v-wl*WLV;if(wl)add(40,wl);gems+=g;refreshHotbar()}
function fishRoll(f,luck,mul){const k=Math.pow(Math.random(),1.35),lb=Math.round((f.lo+(f.hi-f.lo)*Math.min(1,k*(1+luck*.12)))*10)/10,v=Math.max(1,Math.round(f.ppl*lb*mul));return[lb,v]}
function fishPopup(id,lb,v,tag){let d=$('#fishPop');if(!d){d=document.createElement('div');d.id='fishPop';d.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:46;display:none;gap:10px;align-items:center;padding:8px 14px;background:rgba(20,14,8,.88);border:2px solid #ffd25a;border-radius:10px;font:700 12px monospace;color:#fff;pointer-events:none;text-shadow:0 1px 0 #000'}
 d.textContent='';const cv=document.createElement('canvas');cv.width=96;cv.height=72;cv.style.cssText='width:64px;height:48px;image-rendering:pixelated';fishSprite(cv.getContext('2d'),id===-1?7:FISH[id].sp,96,72);const t=document.createElement('div');t.style.lineHeight='1.5';t.textContent=tag;d.append(cv,t);d.style.display='flex';clearTimeout(d._t);d._t=setTimeout(()=>d.style.display='none',3200)}
function dropFishWorld(id,lb,v){const x=P.x+P.f*.8,y=P.y-.8,i=(me?me.id.slice(0,4):'g')+(dropN++).toString(36)+Date.now().toString(36),vx=P.f*2.2,vy=-3;DR.push({i,id,n:1,x,y,vx,vy,age:0,rest:false,fm:[lb,v]});if(DR.length>300)DR.shift();dirty=true;ldirty=true;if(me)DQ.push(['a',i,id,1,+x.toFixed(2),+y.toFixed(2),vx,vy,[lb,v]])}
function fishGive(id,lb,v){const f=FISH[id],tag=f.n+' '+lb+' lb';
 if(autoSell()){fishPayout(v);toast('Auto-sold '+tag+' for '+fmtPay(v));fishPopup(id,lb,v,tag+'\nAuto-sold: '+fmtPay(v));return}
 const bag=fbag();if(!bag[id]){bag[id]=[lb,v];inv[id]=1;toast('Caught a '+tag+'! Worth '+fmtPay(v)+'. Use /sellfish to sell.');fishPopup(id,lb,v,tag+'\nWorth '+fmtPay(v));refreshHotbar()}
 else{dropFishWorld(id,lb,v);toast('You already carry a '+f.n+'. The new one ('+lb+' lb) dropped.');fishPopup(id,lb,v,tag+'\nDropped (already in backpack)')}}
function fishPickup(d){const bag=fbag();const fm=d.fm&&d.fm.length===2?d.fm:(()=>{const f=FISH[d.id],lb=Math.round((f.lo+f.hi)/2*10)/10;return[lb,Math.max(1,Math.round(f.ppl*lb))]})();bag[d.id]=[fm[0],fm[1]];inv[d.id]=1}
function fishSellOne(id){const b=fbag()[id];if(!b)return;delete fbag()[id];delete inv[id];fishPayout(b[1]);toast('Sold '+FISH[id].n+' ('+b[0]+' lb) for '+fmtPay(b[1]));saveAll();renderSell()}
function fishSellAll(){let tot=0,n=0;for(const id of Object.keys(fbag())){const b=fbag()[id];tot+=b[1];n++;delete fbag()[id];delete inv[id]}if(!n){toast('You have no fish to sell');return}fishPayout(tot);toast('Sold '+n+' fish for '+fmtPay(tot));saveAll();renderSell()}
function fishReconcile(){const bag=fbag();let ch=0;for(const id in FISH){const has=(inv[id]|0)>0;if(has&&!bag[id]){const f=FISH[id],lb=Math.round((f.lo+f.hi)/2*10)/10;bag[id]=[lb,Math.max(1,Math.round(f.ppl*lb))];ch=1}else if(!has&&bag[id]){inv[id]=1;ch=1}}if(ch)refreshHotbar()}
function dropFishFromBag(id){const b=fbag()[id];if(!b)return;if(!inWorld){toast('Enter a world to drop items');return}delete fbag()[id];delete inv[id];dropFishWorld(id,b[0],b[1]);snd(300,.08,'triangle',.05,200);refreshHotbar();saveAll()}
const sellBox=mkModal('mFish','Sell Fish'),sellTop=document.createElement('div'),sellList=document.createElement('div');sellBox.append(sellTop,sellList);
{const r=document.createElement('div');r.className='row';const all=document.createElement('button');all.className='btn go';all.textContent='Sell all';all.onclick=fishSellAll;const cl=document.createElement('button');cl.className='btn';cl.textContent='Close';cl.onclick=()=>closeModals();r.append(all,cl);sellBox.append(r)}
function renderSell(){sellTop.textContent='';const ab=document.createElement('button');ab.className='btn'+(autoSell()?' go':'');ab.textContent='Auto sell: '+(autoSell()?'ON':'OFF');ab.onclick=()=>{AUTOSELL=!autoSell();lsSet('pr1fa',AUTOSELL?1:0);toast('Auto sell '+(AUTOSELL?'enabled: new catches are sold instantly':'disabled: catches go to your backpack'));renderSell()};
 const hint=document.createElement('p');hint.style.cssText='font-size:10px;opacity:.8;margin:6px 0';hint.textContent='Heavier fish sell for more. 1 World Lock = '+WLV+' gems, payouts are paid in locks plus leftover gems.';sellTop.append(ab,hint);
 sellList.textContent='';const ids=Object.keys(fbag()).map(Number).filter(i=>FISH[i]&&(inv[i]|0)>0);
 if(!ids.length){const e=document.createElement('p');e.style.cssText='margin:12px 0;opacity:.85';e.textContent='No fish in your backpack. Catch some with a Fishing Rod!';sellList.append(e);return}
 ids.forEach(id=>{const b=fbag()[id],r=document.createElement('div');r.style.cssText='display:flex;gap:8px;align-items:center;margin:6px 0';const cv=document.createElement('canvas');cv.width=96;cv.height=72;cv.style.cssText='width:48px;height:36px;image-rendering:pixelated';fishSprite(cv.getContext('2d'),FISH[id].sp,96,72);
  const t=document.createElement('span');t.style.flex='1';t.textContent=FISH[id].n+'  '+b[0]+' lb  =  '+fmtPay(b[1]);const sb=document.createElement('button');sb.className='btn go';sb.textContent='Sell';sb.onclick=()=>fishSellOne(id);r.append(cv,t,sb);sellList.append(r)})}
function openSellFish(){renderSell();modal('#mFish')}
function fishReel(){
 FS.st=0;const rod=FS.rod||ROD[244],bt=FS.bait,luck=rod.luck+(bt?bt.luck:0),mul=rod.mul*(bt?bt.mul:1);
 const ws=FISHT.map(f=>fishW(f,luck,bt&&bt.noJunk));let r=Math.random()*ws.reduce((a,b)=>a+b,0),f=FISHT[0];for(let i=0;i<FISHT.length;i++){r-=ws[i];if(r<=0){f=FISHT[i];break}}
 burst(FS.bx,FS.by,'#9fd0ff',12);
 if(f[0]==='Treasure Chest'){const g=Math.round(rnd(200,400)*mul);gems+=g;add(82,1);toast('Treasure Chest! +'+g+' gems and a Gacha Anime Suit block');fishPopup(-1,0,g,'Treasure Chest!\n+'+g+' gems + Gacha block');snd(880,.3,'triangle',.07,1500)}
 else{const id=FNAME[f[0]],[lb,v]=fishRoll(FISH[id],luck,mul);fishGive(id,lb,v);snd(f[4]===2||f[0]==='Golden Koi'?960:620,.18,'triangle',.06,1100)}
 qAdd('fish',1);refreshHotbar();saveAll()}
function fishUpd(){if(!FS.st)return;const now=performance.now()/1000;
 if(!ROD[sel]||Math.hypot(FS.bx-P.x,FS.by-P.y)>(FS.rod?FS.rod.reach:7)+3||!isWater(Math.floor(FS.bx),Math.floor(FS.by))){fishCancel('');return}
 if(FS.st===1&&now>=FS.at){FS.st=2;FS.bt=now+FS.win;snd(720,.14,'square',.07,980);toast('A fish is biting! Tap NOW!')}
 else if(FS.st===2&&now>FS.bt)fishCancel('The fish got away...')}
// panel umpan (muncul saat joran dipilih)
let fishSig='';
function fishUI(){let d=$('#fishUI');if(!d){d=document.createElement('div');d.id='fishUI';d.style.cssText='position:fixed;left:50%;bottom:112px;transform:translateX(-50%);z-index:45;display:none;gap:6px;flex-wrap:wrap;justify-content:center;max-width:94vw;padding:6px 8px;background:rgba(20,14,8,.8);border:2px solid #c8964a;border-radius:8px;font:700 11px monospace;color:#fff';document.body.append(d)}
 const on=playing&&ROD[sel]&&!anyModal();d.style.display=on?'flex':'none';if(!on)return;
 const have=Object.keys(BAITS).filter(i=>(inv[i]|0)>0),sig=sel+'|'+BAIT+'|'+have.map(i=>i+':'+inv[i]).join(',');if(sig===fishSig)return;fishSig=sig;d.textContent='';
 const rr=ROD[sel],info=document.createElement('span');info.style.cssText='align-self:center;opacity:.9';info.textContent=rr.n+' | reach '+rr.reach+' | luck '+Math.round(rr.luck*100)+'% | x'+rr.mul+'  Bait:';d.append(info);
 const chip=(id,txt)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText='font:inherit;color:#fff;background:'+(BAIT===id?'#b8791f':'#4a3622')+';border:2px solid '+(BAIT===id?'#ffd25a':'#7a5a30')+';border-radius:5px;padding:3px 7px;cursor:pointer';b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();BAIT=BAIT===id?0:id;fishSig=''};d.append(b)};
 chip(0,'None');have.forEach(i=>chip(+i,BAITS[i].n+' x'+inv[i]))}
function rodRot(st,t){return st===2?-.35+Math.sin(t*30)*.05:st===1?-.2:-.12}
function rodTip(id,f,s,st,t){const m=RODM[id-244];if(!m)return[0,0];const k=s*36/m.w,ax=.2*m.w,ay=.74*m.h,rot=rodRot(st,t),vx=(m.tx-ax)*k,vy=(m.ty-ay)*k,co=Math.cos(rot),sn=Math.sin(rot);return[f*(9*s+(co*vx-sn*vy)),-11*s+(sn*vx+co*vy)]}
function drawRodHand(c,fx,fy,s,f,id,st,t){const m=RODM[id-244];if(!m||!RODIMG.complete||!RODIMG.naturalWidth)return;const k=s*36/m.w,ax=.2*m.w,ay=.74*m.h;
 c.save();c.imageSmoothingEnabled=true;c.translate(fx+f*9*s,fy-11*s);c.scale(f>=0?1:-1,1);c.rotate(rodRot(st,t));c.drawImage(RODIMG,(id-244)*RODCW+m.ox,m.oy,m.w,m.h,-ax*k,-ay*k,m.w*k,m.h*k);c.restore()}
function drawFish(c,ts){if(!FS.st)return;const t=performance.now()/1000,bite=FS.st===2,rid=FS.rod?FS.rod.id:244,ri=rid-244,sz=ts*.62,bob=Math.sin(t*(bite?18:3))*(bite?ts*.05:ts*.02),bx=FS.bx*ts+OX,by=FS.by*ts+OY+bob,tip=rodTip(rid,P.f,ts*.0227,FS.st,t),hx=P.x*ts+OX+tip[0],hy=P.y*ts+OY+tip[1];
 c.save();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=Math.max(1,ts*.035);c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo((hx+bx)/2,Math.min(hy,by)-ts*.35,bx,by-sz*.3);c.stroke();
 if(RODFX.complete&&RODFX.naturalWidth){c.imageSmoothingEnabled=true;c.drawImage(RODFX,(bite?1:0)*72,ri*72,72,72,bx-sz/2,by-sz*.68,sz,sz);
  if(bite){const bz=ts*.78;c.drawImage(RODFX,2*72,ri*72,72,72,bx-bz/2,by-ts*1.35+Math.sin(t*14)*ts*.03,bz,bz)}}
 else{c.fillStyle='#e8445a';c.beginPath();c.arc(bx,by,ts*.1,0,7);c.fill();if(bite){c.fillStyle='#ffd25a';c.fillRect(bx-ts*.15,by-ts*.8,ts*.3,ts*.46)}}
 c.restore()}
function drawWaterFx(c,px,py,ts,t,x,y){if(isWater(x,y-1))return;c.save();c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<3;i++){const w=ts*.22,xx=px+((t*ts*.25+i*ts*.33+x*7)%ts)-w/2;c.fillRect(Math.max(px,xx),py+ts*.06,Math.min(w,px+ts-Math.max(px,xx)),Math.max(1,ts*.05))}c.restore()}
// ---- hadiah level-up ----
function levelRewards(o,l){let g=0,b=0;for(let v=o+1;v<=l;v++){g+=v*8;if(v%5===0)b++}gems+=g;if(b)add(82,b);sysMsg('Level reward: +'+g+' gems'+(b?' and '+b+' Gacha Anime Suit block'+(b>1?'s':''):''));refreshHotbar()}
// ---- chat: /me /roll /ignore ----
let IGN=null;const ign=()=>IGN||(IGN=new Set(lsGet('pr1ign')||[]));
function sayNow(t){if(performance.now()-lastSay>800){lastSay=performance.now();addLog(me.username,t);myChat=t;myChatT=4;Net.send('chat',{id:me.id,name:me.username,t})}}
function chatCmd(cmd,r){
 if(cmd==='sellfish'){const a=(r[0]||'').toLowerCase(),b=(r[1]||'').toLowerCase();if(a==='auto'){AUTOSELL=b==='on'?true:b==='off'?false:!autoSell();lsSet('pr1fa',AUTOSELL?1:0);toast('Auto sell '+(AUTOSELL?'ON':'OFF'));return true}openSellFish();return true}
 if(cmd==='me'){const t=r.join(' ').trim();if(!t){toast('Use: /me <action>');return true}sayNow('* '+t+' *');return true}
 if(cmd==='roll'){const m=clamp(parseInt(r[0],10)||100,2,1000000),n=rndInt(m)+1;sayNow('rolled '+n+' (1-'+m+')');return true}
 if(cmd==='ignore'||cmd==='unignore'){const w=(r[0]||'').replace(/^@/,'').toLowerCase();if(!w){const l=[...ign()];sysMsg(l.length?'Ignored players: '+l.join(', '):'You are not ignoring anyone. Use /ignore <name>');return true}
  if(me&&w===me.username.toLowerCase()){toast('You cannot ignore yourself');return true}
  if(ign().has(w)){ign().delete(w);sysMsg('Stopped ignoring '+w)}else{ign().add(w);sysMsg('Now ignoring '+w+' (their chat is hidden)')}lsSet('pr1ign',[...ign()]);return true}
 return false}
// ---------- Gacha Anime Suit: hancurkan blok (id 82) untuk peluang skin collab; pity 5x ----------
const GACHA_SKINS=[369,370,371,372,373,374,375,376];
function gachaRoll(cx,cy){
 const left=GACHA_SKINS.filter(id=>!owns(id));let pity=0;try{pity=+localStorage.getItem('pr1gp')||0}catch(e){}
 const win=left.length&&(pity>=4||Math.random()<.3);let title,sub,id=0,col='#ffd34a';
 if(win){id=left[Math.floor(Math.random()*left.length)];inv[id]=1;pity=0;title=(DEF[id]&&DEF[id].n||'Skin').toUpperCase()+'!';sub='New collab skin unlocked. Equip it in Style > Item.';lastProf='';refreshHotbar();saveAll()}
 else{pity++;const g=left.length?rnd(600,1800):rnd(3000,6000);spawnDrop('g',g,cx,cy);title='+'+g+' GEMS';sub=left.length?'No skin this time. Pity '+pity+'/5':'You own every collab skin. Refund!';col='#9be7ff'}
 try{localStorage.setItem('pr1gp',String(pity))}catch(e){}
 snd(win?880:420,.5,'triangle',.07,win?1760:520);
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(12,6,28,.85);color:#fff;font:700 15px monospace;text-align:center;opacity:0;transition:opacity .25s;padding:12px';
 const box=document.createElement('div');box.style.cssText='font-size:54px;animation:gshake .12s linear infinite';box.textContent='🎁';o.append(box);
 const st=document.createElement('style');st.textContent='@keyframes gshake{0%{transform:rotate(-8deg) scale(1.05)}50%{transform:rotate(8deg) scale(1.15)}100%{transform:rotate(-8deg) scale(1.05)}}';o.append(st);
 const tx=document.createElement('div');tx.textContent='GACHA ANIME SUIT...';o.append(tx);document.body.append(o);requestAnimationFrame(()=>o.style.opacity=1);
 setTimeout(()=>{box.remove();tx.textContent='';
  if(id){const it=CIT.get(id),cv=document.createElement('canvas');cv.width=220;cv.height=170;const g=cv.getContext('2d');g.imageSmoothingEnabled=true;
   if(it&&it.img&&it.img.complete){const cw=it.fw||100,ch=it.fh||100,k=Math.min(220/cw,170/ch);g.drawImage(it.img,0,0,cw,ch,(220-cw*k)/2,(170-ch*k)/2,cw*k,ch*k)}
   cv.style.cssText='filter:drop-shadow(0 0 14px '+col+')';o.insertBefore(cv,tx)}
  const h=document.createElement('div');h.style.cssText='font-size:22px;color:'+col+';text-shadow:0 2px 0 #000';h.textContent=title;const sb=document.createElement('div');sb.style.cssText='font-size:11px;opacity:.85;max-width:300px';sb.textContent=sub;o.append(h,sb);narFlash('rgba(255,225,120,.9)',600);
  const close=()=>{o.style.opacity=0;setTimeout(()=>o.remove(),260)};o.onclick=close;setTimeout(close,4200)},1100)}
function drawChar0(c,fx,fy,u,L,f,an,pt,st,aim,wk,who){
 {const rm=who&&who!==P&&who!==DUM;CURSC=rm?(who.sc|0):(P.sc|0);AIMD=rm?(who.ad||2):(P.aimD||2)}
 const s0=u*.3636,eq0=eqItems(L),nb=eq0.find(i=>i.skin),eq=(nb?[]:eq0).filter(i=>!i.pet),dk=eq.find(i=>i.weapon&&i.style==='drake'),bp=dk&&who?who.bp||0:0,fyb=fy,lift=bp<=0?0:(bp<.4?.44*(bp/.4)*(bp/.4)*(3-2*bp/.4):lerp(.44,.2,(bp-.4)/.6))*44*s0;
 if(lift>.3*44*s0)an=0;fy-=lift;
 const mo=eq.find(i=>i.weapon&&i.style==='mount'),fx0=fx,mp=mo?mountInfo(mo,fx,fyb,s0,f,st,wk,who||DUM):null;   // tunggangan: penunggang duduk di punggung kadal
 if(mp){fx=mp.rx;fy=mp.ry;an=0}
 const lu=eq.find(i=>i.weapon&&i.lwing),lm=lu&&who?lucMorph(who,lu,!!wk||(st|0)>0||pt>0):0;   // pedang <-> sayap
 const drw=it=>{if(lm>0&&it.slot==='wing'){if(lm>=.4)return;c.globalAlpha=1-lm/.4}drawItem(c,it,fx,fy,s,f,st);c.globalAlpha=1};
 const hwp=eq.find(i=>i.weapon&&i.hit),wsw=eq.some(i=>i.weapon&&i.style!=='drake'&&i.style!=='mount'&&i.style!=='caelus'),cae=eq.some(i=>i.weapon&&i.style==='caelus'),lhand=eq.some(i=>i.weapon&&i.hand==='left'),ph=pt>0?Math.min(3,Math.max(0,Math.floor((1-pt*.3/(hwp?hwp.hit.dur:.3)/.3)*4))):-1,fr=mp?0:(hwp||cae)?(an>0?1:an<0?2:0):ph>=0?(wsw?(lhand?8:7):3+ph):an>0?1:an<0?2:0,s=u*.3636,sp=sprite(L,fr,lm>.5,faceFor(eq,who)),cx=PRSprite.CX*s;
 c.imageSmoothingEnabled=s<3;c.imageSmoothingQuality='high';c.fillStyle='rgba(0,0,0,.22)';if(mp)c.fillRect(fx0-.8*44*s,fyb-1.5*s,1.6*44*s,1.5*s);else c.fillRect(fx-9*s,fyb-1.5*s,18*s,1.5*s);
 for(const it of eq)if(it.layer!=='front'&&!it.weapon)drw(it);
 if(lu&&lm>.15&&lu.lwing.fw){c.globalAlpha=clamp((lm-.15)/.5,0,1);drawItem(c,lu.lwing,fx,fy,s,f,st);c.globalAlpha=1}   // sayap Lucifer
 for(const it of eq)if(it.weapon&&it.style==='drake')drawDrake(c,it,fx,fyb,s,f,wk,who,'back');
 const bkw=it=>it.behind&&!(wk&&it.walk);   // aura/efek senjata di belakang badan agar tidak menutupi pemain
 for(const it of eq)if(it.weapon&&it.style!=='drake'&&it.style!=='mount'&&bkw(it))drawWeapon(c,it,fx,fy,s,f,pt,aim,PRSprite.SKINT[(L.k|0)%6],PRSprite.SHIRT[(L.s|0)%20][1],wk,1);
 if(mp){drawMountBody(c,mp,fx0,fyb,f,false);c.save();c.beginPath();c.rect(fx-60*s,fy-120*s,120*s,117*s);c.clip()}   // kaki penunggang tersembunyi di balik kadal
 if(nb)drawNaruto(c,nb,fx,fy,s,f,pt,st,wk,who);
 else if(f>0)c.drawImage(sp,fx-cx,fy-sp.height*s,sp.width*s,sp.height*s);
 else{c.save();c.translate(fx,0);c.scale(-1,1);c.drawImage(sp,-cx,fy-sp.height*s,sp.width*s,sp.height*s);c.restore()}
 if(mp)c.restore();
 for(const it of eq)if(it.layer==='front'&&!it.weapon)drw(it);
 for(const it of eq)if(it.weapon){if(it.style==='drake')drawDrake(c,it,fx,fyb,s,f,wk,who,'front');else if(it.style==='caelus')drawCaelus(c,it,fx,fy,s,f,wk,who);else if(it.style!=='mount'&&!(it.lwing&&lm>=1)){if(it.lwing)c.globalAlpha=1-clamp(lm*2.2,0,1);drawWeapon(c,it,fx,fy,s,f,pt,aim,PRSprite.SKINT[(L.k|0)%6],PRSprite.SHIRT[(L.s|0)%20][1],wk,bkw(it)?2:0);c.globalAlpha=1}}
 for(const it of eq)if(it.crown)drawCrown(c,it,fx,fy,s);   // mahkota api otomatis
 if(mp)drawMountFx(c,mp,fx0,fyb,s,f);
}

// ---------- world ----------
let M,SU,AVG,BG,SAP={},DMG={},name='START',SPAWN={x:40.5,y:20};
const isForest=n=>/^HUTAN\d*$/.test(n||'');   // HUTAN, HUTAN1042, ... = instance hutan pribadi/guild
// Tiap akun punya HUTAN sendiri (HUTAN + angka unik dari server). Anggota 1 guild memakai 1 HUTAN bersama. Tanpa login: angka acak per perangkat.
let FOREST=null,GUILD=null;   // FOREST={no,guild}
function localForestNo(){
 if(me){let h=0;for(const ch of String(me.id).replace(/-/g,''))h=(h*31+(parseInt(ch,16)||0))%90000000;return String(10000000+h)}
 let v=null;try{v=localStorage.getItem('pr1fn')}catch(e){}
 if(!/^\d{8}$/.test(v||'')){v=String(10000000+Math.floor(Math.random()*90000000));try{localStorage.setItem('pr1fn',v)}catch(e){}}
 return v}
async function forestResolve(n){
 if(me&&(isMod(me.username)||isDev(me.username))&&/^HUTAN\d+$/.test(n)){FOREST={no:n.slice(5),guild:null};return n}   // staff boleh mengintip instance tertentu
 let r=null;
 if(me&&Net.on&&Net.myForest){try{r=await Net.myForest()}catch(e){r=null}}
 FOREST=r&&r.no?{no:String(r.no),guild:r.guild_name||null}:{no:localForestNo(),guild:null};
 return 'HUTAN'+FOREST.no}
const get=(x,y)=>x<0||x>=W||y>=H?4:y<0?0:M[x*H+y];
const set=(x,y,v)=>{M[x*H+y]=v};
const isS=(x,y)=>{const d=DEF[get(x,y)];return d&&d.s},isPF=(x,y)=>{const d=DEF[get(x,y)];return !!(d&&d.pf)};
const isCave=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&M[x*H+y]===0&&(BG[x*H+y]===1||(y>SU[x]&&BG[x*H+y]!==2));
const owns=id=>(inv[id]||0)>0,need=h=>owns(43)?Math.max(1,Math.round(h*.6)):h;

function gen(n){
 const s=strHash(n),m=new Uint8Array(W*H),su=[],c=W>>1,F=isForest(n);
 const sf=F?(x=>22+Math.round((vn(x*.07,0,s)-.5)*10+(vn(x*.23,3,s)-.5)*3+(vn(x*.012,5,s)-.5)*12+(vn(x*.031,6,s)-.5)*4)):(x=>22+Math.round((vn(x*.07,0,s)-.5)*14+(vn(x*.23,3,s)-.5)*3)),fl=sf(c);
 // hutan: bukit & lembah luas; tanah di sekitar pintu dibuat landai supaya tidak ada tebing
 const ground=x=>{const d=Math.abs(x-c);if(d<=4)return fl;if(!F)return sf(x);const k=Math.min(1,(d-4)/14);return Math.round(fl+(sf(x)-fl)*k)};
 for(let x=0;x<W;x++){
  const u=ground(x),sand=Math.abs(x-c)>6&&vn(x*.06,9,s)>.7;su[x]=u;
  for(let y=0;y<H;y++){let id=0;
   if(x==0||x==W-1||y>=H-2)id=4;
   else if(y>=H-5)id=vn(x*.35,y*.5,s+3)>.45?5:3;
   else if(y>u+8){id=3;if(vn(x*.11,y*.13,s+7)>.66)id=0}
   else if(y>u)id=(sand&&y<=u+3)?6:2;
   else if(y==u)id=sand?6:1;
   m[x*H+y]=id}
  if(x==c){m[x*H+u-1]=10;m[x*H+u]=4}
  else if(x>4&&x<W-5&&Math.abs(x-c)>6&&!sand&&hash(x,1,s)<(F?.3:.09))m[x*H+u-1]=13;
 }
 return[m,su]}
function enc(m){const o=[];let p=m[0],c=1;for(let i=1;i<m.length;i++){if(m[i]==p&&c<65535)c++;else{o.push(p,c);p=m[i];c=1}}o.push(p,c);return o.join(',')}
function dec(s,w){const a=s.split(',').map(Number),m=new Uint8Array((w||W)*H);let i=0;for(let k=0;k<a.length;k+=2)for(let j=0;j<a[k+1];j++){if(i>=m.length)return null;m[i++]=a[k]}return i==m.length?m:null}

let inv={2:10,30:5},gems=50;
let dirty=false,WS={owner:null,ownerName:'',locked:false,access:[],banned:[]},me=null,lastProf='',myRole='player',stamp='',noSave=false,syncing=false,lastEdit=0,EQ=[],DR=[],DQ=[],CQ=[],CT={},dropN=0;const RP={};
const wdata=()=>JSON.stringify({m:enc(M),b:enc(BG),su:SU,dr:DR.slice(-300).map(d=>[d.i,d.id,d.n,+d.x.toFixed(2),+d.y.toFixed(2)]),s:Object.entries(SAP).map(([i,t])=>[+i,t]),c:Object.entries(CT).map(([k,v])=>[+k,v.o,v.it,v.tx||'',v.vp|0,v.ve|0,v.vd|0,v.vc===41?41:40]),ce:CLRK(),wx:WXO});
function norm(x){if(typeof x==='string'){try{x=JSON.parse(x)}catch(e){x=[]}}return Array.isArray(x)?x.map(String):[]}
function canEdit(){if(!Array.isArray(WS.banned))WS.banned=norm(WS.banned);if(!Array.isArray(WS.access))WS.access=norm(WS.access);if(noSave)return false;if(me&&PROT()&&!WS.locked&&!isMod(me.username))return false;if(!WS.locked)return true;if(!me)return false;const n=me.username.toLowerCase();if(WS.banned.includes(n)&&!isDev(me.username))return false;return WS.owner===me.id||WS.access.includes(n)}
let saveWarn=0;
function saveFail(e){const n=Date.now();if(n-saveWarn>30000){saveWarn=n;toast('Save failed: '+(e&&e.message||e))}}
// local mirror: every edit is written to this device first, so a refresh or a failed upload never loses it
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const LK=n=>'pr1w2:'+(me?me.id:'g')+':'+n,PK=()=>'pr1p:'+(me?me.id:'g');
let ldirty=false,lTimer=0;
function saveLocal(force){if(!M||noSave||isForest(name)||!(ldirty||dirty||force))return;ldirty=false;lsSet(LK(name),{t:Date.now(),u:!!(me&&dirty),data:wdata()})}
async function saveWorld(){if(!M||noSave||isForest(name))return;
 saveLocal(!me);
 if(me){if(!dirty||!canEdit())return;dirty=false;const nm=name;
  try{await Net.saveWorld(nm,wdata());if(nm===name)lsSet(LK(nm),{t:Date.now(),u:dirty,data:wdata()})}catch(e){dirty=true;saveFail(e)}}}
async function saveAll(){const jobs=[saveWorld()];
 if(me){const q=JSON.stringify({gems,inv,look});if(q!==lastProf){lastProf=q;lsSet(PK(),{u:true,g:gems,inv,look});
  jobs.push(Net.saveProfile({gems,inv,look}).then(()=>{if(JSON.stringify({gems,inv,look})===q)lsSet(PK(),{u:false,g:gems,inv,look})}).catch(e=>{lastProf='';saveFail(e)}))}}
 else try{localStorage.setItem('pr1',JSON.stringify({g:gems,inv,look,w:name}))}catch(e){}
 await Promise.all(jobs)}

const P={x:0,y:0,vx:0,vy:0,g:false,f:1,jb:0,co:0,jh:false,arm:0,at:0,pt:0,dj:0};
function respawn(){Object.assign(P,{x:SPAWN.x,y:SPAWN.y,vx:0,vy:0});cam.x=P.x;cam.y=P.y-.5}
const cam={x:0,y:0};

async function loadWorld(n){
 n=(n||'START').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16)||'START';
 if(isForest(n))n=await forestResolve(n);   // HUTAN -> HUTAN<angka unik> milik akun / guild
 const nw=isForest(n)?W_FOREST:W_NORM;
 if(M)await saveWorld();
 name=n;SAP={};DMG={};PT.length=0;PO.length=0;dirty=false;WX='clear';WXO='clear';wxLast=null;wxT=0;GH=false;WS={owner:null,ownerName:'',locked:false,access:[],banned:[]};
 let d=null,m=null;noSave=false;
 const loc=lsGet(LK(n));
 if(me){
  try{const r=await Net.getWorld(n);
   if(r){WS={owner:r.owner,ownerName:r.owner_name||'',locked:!!r.locked,access:norm(r.access),banned:norm(r.banned)};stamp=r.updated_at||'';
    try{d=JSON.parse(r.data)}catch(e){d=null}
    if(!(d&&d.m&&dec(d.m,nw))){noSave=true;d=null;toast('Saved world could not be read. Editing is paused.')}}
   else stamp=''}
  catch(e){noSave=true;toast('Could not load your saved world. Editing is paused, retrying...')}
  if(noSave&&loc){try{d=JSON.parse(loc.data)}catch(e){}}                       // show the last copy from this device meanwhile
  else if(loc&&loc.u&&canEdit()){try{const ld=JSON.parse(loc.data);if(ld&&ld.m&&dec(ld.m,nw)){d=ld;dirty=true;ldirty=true}}catch(e){}}   // unsaved edits win over the server copy
 }else{try{d=loc?JSON.parse(loc.data):JSON.parse(localStorage.getItem('pr1w:'+n))}catch(e){}}
 WX=WXO=d&&WXS[d.wx]?d.wx:'clear';setTimeout(evAnnounce,1500);
 if(d&&d.m&&d.su)m=dec(d.m,nw);
 W=nw;
 if(m){M=m;SU=d.su;const now=Date.now();(d.s||[]).forEach(([i,t])=>{const g=GROWS[M[i]];if(!g)return;if(now-t>=g[1]*1e3)M[i]=g[0];else SAP[i]=t})}
 else[M,SU]=gen(n);
 BG=(d&&d.b&&dec(d.b))||new Uint8Array(W*H);loadCT(d);
 DR=((d&&d.dr)||[]).slice(0,300).filter(a=>a[1]==='g'||(DEF[a[1]]&&String(a[1])!=='42')).map(a=>({i:String(a[0]),id:a[1],n:a[2]|0||1,x:+a[3],y:+a[4],vx:0,vy:0,age:9,rest:false}));DQ=[];CQ=[];if(!d||(d.ce|0)<CLRK())DR=[];   // loose drops older than the last auto clear are gone

 AVG=SU.reduce((a,b)=>a+b,0)/W;
 {const c=W>>1;SPAWN={x:c+.5,y:SU[c]-.001};let f=0;for(let x=0;x<W&&!f;x++)for(let y=0;y<H;y++)if(M[x*H+y]==10){SPAWN={x:x+.5,y:y+1-.001};if(y+1<H)M[x*H+y+1]=4;f=1;break}}   // spawn = White Door (bisa dipindah dengan Move WDoor)
 respawn();updWorldLabel();npcReset();
 if(!me&&!isForest(n))try{localStorage.setItem('pr1l:'+n,Date.now())}catch(e){}
 if(me&&inWorld)joinRoom();
}

// ---------- audio ----------
let ac,mute=false;
function snd(f,d=.06,t='square',v=.045,s=0){if(mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(s)o.frequency.exponentialRampToValueAtTime(s,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}

// ---------- effects ----------
const PT=[],PO=[];
function burst(x,y,c,n){for(let i=0;i<n;i++)PT.push({x,y,vx:(Math.random()-.5)*7,vy:-Math.random()*6-1,l:.5+Math.random()*.4,c})}
function pop(t,g){PO.push({x:P.x+(Math.random()-.5)*.8,y:P.y-1.5,t:0,txt:t,g})}
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2200)}

// ---------- inventory / ui ----------
let sel=0,LIST=[0];
const HB=$('#hotbar');
const icon=id=>{const src=id==='gem'?GEM:A[id],c=document.createElement('canvas');c.width=c.height=src.width;c.dataset.it=id;c.getContext('2d').drawImage(src,0,0);return c};
let hot=[],packOpen=false;
function refreshHotbar(){
 const ids=Object.keys(inv).map(Number).filter(i=>inv[i]>0&&DEF[i]&&DEF[i].p).sort((a,b)=>a-b);
 if(look.e){let chg=0;for(const sl in look.e)if(!owns(look.e[sl])){delete look.e[sl];chg=1}if(chg&&me)Net.track({look:lookPub()})}
 {const wf=owns(44)?1:0;if((look.w|0)!==wf){look.w=wf;if(me)Net.track({look:lookPub()})}}
 inv[42]=1;if(!ids.includes(42))ids.push(42);hot=hot.filter(i=>ids.includes(i));if(!hot.includes(42))hot.unshift(42);for(const i of ids)if(hot.length<8&&!hot.includes(i))hot.push(i);hot.length=Math.min(hot.length,8);
 LIST=[0,...hot];if(!LIST.includes(sel))sel=0;HB.innerHTML='';
 LIST.forEach((id,i)=>{const d=document.createElement('button');d.className='slot'+(id===sel?' on':'');d.title=id?DEF[id].n:'Fist';
  d.insertAdjacentHTML('beforeend',`<i>${i+1}</i>`);
  if(id){d.append(icon(id));d.insertAdjacentHTML('beforeend',`<b>${id===42?'':inv[id]}</b>`)}else d.insertAdjacentHTML('beforeend','<span>Fist</span>');
  d.onclick=()=>slotTap(id);HB.append(d)});
 $('#gems').textContent=gems;updXp();if(packOpen)renderPack(Object.keys(inv).map(Number).filter(i=>inv[i]>0&&DEF[i]&&(DEF[i].p||DEF[i].cur)).sort((a,b)=>a-b));saveSet();
}
let packSel=null;
function renderPack(ids){const g=$('#pgrid');g.innerHTML='';$('#ptitle').textContent='Backpack ('+ids.length+')';
 const q=($('#psearch').value||'').trim().toLowerCase();if(q)ids=ids.filter(i=>DEF[i].n.toLowerCase().includes(q));
 const mk=(id,label,cnt,icn)=>{const d=document.createElement('button');d.className='slot'+(id===packSel?' on':'');d.title=label;d.append(icn);
  d.insertAdjacentHTML('beforeend',`<b>${cnt}</b><span class="nm">${label}</span>`);d.onclick=()=>packTap(id);g.append(d)};
 if(canGems()&&(!q||'gems'.includes(q)))mk('g','Gems',gems,icon('gem'));ids.forEach(id=>mk(id,DEF[id].n,DEF[id].perm?(equipped(id)?'ON':''):inv[id],icon(id)));updDrop()}
const equipped=id=>CIT.has(id)&&!!look.e&&look.e[CIT.get(id).slot]===id;
function equipToggle(id){const it=CIT.get(id);if(!it||!owns(id))return;look.e=look.e||{};
 if(look.e[it.slot]===id){delete look.e[it.slot];toast(it.name+' removed')}else{look.e[it.slot]=id;toast(it.name+' equipped')}
 if(me)Net.track({look:lookPub()});saveAll();refreshHotbar()}
function giveTest(){if(typeof location==='undefined')return;const q=new URLSearchParams(location.search).get('give');if(!q||(me&&!isMod(me.username)))return;
 q.split(',').map(Number).forEach(id=>{if(DEF[id]&&DEF[id].perm){inv[id]=1;if(CIT.has(id)){look.e=look.e||{};look.e[CIT.get(id).slot]=id}}});if(me)Net.track({look:lookPub()});refreshHotbar();saveAll()}
function packTap(id){packSel=id;if(FISH[id]){refreshHotbar();return}if(id!=='g'){if(CIT.has(id)){equipToggle(id);return}if(DEF[id].p&&id!==42&&!hot.includes(id)){if(hot.length>=8)hot[7]=id;else hot.push(id)}slotTap(id)}else refreshHotbar()}
let spA=null,spB=null;
function spRender(){
 const cnt=id=>inv[id]||0,slot=(el,id)=>{el.textContent='';if(id!=null){el.append(icon(id))}};
 slot($('#sA'),spA);slot($('#sB'),spB);
 const r=spA!=null&&spB!=null?spliceResult(spA,spB):null;slot($('#sR'),r);
 const need=(spA!=null&&spA===spB)?2:1;
 $('#sInfo').textContent=spA==null||spB==null?'Pick two seeds below.':r==null?'These seeds do not mix.':(cnt(spA)<need||cnt(spB)<1?'Not enough seeds.':'Result: '+DEF[r].n);
 const gd=$('#sGrid');gd.textContent='';
 const owned=Object.keys(inv).map(Number).filter(i=>inv[i]>0&&SEEDBLK[i]!=null).sort((a,b)=>a-b);
 if(!owned.length)gd.textContent='You have no block seeds yet. Break blocks or dig caves to get them.';
 owned.forEach(id=>{const b=document.createElement('button');b.className='slot';b.title=DEF[id].n;b.append(icon(id));b.insertAdjacentHTML('beforeend','<b>'+inv[id]+'</b>');
  b.onclick=()=>{if(spA==null)spA=id;else if(spB==null)spB=id;else{spA=id;spB=null}spRender()};gd.append(b)});
 $('#sGo').disabled=!(r!=null&&cnt(spA)>=need&&cnt(spB)>=1)}
function openSplice(){spA=spB=null;modal('#mS');
 const rc=$('#sRecs');rc.textContent='';GT_SPLICE.forEach(([a,b,r])=>{const l=document.createElement('div');l.textContent=DEF[a].n+' + '+DEF[b].n+' = '+DEF[r].n;rc.append(l)});spRender()}
$('#psp').onclick=openSplice;
$('#sA').onclick=()=>{spA=null;spRender()};$('#sB').onclick=()=>{spB=null;spRender()};
$('#sGo').onclick=()=>{if(spA==null||spB==null)return;const r=spliceResult(spA,spB);if(r==null){toast('These seeds do not mix');return}
 const need=spA===spB?2:1;if((inv[spA]||0)<need||(inv[spB]||0)<1){toast('Not enough seeds');return}
 for(const s of [spA,spB])if(--inv[s]<=0)delete inv[s];inv[r]=(inv[r]||0)+1;
 toast('Spliced! You got a '+DEF[r].n);ak('ss');snd(520,.2,'triangle',.06,1040);spA=spB=null;refreshHotbar();saveAll();spRender()};
function canGems(){return !!me&&(isMod(me.username)||isDev(me.username))}
function updDrop(){if(packSel==='g'&&!canGems())packSel=null;const n=packSel==='g'?gems:(inv[packSel]||0);if(packSel!=null&&n<=0)packSel=null;
 const nn=packSel==='g'?gems:(inv[packSel]||0);$('#pdn').textContent=packSel==null?'Tap an item to drop it':packSel===42?'Wrench cannot be dropped':(FISH[packSel]?fishLabel(packSel):(packSel==='g'?'Gems':DEF[packSel].n)+' x'+nn)}
function doDrop(all){
 if(packSel==null||packSel===42||(packSel!=='g'&&!DEF[packSel]))return;
 if(FISH[packSel]){if(!canEdit()){toast("You can't drop items in this world");return}dropFishFromBag(packSel);return}
 if(packSel==='g'&&!canGems()){toast('Only moderators and developers can drop gems');return}
 if(claiming)return;
 if(!inWorld){toast('Enter a world to drop items');return}
 if(!canEdit()){toast("You can't drop items in this world");return}
 const have=packSel==='g'?gems:(inv[packSel]||0);let n=all?have:Math.floor(+$('#pdq').value);if(packSel!=='g'&&DEF[packSel].perm)n=1;n=Math.min(n,have);if(!(n>=1))return;
 if(packSel==='g')gems-=n;else{inv[packSel]-=n;if(inv[packSel]<=0)delete inv[packSel]}
 spawnDrop(packSel,n,P.x+P.f*.8,P.y-.2,P.f*2.5,-2);snd(300,.08,'triangle',.05,200);refreshHotbar();saveAll()}
$('#pdo').onclick=()=>doDrop(false);$('#pda').onclick=()=>doDrop(true);
const pick=i=>{if(LIST[i]!==undefined){sel=LIST[i];refreshHotbar()}};
const add=(id,n,show)=>{inv[id]=(inv[id]||0)+n;if(show)pop('+'+n+' '+DEF[id].n)};
const gain=n=>{gems+=n;pop('+'+n,1)};

function drops(id,d,x,y){trackBreak(id);gainXp(CROPS[id]||id==13||id==17?6:Math.max(1,(d&&d.h)||1));inDr=1;try{drops0(id,d,x,y)}finally{inDr=0}}
function drops0(id,d,x,y){
 const cx=x+.5,cy=y+.5;
 if(id===-1){caveLoot(cx,cy,y);return}
 if(id==5)return;if(id==15)id=14;
 if(DEF[id]&&DEF[id].gacha){gachaRoll(cx,cy);return}
 if(id==13){spawnDrop('g',rnd(4,10),cx,cy);spawnDrop(30,rnd(1,2),cx,cy);if(Math.random()<.5)spawnDrop(7,rnd(1,3),cx,cy);return}
 if(id==12||id==16){spawnDrop(30,1,cx,cy);return}
 if(SPR_SEED[id]){spawnDrop(SPR_SEED[id],1,cx,cy);return}
 if(CROPS[id]){const c=CROPS[id],g=c.gems||[4,10],sd=c.seeds||[1,3];spawnDrop('g',rnd(g[0],g[1]),cx,cy);{const sn=rnd(sd[0],sd[1]);if(sn>0)spawnDrop(c.seed,sn,cx,cy)}if(c.produce&&DEF[c.produce]){const pr=c.produceQty||[1,2];if(Math.random()<(c.produceChance??.6))spawnDrop(c.produce,rnd(pr[0],pr[1]),cx,cy)}return}
 if(id==17){spawnDrop(30,rnd(3,5),cx,cy);return}
 spawnDrop(id,1,cx,cy);
 if(d.g&&Math.random()<d.g[0])spawnDrop('g',rnd(d.g[1],d.g[2]),cx,cy);
 if(d.sd&&Math.random()<d.sd)spawnDrop(BSEED[id]||30,1,cx,cy);
}
function spawnDrop(id,n,x,y,vx,vy){
 if(inDr&&id==='g'){const m=evNow().gem;if(m>1)n=Math.max(1,Math.round(n*m))}
 const i=(me?me.id.slice(0,4):'g')+(dropN++).toString(36)+Date.now().toString(36);
 vx=vx??(Math.random()-.5)*3;vy=vy??-3-Math.random()*2;
 DR.push({i,id,n,x,y,vx,vy,age:0,rest:false});if(DR.length>300)DR.shift();dirty=true;ldirty=true;
 if(me)DQ.push(['a',i,id,n,+x.toFixed(2),+y.toFixed(2),+vx.toFixed(2),+vy.toFixed(2)])}
function applyDrop(e){if(!Array.isArray(e))return;
 if(e[0]==='a'){const[,i,id,n,x,y,vx,vy,fm]=e;
  if(typeof i!=='string'||i.length>24||!(id==='g'||(DEF[id]&&String(id)!=='42'))||!Number.isInteger(n)||n<1||n>1e6||DR.length>=300||DR.some(d=>d.i===i))return;
  DR.push({i,id,n,x:+x||0,y:+y||0,vx:+vx||0,vy:+vy||0,age:0,rest:false,fm:Array.isArray(fm)&&fm.length===2&&fm.every(v=>typeof v==='number'&&v>=0&&v<1e7)?fm:undefined});if(canEdit()){dirty=true;ldirty=true}}
 else if(e[0]==='t'){const k=DR.findIndex(d=>d.i===e[1]);if(k>=0){DR.splice(k,1);if(canEdit()){dirty=true;ldirty=true}}}}
function collectDrop(k){const d=DR[k];if(!d)return;if(FISH[d.id]&&(inv[d.id]|0)>0)return;DR.splice(k,1);
 if(d.id==='g'){gems+=d.n;pop('+'+d.n,1)}else if(FISH[d.id])fishPickup(d);else add(d.id,d.n,1);
 snd(760,.07,'triangle',.05,980);if(canEdit()){dirty=true;ldirty=true}if(me)DQ.push(['t',d.i]);refreshHotbar()}
function dropsTick(dt){
 for(let k=DR.length-1;k>=0;k--){const d=DR[k];d.age+=dt;
  if(!d.rest){d.vy=Math.min(d.vy+40*dt,25);const nx=d.x+d.vx*dt;if(isS(Math.floor(nx),Math.floor(d.y-.25)))d.vx*=-.3;else d.x=nx;d.y+=d.vy*dt;
   if(isS(Math.floor(d.x),Math.floor(d.y))||(d.vy>0&&isPF(Math.floor(d.x),Math.floor(d.y))&&!isPF(Math.floor(d.x),Math.floor(d.y-d.vy*dt-.001)))){d.y=Math.floor(d.y)-.001;d.vy=0;d.vx*=.4;if(Math.abs(d.vx)<.2){d.vx=0;d.rest=true}}
   if(d.y>H+2){DR.splice(k,1);continue}}
  else if(!isS(Math.floor(d.x),Math.floor(d.y+.02))&&!isPF(Math.floor(d.x),Math.floor(d.y+.02)))d.rest=false;
  if(playing&&d.age>.45&&!(d.id!=='g'&&(DEF[d.id]||{}).perm&&owns(d.id))&&!(FISH[d.id]&&(inv[d.id]|0)>0)&&Math.abs(d.x-P.x)<.6&&Math.abs((d.y-.25)-(P.y-.5))<.7)collectDrop(k)}}

let TR=null,trT=0,GH=false,WX='clear',WXO='clear',wxLast=null,wxT=0,inDr=0;
const modal=id=>{closeModals();$(id).hidden=false;document.body.classList.add('panel');if(id==='#mW'){$('#wi').value='';listWorlds();setTimeout(()=>$('#wi').focus(),30)}};
const closeModals=()=>{if(TR&&TR.open&&$('#mTR')&&!$('#mTR').hidden)trCancel('Trade cancelled');document.querySelectorAll('.modal').forEach(m=>m.hidden=true);document.body.classList.remove('panel')};
const anyModal=()=>[...document.querySelectorAll('.modal')].some(m=>!m.hidden);
function listWorlds(){
 const L=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('pr1l:'))L.push([k.slice(5),+localStorage.getItem(k)])}
 L.sort((a,b)=>b[1]-a[1]);const box=$('#wl');box.innerHTML='';
 L.slice(0,10).forEach(([n])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>go(n);box.append(b)});
}
async function go(n){closeModals();await loadWorld(n);if(me)localStorage.setItem('pr1last',name);toast('Entered '+name);refreshHotbar();saveAll()}
$('#bS').onclick=()=>openShop();
$('#bM').onclick=()=>{mute=!mute;$('#bM').classList.toggle('off',mute);saveSet()};


document.querySelectorAll('[data-x]').forEach(b=>b.onclick=closeModals);


// ---------- input ----------
const K={},tc={l:0,r:0,j:0};let playing=false;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;K[e.code]=1;
 if(/^Digit[1-9]$/.test(e.code))pick(+e.code[5]-1);
 if(e.code==='Escape')closeModals();
 if(e.code==='KeyF')punch();
 if(e.code==='KeyE')doorEnter();
 if(e.code==='KeyQ')caelSwitch();
 if(e.code==='Equal'||e.code==='NumpadAdd')zoom(1);
 if(e.code==='Minus'||e.code==='NumpadSubtract')zoom(-1);
 if(e.code==='Enter'&&playing&&!anyModal()){e.preventDefault();openChat()}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
addEventListener('keyup',e=>{K[e.code]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0;ptr.down=false});
[['#tL','l'],['#tR','r'],['#tJ','j']].forEach(([s,k])=>{const b=$(s);
 b.addEventListener('pointerdown',e=>{if(hudEdit)return;e.preventDefault();tc[k]=1;b.setPointerCapture(e.pointerId)});
 ['pointerup','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>tc[k]=0))});
const ptr={x:0,y:0,down:false,id:null,touch:false,btn:0};
const upd=e=>{ptr.x=e.clientX*dpr;ptr.y=e.clientY*dpr};
const pts=new Map();let pinch=null;
const pdist=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pts.size>=2){ptr.down=false;pinch={d:Math.max(pdist(),1),z:zoomOff};return}
 if(pinch)return;
 ptr.down=true;ptr.btn=e.button;ptr.id=e.pointerId;ptr.touch=e.pointerType!=='mouse';upd(e);P.at=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&pts.size>=2){zoomTo(pinch.z+Math.round(Math.log(pdist()/pinch.d)/Math.log(1.3)));return}
 if(e.pointerType==='mouse'){ptr.touch=false;upd(e)}else if(e.pointerId===ptr.id)upd(e)});
['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,e=>{pts.delete(e.pointerId);if(!pts.size)pinch=null;if(e.pointerId===ptr.id)ptr.down=false}));
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1:-1)},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
$('#play').onclick=start;
function lockLandscape(){try{const el=document.documentElement;Promise.resolve(el.requestFullscreen&&el.requestFullscreen()).catch(()=>{}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
addEventListener('pointerdown',lockLandscape,{once:true});
function start(){lockLandscape();snd(440,.1,'triangle',.05,880);showHome()}

// ---------- view ----------
let dpr=1,Z=3,TS=48,OX=0,OY=0;
let baseZ=3,zoomOff=0;try{zoomOff=+localStorage.getItem('pr1zoom')||0}catch(e){}
const zoomTo=v=>{Z=clamp(baseZ+v,1,10);zoomOff=Z-baseZ;try{localStorage.setItem('pr1zoom',zoomOff)}catch(e){}};
const zoom=d=>zoomTo(zoomOff+d);
function resize(){dpr=Math.min(devicePixelRatio||1,3);cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr);
 baseZ=Math.max(2,Math.floor(Math.min(cv.height/(T*14),cv.width/(T*9))));zoomTo(zoomOff)}
addEventListener('resize',resize);resize();
function view(){TS=T*Z;OX=Math.round(-cam.x*TS+cv.width/2);OY=Math.round(-cam.y*TS+cv.height/2)}

// ---------- physics ----------
function box(){return[Math.floor(P.x-PW),Math.floor(P.x+PW),Math.floor(P.y-PH),Math.floor(P.y-.001)]}
function colX(){const[a,b,c,d]=box();for(let x=a;x<=b;x++)for(let y=c;y<=d;y++)if(isS(x,y)){if(P.vx>0)P.x=x-PW-.001;else if(P.vx<0)P.x=x+1+PW+.001;else continue;P.vx=0;return}}
function colY(pyPrev){const[a,b,c,d]=box();for(let x=a;x<=b;x++)for(let y=c;y<=d;y++)if(isS(x,y)){if(P.vy>0){P.y=y-.001;P.g=true;if(get(x,y)===19)BNC=1}else if(P.vy<0)P.y=y+1+PH+.001;else continue;P.vy=0;return}
 if(P.vy>0&&pyPrev!==undefined&&!(K.KeyS||K.ArrowDown)){const fy=Math.floor(P.y);if(pyPrev<=fy)for(let x=a;x<=b;x++)if(isPF(x,fy)){P.y=fy-.001;P.g=true;P.vy=0;return}}}
const overlap=(tx,ty)=>P.x+PW>tx&&P.x-PW<tx+1&&P.y>ty&&P.y-PH<ty+1;
function die(msg){hp=HPMAX;regF=0;drawHp();$('#flash').classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>$('#flash').classList.remove('on')));
 burst(P.x,P.y-.5,'#ff6e1e',16);snd(90,.35,'sawtooth',.07,40);toast(msg||'Burned. Back to the door.');respawn()}

// ---------- error guard: satu error tidak boleh mematikan aksi lain ----------
let lastErr='';function soft(e){console.error('PixelRealms error',e);const m=String(e&&e.stack||e).split('\n').slice(0,2).join(' ').slice(0,140);if(m!==lastErr){lastErr=m;try{toast('Error: '+m)}catch(_){}}}
const safe=f=>{try{f()}catch(e){soft(e)}};
// ---------- actions ----------
const HPMAX=100;let HV=null,hp=HPMAX,hurtT=0,regT=0,regF=0,wLatch=false,PTRW={x:0,y:0},BNC=0;
let lastDeny=0,claiming=false;
function deny(){const n=performance.now();if(n-lastDeny<1500)return;lastDeny=n;toast(noSave?'World is still loading. Try again in a few seconds.':me&&PROT()&&!WS.locked?name+' is protected. Only moderators can build here.':'This world is locked by '+(WS.ownerName||'its owner'))}
function edit(x,y,v){dirty=true;ldirty=true;lastEdit=performance.now();if(me)EQ.push([x,y,v]);if(!lTimer)lTimer=setTimeout(()=>{lTimer=0;saveLocal()},600)}
async function claim(tx,ty,lk){
 if(claiming)return;
 if(!me)return toast('Log in to use a Gold Lock');
 if(name==='START'&&!isMod(me.username))return toast('Only moderators can lock START');
 if(isForest(name)&&!(isMod(me.username)||isDev(me.username)))return toast('HUTAN is a grinding world and cannot be locked');
 if(WS.locked)return toast('This world is already locked');
 if(noSave)return toast('World is still loading. Try again in a few seconds.');
 if(!(inv[lk]>0)||get(tx,ty)!==0||overlap(tx,ty))return;
 claiming=true;set(tx,ty,lk);const nm=name;
 try{
  await Net.saveProfile({gems,inv,look});await Net.claim(nm,wdata());
  if(nm!==name)throw new Error('You left the world before it was locked');
 }catch(e){
  if(nm===name&&get(tx,ty)===lk)set(tx,ty,0);
  claiming=false;return toast(e&&e.message||'Could not lock the world')}
 try{
  if(--inv[lk]<=0)delete inv[lk];
  WS={owner:me.id,ownerName:me.username,locked:true,access:[],banned:[]};dirty=false;stamp='';updWorldLabel();
  Net.send('lock',{owner:me.id,ownerName:me.username});
  ak('sl',1,1);toast('World locked. Only you can build here.');snd(300,.25,'triangle',.06,900);refreshHotbar();saveAll()
 }catch(e){console.error(e)}finally{claiming=false}}
async function unlockWorld(tx,ty,lk){
 claiming=true;
 try{await Net.unlock(name)}catch(e){set(tx,ty,lk);edit(tx,ty,lk);claiming=false;return toast(e&&e.message||'Could not unlock')}
 try{add(lk,1);WS={owner:null,ownerName:'',locked:false,access:[],banned:[]};dirty=true;stamp='';updWorldLabel();
  Net.send('lock',{owner:null});toast('World unlocked. '+DEF[lk].n+' returned.');refreshHotbar()}
 catch(e){console.error(e)}finally{claiming=false}}
function fert(tx,ty,id){const g=GROWS[id];if(!g){toast('Use Fertilizer on a sapling');return}
 if(!(inv[46]>0))return;const k=tx*H+ty;set(tx,ty,g[0]);delete SAP[k];edit(tx,ty,g[0]);
 if(--inv[46]<=0)delete inv[46];burst(tx+.5,ty+.5,'#6fbf4a',12);snd(660,.15,'triangle',.05,990);refreshHotbar()}
function act(tx,ty){
 const id=get(tx,ty);
 if(sel===42){wrenchTap(tx,ty);return}
 if(id===10&&sel===0){openDoor();return}
 if(sel===0&&DEF[id]&&DEF[id].ct==='vend'&&!boxOwner(tx*H+ty)){openVend(tx,ty);return}   // pukul/ketuk White Door = pilih world
 if(sel===0&&id===48){if(wheelReady(tx,ty))spinWheel(tx,ty);if(!canEdit())return}   // pukul roda = putar saat siap (siapa pun boleh); pukulan tetap merusak, jadi 5x (Pickaxe) / 7x bisa membongkar
 if(sel===242){popper();return}
 if(ROD[sel]){fishTap(tx,ty);return}
 if(!canEdit()){if(id||sel)deny();return}
 if(sel===46){fert(tx,ty,id);return}
 if(sel===47){moveDoor(tx,ty);return}
 if(sel===0){
  const k=tx*H+ty,cave=isCave(tx,ty),d=cave?CAVE:DEF[id];if(!d||!d.h)return;
  if(d.ct&&CT[k]&&(CT[k].it.length||CT[k].ve>0||CT[k].vd>0||d.ct==='sign'||d.ct==='vend')&&!boxOwner(k)){toast('Only the owner can break this '+d.n);return}
  const now=performance.now();let c=DMG[k];
  if(!c||now-c.t>2000)c=DMG[k]={h:0,t:0};
  c.h++;c.t=now;snd(150+Math.random()*50,.04,'square',.04);burst(tx+.5,ty+.5,d.c,2);fxAt(tx+.5,ty+.5,look.pe);
  if(c.h<(id===48?wneed():need(d.h)))return;
  if(cave){delete DMG[k];BG[k]=2;edit(tx,ty,-1);burst(tx+.5,ty+.5,'#3a2a26',12);snd(110,.12,'sawtooth',.06,50);drops(-1,d,tx,ty);refreshHotbar();return}
  delete DMG[k];delete SAP[k];BG[k]=1;set(tx,ty,0);edit(tx,ty,0);
  if(d.ct&&CT[k]){CT[k].it.forEach(([i,n])=>spawnDrop(i,n,tx+.5,ty+.5));if(CT[k].ve>0)add(40,CT[k].ve);if(CT[k].vd>0)add(41,CT[k].vd);if(CT[k].ve>0||CT[k].vd>0)toast('Collected the machine earnings');delete CT[k]}   // contents spill out when the box is broken
  const a=get(tx,ty-1);if(PLANTS.has(a)){set(tx,ty-1,0);delete SAP[tx*H+ty-1];edit(tx,ty-1,0)}
  burst(tx+.5,ty+.5,d.c,12);snd(110,.12,'sawtooth',.06,50);
  if(id==40||id==41)unlockWorld(tx,ty,id);else drops(id,d,tx,ty);
  refreshHotbar();
 }else{
  if(id!==0||tx<1||tx>=W-1||ty<1||ty>=H-2||!(inv[sel]>0))return;
  const d=DEF[sel];
  if(d.nopl){toast('Double-tap the Diamond Lock to get 100 Gold Locks');return}
  if(WXMAP[sel]&&hasWxMachine()){toast('This world already has a Weather Machine');return}
  if(sel===40||sel===41){if(!claiming)claim(tx,ty,sel);return}
  if(SEEDS[sel]){const b=get(tx,ty+1);if(b!=1&&b!=2){toast('Plant on grass or dirt');return}const cell=SEEDS[sel];set(tx,ty,cell);SAP[tx*H+ty]=Date.now();edit(tx,ty,cell);ak('sp')}
  else{if(d.s&&overlap(tx,ty))return;set(tx,ty,sel);edit(tx,ty,sel);if(d.ct){CT[tx*H+ty]={o:me?me.id:'g',it:[],tx:'',vp:d.ct==='vend'?1:0,ve:0,vd:0,vc:40};contQ(tx*H+ty);if(d.ct==='sign'){const sk=tx*H+ty;setTimeout(()=>openSign(sk),40)}}}
  if(--inv[sel]<=0)delete inv[sel];
  snd(240,.07,'triangle',.05,330);refreshHotbar();
 }
}
let gt=0;
function grow(){const now=Date.now();for(const k in SAP){const x=Math.floor(k/H),y=k%H,g=GROWS[M[k]];if(!g){delete SAP[k];continue}
 if(now-SAP[k]>=g[1]*1e3){set(x,y,g[0]);delete SAP[k];burst(x+.5,y+.5,'#43a248',10);if(Math.abs(x-P.x)<12)snd(600,.15,'triangle',.04,900)}}}

// ---------- update ----------
function update(dt){
 const l=K.KeyA||K.ArrowLeft||tc.l,r=K.KeyD||K.ArrowRight||tc.r,j=K.Space||K.KeyW||K.ArrowUp||tc.j;
 const ok=playing&&!anyModal()&&!hudEdit,dir=ok?(r?1:0)-(l?1:0):0;
 if(dir)P.f=dir;
 P.vx+=(dir*runSpeed()-P.vx)*Math.min(1,dt*(P.g?18:9));
 const jj=ok&&j,lad=get(Math.floor(P.x),Math.floor(P.y-.4))===18;if(jj&&!P.jh)P.jb=.1;P.jh=jj;P.jb-=dt;P.co-=dt;if(P.g){P.co=.09;P.dj=0}
 if(lad){P.vy=jj?-4.5:(K.KeyS||K.ArrowDown)?4.5:0;P.dj=0}
 else if(P.jb>0&&P.co>0){P.vy=-17*narJump();P.co=0;P.jb=0;P.g=false;snd(380,.09,'square',.04,620)}
 else if(P.jb>0&&canDJ()&&P.dj<1&&!P.g){P.vy=-15;P.dj=1;P.jb=0;burst(P.x,P.y-.3,'#ffffff',10);djFx();snd(520,.1,'triangle',.05,900)}
 if(!lad){if(!jj&&P.vy<-5)P.vy+=90*dt;P.vy=Math.min(P.vy+60*dt,34)}
 if(GH){P.vy=((ok&&(K.KeyS||K.ArrowDown))?1:(ok&&jj)?-1:0)*runSpeed()*.9;P.x=clamp(P.x+P.vx*dt,1,W-1);P.y=clamp(P.y+P.vy*dt,1.5,H-1);P.g=false;P.co=0}else{P.x+=P.vx*dt;colX();P.g=false;const pyPrev0=P.y;P.y+=P.vy*dt;colY(pyPrev0)}if(BNC){BNC=0;P.vy=-24;P.g=false;P.dj=0;snd(300,.15,'square',.05,700);burst(P.x,P.y,'#7be07b',8)}
 if(!GH&&(get(Math.floor(P.x),Math.floor(P.y-.3))==5||get(Math.floor(P.x),Math.floor(P.y-.75))==5))lavaHit();
 {const cx=Math.floor(P.x);if(!GH&&(get(cx,Math.floor(P.y-.3))===142||get(cx,Math.floor(P.y-.75))===142))spikeHit();
  const cy=Math.floor(P.y-.4),ck=cx*H+cy;if(get(cx,cy)===143&&cpK!==ck){cpK=ck;SPAWN={x:cx+.5,y:cy+1-.001};toast('Checkpoint set! You will respawn here.');snd(620,.12,'triangle',.05,900);burst(cx+.5,cy+.5,'#ffd25a',10)}}
 // camera
 const hw=cv.width/(2*TS),hh=cv.height/(2*TS);
 let tx=P.x,ty=P.y-.5;
 tx=hw*2>=W?W/2:clamp(tx,hw,W-hw);ty=clamp(ty,hh-8,Math.max(hh-8,H-hh));
 const a=1-Math.exp(-dt*9);cam.x+=(tx-cam.x)*a;cam.y+=(ty-cam.y)*a;
 view();
 // pointer
 HV=null;
 if(ok&&(!ptr.touch||ptr.down)){
  const tx2=Math.floor((ptr.x-OX)/TS),ty2=Math.floor((ptr.y-OY)/TS);PTRW={x:(ptr.x-OX)/TS,y:(ptr.y-OY)/TS};
  if(tx2>=0&&tx2<W&&ty2>=0&&ty2<H)HV={x:tx2,y:ty2,ok:Math.hypot(tx2+.5-P.x,ty2+.5-(P.y-.5))<=REACH};
 }
 RNG=Math.max(0,RNG-dt);farT-=dt;safe(()=>updFly(dt));P.at-=dt;P.arm=Math.max(0,P.arm-dt);P.pt=Math.max(0,P.pt-dt);pcd-=dt;safe(mountUpd);safe(delayUpd);hurtT-=dt;safe(()=>npcUpdate(dt));safe(()=>narUpd(dt));safe(()=>pgUpd(dt));if(hp<HPMAX&&hp>0){regT+=dt;if(regT>6/narRegen()){regF+=dt*3*narRegen();if(regF>=1){const a=Math.floor(regF);regF-=a;hp=Math.min(HPMAX,hp+a);drawHp()}}}
 if(!ptr.down)wLatch=false;
 let mt=null;
 if(ok&&ptr.down&&isForest(name)){const hv=npcAtPointer();
  if(hv&&inBox(hv))mt=hv;else if(!ptr.touch&&ptr.btn===0)mt=npcPick();
  else if(hv&&farT<=0){farT=1;toast('Terlalu jauh (maks 3 blok)')}}
 if(mt){if(pcd<=0){swing();attackNpc(mt)}}
 else if(ok&&ptr.down&&HV&&HV.ok&&sel===0&&mountOn()&&get(HV.x,HV.y)>0){if(pcd<=0){swing();mountBlk(HV.x,HV.y)}}
 else if(ok&&ptr.down&&HV&&(HV.ok||sel===42)&&P.at<=0){P.at=owns(43)?.09:.12;P.arm=.15;if(sel===0&&!(P.pt>0&&wdur(look)>.3))P.pt=wdur(look);const had=sel===0&&get(HV.x,HV.y)>0;safe(()=>act(HV.x,HV.y));if(had)safe(()=>wHit(HV.x+.5,HV.y+.5,HV.x+.5,HV.y+1))}
 gt+=dt;if(gt>1){gt=0;grow()}
 wxT-=dt;if(wxT<=0){wxT=.7;safe(scanWx)}
 safe(()=>netTick(dt));safe(()=>dropsTick(dt));
 for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.l-=dt;p.vy+=30*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l<=0)PT.splice(i,1)}
 for(let i=PO.length-1;i>=0;i--){const p=PO[i];p.t+=dt;p.y-=1.4*dt;if(p.t>1.1)PO.splice(i,1)}
}

// ---------- draw ----------
function draw(t){
 const cw=cv.width,ch=cv.height,ts=TS,DK=isForest(name);
 ctx.imageSmoothingEnabled=false;
 const hz=Math.round(AVG*ts+OY);
 const ph=(Date.now()/1000%DAYLEN)/DAYLEN,dl=DK?.03:1,dusk=0;   // siang terus: hanya HUTAN yang gelap
 const mx=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),rgb=a=>`rgb(${a[0]},${a[1]},${a[2]})`;
 const top=DK?[2,5,10]:mx([10,14,44],[74,151,230],dl),bot=DK?[9,24,21]:mx(mx([34,40,92],[210,236,253],dl),[255,170,110],dusk*.6);
 const g=ctx.createLinearGradient(0,hz-ch,0,hz);g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(bot));ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);
 if(dl<.6&&!DK){ctx.fillStyle=`rgba(255,255,255,${(1-dl/.6)*.9})`;for(let i=0;i<70;i++){const sx=(hash(i,3,11)*cw)|0,sy=(hash(i,9,5)*Math.max(1,hz))|0;if(sy<0||sy>hz)continue;if(Math.sin(t*2+i)>-.4)ctx.fillRect(sx,sy,i%5===0?Z*1.6:Z,i%5===0?Z*1.6:Z)}}
 if(!DK){const pr=ph,up=true,sx=cw*(.12+.76*pr),sy=hz-ch*(.2+.45*Math.sin(pr*Math.PI));ctx.fillStyle=up?'#ffe27a':'#e8eeff';ctx.fillRect(Math.round(sx),Math.round(sy),Math.round(ts*1.2),Math.round(ts*1.2));if(!up){ctx.fillStyle='#c4cde8';ctx.fillRect(Math.round(sx+ts*.3),Math.round(sy+ts*.3),Math.round(ts*.3),Math.round(ts*.3))}}
 (DK?[[.12,'#07100d',9,.05,2],[.28,'#0a1712',6,.1,7]]:[[.12,'#a4c9e8',8,.05,2],[.28,'#86b0d3',5,.1,7]]).forEach(([p,c,h,s,o])=>{ctx.fillStyle=c;const st=4*Z;
  for(let px=-st;px<cw+st;px+=st){const u=(px+cam.x*ts*p)/ts,hg=Math.round((vn(u*s*3,o,7)*h+1.5)*ts*.7/st)*st;ctx.fillRect(px,hz-hg,st+1,hg+ts*8)}});
 ctx.fillStyle='rgba(255,255,255,.92)';
 if(DK&&!FERR)try{forestBack(ctx,t,hz,cw,ch,ts)}catch(e){FERR=1;console.warn(e)}
 for(let i=0;i<(DK?0:6);i++){const x=((i*263+t*(5+i*2)-cam.x*ts*.06)%(cw+400)+cw+400)%(cw+400)-200,y=hz-Math.round((5+(i%3)*2.6)*ts),w=(7+(i%3)*3)*Z*2;
  ctx.fillRect(x,y,w,Z*4);ctx.fillRect(x+Z*4,y-Z*3,w-Z*10,Z*3)}
 const x0=Math.max(0,Math.floor(-OX/ts)),x1=Math.min(W-1,Math.ceil((cw-OX)/ts)),y0=Math.max(0,Math.floor(-OY/ts)),y1=Math.min(H-1,Math.ceil((ch-OY)/ts)),lf=Math.floor(t*3)%2;LANT.length=0;
 if(DK&&!FERR)try{forestMid(ctx,ts,x0,x1)}catch(e){FERR=1;console.warn(e)}
 for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
  const id=M[x*H+y],px=x*ts+OX,py=y*ts+OY,under=y>SU[x],wl=BG[x*H+y]===1||(under&&BG[x*H+y]!==2);
  if(id===0){if(wl)ctx.drawImage(A.wall,px,py,ts,ts);continue}
  if(wl&&!(DEF[id]&&DEF[id].s&&!DEF[id].roul))ctx.drawImage(A.wall,px,py,ts,ts);
  {const tile=id===5?A[5][lf]:A[id];if(tile){if(id===48)drawRoulette(ctx,px,py,ts,x,y);else{ctx.drawImage(tile,px,py,ts,ts);if(id===243)drawWaterFx(ctx,px,py,ts,t,x,y)}}}if(id===20)LANT.push([px,py]);
  if(DEF[id]&&DEF[id].ct==='display'){const cc=CT[x*H+y];if(cc&&cc.it.length)drawBoxItems(ctx,cc.it,px,py,ts)}else if(DEF[id]&&DEF[id].ct==='vend')drawVend(ctx,CT[x*H+y],px,py,ts,Z);else if(DEF[id]&&DEF[id].ct==='prov')drawProv(ctx,CT[x*H+y],id,px,py,ts,t)}
 for(const k in DMG){const c=DMG[k],id=M[k],dd=id===0&&isCave(Math.floor(k/H),k%H)?CAVE:DEF[id];if(!dd||!dd.h||c.h<1)continue;
  ctx.drawImage(CR[clamp(Math.ceil(c.h/(id===48?wneed():need(dd.h))*4),1,4)-1],Math.floor(k/H)*ts+OX,k%H*ts+OY,ts,ts)}
 if(HV){const px=HV.x*ts+OX,py=HV.y*ts+OY;
  if(sel&&HV.ok&&get(HV.x,HV.y)===0){ctx.globalAlpha=.45;ctx.drawImage(A[sel],px,py,ts,ts);ctx.globalAlpha=1}
  ctx.lineWidth=Z;ctx.strokeStyle=HV.ok?'#fff':'#ff5a5a';ctx.strokeRect(px+Z/2,py+Z/2,ts-Z,ts-Z);
  const hid=get(HV.x,HV.y),hn=hid?(DEF[hid]||{}).n:isCave(HV.x,HV.y)?'Cave':'';
  if(hn){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.round(3.4*Z)}px "Press Start 2P",monospace`;ctx.fillStyle='#000';ctx.fillText(hn,px+ts/2+Z/2,py-Z*3+Z/2);ctx.fillStyle='#f3e6c4';ctx.fillText(hn,px+ts/2,py-Z*3);ctx.textAlign='left'}}
 npcDraw(ctx,t,ts);try{drawFish(ctx,ts)}catch(e){};try{drawFly(ctx,ts)}catch(e){FLY=null};drawProj(ctx,ts);try{drawCaelFly(ctx,ts)}catch(e){CB=null};try{drawRemoteFx(ctx,ts)}catch(e){};drawImpact(ctx,ts);
 for(const d of DR){const px=Math.round(d.x*ts+OX),py=Math.round(d.y*ts+OY)+(d.rest?Math.round(Math.sin(t*3+d.x*5)*Z*.8):0),w=Math.round(ts*.5);
  if(px<-ts||px>cw+ts||py<-ts||py>ch+ts)continue;
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(px-w/2,py-Z,w,Z);ctx.drawImage(d.id==='g'?GEM:A[d.id],px-w/2,py-w-Z,w,w);
  if(d.n>1){ctx.textAlign='right';ctx.textBaseline='middle';ctx.font=`${Math.round(2.8*Z)}px "Press Start 2P",monospace`;ctx.fillStyle='#000';ctx.fillText(d.n,px+w/2+Z/2,py-Z*2+Z/2);ctx.fillStyle='#f3e6c4';ctx.fillText(d.n,px+w/2,py-Z*2);ctx.textAlign='left'}}
 // players
 {const plate=(x,y,nm,own,chat,ct)=>{const px=Math.round(x*ts+OX),py=Math.round(y*ts+OY)-24*Z;
   ctx.textAlign='center';ctx.font=`${Math.round(3.4*Z)}px "Press Start 2P",monospace`;
   const nt=dn(nm);ctx.fillStyle='#000';ctx.fillText(nt,px+Z/2,py+Z/2);ctx.fillStyle=isMod(nm)?'#ff6ec7':own?'#5fe05f':'#ffffff';ctx.fillText(nt,px,py);
   if(chat&&ct>0){const w=ctx.measureText(chat).width+Z*6,by=py-Z*8;ctx.globalAlpha=clamp(ct,0,1);ctx.fillStyle='#fff';ctx.fillRect(px-w/2,by-Z*4,w,Z*8);ctx.fillStyle='#2b1d14';ctx.fillText(chat,px,by);ctx.globalAlpha=1}
   ctx.textAlign='left'};
  for(const id in RP){const r=RP[id];if(r.first||!r.look)continue;
   if(r.look.gh){if(!(me&&isMod(me.username)))continue;ctx.globalAlpha=.4}
   drawChar(ctx,Math.round(r.x*ts+OX),Math.round(r.y*ts+OY),Z,r.look,r.f,r.w?Math.round(Math.sin(t*16)*1.5):0,r.pt||0,r.j|0,r.am||0,!!r.w,r);
   plate(r.x,r.y,r.name||'?',id===WS.owner,r.chat,r.chatT);ctx.globalAlpha=1}
  const walk=Math.abs(P.vx)>.8&&P.g;ctx.globalAlpha=GH?.45:1;
  drawChar(ctx,Math.round(P.x*ts+OX),Math.round(P.y*ts+OY),Z,look,P.f,walk?Math.round(Math.sin(t*16)*1.5):0,P.pt,P.g?0:P.dj?2:1,P.aim,Math.abs(P.vx)>.8,P);drawSignRead(ctx,ts,Z,OX,OY);
  plate(P.x,P.y,me?me.username:'Guest',!!me&&WS.owner===me.id,myChat,myChatT);ctx.globalAlpha=1}

 if(DK&&RNG>0){ctx.save();ctx.globalAlpha=clamp(RNG*1.4,0,.5);ctx.strokeStyle='#b58cff';ctx.lineWidth=Z;ctx.setLineDash([Z*3,Z*3]);ctx.strokeRect(Math.round((P.x-atkR())*ts+OX),Math.round((P.y-.5-atkR())*ts+OY),2*atkR()*ts,2*atkR()*ts);ctx.restore()}
 for(const p of PT){ctx.globalAlpha=clamp(p.l*2.5,0,1);ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x*ts+OX),Math.round(p.y*ts+OY),Z*2,Z*2)}ctx.globalAlpha=1;drawWeather(ctx,t,cw,ch);
 ctx.font=`${Math.round(4.5*Z)}px "Press Start 2P",monospace`;ctx.textBaseline='middle';
 for(const p of PO){const px=Math.round(p.x*ts+OX),py=Math.round(p.y*ts+OY);ctx.globalAlpha=clamp(2-p.t*1.8,0,1);
  ctx.fillStyle='#000';ctx.fillText(p.txt,px+Z,py+Z);ctx.fillStyle=p.g?'#4fd8ff':'#f3e6c4';ctx.fillText(p.txt,px,py);
  if(p.g)ctx.drawImage(GEM,px+ctx.measureText(p.txt).width+Z*2,py-Z*4,Z*8,Z*8);ctx.globalAlpha=1}
 // cave light
 if(DK){ctx.fillStyle=`rgba(8,12,44,${(1-dl)*.4})`;ctx.fillRect(0,0,cw,ch)}
 const dk=DK?clamp((P.y-AVG-4)/26,0,.78):0;   // gelap di kedalaman hanya di HUTAN
 if(dk>0){const cx=P.x*ts+OX,cy=(P.y-.5)*ts+OY,gr=ctx.createRadialGradient(cx,cy,ts*3,cx,cy,ts*11);gr.addColorStop(0,'rgba(6,3,12,0)');gr.addColorStop(1,`rgba(6,3,12,${dk})`);ctx.fillStyle=gr;ctx.fillRect(0,0,cw,ch)}
 if(LANT.length){ctx.globalCompositeOperation='lighter';for(const[lx,ly]of LANT){const cx=lx+ts/2,cy=ly+ts/2,g2=ctx.createRadialGradient(cx,cy,ts*.2,cx,cy,ts*4.5);g2.addColorStop(0,'rgba(255,200,100,.5)');g2.addColorStop(1,'rgba(255,200,100,0)');ctx.fillStyle=g2;ctx.fillRect(cx-ts*5,cy-ts*5,ts*10,ts*10)}ctx.globalCompositeOperation='source-over'}
 if(DK&&!FERR)try{forestDark(ctx,t,ts,cw,ch)}catch(e){FERR=1;console.warn(e)}
}


// ---------- HUTAN: hutan gelap abadi (visual saja, tidak mengubah data world) ----------
let FT=null,LM=null;
function forestTrees(){if(FT&&FT.n===name)return FT.L;const sd=strHash(name),L=[];
 for(let x=8;x<W-6;x+=7+((hash(x,4,sd)*6)|0)){if(Math.abs(x-(W>>1))<7)continue;L.push({x:x+.5,h:8+hash(x,8,sd)*6,w:5.5+hash(x,9,sd)*3.5,v:hash(x,2,sd)})}
 FT={n:name,L};return L}
function forestBack(c,t,hz,cw,ch,ts){
 // bulan redup + kabut
 const mxp=cw*.8,myp=hz-ch*.46,g=c.createRadialGradient(mxp,myp,0,mxp,myp,ts*7);g.addColorStop(0,'rgba(150,190,200,.22)');g.addColorStop(1,'rgba(150,190,200,0)');c.fillStyle=g;c.fillRect(mxp-ts*7,myp-ts*7,ts*14,ts*14);
 c.fillStyle='#8aa3a8';c.globalAlpha=.55;c.beginPath();c.arc(mxp,myp,ts*.9,0,7);c.fill();c.globalAlpha=1;
 // dua lapis siluet pinus, bergerak paralaks
 const u=Z*2;
 for(const[p,col,spc,hh]of[[.16,'#050d0b',5.5,13],[.34,'#08140f',4.1,9.5]]){
  const stp=spc*ts,base=Math.floor(cam.x*ts*p/stp)-1,n=Math.ceil(cw/stp)+3;c.fillStyle=col;
  for(let i=0;i<n;i++){const idx=base+i,px=Math.round(idx*stp-cam.x*ts*p+cw*.0),hv=.7+hash(idx,Math.round(p*100),3)*.6,H0=hh*hv*ts,tiers=6,th=H0/tiers;
   if(px<-stp||px>cw+stp)continue;
   c.fillRect(px-u,hz+ts*2-H0*.2,u*2,H0*.2);
   for(let k=0;k<tiers;k++){const w=Math.round((k+1.2)*ts*.34/u)*u;c.fillRect(px-w/2,Math.round(hz+ts*2-H0+k*th*.9),w,Math.ceil(th)+1)}}}
 // kabut tipis di dasar hutan
 const fg=c.createLinearGradient(0,hz-ts*5,0,hz+ts*2);fg.addColorStop(0,'rgba(40,80,70,0)');fg.addColorStop(1,'rgba(40,80,70,.28)');c.fillStyle=fg;c.fillRect(0,hz-ts*5,cw,ts*7)}
function treeSprite(T0){
 if(T0.cv)return T0.cv;
 const ts=16,gx=Math.floor(T0.x),u=2,tw=Math.round(ts*1.7),th=Math.round(T0.h*ts),cw0=T0.w*ts,Wc=Math.ceil(cw0*1.2+tw+u*8),top=Math.ceil(ts*3.2),Hc=top+th+Math.ceil(ts*.6);
 const cv2=document.createElement('canvas');cv2.width=Wc;cv2.height=Hc;const c=cv2.getContext('2d'),px=Wc>>1,py=top+th;
 c.fillStyle='#120b08';c.fillRect(px-tw/2,py-th,tw,th+2);c.fillStyle='#1c120d';c.fillRect(px-tw/2,py-th,Math.round(tw*.3),th+2);
 c.fillStyle='#0a0605';for(let k=0;k<5;k++)c.fillRect(px-tw/2+Math.round(hash(k,gx,5)*tw),py-th+Math.round(hash(k,gx,6)*th*.8),1,Math.round(ts*(1+hash(k,gx,7)*2)));
 c.fillStyle='#120b08';c.fillRect(px-tw/2-u*2,py-ts*.5,u*2,ts*.5+2);c.fillRect(px+tw/2,py-ts*.5,u*2,ts*.5+2);
 const cy0=py-th;
 for(const[ox,oy,rw,rh,col]of[[-.28,.9,.62,.55,'#06130c'],[.3,.9,.6,.5,'#071810'],[0,.3,.7,.62,'#09180f'],[-.2,-.5,.46,.42,'#0b1e13'],[.22,-.45,.42,.4,'#081509']]){
  const cx=px+ox*cw0,cyy=cy0+oy*ts,rx=rw*cw0/2,ry=rh*ts*3.2;c.fillStyle=col;
  for(let yy=-ry;yy<=ry;yy+=u){const f=Math.sqrt(Math.max(0,1-(yy/ry)*(yy/ry))),w=Math.round(rx*f*2/u)*u;if(w>0)c.fillRect(Math.round(cx-w/2),Math.round(cyy+yy),w,u)}}
 c.fillStyle='#14301f';for(let k=0;k<14;k++){const an=hash(k,gx,11)*6.283,r=hash(k,gx,12);c.fillRect(Math.round(px+Math.cos(an)*r*cw0*.42),Math.round(cy0+ts*.3+Math.sin(an)*r*ts*2.4),u,u)}
 T0.cv=cv2;T0.top=top;T0.th=th;return cv2}
function forestMid(c,ts,x0,x1){
 const k=ts/16;
 for(const T0 of forestTrees()){if(T0.x<x0-10||T0.x>x1+10)continue;
  const gy=SU[Math.floor(T0.x)];if(gy==null)continue;
  const sp=treeSprite(T0),w=Math.round(sp.width*k),h=Math.round(sp.height*k);
  c.drawImage(sp,Math.round(T0.x*ts+OX-w/2),Math.round(gy*ts+OY-(T0.top+T0.th)*k),w,h)}}
let FGLOW=null,VIG=null,FERR=0;
function forestDark(c,t,ts,cw,ch){
 // satu gradasi layar penuh (cahaya di sekitar pemain) + bayangan tajuk; tanpa lapisan offscreen agar ringan
 c.fillStyle='rgba(0,0,0,.3)';
 for(const T0 of forestTrees()){const gy=SU[Math.floor(T0.x)];if(gy==null)continue;const px=T0.x*ts+OX;if(px<-ts*12||px>cw+ts*12)continue;
  c.beginPath();c.ellipse(px,(gy-T0.h*.55)*ts+OY,T0.w*ts*.78,T0.h*ts*.62,0,0,7);c.fill()}
 if(!VIG){VIG=document.createElement('canvas');VIG.width=VIG.height=128;const vg=VIG.getContext('2d'),gr=vg.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'rgba(2,4,9,.1)');gr.addColorStop(.5,'rgba(2,4,9,.5)');gr.addColorStop(1,'rgba(2,4,9,.84)');vg.fillStyle=gr;vg.fillRect(0,0,128,128)}
 const x=Math.round(P.x*ts+OX),y=Math.round((P.y-.6)*ts+OY),r=Math.round(ts*(10+Math.sin(t*2.1)*.15));
 c.imageSmoothingEnabled=true;c.drawImage(VIG,x-r,y-r,r*2,r*2);c.imageSmoothingEnabled=false;
 c.fillStyle='rgba(2,4,9,.84)';c.fillRect(0,0,cw,Math.max(0,y-r));c.fillRect(0,y+r,cw,Math.max(0,ch-y-r));c.fillRect(0,Math.max(0,y-r),Math.max(0,x-r),Math.min(ch,2*r+Math.min(0,y-r)));c.fillRect(x+r,Math.max(0,y-r),Math.max(0,cw-x-r),Math.min(ch,2*r+Math.min(0,y-r)));
 // cahaya lentera dan monster terbang
 c.save();c.globalCompositeOperation='lighter';
 for(const[lx,ly]of LANT){const g2=c.createRadialGradient(lx+ts/2,ly+ts/2,ts*.2,lx+ts/2,ly+ts/2,ts*5);g2.addColorStop(0,'rgba(150,100,40,.45)');g2.addColorStop(1,'rgba(150,100,40,0)');c.fillStyle=g2;c.fillRect(lx-ts*5,ly-ts*5,ts*11,ts*11)}
 c.restore();
 // kunang-kunang: sprite cahaya dibuat sekali
 if(!FGLOW){FGLOW=[['170,255,150'],['190,150,255']].map(([col])=>{const k=document.createElement('canvas');k.width=k.height=32;const g=k.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,`rgba(${col},.6)`);r.addColorStop(1,`rgba(${col},0)`);g.fillStyle=r;g.fillRect(0,0,32,32);g.fillStyle=`rgb(${col})`;g.fillRect(15,15,2,2);return k})}
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0,NF=Math.round(22*W/W_NORM);i<NF;i++){const wx=hash(i,1,41)*W+Math.sin(t*.45+i*1.7)*1.6,gy=SU[Math.max(0,Math.min(W-1,Math.floor(wx)))];if(gy==null)continue;
  const wy=gy-1-hash(i,2,41)*7+Math.sin(t*.8+i*2.3)*.6,px=wx*ts+OX,py=wy*ts+OY;if(px<-20||px>cw+20||py<-20||py>ch+20)continue;
  c.globalAlpha=.35+.65*Math.max(0,Math.sin(t*1.6+i*3.1));const r=ts*.7;c.drawImage(FGLOW[i%3?0:1],px-r/2,py-r/2,r,r)}
 c.restore()}

// ---------- online: world label, room, chat ----------
const CL=$('#clog'),CI=$('#chatIn');let myChat='',myChatT=0,lastSay=0,lx=0,ly=0,st=0;
function updWorldLabel(){$('#wname').textContent=isForest(name)&&FOREST?'HUTAN '+FOREST.no+' | '+(FOREST.guild?'Guild '+FOREST.guild:'Solo'):name+(WS.locked?' | '+WS.ownerName:'')}
function joinRoom(){
 for(const k in RP)delete RP[k];
 Net.join(name,{id:me.id,name:me.username,look},{
  presence(stt){const seen={};
   for(const id in stt){if(id===me.id)continue;const ms=stt[id],m=ms[ms.length-1];seen[id]=1;
    let r=RP[id];if(!r){r=RP[id]={x:SPAWN.x,y:SPAWN.y,tx:SPAWN.x,ty:SPAWN.y,f:1,w:0,a:0,first:true};sysMsg(m.name+' joined')}
    r.name=m.name;r.look=m.look}
   for(const id in RP)if(!seen[id]){sysMsg((RP[id].name||'Player')+' left');if(TR&&TR.id===id)trCancel((RP[id].name||'Player')+' left the world',false);delete RP[id]}},
  vend(p){onVend(p)},
  spin(p){onSpin(p)},
  pop(p){onPop(p)},
  pos(p){if(Array.isArray(p.e))p.e.forEach(e=>applyEdit(p.id,e[0],e[1],e[2]));if(Array.isArray(p.d))p.d.forEach(applyDrop);if(Array.isArray(p.c))p.c.slice(0,20).forEach(e=>applyCont(p.id,e));const r=RP[p.id];if(!r||typeof p.x!=='number')return;r.xp=typeof p.xp==='number'?p.xp|0:-1;r.tx=p.x;r.ty=p.y;r.f=p.f>0?1:-1;if((p.j|0)===2&&r.j!==2)djRemote(r);r.w=p.w;r.a=p.a;r.j=p.j|0;r.am=clamp(+p.am||0,-1.3,1.3);r.ad=clamp(+p.ad||2,0,12);r.sc=p.sc|0;if(p.a&&!(r.pt>0)){r.pt=wdur(r.look);remotePunchFx(r);{const mk=Math.min(2,Math.max(0,p.mk|0));r.mt={k:mk,t0:NOW(),d:MDEF[mk],dy:0}}}if(r.mt&&p.mh){r.mt.has=1;r.mt.d=clamp(+p.md||r.mt.d||1.5,.5,6);r.mt.dy=clamp(+p.my||0,-4,4)}if(p.lk&&typeof p.lk==='object')r.look=pubLook(p.lk);if(r.first){r.x=p.x;r.y=p.y;r.first=false}if(Array.isArray(p.fx))p.fx.slice(0,12).forEach(e=>remoteFx(r,e))},
  edit(p){applyEdit(p.u,p.x,p.y,p.v)},
  chat(p){if(typeof p.t!=='string'||ign().has(String(p.name).toLowerCase()))return;const t=p.t.slice(0,120);addLog(String(p.name).slice(0,16),t);const r=RP[p.id];if(r){r.chat=t;r.chatT=4}},
  cmd(p){onCmd(p)},
  trade(p){onTrade(p)},
  lock(p){WS=p.owner?{owner:p.owner,ownerName:String(p.ownerName||'').slice(0,16),locked:true,access:norm(p.access).slice(0,60),banned:norm(p.banned).slice(0,60)}:{owner:null,ownerName:'',locked:false,access:[],banned:[]};updWorldLabel()}
 });
}
function pubLook(L){const o={};if(!L||typeof L!=='object')return o;for(const k in L){const v=L[k];
  if(typeof v==='number'&&isFinite(v)||typeof v==='boolean')o[k]=v;else if(typeof v==='string'&&v.length<24)o[k]=v;
  else if(k==='e'&&v&&typeof v==='object'){o.e={};for(const s in v)if(typeof v[s]==='number'&&String(s).length<12)o.e[s]=v[s]}}return o}
let lkT=0;
function netTick(dt){
 myChatT-=dt;
 if(me){const now=performance.now(),mv=Math.abs(P.x-lx)+Math.abs(P.y-ly)>.01||P.pt>0;
  if(now-st>((mv||EQ.length||DQ.length||CQ.length||FXQ.length)?150:900)){st=now;lx=P.x;ly=P.y;const pl={id:me.id,x:+P.x.toFixed(2),y:+P.y.toFixed(2),f:P.f,w:Math.abs(P.vx)>.8&&P.g?1:0,a:P.pt>0?1:0,mk:P.mt?P.mt.k:0,j:P.g?0:P.dj?2:1,am:+(P.aim||0).toFixed(2),ad:+(P.aimD||2).toFixed(1),sc:P.sc|0};if(FXQ.length)pl.fx=FXQ.splice(0,12);if(P.mt){pl.md=+(P.mt.d||0).toFixed(2);pl.my=+(P.mt.dy||0).toFixed(2);pl.mh=P.mt.has?1:0}if(now-lkT>2500){lkT=now;pl.lk=pubLook(look)}if(FACE.idx>=0&&FACE.until>NOW())pl.xp=FACE.idx;if(EQ.length)pl.e=EQ.splice(0,60);if(DQ.length)pl.d=DQ.splice(0,40);if(CQ.length)pl.c=CQ.splice(0,20).map(k=>{const c=CT[k];return[k,c?c.it:null,c?c.tx||'':'',c?c.vp|0:0,c?c.ve|0:0,c?c.vd|0:0,c&&c.vc===41?41:40]});Net.send('pos',pl)}}
 for(const id in RP){const r=RP[id],a=1-Math.exp(-dt*14);r.x+=(r.tx-r.x)*a;r.y+=(r.ty-r.y)*a;if(r.chatT>0)r.chatT-=dt;if(r.pt>0)r.pt-=dt;updRemFx(r,dt)}
 for(let i=RFXH.length-1;i>=0;i--){RFXH[i].t+=dt;if(RFXH[i].t>.42)RFXH.splice(i,1)}
}

// ---------- style editor ----------
const ROWS=[['Hair','h',HAIR,2],['Shirt','s',SHIRT,3],['Pants','p',PANTS,3],['Shoes','o',SHOES,3],['Skin','k',SKINN,-1]];
function drawPrev(){const c=$('#stPrev'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#a6d2f6';g.fillRect(0,0,c.width,c.height);g.fillStyle='#68b03e';g.fillRect(0,c.height-20,c.width,20);drawChar(g,c.width/2,c.height-20,7.7,look,1,0,0)}
function buildStyle(){const b=$('#stRows');b.innerHTML='';
 ROWS.forEach(([t,k,arr,ni])=>{const n=arr.length,r=document.createElement('div');r.className='strow';
  r.innerHTML=`<span>${t}</span><button class="btn">&lt;</button><em></em><button class="btn">&gt;</button>`;
  const[,pv,em,nx]=r.children,u=()=>{const it=arr[look[k]];em.textContent=(look[k]+1)+'/'+n+' '+(ni<0?it:it[ni]);drawPrev()};
  pv.onclick=()=>{look[k]=(look[k]+n-1)%n;u()};nx.onclick=()=>{look[k]=(look[k]+1)%n;u()};u();b.append(r)});
 $('#stOut').hidden=!me}
$('#bY').onclick=()=>{buildStyle();modal('#mY')};
$('#stDone').onclick=()=>{closeModals();saveAll();if(me)Net.track({look:lookPub()})};
$('#stOut').onclick=async()=>{await saveAll();await Net.signOut();location.reload()};

// ---------- roulette ----------
const REDS=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
$('#bG').onclick=()=>{updXp();$('#gSnd').textContent='Sound: '+(mute?'OFF':'ON');modal('#mG')};
$('#gSnd').onclick=()=>{$('#bM').click();$('#gSnd').textContent='Sound: '+(mute?'OFF':'ON')};
$('#gHud').onclick=()=>{closeModals();hudMode(true)};
const ease=x=>1-Math.pow(1-x,3);

// ---------- Roulette Wheel ala Growtopia: dipukul = putar, semua pemain di world melihat putaran & hasilnya ----------
const WH={};   // k -> {ang,spin:{t0,dur,a0,a1,n},n,by,tEnd,w}
const rouCol=n=>n===0?'#2f8f3a':REDS.has(n)?'#c0392b':'#22201e',rouTxt=n=>n===0?'ZERO':(REDS.has(n)?'RED':'BLACK')+', '+(n%2?'ODD':'EVEN');
const rndInt=m=>{try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%m}catch(e){return Math.floor(Math.random()*m)}};
function startSpin(x,y,n,by){
 const k=x*H+y;if(M[k]!==48)return;const w=WH[k]||(WH[k]={ang:0,spin:null,n:-1,by:'',tEnd:0,w:name});if(w.spin)return;
 const al=Math.PI*2/37,target=-(ORDER.indexOf(n)+.5)*al,diff=((target-w.ang)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),now=performance.now()/1000,dur=4.2;
 w.spin={t0:now,dur,a0:w.ang,a1:w.ang+diff+Math.PI*2*6,n};w.n=-1;w.by=by;w.w=name;
 const d=Math.hypot(x-P.x,y-P.y);if(d<18){let c=0;const tk=setInterval(()=>{c++;if(c>26||!WH[k]||!WH[k].spin){clearInterval(tk);return}snd(520-c*7,.04,'square',Math.max(.005,.03*(1-d/18)),0)},dur*1000/26)}
 setTimeout(()=>{const q=WH[k];if(!q||!q.spin)return;q.ang=q.spin.a1%(Math.PI*2);q.spin=null;q.n=n;q.tEnd=performance.now()/1000+14;
  if(q.w===name){sysMsg('[WHEEL] '+by+' spun the roulette wheel and got '+n+' ('+rouTxt(n)+')!');if(d<18)snd(n===0?880:440,.25,'triangle',.06,n===0?1320:600)}},dur*1000)}
function spinWheel(tx,ty){const k=tx*H+ty,w=WH[k];
 if(!wheelReady(tx,ty))return;
 const n=rndInt(37),by=me?me.username:'You';if(w)w.cool=performance.now()/1000+5.5;else WH[k]={ang:0,spin:null,n:-1,by:'',tEnd:0,w:name,cool:performance.now()/1000+5.5};
 startSpin(tx,ty,n,by);if(me)Net.send('spin',{x:tx,y:ty,n,by})}
const wneed=()=>owns(43)?5:7,wheelReady=(x,y)=>{const w=WH[x*H+y];return !w||(!w.spin&&performance.now()/1000>=(w.cool||0))};
function onSpin(p){if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y)||!Number.isInteger(p.n)||p.n<0||p.n>36||p.x<0||p.x>=W||p.y<0||p.y>=H)return;startSpin(p.x,p.y,p.n,String(p.by||'?').slice(0,20))}
function drawRoulette(c,px,py,ts,x,y){
 const k=x*H+y,w=WH[k],now=performance.now()/1000;let ang=w?w.ang:0,ball=null,badge=null,sp=w&&w.spin;
 if(sp){const q=Math.min(1,(now-sp.t0)/sp.dur);ang=sp.a0+(sp.a1-sp.a0)*ease(q);ball=-(1-ease(q))*Math.PI*10}
 else if(w&&w.n>=0&&now<w.tEnd){ball=0;badge=w.n}
 else if(w&&w.n>=0)ball=0;
 const cx=px+ts/2,cy=py+ts/2,R=ts*.47,al=Math.PI*2/37;
 c.save();c.translate(cx,cy);
 c.beginPath();c.arc(0,0,R+ts*.04,0,7);c.fillStyle='#3a2411';c.fill();
 c.rotate(ang);
 ORDER.forEach((n,i)=>{c.beginPath();c.moveTo(0,0);c.arc(0,0,R,-Math.PI/2+i*al,-Math.PI/2+(i+1)*al);c.closePath();c.fillStyle=rouCol(n);c.fill()});
 c.beginPath();c.arc(0,0,R*.62,0,7);c.fillStyle='#5a3a1e';c.fill();c.lineWidth=Math.max(1,ts*.03);c.strokeStyle='#e0b968';c.stroke();
 c.beginPath();c.arc(0,0,R*.2,0,7);c.fillStyle='#e8c46a';c.fill();
 c.restore();
 c.beginPath();c.arc(cx,cy,R+ts*.03,0,7);c.lineWidth=Math.max(1,ts*.05);c.strokeStyle='#e0b968';c.stroke();
 c.fillStyle='#fff';c.beginPath();c.moveTo(cx-ts*.07,py+ts*.01);c.lineTo(cx+ts*.07,py+ts*.01);c.lineTo(cx,py+ts*.16);c.closePath();c.fill();
 if(ball!==null){const a=-Math.PI/2+ball,rr=R*.9;c.fillStyle='#fff';c.beginPath();c.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,Math.max(1.5,ts*.045),0,7);c.fill()}
 if(badge!==null){const al2=Math.min(1,(w.tEnd-now)/2),by=py-ts*.35,bw=ts*.9,bh=ts*.42;c.save();c.globalAlpha=Math.max(0,al2);c.fillStyle='#000';c.fillRect(cx-bw/2-2,by-bh/2-2,bw+4,bh+4);c.fillStyle=rouCol(badge);c.fillRect(cx-bw/2,by-bh/2,bw,bh);
  c.fillStyle='#fff';c.font=Math.round(ts*.3)+'px "Press Start 2P",monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(String(badge),cx,by+1);c.restore()}}
const isDev=n=>String(n||'').toLowerCase()==='diaszt';
function addLog(who,txt,sys){const d=document.createElement('div');if(sys)d.className='sys';else{const b=document.createElement('b');b.textContent=dn(who)+': ';if(isMod(who))b.style.color='#ff6ec7';d.append(b)}
 d.append(document.createTextNode(txt));const bot=CL.scrollHeight-CL.scrollTop-CL.clientHeight<28;CL.append(d);while(CL.children.length>300)CL.firstChild.remove();if(bot)CL.scrollTop=CL.scrollHeight}
const sysMsg=t=>addLog('',t,1);
function openChat(){if(!me){toast('Log in to chat with other players');return}for(const k in K)K[k]=0;if(cp.classList.contains('min'))chatSet(150);CI.focus()}
CI.addEventListener('keydown',e=>{
 if(e.key==='Enter'){const t=CI.value.trim().slice(0,120);CI.value='';CI.blur();if(!t)return;
  if(!me){toast('Log in to chat with other players');return}
  if(t[0]==='/'){runCmd(t);return}
  if(performance.now()-lastSay>800){lastSay=performance.now();addLog(me.username,t);myChat=t;myChatT=4;Net.send('chat',{id:me.id,name:me.username,t})}}
 else if(e.key==='Escape'){CI.value='';CI.blur()}});
const cg=$('#cgrip'),cp=$('#chat'),cpn=$('#cpanel');let cr=null;
function chatSet(total){total=clamp(total,0,innerHeight*.6);const mn=total<70;cp.classList.toggle('min',mn);if(!mn)CL.style.height=Math.max(36,total-62)+'px';saveSet()}
cg.addEventListener('pointerdown',e=>{cr={y:e.clientY,h:cp.classList.contains('min')?0:cpn.offsetHeight,moved:false};cg.setPointerCapture(e.pointerId);e.preventDefault()});
cg.addEventListener('pointermove',e=>{if(!cr)return;const dy=e.clientY-cr.y;if(Math.abs(dy)>4)cr.moved=true;chatSet(cr.h+dy)});
['pointerup','pointercancel'].forEach(ev=>cg.addEventListener(ev,()=>{if(cr&&!cr.moved)chatSet(cp.classList.contains('min')?150:0);cr=null}));

// ---------- punch + owner/dev commands ----------
let pcd=0;
function punch(){
 if(!playing||pcd>0||anyModal()||hudEdit)return;swing();P.aim=0;
 const tx=Math.floor(P.x+P.f*(PW+.45)),ty=Math.floor(P.y-.5),o=sel,tg=npcPick();if(tg)attackNpc(tg);else if(mountOn()){if(get(tx,ty)>0)mountBlk(tx,ty)}else{const had=get(tx,ty)>0;sel=0;act(tx,ty);sel=o;if(had)wHit(tx+.5,ty+.5,tx+.5,ty+1)}
 if(me)for(const id in RP){const r=RP[id];if(!r.look||r.first)continue;const dx=(r.x-P.x)*P.f;const mn=mountOn();if(dx>0&&dx<(mn?2.9:1.5)&&Math.abs(r.y-P.y)<1){if(mn){if(P.mt){P.mt.pl=id;mountAim(P.mt,r.x,r.y-.5)}}else{Net.send('cmd',{k:'knock',to:id,from:me.id,fn:me.username,d:P.f});burst(r.x,r.y-.5,'#ffffff',8);wHit(r.x,r.y-.5,r.x,r.y)}break}}}
$('#tW').addEventListener('pointerdown',e=>{if(hudEdit)return;e.preventDefault();e.stopPropagation();caelSwitch()});
$('#bP').onclick=punch;$('#tP').addEventListener('pointerdown',e=>{if(hudEdit)return;e.preventDefault();punch()});
// ---------- /clearworld: hapus semua block + cave + drop, KECUALI lock (Gold/Diamond), bedrock, dan pintu spawn ----------
// ---------- Move WDoor: pindahkan White Door (titik spawn) beserta bedrock di bawahnya ke petak yang diketuk ----------
function moveDoor(tx,ty){
 if(!M||!(inv[47]>0))return;
 if(get(tx,ty)!==0||tx<1||tx>=W-1||ty<1||ty>=H-3){toast('Tap an empty spot (needs 1 block of room below)');return}
 const below=get(tx,ty+1);if(below===40||below===41){toast('Cannot put the door on a lock');return}
 if(overlap(tx,ty+1)){toast('Step aside first');return}
 let ox=-1,oy=-1;for(let x=0;x<W&&ox<0;x++)for(let y=0;y<H;y++)if(M[x*H+y]===10){ox=x;oy=y;break}
 if(ox===tx&&oy===ty){toast('The White Door is already here');return}
 const clr=(x,y)=>{const k=x*H+y;set(x,y,0);delete SAP[k];delete DMG[k];delete CT[k];edit(x,y,0);if(y<=SU[x]){BG[k]=2;edit(x,y,-1)}else BG[k]=1};   // di atas tanah = langit kosong, di bawah tanah = gua galian
 if(ox>=0){clr(ox,oy);if(oy+1<H-2&&get(ox,oy+1)===4)clr(ox,oy+1)}
 const kb=tx*H+ty+1;set(tx,ty+1,4);delete SAP[kb];delete DMG[kb];delete CT[kb];edit(tx,ty+1,4);
 set(tx,ty,10);edit(tx,ty,10);SPAWN={x:tx+.5,y:ty+1-.001};
 if(--inv[47]<=0)delete inv[47];sel=0;refreshHotbar();saveAll();   // sekali pakai: Move WDoor habis
 burst(tx+.5,ty+.5,'#f4f4fc',14);snd(420,.12,'triangle',.05,760);toast('White Door moved. Move WDoor used up')}
function wipeWorld(){let n=0;
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){const k=x*H+y,id=M[k];if(!id||id===4||id===40||id===41||id===10)continue;M[k]=0;n++}
 BG=new Uint8Array(W*H).fill(2);SAP={};DMG={};CT={};DR.length=0;DQ.length=0;CQ.length=0;return n}
function clearWorldCmd(arg){
 if(!me||!isMod(me.username)){toast('Only moderators or developers can use /clearworld');return}
 if(!M||noSave||!canEdit()){toast('You cannot edit '+name+' right now');return}
 if(arg!=='confirm'){toast('This deletes ALL blocks and drops (locks are kept). Type /clearworld confirm');return}
 const n=wipeWorld();dirty=true;ldirty=true;saveLocal(true);
 Net.send('cmd',{k:'clearworld',to:'*',from:me.id,fn:me.username});
 sysMsg('World cleared: '+n+' blocks removed. Locks kept.');toast('World cleared')}
function runCmd(t){
 const[a,...r]=t.slice(1).trim().split(/\s+/),cmd=a.toLowerCase(),who=(r[0]||'').replace(/^@/,'').toLowerCase();
 if(cmd==='player'||cmd==='players'){listPlayers();return}
 if(cmd==='clearworld'){clearWorldCmd((r[0]||'').toLowerCase());return}
 if(cmd==='give'){giveCmd(r);return}
 if(cmd==='gems'||cmd==='warp'){if(!isMod(me.username)){toast('Only moderators can use /'+cmd);return}if(cmd==='gems')giveGems(r[0]);else warpTo(who);return}
 if(EMOS[cmd]){emote(cmd);return}
 if(chatCmd(cmd,r))return;
 {const xi=XNAMES.findIndex(a=>a.includes(cmd));if(xi>=0){setFace(xi);return}
  if(cmd==='normal'||cmd==='reset'||cmd==='wajah'){setFace(-1);return}
  if(cmd==='ekspresi'||cmd==='emote'){toast('Ekspresi: /biasa /senyum /tawa /senang /marah /murka /nangis /sedih /haru /panik /khawatir /kecewa /kaget /ngantuk /serius /bingung, /normal. Emote: /dance /wave /sleep /love /laugh. Fish: /sellfish');return}}
 if(cmd==='punch'){punchCmd(r[0]);return}
 if(cmd==='ghost'){ghostCmd();return}
 if(cmd==='weather'||cmd==='cuaca'){weatherCmd(r[0]);return}
 if(cmd==='event'){const e=evNow();sysMsg(e.n?'Event today: '+e.n+' ('+e.xp+'x XP, '+e.gem+'x gems)':'No event today. Events: Tue/Fri Gem, Wed Double XP, Sat/Sun weekend events');return}
 if(cmd==='msg'||cmd==='pm'||cmd==='w'){dmCmd(r);return}
 if(cmd==='r'||cmd==='reply'){dmCmd([lastDm||'',...r]);return}
 if(cmd==='sb'){sbCmd(r.join(' '));return}
 if(cmd==='ach'||cmd==='achievements'){openAch();return}
 if(cmd==='level'||cmd==='lvl'){const l=myLvl();sysMsg('Level '+l+' | XP '+(look.ex|0)+(l<125?' / '+xpFor(l+1):' (max)'));return}
 if(cmd==='help'||cmd==='?'){['/msg name text  (private message, any world)','/r text  (reply to last PM)','/sb text  (Super Broadcast to all worlds, 50 gems)','/level  /player  /ekspresi  /event','/punch name  (punch effect, unlocked by level)','Weather: buy a Weather Machine in the Store (mods: /weather name)','Owner: /pull name, /kick name','Mods: /ghost'].forEach(sysMsg);return}
 if(cmd!=='pull'&&cmd!=='kick'){toast('Commands: /help, /msg, /r, /sb, /level, /player, /pull name, /kick name, /ekspresi'+(isMod(me.username)?', /give name id amount, /gems amount, /warp name, /clearworld':''));return}
 if(!(WS.locked&&WS.owner===me.id)&&!isMod(me.username)){toast('Only the world owner or a moderator can use /'+cmd);return}
 if(!who){toast('Usage: /'+cmd+' name');return}
 const id=Object.keys(RP).find(k=>(RP[k].name||'').toLowerCase()===who);
 if(!id){toast('That player is not in this world');return}
 if(prot(RP[id].name)){toast('You cannot target staff');return}
 Net.send('cmd',{k:cmd,to:id,from:me.id,fn:me.username,x:+P.x.toFixed(2),y:+P.y.toFixed(2)});sysMsg('/'+cmd+' '+RP[id].name)}
async function onCmd(p){
 if(me&&p.k==='clearworld'&&p.to==='*'){const sd=RP[p.from];if(sd&&isMod(sd.name)&&M){wipeWorld();toast('World cleared by '+p.fn)}return}
 if(me&&p.k==='weather'&&p.to==='*'){const sd=RP[p.from];if(sd&&WXS[p.w]&&isMod(sd.name))setWx(p.w,false);return}
 if(!me||p.to!==me.id)return;
 if(p.k==='knock'){const sd=RP[p.from];if(!sd||(p.d!==1&&p.d!==-1)||Math.abs(sd.x-P.x)>3||Math.abs(sd.y-P.y)>3||performance.now()-(onCmd.kt||0)<250)return;onCmd.kt=performance.now();P.vx=p.d*11;P.vy=-6;P.g=false;P.co=0;burst(P.x,P.y-.5,'#ffffff',6);snd(180,.1,'square',.05,90);return}
 const sd=RP[p.from],staff=!!sd&&isMod(sd.name);
 let ok=staff||(WS.locked&&p.from===WS.owner);
 if(!ok&&Net.worldMeta){try{const r=await Net.worldMeta(name);if(r&&r.locked&&r.owner===p.from){WS={owner:r.owner,ownerName:r.owner_name||'',locked:true,access:norm(r.access),banned:norm(r.banned)};ok=true}}catch(e){}}
 if(!ok)return;
 if((isDev(me.username)&&!(sd&&isDev(sd.name)))||(isMod(me.username)&&!staff))return;
 if(p.k==='pull'&&typeof p.x==='number'&&typeof p.y==='number'){P.x=clamp(p.x,1.5,W-1.5);P.y=clamp(p.y,2,H-3);P.vx=P.vy=0;cam.x=P.x;cam.y=P.y-.5;toast('Pulled by '+p.fn)}
 else if(p.k==='give'){if(staff){const id=+p.id,n=Math.trunc(+p.n);if(DEF[id]&&id!==42&&n&&Math.abs(n)<=99999)applyGive(id,n,p.fn)}}
 else if(p.k==='kick')die('Kicked by '+p.fn);
 else if(p.k==='ban'){toast('Banned from this world by '+p.fn);enterWorld('START')}}

// ---------- pixel icons ----------
const ICO={
 quit:['######..','#....#..','#..#.#..','#....#..','#....#..','#....#..','######..','........'],
 punch:['..####..','.######.','########','########','########','.######.','.######.','..####..'],
 shop:['..####..','..#..#..','.######.','########','########','########','########','.######.'],
 style:['.##..##.','########','########','#.####.#','..####..','..####..','..####..','........'],
 friends:['..####..','..####..','..####..','...##...','.######.','########','########','########'],
 dice:['########','#......#','#.#..#.#','#......#','#..##..#','#......#','#.#..#.#','########'],
 hud:['###..###','#.#..#.#','###..###','........','###..###','#.#..#.#','###..###','........'],
 sound:['....#...','...##.#.','####.#.#','####.#.#','####.#.#','...##.#.','....#...','........']};
function icon8(rows){const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');g.fillStyle='#f3e6c4';rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='#')g.fillRect(x,y,1,1)}));return c}
function buildIcons(){document.querySelectorAll('[data-ico]').forEach(b=>b.prepend(icon8(ICO[b.dataset.ico])))}

// ---------- backpack: drag the hotbar upward ----------
let dy0=null,py0=null;
function openPack(v){if(hudEdit&&v)return;packOpen=v;$('#pack').classList.toggle('open',v);if(v)refreshHotbar()}
$('#dock').addEventListener('pointerdown',e=>{dy0=e.clientY});
$('#phead').addEventListener('pointerdown',e=>{py0=e.clientY});
addEventListener('pointermove',e=>{if(dy0!==null&&dy0-e.clientY>30){dy0=null;openPack(true)}if(py0!==null&&e.clientY-py0>30){py0=null;openPack(false)}});
['pointerup','pointercancel'].forEach(ev=>addEventListener(ev,()=>{dy0=null;py0=null}));
$('#grab').onclick=()=>openPack(!packOpen);$('#pclose').onclick=()=>openPack(false);

// ---------- friends ----------
let lobby={},lobbyAll=[];
function lobbyInit(){if(!me||!Net.on)return;Net.lobby({id:me.id,name:me.username,world:inWorld?name:null},st=>{lobby={};lobbyAll=[];for(const id in st){const m=st[id][0];if(m&&m.name){lobby[m.name.toLowerCase()]=m.world||null;lobbyAll.push({name:m.name,world:m.world||null,id:m.id})}}},{dm:onDm,sb:onSb})}
async function addFriend(u){try{toast(await Net.addFriend(u));renderFriends()}catch(e){toast(e.message)}}
async function respond(u,a){try{await Net.respondFriend(u,a);renderFriends()}catch(e){toast(e.message)}}
async function renderFriends(){
 const box=$('#fl');box.textContent='';
 if(!me){box.textContent='Log in to add friends.';return}
 let list=[];try{list=await Net.friends()}catch(e){box.textContent=e.message;return}
 const sec=t=>{const h=document.createElement('h3');h.textContent=t;box.append(h)};
 const row=(nm,sub,btns)=>{const r=document.createElement('div');r.className='frow';const a=document.createElement('span');a.textContent=dn(nm);if(isMod(nm))a.style.color='#ff6ec7';
  const e=document.createElement('em');e.textContent=sub;r.append(a,e);btns.forEach(([t,fn])=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=fn;r.append(b)});box.append(r)};
 const by=k=>list.filter(x=>x.status===k);
 if(by('incoming').length){sec('Requests');by('incoming').forEach(x=>row(x.username,'wants to be friends',[['Accept',()=>respond(x.username,'accept')],['Decline',()=>respond(x.username,'remove')]]))}
 sec('Friends');if(!by('friend').length)box.append(document.createTextNode('No friends yet.'));
 by('friend').forEach(x=>{const w=lobby[x.username.toLowerCase()];row(x.username,w===undefined?'offline':w?'in '+w:'at home',[...(w?[['Join',()=>enterWorld(w)]]:[]),['Remove',()=>respond(x.username,'remove')]])});
 if(by('outgoing').length){sec('Sent');by('outgoing').forEach(x=>row(x.username,'waiting',[['Cancel',()=>respond(x.username,'remove')]]))}
 const nb=Object.values(RP).filter(r=>r.name);if(inWorld&&nb.length){sec('In this world');nb.forEach(r=>row(r.name,'nearby',[['Add',()=>addFriend(r.name)]]))}}
$('#bF').onclick=()=>{modal('#mF');renderFriends()};$('#hF').onclick=()=>{modal('#mF');renderFriends()};
$('#fAdd').onclick=()=>{const u=$('#fi').value.trim();if(u){addFriend(u);$('#fi').value=''}};
$('#fi').addEventListener('keydown',e=>{if(e.key==='Enter')$('#fAdd').click()});

// ---------- guild: 1 guild = 1 HUTAN bersama, tanpa guild = HUTAN solo ----------
async function guildAfter(){if(inWorld&&isForest(name))await enterWorld('HUTAN')}   // pindah ke HUTAN yang baru setelah masuk/keluar guild
async function guildCreate(n){if(!n)return;try{await Net.createGuild(n);toast('Guild created! Share the invite code with your team');await guildAfter()}catch(e){toast(e.message)}renderGuild()}
async function guildJoin(c){if(!c)return;try{const g=await Net.joinGuild(c.toUpperCase());toast('Joined guild '+(g&&g.name||''));await guildAfter()}catch(e){toast(e.message)}renderGuild()}
async function guildLeave(){try{await Net.leaveGuild();toast('You left the guild. HUTAN is solo again');await guildAfter()}catch(e){toast(e.message)}renderGuild()}
async function guildKick(u){try{await Net.kickGuild(u);toast(u+' was removed')}catch(e){toast(e.message)}renderGuild()}
async function renderGuild(){
 const box=$('#gdl');box.textContent='';
 const sec=t=>{const h=document.createElement('h3');h.textContent=t;box.append(h)},txt=t=>{const p=document.createElement('p');p.textContent=t;box.append(p)};
 if(!me||!Net.on||!Net.myGuild){txt('Log in to create or join a guild. Without a guild you grind HUTAN solo.');return}
 let g=null;try{g=await Net.myGuild()}catch(e){txt(e.message+'. Run supabase/update_v14.sql first.');return}
 GUILD=g;
 if(!g){
  sec('No guild');txt('You are grinding HUTAN solo. Make a guild, or join one with an invite code, to share one HUTAN with your team.');
  const mk=(ph,btn,fn)=>{const r=document.createElement('div');r.className='row';const i=document.createElement('input');i.maxLength=16;i.placeholder=ph;i.autocomplete='off';i.spellcheck=false;i.autocapitalize='off';
   const b=document.createElement('button');b.className='btn go';b.textContent=btn;b.onclick=()=>fn(i.value.trim());i.addEventListener('keydown',e=>{if(e.key==='Enter')b.click()});r.append(i,b);box.append(r)};
  mk('Guild name','Create',guildCreate);mk('Invite code','Join',guildJoin);return}
 sec('Guild: '+g.name);txt('Invite code: '+g.code+'   |   Shared HUTAN '+g.forest_no);
 sec('Members ('+(g.members||[]).length+')');
 (g.members||[]).forEach(m=>{const r=document.createElement('div');r.className='frow';const a=document.createElement('span');a.textContent=dn(m.username);if(isMod(m.username))a.style.color='#ff6ec7';
  const w=lobby[String(m.username).toLowerCase()],e=document.createElement('em');e.textContent=(m.owner?'leader | ':'')+(w===undefined?'offline':w?'in '+w:'at home');r.append(a,e);
  if(g.owner&&!m.owner){const b=document.createElement('button');b.className='btn';b.textContent='Kick';b.onclick=()=>{if(b.dataset.s){guildKick(m.username)}else{b.dataset.s=1;b.textContent='Sure?'}};r.append(b)}
  box.append(r)});
 const r=document.createElement('div');r.className='row';
 const go=document.createElement('button');go.className='btn go';go.textContent='Enter HUTAN';go.onclick=()=>enterWorld('HUTAN');
 const lv=document.createElement('button');lv.className='btn';lv.textContent='Leave guild';lv.onclick=()=>{if(lv.dataset.s){guildLeave()}else{lv.dataset.s=1;lv.textContent='Sure? Tap again'}};
 r.append(go,lv);box.append(r)}
for(const b of['#bGd','#hGd']){const e=$(b);if(e)e.onclick=()=>{modal('#mGd');renderGuild()}}   // aman bila index.html lama (tanpa tombol guild)

// ---------- home screen: enter world, history, top worlds ----------
let inWorld=false;
const HK=()=>'pr1h:'+(me?me.id:'guest');
const history=()=>{try{return JSON.parse(localStorage.getItem(HK()))||[]}catch(e){return[]}};
function pushHist(n){try{localStorage.setItem(HK(),JSON.stringify([n,...history().filter(x=>x!==n)].slice(0,10)))}catch(e){}}
function showHome(){
 if(TR)trCancel('');
 playing=false;inWorld=false;document.body.classList.remove('ingame');openPack(false);closeModals();
 $('#title').hidden=true;$('#home').hidden=true;
 if(me){Net.leave();Net.lobbyTrack({world:null})}
 for(const k in RP)delete RP[k];
 openWorldSelect(true)}
// Main Menu otomatis muncul lagi bila tertutup (mis. tekan Escape) selama belum masuk world
setInterval(()=>{const d=$('#mD');if(!d)return;document.body.classList.toggle('wsopen',!d.hidden);
 if(!inWorld&&$('#title').hidden&&d.hidden&&!anyModal()&&!$('#warp').classList.contains('on'))openWorldSelect(true)},300);
let warpT=0;
function warpShow(t){clearTimeout(warpT);$('#warpT').textContent=t;const w=$('#warp');w.classList.remove('on');void w.offsetWidth;w.classList.add('on')}
function warpHide(ms){clearTimeout(warpT);warpT=setTimeout(()=>$('#warp').classList.remove('on'),ms==null?450:ms)}
async function enterWorld(n){
 n=String(n||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16);if(!n){toast('Type a world name');return}
 warpShow('Warping to '+n+'...');
 try{await enterWorld2(n)}finally{warpHide(500)}}
async function enterWorld2(n){
 closeModals();$('#home').hidden=true;inWorld=true;playing=true;document.body.classList.add('ingame');
 await loadWorld(n);if(me&&WS.locked&&WS.banned.includes(me.username.toLowerCase())&&!isDev(me.username)){toast('You are banned from '+n);return enterWorld2('START')}
 if(me){try{localStorage.setItem('pr1last',isForest(name)?'HUTAN':name)}catch(e){}Net.lobbyTrack({world:isForest(name)?'HUTAN':name});if(!isForest(name))Net.visit(name).catch(()=>{})}
 pushHist(isForest(name)?'HUTAN':name);refreshHotbar();toast('Entered '+name);saveAll();setTimeout(daily,1800)}
function daily(){
 const k='pr1d:'+(me?me.id:'g'),today=new Date().toISOString().slice(0,10),S=lsGet(k)||{day:'',streak:0};if(S.day===today)return;
 const y=new Date(Date.now()-864e5).toISOString().slice(0,10),streak=S.day===y?S.streak+1:1,gem=50+Math.min(streak,7)*25;
 gems+=gem;lsSet(k,{day:today,streak});toast('Daily reward: +'+gem+' gems (day '+streak+' streak)');refreshHotbar();saveAll()}
async function quitWorld(){warpShow('Leaving '+name+'...');try{await saveAll();showHome()}finally{warpHide(500)}}
function openDoor(){if(!playing||!$('#mD').hidden)return;openWorldSelect(false)}
// main=true: dipakai sebagai Main Menu (sebelum masuk world); false: dari tombol Exit di dalam game
function openWorldSelect(main){main=!!main;document.body.classList.toggle('wsmain',main);modal('#mD');document.body.classList.add('wsopen');$('#di').value='';
 const pick=n=>{closeModals();document.body.classList.remove('wsopen');if(main)enterWorld(n);else saveAll().then(()=>enterWorld(n))};
 const wh=$('#wsWho');if(wh)wh.textContent=me?'Logged in as '+me.username:'Guest. Progress is saved on this device.';const ho=$('#hOut');if(ho)ho.hidden=!me;
 const wo=$('#wsOn');if(wo)wo.textContent=Math.max(1,(lobbyAll&&lobbyAll.length)||1).toLocaleString();
 const cloud=$('#wsCloud');
 if(!cloud){   // index.html lama tanpa layar baru: tampilan lama
  const hb=$('#dh');hb.textContent='';const h=history();if(!h.length)hb.textContent='No worlds visited yet.';h.forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>pick(n);hb.append(b)});
  $('#dgo').onclick=()=>pick($('#di').value||'START');$('#dstart').onclick=()=>pick('START');return}
 cloud.textContent='';let sel=null;const seen=new Set(['START']);
 const lbl=document.createElement('span');lbl.className='wsT';lbl.textContent='Showing: '+(me?'Random Worlds':'Recent Worlds');cloud.append(lbl);
 const chip=(n,cls,cnt)=>{const b=document.createElement('button');b.className=cls;b.textContent=n;if(cnt!=null){const e=document.createElement('i');e.textContent=' ('+cnt+')';b.append(e)}
  b.onclick=()=>{if(sel===b){pick(n);return}if(sel)sel.classList.remove('on');sel=b;b.classList.add('on');$('#di').value=n};cloud.append(b)};   // tap 1x = isi nama, tap lagi = masuk
 const start=document.createElement('button');start.className='wsStartB';start.textContent='START';start.onclick=()=>pick('START');
 chip('HUTAN','m');seen.add('HUTAN');
 history().forEach(n=>{if(!seen.has(n)){seen.add(n);chip(n,'rec s')}});
 cloud.append(start);
 if(me)Net.top().then(rows=>{rows=rows.filter(r=>!seen.has(r.name));for(let i=rows.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[rows[i],rows[k]]=[rows[k],rows[i]]}
  const mx=Math.max(1,...rows.map(r=>r.visits));rows.forEach(r=>{const k=r.visits/mx,b=cloud.insertBefore(document.createElement('button'),start);b.className=k>.66?'l':k>.33?'m':'s';b.textContent=r.name;const e=document.createElement('i');e.textContent=' ('+r.visits+')';b.append(e);
   b.onclick=()=>{if(sel===b){pick(r.name);return}if(sel)sel.classList.remove('on');sel=b;b.classList.add('on');$('#di').value=r.name}})}).catch(()=>{});
 $('#dgo').onclick=()=>pick($('#di').value||'START');$('#dstart').onclick=()=>pick('START')}
$('#di').addEventListener('keydown',e=>{if(e.key==='Enter')$('#dgo').click()});
$('#hgo').onclick=()=>enterWorld($('#hi').value||'START');
$('#hi').addEventListener('keydown',e=>{if(e.key==='Enter')enterWorld($('#hi').value||'START')});
$('#hstart').onclick=()=>enterWorld('START');$('#bQ').onclick=openDoor;$('#dmenu').onclick=()=>{closeModals();quitWorld()};
$('#hY').onclick=()=>{buildStyle();modal('#mY')};
$('#hOut').onclick=async()=>{await saveAll();await Net.signOut();location.reload()};


// ---------- moderators (www/moderators.txt), /player /gems /warp ----------
const MODS=new Set(['diaszt']);
fetch('moderators.txt',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>t.split(/\r?\n/).forEach(l=>{l=l.replace(/#.*/,'').trim().replace(/^@/,'').toLowerCase();if(l)MODS.add(l)})).catch(()=>{});
const isMod=n=>MODS.has(String(n||'').toLowerCase())||(!!me&&myRole!=='player'&&String(n||'').toLowerCase()===me.username.toLowerCase()),dn=n=>isMod(n)?'@'+n:n;
function listPlayers(){
 if(!Net.on||!lobbyAll.length){sysMsg('No online data yet. Try again in a moment.');return}
 sysMsg('Online players ('+lobbyAll.length+'):');
 lobbyAll.forEach(x=>sysMsg(' '+dn(x.name)+(x.world?'  in '+x.world:'  at home')))}
function findItem(q){q=String(q||'').toLowerCase().replace(/[_\s]+/g,'');if(!q)return null;
 if(/^\d+$/.test(q))return DEF[+q]?+q:null;
 const k=Object.keys(DEF).find(i=>DEF[i].n&&DEF[i].n.toLowerCase().replace(/[_\s]+/g,'')===q);return k==null?null:+k}
function applyGive(id,n,by){const d=DEF[id];if(!d||id===42||!n)return;
 const have=inv[id]||0;
 if(n<0&&have<=0){toast('Nothing to take: '+d.n);return}
 if(n>0)inv[id]=d.perm?1:Math.min(have+n,99999);else{const left=have+n;if(left>0)inv[id]=left;else delete inv[id]}
 lastProf='';refreshHotbar();saveAll();snd(n>0?660:300,.2,'triangle',.06,n>0?990:200);
 const txt=n>0?'You received '+(d.perm?'':n+' ')+d.n:(by===me.username?'You took ':'Removed ')+Math.min(-n,have)+' '+d.n;
 sysMsg(by&&by!==me.username?txt+' (by '+by+')':txt);toast(txt)}
function giveCmd(r){
 if(!me||!isMod(me.username)){toast('Only moderators or developers can use /give');return}
 if((r[0]||'').toLowerCase()==='list'){const L=Object.keys(DEF).filter(i=>+i!==42&&DEF[i].n).map(i=>i+':'+DEF[i].n.replace(/\s+/g,'_'));
  for(let i=0;i<L.length;i+=6)sysMsg(L.slice(i,i+6).join('  '));toast('Item ids are listed in chat');return}
 const who=(r[0]||'').replace(/^@/,'').toLowerCase(),id=findItem(r[1]),n=r[2]==null?1:Math.trunc(+r[2]);
 if(!who||id==null||!isFinite(n)||n===0||Math.abs(n)>99999){toast('Usage: /give name id amount  (negative = take) | /give list');return}
 if(id===42){toast('Wrench cannot be given or taken');return}
 if(who==='me'||who===me.username.toLowerCase()){applyGive(id,n,me.username);return}
 const tid=Object.keys(RP).find(k=>(RP[k].name||'').toLowerCase()===who);
 if(!tid){toast('That player is not in this world');return}
 if(prot(RP[tid].name)){toast('You cannot target staff');return}
 Net.send('cmd',{k:'give',to:tid,from:me.id,fn:me.username,id,n});
 sysMsg((n>0?'Gave ':'Took ')+Math.abs(n)+' '+DEF[id].n+(n>0?' to ':' from ')+RP[tid].name)}
function giveGems(v){const n=Math.floor(+v);if(!(n>=1&&n<=1e9)){toast('Usage: /gems amount');return}
 gems+=n;lastProf='';refreshHotbar();saveAll();sysMsg('You received '+n+' gems');snd(660,.2,'triangle',.06,990)}
async function warpTo(who){
 if(!who){toast('Usage: /warp name');return}
 const e=lobbyAll.find(x=>x.name.toLowerCase()===who);
 if(!e){toast('That player is not online');return}
 if(!e.world){toast(e.name+' is at the home screen');return}
 if(e.world!==name)await enterWorld(e.world);
 for(let i=0;i<40;i++){const id=Object.keys(RP).find(k=>(RP[k].name||'').toLowerCase()===who&&!RP[k].first);
  if(id){P.x=RP[id].tx;P.y=RP[id].ty;P.vx=P.vy=0;cam.x=P.x;cam.y=P.y-.5;sysMsg('Warped to '+RP[id].name);return}
  await new Promise(r=>setTimeout(r,100))}
 toast('Could not reach '+e.name+'. They may have moved.')}


// ---------- HP + lava ----------
function saveSet(){try{lsSet('pr1set',{mute,hot,sel,chat:cp.classList.contains('min')?0:cpn.offsetHeight})}catch(e){}}
function loadSet(){const S=lsGet('pr1set')||{};mute=!!S.mute;$('#bM').classList.toggle('off',mute);
 if(Array.isArray(S.hot))hot=S.hot.filter(Number.isInteger).slice(0,8);sel=Number.isInteger(S.sel)?S.sel:0;if(typeof S.chat==='number')chatSet(S.chat)}
function dmgPop(v){DMGT.push({x:P.x,y:P.y-1.6,t:0,v:'-'+v,pl:1})}
function drawHp(){const n=$('#hpn'),cv=$('#hpc');if(!n||!cv)return;const v=Math.max(0,Math.min(HPMAX,Math.round(hp)));n.textContent=v+'/'+HPMAX;
 const g=cv.getContext('2d'),W=64,Hh=12,IX=3,IW=58,fw=Math.round(IW*v/HPMAX),R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 g.clearRect(0,0,W,Hh);R(0,0,W,Hh,'#12141a');R(1,1,W-2,Hh-2,'#586072');R(1,1,W-2,1,'#8b94aa');R(1,Hh-2,W-2,1,'#363b48');R(1,1,1,Hh-2,'#7a839a');R(W-2,1,1,Hh-2,'#363b48');
 R(2,2,W-4,Hh-4,'#1b1d25');R(IX,3,IW,Hh-6,'#6d6d72');R(IX,3,IW,1,'#4a4a4f');R(IX,Hh-4,IW,1,'#85858a');
 if(fw>0){for(let x=0;x<fw;x++)R(IX+x,3,1,Hh-6,(x>>1)%2?'#b8141c':'#cf1a24');R(IX,3,fw,1,'#f0424c');R(IX,Hh-4,fw,1,'#6e0b12');R(IX,4,fw,1,'#e02a34');for(let x=3;x<fw;x+=7)R(IX+x,5,1,2,'#8e0f16')}
 [[0,0],[W-2,0],[0,Hh-2],[W-2,Hh-2]].forEach(([x,y])=>R(x,y,2,2,'#aeb6c8'));
 $('#hpbar').classList.toggle('low',v>0&&v<=25)}
function spikeHit(){if(hurtT>0)return;hurtT=.9;hp-=25;regT=0;regF=0;dmgPop(25);drawHp();burst(P.x,P.y-.5,'#c9d3dc',10);snd(160,.2,'square',.06,70);
 $('#flash').classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>$('#flash').classList.remove('on')));
 if(hp<=0)die('Impaled by spikes');else toast('Ouch! Spikes! '+Math.max(0,hp)+' HP left')}
function lavaHit(){if(hurtT>0)return;hurtT=.9;hp-=20;regT=0;regF=0;dmgPop(20);drawHp();burst(P.x,P.y-.5,'#ff6e1e',10);snd(140,.2,'sawtooth',.06,60);
 $('#flash').classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>$('#flash').classList.remove('on')));
 if(hp<=0)die('Burned by lava');else toast('Lava! '+Math.max(0,hp)+' HP left')}

// ---------- wrench: lock settings, player menu, gates, trade ----------
const isOwner=()=>!!me&&WS.locked&&WS.owner===me.id;
const canMod=()=>!!me&&(isMod(me.username)||isOwner());
const prot=n=>isDev(n)?!isDev(me.username):isMod(n)?!isMod(me.username):false;
function wrenchTap(tx,ty){
 if(wLatch)return;wLatch=true;
 const sg=DEF[get(tx,ty)]&&DEF[get(tx,ty)].ct==='sign';   // sign tembus: pemain sering berdiri di atasnya, jadi sign didahulukan
 const id=sg?null:Object.keys(RP).find(k=>{const r=RP[k];return r.look&&!r.first&&Math.abs(PTRW.x-r.x)<.8&&PTRW.y<r.y+.1&&PTRW.y>r.y-1.6});
 if(id){openPlayerMenu(id);return}
 const c=get(tx,ty);
 if(c===48){toast('Punch the wheel to spin it. Keep punching while it cools down to break it ('+wneed()+' hits).');return}
 if(WXMAP[c]){toast('Weather Machine: '+WXMAP[c]+' is active in this world');return}
 if(DEF[c]&&DEF[c].ct==='sign'){openSign(tx*H+ty);return}
 if(DEF[c]&&DEF[c].ct==='vend'){openVend(tx,ty);return}
 if(DEF[c]&&DEF[c].ct==='prov'){provTap(tx,ty);return}
 if(DEF[c]&&DEF[c].ct==='door'){doorTap(tx,ty);return}
 if(DEF[c]&&DEF[c].ct){openBox(tx,ty);return}
 if(c===40||c===41){openLockSettings();return}
 if(c===14||c===15){if(!canEdit()){deny();return}
  if(c===14&&false)return;if(c===15&&overlap(tx,ty)){toast('Someone is in the way');return}
  const v=c===14?15:14;set(tx,ty,v);edit(tx,ty,v);snd(c===14?420:260,.1,'triangle',.05)}}
function sendCmd(k,id){Net.send('cmd',{k,to:id,from:me.id,fn:me.username,x:+P.x.toFixed(2),y:+P.y.toFixed(2)});sysMsg('/'+k+' '+RP[id].name)}
function openPlayerMenu(id){const r=RP[id];if(!r)return;
 $('#pmName').textContent=dn(r.name)+'  Lv '+lvlOf((r.look&&r.look.ex)|0);$('#pmName').style.color=isMod(r.name)?'#ff6ec7':'';
 const box=$('#pmBtns');box.textContent='';const B=(t,fn)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=()=>{closeModals();fn()};box.append(b)};
 B('Add friend',()=>addFriend(r.name));B('Trade',()=>openTrade(id));
 if(canMod()&&!prot(r.name)){B('Pull',()=>sendCmd('pull',id));B('Kick',()=>sendCmd('kick',id));B('Ban from world',()=>banPlayer(id))}
 modal('#mP')}
async function saveAccess(){try{await Net.setAccess(name,WS.access,WS.banned);Net.send('lock',{owner:WS.owner,ownerName:WS.ownerName,access:WS.access,banned:WS.banned});toast('Saved')}catch(e){toast(e.message)}}
async function banPlayer(id){const r=RP[id];if(!r)return;
 if(isOwner()){const n=r.name.toLowerCase();if(!WS.banned.includes(n))WS.banned.push(n);WS.access=WS.access.filter(x=>x!==n);await saveAccess()}
 Net.send('cmd',{k:'ban',to:id,from:me.id,fn:me.username});sysMsg('Banned '+r.name)}
function openLockSettings(){if(!WS.locked){toast('This world is not locked');return}
 $('#kOwner').textContent='Owner: '+WS.ownerName;$('#kEdit').hidden=!isOwner();renderLock();modal('#mK')}
function renderLock(){const box=$('#kl');box.textContent='';
 const sec=(t,key)=>{const h=document.createElement('h3');h.textContent=t;box.append(h);const arr=WS[key];if(!arr.length){box.append(document.createTextNode('Nobody'));return}
  arr.forEach(n=>{const r=document.createElement('div');r.className='frow';const a=document.createElement('span');a.textContent=n;r.append(a);
   if(isOwner()){const b=document.createElement('button');b.className='btn';b.textContent='Remove';b.onclick=async()=>{WS[key]=WS[key].filter(x=>x!==n);await saveAccess();renderLock()};r.append(b)}box.append(r)})};
 sec('Can build here','access');sec('Banned','banned')}
async function lockList(key,other){const n=$('#ki').value.trim().toLowerCase();if(!n||!isOwner())return;if(!WS[key].includes(n))WS[key].push(n);WS[other]=WS[other].filter(x=>x!==n);$('#ki').value='';await saveAccess();renderLock()}
$('#kAdd').onclick=()=>lockList('access','banned');$('#kBan').onclick=()=>lockList('banned','access');

const gname=id=>id==='g'?'Gems':DEF[id].n,pid=v=>v==='g'?'g':+v;
const have=(id,n)=>id==='g'?gems>=n:(inv[id]||0)>=n;
function take(id,n){if(id==='g')gems-=n;else{inv[id]-=n;if(inv[id]<=0)delete inv[id]}}
function gift(id,n){if(id==='g')gems+=n;else inv[id]=(inv[id]||0)+n}

// ---------- Trade ala Growtopia ----------
// Dua kolom (tawaranmu | tawaran lawan). Ubah tawaran = kedua Accept direset.
// Setelah dua-duanya Accept dengan isi yang sama, item masing-masing ditahan (escrow) lalu ditukar.
// Nama: hijau = pemilik world (jadi di world sendiri namamu hijau), pink = moderator, putih = lainnya.
const TR_MAX=8,tradable=id=>id==='g'||(!!DEF[id]&&!DEF[id].perm);
const ncol=(id,nm)=>isMod(nm)?'#ff6ec7':(WS.owner&&WS.owner===id)?'#5fe05f':'#ffffff';
const trStr=o=>Object.keys(o).sort().map(k=>k+':'+o[k]).join(',');
const trSend=o=>Net.send('trade',Object.assign({to:TR.id,from:me.id,fn:me.username},o));
const trAvail=id=>(id==='g'?gems:(inv[id]||0))-(TR&&TR.mine[id]||0);
function trReturn(){if(TR&&TR.esc){Object.keys(TR.esc).forEach(k=>gift(pid(k),TR.esc[k]));TR.esc=null;TR.lockedMe=false}}
function trCancel(msg,notify=true){if(!TR)return;const t=TR;
 if(notify&&t.open&&me)Net.send('trade',{k:'cancel',to:t.id,from:me.id,fn:me.username});
 trReturn();TR=null;clearTimeout(trT);closeModals();refreshHotbar();if(msg)toast(msg)}
function openTrade(id){const r=RP[id];if(!r||!me){toast('Log in to trade');return}
 if(TR){toast('You are already trading');return}
 TR={id,name:r.name,mine:{},theirs:{},myOk:false,theirOk:false,theirA:'',theirB:'',open:false,pick:null,picking:false,lockedMe:false,lockedThem:false,esc:null};
 Net.send('trade',{k:'req',to:id,from:me.id,fn:me.username});toast('Trade request sent to '+r.name);
 clearTimeout(trT);trT=setTimeout(()=>{if(TR&&!TR.open){const n=TR.name;TR=null;toast(n+' did not answer')}},15000)}
function showTrade(){clearTimeout(trT);modal('#mTR');TR.picking=false;renderTrade()}
function trSlot(id,n,fn){const d=document.createElement('button');d.className='slot';d.title=gname(id);d.append(icon(id==='g'?'gem':id));
 d.insertAdjacentHTML('beforeend','<b>'+n+'</b>');if(fn)d.onclick=fn;return d}
function trGrid(box,o,editable){box.textContent='';const ks=Object.keys(o);
 ks.forEach(k=>box.append(trSlot(pid(k),o[k],editable?()=>{delete TR.mine[k];trOffer()}:null)));
 for(let i=ks.length;i<TR_MAX;i++){const e=document.createElement('div');e.className='slot empty';box.append(e)}}
function renderTrade(){if(!TR||!TR.open)return;
 const my=$('#trMyName'),th=$('#trThName');
 my.textContent=dn(me.username);my.style.color=ncol(me.id,me.username);
 th.textContent=dn(TR.name);th.style.color=ncol(TR.id,TR.name);
 trGrid($('#trMine'),TR.mine,!TR.lockedMe);trGrid($('#trThem'),TR.theirs,false);
 $('#trMineBox').classList.toggle('ok',TR.myOk);$('#trThemBox').classList.toggle('ok',TR.theirOk);
 $('#trMyOk').textContent=TR.myOk?'ACCEPTED':'\u00a0';$('#trThOk').textContent=TR.theirOk?'ACCEPTED':'\u00a0';
 const st=TR.lockedMe?'Swapping items...':TR.myOk&&!TR.theirOk?'Waiting for '+TR.name+' to accept':TR.theirOk&&!TR.myOk?TR.name+' accepted. Your turn!':'Add items, then press Accept';
 $('#trStat').textContent=st;
 const acc=$('#trAcc');acc.textContent=TR.myOk?'Undo accept':'Accept';acc.disabled=TR.lockedMe;$('#trAdd').disabled=TR.lockedMe;
 $('#trPick').hidden=!TR.picking||TR.lockedMe;$('#trAdd').textContent=TR.picking?'Hide items':'Add item';
 if(TR.picking&&!TR.lockedMe)renderTrPick()}
function renderTrPick(){const box=$('#trInv');box.textContent='';
 const ids=['g',...Object.keys(inv).map(Number).filter(i=>inv[i]>0&&tradable(i)).sort((a,b)=>a-b)];
 let any=false;ids.forEach(id=>{const n=trAvail(id);if(n<=0)return;any=true;const s=trSlot(id,n,()=>{TR.pick=id;$('#trQ').value=1;renderTrPick()});
  if(TR.pick===id)s.classList.add('on');box.append(s)});
 if(!any)box.textContent='Nothing to trade';
 if(TR.pick!=null&&trAvail(TR.pick)<=0)TR.pick=null;
 $('#trSel').textContent=TR.pick==null?'Tap an item':gname(TR.pick)+' ('+trAvail(TR.pick)+')'}
function trOffer(){TR.myOk=false;TR.theirOk=false;trSend({k:'off',it:Object.keys(TR.mine).map(k=>[pid(k),TR.mine[k]])});renderTrade()}
$('#trAdd').onclick=()=>{if(!TR||TR.lockedMe)return;TR.picking=!TR.picking;renderTrade()};
$('#trMax').onclick=()=>{if(TR&&TR.pick!=null)$('#trQ').value=Math.max(1,trAvail(TR.pick))};
$('#trPut').onclick=()=>{if(!TR||TR.lockedMe||TR.pick==null)return;const id=TR.pick,n=Math.floor(+$('#trQ').value);
 if(!(n>=1)||n>trAvail(id)){toast('Check the amount');return}
 if(!(id in TR.mine)&&Object.keys(TR.mine).length>=TR_MAX){toast('Offer is full');return}
 TR.mine[id]=(TR.mine[id]||0)+n;trOffer()};
$('#trAcc').onclick=()=>{if(!TR||TR.lockedMe)return;
 if(TR.myOk){TR.myOk=false;trSend({k:'ok',v:false});renderTrade();return}
 if(!Object.keys(TR.mine).length&&!Object.keys(TR.theirs).length){toast('Add items first');return}
 if(!Object.keys(TR.mine).every(k=>have(pid(k),TR.mine[k]))){toast('You no longer have those items');return}
 TR.myOk=true;trSend({k:'ok',v:true,a:trStr(TR.mine),b:trStr(TR.theirs)});trCheck();renderTrade()};
$('#trCan').onclick=()=>trCancel('Trade cancelled');
function trCheck(){if(!TR||TR.lockedMe||!TR.myOk||!TR.theirOk)return;
 if(TR.theirA!==trStr(TR.theirs)||TR.theirB!==trStr(TR.mine))return;
 const ks=Object.keys(TR.mine);
 if(!ks.every(k=>have(pid(k),TR.mine[k]))){trCancel('You no longer have the items');return}
 ks.forEach(k=>take(pid(k),TR.mine[k]));TR.esc=Object.assign({},TR.mine);TR.lockedMe=true;trSend({k:'lock'});refreshHotbar();
 clearTimeout(trT);trT=setTimeout(()=>{if(TR&&TR.lockedMe)trCancel('Trade timed out')},12000);
 if(TR.lockedThem)trFinish();else renderTrade()}
function trFinish(){const t=TR;if(!t||!t.lockedMe||!t.lockedThem)return;
 Object.keys(t.theirs).forEach(k=>gift(pid(k),t.theirs[k]));t.esc=null;TR=null;clearTimeout(trT);
 closeModals();snd(660,.08,'triangle',.05);snd(880,.12,'triangle',.05);toast('Trade complete!');refreshHotbar();saveAll()}
let reqFrom=null;
function onTrade(p){
 if(!me||p.to!==me.id)return;const k=p.k;
 if(k==='req'){if(TR||!RP[p.from]){Net.send('trade',{k:'busy',to:p.from,from:me.id,fn:me.username});return}
  reqFrom=p.from;const t=$('#rTxt');t.textContent='';const s=document.createElement('span');s.textContent=dn(String(p.fn||'Player').slice(0,16));s.style.color=ncol(p.from,p.fn);
  t.append(s,' wants to trade with you.');modal('#mR');return}
 if(!TR||TR.id!==p.from)return;
 if(k==='yes'){if(!TR.open){TR.open=true;showTrade()}return}
 if(k==='no'||k==='busy'){if(!TR.open){const n=TR.name;TR=null;clearTimeout(trT);toast(k==='no'?n+' declined the trade':n+' is busy')}return}
 if(!TR.open)return;
 if(k==='cancel'){trCancel(String(p.fn||TR.name)+' cancelled the trade',false);return}
 if(k==='off'){if(TR.lockedMe||!Array.isArray(p.it)||p.it.length>TR_MAX)return;const m={};
  for(const a of p.it){if(!Array.isArray(a)||!tradable(a[0])||!Number.isInteger(a[1])||a[1]<1||a[1]>1e9||(a[0] in m))return;m[a[0]]=a[1]}
  TR.theirs=m;TR.myOk=false;TR.theirOk=false;renderTrade();return}
 if(k==='ok'){TR.theirOk=!!p.v&&p.a===trStr(TR.theirs)&&p.b===trStr(TR.mine);TR.theirA=p.a;TR.theirB=p.b;trCheck();renderTrade();return}
 if(k==='lock'){if(!TR.theirOk)return;TR.lockedThem=true;if(TR.lockedMe)trFinish();return}}
$('#rYes').onclick=()=>{const id=reqFrom;reqFrom=null;if(!id||TR||!RP[id]){closeModals();return}
 closeModals();TR={id,name:RP[id].name,mine:{},theirs:{},myOk:false,theirOk:false,theirA:'',theirB:'',open:true,pick:null,picking:false,lockedMe:false,lockedThem:false,esc:null};
 Net.send('trade',{k:'yes',to:id,from:me.id,fn:me.username});showTrade()};
$('#rNo').onclick=()=>{if(reqFrom)Net.send('trade',{k:'no',to:reqFrom,from:me.id,fn:me.username});reqFrom=null;closeModals()};
// kalau tab ditutup saat item masih ditahan, kembalikan dulu sebelum disimpan
addEventListener('pagehide',()=>{if(TR&&TR.esc)trReturn()});
addEventListener('beforeunload',()=>{if(TR&&TR.esc)trReturn()});

// ---------- Weather Machine (blok yang dibeli dengan gems) ----------
// Pasang di world: cuaca berubah untuk semua pemain. Satu mesin per world, pecahkan untuk menghentikan.
const WXMAP={},WXN={rain:['Rain',1000],snow:['Snow',1000],storm:['Storm',2000],sunset:['Sunset',1200],night:['Night',1200]};
const WXART={
 rain:x=>{F(x,3,2,10,8,'#1b2a44');F(x,4,3,8,3,'#c9d4f2');F(x,3,4,10,2,'#c9d4f2');F(x,5,7,1,2,'#5bb0ff');F(x,8,7,1,2,'#5bb0ff');F(x,11,7,1,2,'#5bb0ff')},
 snow:x=>{F(x,3,2,10,8,'#2b3b5c');[[5,3],[9,3],[7,5],[11,5],[4,7],[8,7],[11,8]].forEach(([a,b])=>F(x,a,b,1,1,'#ffffff'))},
 storm:x=>{F(x,3,2,10,8,'#1a1d2c');F(x,4,3,8,3,'#7b839c');F(x,3,4,10,2,'#7b839c');F(x,8,6,2,1,'#ffe14a');F(x,7,7,2,1,'#ffe14a');F(x,8,8,1,1,'#ffe14a')},
 sunset:x=>{F(x,3,2,10,8,'#ff9a5c');F(x,3,7,10,3,'#b04a2a');F(x,6,4,4,3,'#ffe27a')},
 night:x=>{F(x,3,2,10,8,'#0c1030');F(x,9,3,3,3,'#f3f0c8');F(x,10,3,2,3,'#0c1030');F(x,4,4,1,1,'#ffffff');F(x,6,7,1,1,'#ffffff');F(x,5,2,1,1,'#ffffff')}};
{let id=255;Object.keys(WXN).forEach(k=>{while(id>200&&(DEF[id]||A[id]))id--;const[nm,pr]=WXN[k];
 DEF[id]={n:'Weather Machine: '+nm,h:4,s:1,p:1,wx:k,c:'#6b7283'};WXMAP[id]=k;
 A[id]=mk(x=>{F(x,0,0,T,T,'#3c404c');F(x,1,1,14,14,'#6b7283');F(x,2,1,12,1,'#8a93a6');WXART[k](x);F(x,3,2,10,1,'rgba(255,255,255,.18)');F(x,3,12,6,3,'#111');F(x,11,12,3,3,'#e8d27a');bevel(x)});
 SHOP.push([id,1,pr]);id--})}
function hasWxMachine(){if(!M)return false;for(let i=0;i<M.length;i++)if(WXMAP[M[i]])return true;return false}
function scanWx(){let t=null;if(M)for(let i=0;i<M.length;i++){const k=WXMAP[M[i]];if(k){t=k;break}}
 if(t!==wxLast){wxLast=t;WX=t||WXO}}

// ---------- Store ala Growtopia: tab kategori, kartu item, panel detail + jumlah paket ----------
const SHT=['Blocks','Seeds','Locks','Tools','Wear','Specials'];
let shTab='Blocks',shSel=null;
const SHD={142:'Hurts when touched (2 HP). Great for traps and parkour.',143:'Touch it to set your respawn point in this world.',40:'Place it in a world to claim it. Only you can build there unless you allow others. Needs a login.',41:'A stronger lock, worth 100 Gold Locks.',
 167:'Write a message. Players read it while standing on the sign.',168:'Stock an item, set a price in locks, and players can buy from it.',
 48:'Punch it to spin the wheel. Everyone in the world sees the spin and the result. Punching also breaks it: 5 hits with a Pickaxe, 7 without.',47:'One use. Tap an empty spot to move the White Door.',243:'Fishing spot. You can swim in it and cast a Fishing Rod into it.',244:'Tap water to cast, tap again when the "!" appears to reel in the fish.',245:'Reaches 8 tiles, bites faster and finds better fish.',246:'Reaches 9 tiles, faster bites, wider reel window and good luck.',247:'Reaches 10 tiles, very fast bites and a lot of luck.',248:'The ultimate rod. Reaches 12 tiles and can hook deep-sea fish such as sharks and the Leviathan.',2001:'Fish bite 25% sooner and you get more time to reel.',2002:'Attracts rarer fish.',2003:'Catches are worth 40% more gems.',2004:'Fish bite twice as fast and no more Old Boots.',2005:'Rare fish, big prizes, treasure chests more likely.'};
function shCat(id){const d=DEF[id];if(id===40||id===41)return 'Locks';if(SEEDS[id])return 'Seeds';if(CIT.has(id))return 'Wear';
 if(d.perm||id===47||id===46||id===242||ROD[id]||BAITS[id])return 'Tools';if(d.ct||d.roul||d.wx||d.haz||d.chk||id===18||id===19||id===20)return 'Specials';return 'Blocks'}
function shDesc(id){if(SHD[id])return SHD[id];const d=DEF[id];if(d.wx)return 'Place it in your world to make it '+d.wx+'. One per world. Break it to stop the weather.';
 const c=shCat(id);return c==='Seeds'?'Plant it on grass or dirt and wait for it to grow.':c==='Wear'?'Wearable. Buying it equips it right away.':d.perm?'Permanent item. Once bought, you keep it.':'Tap Buy to add it to your backpack.'}
function openShop(){shSel=null;modal('#mShop');renderShop()}
function renderShop(){$('#shG').textContent=gems;
 const cats={};SHOP.forEach(e=>{if(!DEF[e[0]])return;const c=shCat(e[0]);(cats[c]=cats[c]||[]).push(e)});
 if(!cats[shTab])shTab=SHT.find(t=>cats[t])||'Blocks';
 const tabs=$('#shTabs');tabs.textContent='';
 SHT.filter(t=>cats[t]).forEach(t=>{const b=document.createElement('button');b.className='btn shtab'+(t===shTab?' on':'');b.textContent=t;b.onclick=()=>{shTab=t;shSel=null;renderShop()};tabs.append(b)});
 const grid=$('#shGrid');grid.textContent='';
 (cats[shTab]||[]).forEach(e=>{const id=e[0],d=document.createElement('button');d.className='shcard'+(shSel&&shSel[0]===id?' on':'');d.title=DEF[id].n;
  d.append(icon(id));const nm=document.createElement('span');nm.textContent=DEF[id].n+(e[1]>1?' x'+e[1]:'');d.append(nm);
  const pr=document.createElement('div');pr.className='pr';pr.append(String(e[2]),icon('gem'));d.append(pr);
  if(DEF[id].perm&&owns(id)){const o=document.createElement('em');o.textContent='OWNED';d.append(o)}
  d.onclick=()=>{shSel=e;$('#shQ').value=1;renderShop()};grid.append(d)});
 renderShopDet()}
function renderShopDet(){const ic=$('#shIcon');ic.textContent='';
 if(!shSel){$('#shName').textContent='Tap an item';$('#shDesc').textContent='Pick something from the list to see details.';$('#shBuy').hidden=true;return}
 const[id,q,p,sp]=shSel,d=DEF[id],perm=!!d.perm;$('#shBuy').hidden=false;ic.append(icon(id));
 $('#shName').textContent=d.n+(q>1?' (pack of '+q+')':'');$('#shDesc').textContent=shDesc(id);
 const k=perm?1:Math.max(1,Math.min(99,Math.floor(+$('#shQ').value)||1));$('#shQrow').hidden=perm;
 const b1=$('#shB1'),b2=$('#shB2');b1.textContent='';b1.append('Buy '+(p*k)+' ',icon('gem'));b1.disabled=perm&&owns(id);
 b2.hidden=!sp;if(sp){b2.textContent='';b2.append('Buy '+(sp*k)+' ',icon(30))}}
function shBuy(cur){if(!shSel)return;const[id,q,p,sp]=shSel,d=DEF[id],k=d.perm?1:Math.max(1,Math.min(99,Math.floor(+$('#shQ').value)||1)),cost=(cur==='g'?p:sp)*k;
 if(id===40&&!me){toast('Log in to buy a Gold Lock');return}
 if(d.perm&&owns(id)){toast('You already own the '+d.n);return}
 if(cur==='g'){if(gems<cost){toast('Not enough gems');snd(120,.15,'sawtooth');return}gems-=cost}
 else{if((inv[30]||0)<cost){toast('Not enough seeds');snd(120,.15,'sawtooth');return}inv[30]-=cost;if(!inv[30])delete inv[30]}
 add(id,q*k);if(CIT.has(id))equipToggle(id);refreshHotbar();snd(520,.1,'triangle',.05,780);saveAll();toast('Bought '+d.n+(q*k>1?' x'+q*k:''));renderShop()}
$('#shB1').onclick=()=>shBuy('g');$('#shB2').onclick=()=>shBuy('s');$('#shQ').oninput=renderShopDet;

// ---------- Efek punch (dibuka lewat level), /ghost, cuaca world, event harian ----------
const PE=[null,
 {n:'fire',lv:5,c:['#ff6e1e','#ffd24a','#c43a10'],up:1},{n:'ice',lv:10,c:['#bfefff','#ffffff','#7fd0ff']},
 {n:'poison',lv:15,c:['#7bff4f','#3a9a2a','#c8ff9a']},{n:'love',lv:20,c:['#ff6ec7','#ff9ad5','#ffffff'],up:1},
 {n:'gold',lv:25,c:['#ffd25a','#fff2b0','#e0a020']},{n:'void',lv:40,c:['#a35cff','#2b1050','#d9b8ff'],up:1}];
function fxAt(x,y,pe){const e=PE[pe|0];if(!e)return;for(let i=0;i<8;i++)PT.push({x:x+(Math.random()-.5)*.4,y:y+(Math.random()-.5)*.4,vx:(Math.random()-.5)*5,vy:(e.up?-1.5:-.4)*(1+Math.random()*3.5),l:.5+Math.random()*.5,c:e.c[i%e.c.length]})}
function remotePunchFx(r){if(r.look&&r.look.pe)fxAt(r.x+(r.f||1)*.8,r.y-.9,r.look.pe)}
function punchCmd(a){a=String(a||'').toLowerCase();const lv=myLvl(),staff=!!me&&isMod(me.username);
 if(!a){sysMsg('Punch effects: none, '+PE.slice(1).map(e=>e.n+' (Lv '+e.lv+')').join(', ')+'. Use /punch name');return}
 let i=0;if(a!=='none'&&a!=='off'){i=PE.findIndex(e=>e&&e.n===a);if(i<0){toast('Unknown effect. Type /punch');return}
  if(lv<PE[i].lv&&!staff){toast(PE[i].n+' needs level '+PE[i].lv+' (you are '+lv+')');return}}
 look.pe=i;if(me)Net.track({look:lookPub()});saveAll();toast(i?'Punch effect: '+PE[i].n:'Punch effect off')}
const lookPub=()=>{let o=GH?Object.assign({},look,{gh:1}):look;if(NAR.mode===2)o=Object.assign({},o,{ky:1});if(EMO.k&&performance.now()/1000<EMO.until)o=Object.assign({},o,{em:EMO.k});if(typeof sel==='number'&&ROD[sel]&&playing)o=Object.assign({},o,{rd:sel});return o};
function ghostCmd(){if(!me||!isMod(me.username)){toast('/ghost is for moderators only');return}
 GH=!GH;if(!GH){let n=0;while(n++<40&&isS(Math.floor(P.x),Math.floor(P.y-.5)))P.y-=1}
 P.vx=P.vy=0;Net.track({look:lookPub()});toast(GH?'Ghost ON: W/S fly, walk through blocks, others cannot see you':'Ghost OFF')}
const WXS={clear:1,rain:1,snow:1,storm:1,sunset:1,night:1};
function setWx(w,send=true){if(!WXS[w])return;WX=w;WXO=w;if(send&&canEdit()){dirty=true;ldirty=true}
 if(send&&me)Net.send('cmd',{k:'weather',to:'*',from:me.id,fn:me.username,w});toast('Weather: '+w)}
function weatherCmd(a){a=String(a||'').toLowerCase();
 if(!a||!WXS[a]){sysMsg('Weather Machines are sold in the Store (Specials tab). Now: '+WX+(me&&isMod(me.username)?'. Mods: /weather clear|rain|snow|storm|sunset|night':''));return}
 if(!(me&&isMod(me.username))){toast('Buy a Weather Machine in the Store to change the weather');return}
 setWx(a);saveAll()}
function drawWeather(c,t,cw,ch){const w=WX;if(w==='clear')return;
 if(w==='sunset'){c.fillStyle='rgba(255,120,60,.22)';c.fillRect(0,0,cw,ch);return}
 if(w==='night'){c.fillStyle='rgba(8,12,40,.5)';c.fillRect(0,0,cw,ch);return}
 const storm=w==='storm',snow=w==='snow',n=snow?110:storm?190:130;
 if(storm){c.fillStyle='rgba(10,15,30,.35)';c.fillRect(0,0,cw,ch);if(Math.sin(t*.9)*Math.sin(t*2.3)>.93){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,0,cw,ch)}}
 c.fillStyle=snow?'#ffffff':'#bcd8ff';c.globalAlpha=snow?.9:.6;
 for(let i=0;i<n;i++){const sp=snow?30+hash(i,4,9)*30:(storm?700:520)+hash(i,4,9)*300,dx=snow?Math.sin(t*.8+i)*18:(storm?-120:-40),
  x=((hash(i,1,9)*cw+dx*t)%cw+cw)%cw,y=(hash(i,2,9)*ch+sp*t*(Z/3))%ch;
  if(snow)c.fillRect(x|0,y|0,Z*1.5,Z*1.5);else c.fillRect(x|0,y|0,Math.max(1,Z*.6),Z*(storm?5:4))}
 c.globalAlpha=1}
// event harian berdasarkan hari di perangkat: [nama, pengali XP, pengali gems]
const EVT=[['Harvest Sunday',2,1.5],[null,1,1],['Gem Tuesday',1,1.5],['Double XP Wednesday',2,1],[null,1,1],['Gem Friday',1,1.5],['Weekend Mania',2,1.5]];
function evNow(){const e=EVT[new Date().getDay()];return{n:e[0],xp:e[1],gem:e[2]}}
let evShown=0;
function evAnnounce(){if(evShown)return;const e=evNow();if(!e.n)return;evShown=1;const b=[];if(e.xp>1)b.push(e.xp+'x XP');if(e.gem>1)b.push('+'+Math.round((e.gem-1)*100)+'% gems');sysMsg('Event today: '+e.n+' ('+b.join(', ')+')');toast('Event: '+e.n)}

// ---------- Level & XP (ala Growtopia, maks level 125) ----------
// XP tersimpan di look.ex (ikut tersimpan ke akun/guest). Tiap blok pecah = XP sesuai kekerasan, panen pohon = 6 XP.
const lvlOf=x=>Math.min(125,Math.floor(Math.sqrt(Math.max(0,x)/50))+1),xpFor=l=>50*(l-1)*(l-1),myLvl=()=>lvlOf(look.ex|0);
function gainXp(n){const o=myLvl();n=Math.round(n*evNow().xp);look.ex=(look.ex|0)+n;const l=myLvl();
 if(l>o){levelRewards(o,l);toast('LEVEL UP! You are now level '+l);sysMsg('Level up! You are now level '+l);PE.forEach(e=>{if(e&&e.lv>o&&e.lv<=l)sysMsg('Punch effect unlocked: /punch '+e.n)});snd(520,.1,'triangle',.06,1040);if(me)Net.track({look:lookPub()})}
 updXp()}
function updXp(){const l=myLvl(),x=look.ex|0,a=xpFor(l),b=l<125?xpFor(l+1):a+1,pc=l<125?Math.round(100*(x-a)/(b-a)):100;
 const t=$('#lvt');if(!t)return;t.textContent='Lv '+l;$('#xpbar').firstElementChild.style.width=pc+'%';
 const s=$('#gLv');if(s){const ev=evNow();s.textContent='Level '+l+'  |  XP '+x+(l<125?' / '+xpFor(l+1):' (max)')+(ev.n?'  |  Event: '+ev.n:'')}}

// ---------- Private message & Super Broadcast (lewat lobby, lintas world) ----------
let lastDm='',lastMsgT=0,lastSbT=0,sbTm=0;
function lobbyFind(nm){nm=String(nm||'').replace(/^@/,'').toLowerCase();return(typeof lobbyAll!=='undefined'?lobbyAll:[]).find(u=>String(u.name).toLowerCase()===nm)}
function dmCmd(r){if(!me||!Net.on){toast('Log in to send private messages');return}
 const to=lobbyFind(r[0]),t=r.slice(1).join(' ').trim().slice(0,120);
 if(!r[0]||!t){toast('Usage: /msg name text');return}
 if(!to||to.id===me.id){toast(!to?r[0]+' is not online':'You cannot message yourself');return}
 const n=performance.now();if(n-lastMsgT<1000){toast('Slow down');return}lastMsgT=n;
 Net.lobbySend('dm',{to:to.id,from:me.id,fn:me.username,t});lastDm=to.name;sysMsg('[to '+to.name+'] '+t)}
function onDm(p){if(!me||!p||p.to!==me.id||typeof p.t!=='string'||typeof p.fn!=='string')return;
 const fn=p.fn.slice(0,16);lastDm=fn;sysMsg('[PM from '+fn+'] '+p.t.slice(0,120));toast('Message from '+fn);snd(700,.08,'triangle',.05,900)}
function sbShow(fn,w,t){let b=$('#sbar');if(!b){b=document.createElement('div');b.id='sbar';document.body.append(b)}
 b.textContent='';const s=document.createElement('b');s.textContent='SB '+dn(fn)+(w?' ('+w+')':'')+': ';b.append(s,document.createTextNode(t));
 b.classList.add('on');clearTimeout(sbTm);sbTm=setTimeout(()=>b.classList.remove('on'),7000);sysMsg('[SB] '+fn+(w?' in '+w:'')+': '+t)}
function sbCmd(t){t=String(t||'').trim().slice(0,80);if(!me||!Net.on){toast('Log in to use Super Broadcast');return}
 if(!t){toast('Usage: /sb text (costs 50 gems)');return}
 const n=performance.now();if(n-lastSbT<10000){toast('Super Broadcast is cooling down');return}
 if(gems<50){toast('Super Broadcast costs 50 gems');return}
 lastSbT=n;gems-=50;refreshHotbar();saveAll();Net.lobbySend('sb',{fn:me.username,w:name,t});sbShow(me.username,name,t)}
function onSb(p){if(!p||typeof p.fn!=='string'||typeof p.t!=='string')return;sbShow(p.fn.slice(0,16),String(p.w||'').slice(0,16),p.t.slice(0,80));snd(500,.1,'square',.04,800)}

// ---------- Chest / Display Box + auto clear of loose drops ----------
// Setiap CLEAR_MS (5 menit, mengikuti jam dunia sehingga semua pemain serentak) semua drop di tanah dihapus.
// Yang aman: item di dalam Chest (tersembunyi) atau Display Box (terlihat, maks 5 slot). Hanya owner dunia yang bisa mengambil/menaruh.
const CLEAR_MS=300000,CLRK=()=>Math.floor(Date.now()/CLEAR_MS);
const cleanIt=(it,cap)=>{const o=[];if(!Array.isArray(it))return o;for(const e of it){if(!Array.isArray(e))continue;const id=e[0]|0,n=e[1]|0;if(DEF[id]&&!DEF[id].perm&&n>=1&&n<=1e6&&!o.some(x=>x[0]===id)&&o.length<cap)o.push([id,n])}return o};
function loadCT(d){CT={};((d&&d.c)||[]).forEach(e=>{if(!Array.isArray(e))return;const k=e[0]|0,dd=DEF[M[k]];if(dd&&dd.ct)CT[k]={o:String(e[1]||'').slice(0,40),it:cleanIt(e[2],dd.slots),tx:String(e[3]||'').slice(0,100),vp:clamp(e[4]|0,0,9999),ve:Math.max(0,e[5]|0),vd:Math.max(0,e[6]|0),vc:e[7]===41?41:40}})}
const boxOwner=k=>{if(!me)return true;if(WS.locked)return WS.owner===me.id;const c=CT[k];return !!c&&c.o===me.id};
const contQ=k=>{if(me&&!CQ.includes(k))CQ.push(k);dirty=true;ldirty=true};
function applyCont(uid,e){if(!Array.isArray(e))return;const k=e[0],dd=Number.isInteger(k)&&DEF[M[k]];if(!dd||!dd.ct)return;
 if(!CT[k]){const sn=String((RP[uid]||{}).name||'').toLowerCase();if(WS.locked&&!(uid===WS.owner||WS.access.includes(sn)))return;CT[k]={o:String(uid),it:[]}}
 const c=CT[k],ok=WS.locked?uid===WS.owner:c.o===uid;if(ok){if(Array.isArray(e[1]))c.it=cleanIt(e[1],dd.slots);if(typeof e[2]==='string')c.tx=e[2].slice(0,100);if(Number.isFinite(e[3]))c.vp=clamp(e[3]|0,0,9999);if(Number.isFinite(e[4]))c.ve=Math.max(0,e[4]|0);if(Number.isFinite(e[5]))c.vd=Math.max(0,e[5]|0);if(e[6]===40||e[6]===41)c.vc=e[6];if(!$('#mV').hidden&&vK===k)renderVend()}}
function drawBoxItems(c,it,px,py,ts){const s=Math.max(4,Math.floor(ts*.26)),g=Math.max(1,Math.floor(ts*.05)),P5=[[0,0],[1,0],[2,0],[.5,1],[1.5,1]],ox=px+(ts-(3*s+2*g))/2,oy=py+ts*.2;
 it.slice(0,5).forEach(([id],i)=>{const a=A[id];if(a)c.drawImage(a,ox+P5[i][0]*(s+g),oy+P5[i][1]*(s+g),s,s)})}
let boxK=-1;
function openBox(tx,ty){const k=tx*H+ty,dd=DEF[get(tx,ty)];if(!dd||!dd.ct)return;if(!CT[k])CT[k]={o:'',it:[]};
 if(dd.ct==='chest'&&!boxOwner(k)){toast('Only the world owner can open this '+dd.n);return}
 boxK=k;renderBox();modal('#mB')}
function renderBox(){const k=boxK,c=CT[k],dd=DEF[M[k]];if(!c||!dd||!dd.ct){closeModals();return}
 const own=boxOwner(k);$('#bTitle').textContent=dd.n;
 $('#bInfo').textContent=(dd.ct==='display'?'Items are shown on the block. ':'Items are hidden. ')+'Slots '+c.it.length+'/'+dd.slots+(own?'':' (view only)');
 const L=$('#bList');L.textContent='';if(!c.it.length)L.append(document.createTextNode('Empty'));
 c.it.forEach(([id,n])=>{const r=document.createElement('div');r.className='frow';const ic=icon(id);ic.style.cssText='width:24px;height:24px;image-rendering:pixelated';r.append(ic);
  const sp2=document.createElement('span');sp2.textContent=DEF[id].n+' x'+n;r.append(sp2);
  if(own){const b=document.createElement('button');b.className='btn';b.textContent='Take';b.onclick=()=>boxTake(id);r.append(b)}L.append(r)});
 $('#bPutRow').hidden=!own;
 if(own){const sel=$('#bSel');sel.textContent='';Object.keys(inv).map(Number).filter(i=>inv[i]>0&&DEF[i]&&!DEF[i].perm).forEach(i=>{const o=document.createElement('option');o.value=i;o.textContent=DEF[i].n+' ('+inv[i]+')';sel.append(o)})}}
function boxAdd(k,id,n){const c=CT[k],dd=DEF[M[k]];if(!c||!dd||!dd.ct)return false;const e=c.it.find(x=>x[0]===id);
 if(e)e[1]+=n;else if(c.it.length<dd.slots)c.it.push([id,n]);else return false;return true}
function boxTake(id){const k=boxK,c=CT[k];if(!c||!boxOwner(k))return;const i=c.it.findIndex(x=>x[0]===id);if(i<0)return;
 const n=c.it[i][1];c.it.splice(i,1);add(id,n);contQ(k);refreshHotbar();saveAll();snd(760,.07,'triangle',.05,980);renderBox()}
$('#bMax').onclick=()=>{const id=+$('#bSel').value;if(inv[id]>0)$('#bQty').value=inv[id]};
$('#bPut').onclick=()=>{const k=boxK,id=+$('#bSel').value,n=Math.floor(+$('#bQty').value);
 if(!CT[k]||!boxOwner(k)||!(n>=1)||!(inv[id]>=n)||!DEF[id]||DEF[id].perm)return;
 if(!boxAdd(k,id,n)){toast(DEF[M[k]].n+' is full ('+DEF[M[k]].slots+' slots)');return}
 inv[id]-=n;if(inv[id]<=0)delete inv[id];contQ(k);refreshHotbar();saveAll();snd(240,.07,'triangle',.05,330);renderBox()};
$('#bNear').onclick=()=>{const k=boxK;if(!CT[k]||!boxOwner(k))return;const bx=Math.floor(k/H)+.5,by=k%H+.5;let moved=0,full=false;
 for(let i=DR.length-1;i>=0;i--){const d=DR[i];if(d.id==='g'||!DEF[d.id]||DEF[d.id].perm||Math.hypot(d.x-bx,d.y-by)>6)continue;
  if(!boxAdd(k,d.id,d.n)){full=true;continue}DR.splice(i,1);if(me)DQ.push(['t',d.i]);moved++}
 if(moved){contQ(k);dirty=true;ldirty=true;snd(240,.07,'triangle',.05,330)}
 toast(moved?'Stored '+moved+' drop'+(moved>1?'s':''):full?DEF[M[k]].n+' is full':'No drops nearby');renderBox()};
{let ep=CLRK(),warned=false;
 setInterval(()=>{if(!M)return;const now=Date.now(),e2=Math.floor(now/CLEAR_MS);
  if(e2!==ep){ep=e2;warned=false;if(DR.length){DR.length=0;if(canEdit()){dirty=true;ldirty=true}toast('Loose drops were cleared. Items in Chests and Display Boxes are safe.')}}
  else if(!warned&&CLEAR_MS-(now%CLEAR_MS)<=30000&&DR.length){warned=true;toast('Loose drops will be cleared in 30s. Store them in a Chest or Display Box!')}},1000)}

// ---------- HUTAN: dunia grinding monster (data monster ada di items.js -> PR_NPCS) ----------
// Monster berjalan di sisi pemain masing-masing (tidak disinkronkan), jadi setiap pemain berburu monsternya sendiri.
// Pukul (tombol punch) untuk menyerang. Monster mengejar, memukul, dan menjatuhkan gems atau item custom langka.
const PROT=()=>name==='START'||isForest(name);
const NPCT={},NPCS=[],NPCQ=[],FBALL=[],DMGT=[],PUNCH_DMG=10;
(window.PR_NPCS||[]).forEach(n=>{if(!n||!n.id||!n.sheet)return;const img=new Image();img.src=n.sheet;NPCT[n.id]=Object.assign({atkT:.55,atkCd:1.4,atkHit:2,kb:5,count:2,respawn:[8,14],aggro:9,range:1.1,w:.7,h:1.6},n,{img})});
function npcSpawn(T0,far){
 for(let k=0;k<50;k++){
  // respawn muncul di sekitar pemain (di luar layar) supaya grinding tidak sepi walau world sangat besar
  const x=far?clamp(P.x+(Math.random()<.5?-1:1)*(16+Math.random()*34),2,W-2):2+Math.random()*(W-4),cx=Math.floor(x);if(SU[cx]==null||Math.abs(x-P.x)<(far?14:6))continue;
  if(T0.boss&&(Math.abs(x-SPAWN.x)<40||NPCS.some(m=>m.t.boss&&m.st!=='die'&&Math.abs(m.x-x)<80)))continue;   // boss jauh dari titik awal & antar boss
  const gy=SU[cx];if(isS(cx,gy-1)||isS(cx,gy-2)||isS(cx,gy-3))continue;
  NPCS.push({t:T0,x,y:T0.fly?Math.max(3,gy-3-Math.random()*2):gy-.001,vx:0,vy:0,kvx:0,f:Math.random()<.5?1:-1,hp:T0.hp,st:'idle',at:Math.random()*3,cd:1+Math.random(),hurt:0,dead:0,g:false,wt:0,wd:0,hit:false});return true}return false}
const MOB_DENS=1.6,RESP_K=.4;   // kepadatan mob (x jumlah per 80 petak) dan percepatan respawn di hutan
const npcCount=T0=>T0.boss?T0.count:Math.max(T0.count,Math.round(T0.count*(W/W_NORM)*MOB_DENS));
function npcReset(){HFX.length=0;NPCS.length=0;NPCQ.length=0;FBALL.length=0;DMGT.length=0;if(!isForest(name))return;
 for(const id in NPCT){const T0=NPCT[id];for(let i=0,n=npcCount(T0);i<n;i++)npcSpawn(T0,false)}}
function hitPlayer(d,from){if(hurtT>0||hp<=0)return;hurtT=narOn()?1.3:1;d=d*(1-narArmor());d=Math.max(1,Math.round(d));skHurtFx();hp-=d;regT=0;regF=0;dmgPop(d);drawHp();burst(P.x,P.y-.5,'#ff3b3b',10);snd(130,.18,'sawtooth',.06,60);
 $('#flash').classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>$('#flash').classList.remove('on')));
 const sg=Math.sign(P.x-from.x)||1;P.vx=sg*7;P.vy=-5;P.g=false;P.co=0;
 if(hp<=0)die('Slain by '+(from.t?from.t.name:'a monster'))}
function rareDrop(id){
 if(inv[id]){gems+=40;toast('Duplicate '+DEF[id].n+'! +40 gems')}else{inv[id]=1;toast('RARE DROP! '+DEF[id].n)}
 burst(P.x,P.y-.8,'#ffd84a',22);snd(660,.12,'triangle',.06,1320);setTimeout(()=>snd(880,.18,'triangle',.06,1760),120);refreshHotbar();saveAll()}
function npcKill(n){const T0=n.t;narKill();qAdd('kill',1);if(T0.boss){for(let q=0;q<4;q++)narKill();toast('BOSS DEFEATED: '+T0.name+'!');narFlash('rgba(255,210,120,.7)',500);burst(n.x,n.y-T0.h*.5,'#ffd34a',30)}n.st='die';n.dead=0;n.hp=0;n.vx=0;n.at=0;snd(110,.25,'sawtooth',.06,50);burst(n.x,n.y-T0.h*.5,'#c8d6a0',14);
 const gm=T0.gems;if(gm&&Math.random()<(gm[2]==null?1:gm[2]))spawnDrop('g',rnd(gm[0],gm[1]),n.x,n.y-.6);
 (T0.custom||[]).forEach(([id,ch])=>{if(DEF[id]&&Math.random()<ch)rareDrop(id)});
 (T0.drops||[]).forEach(([id,ch,q])=>{if(DEF[id]&&Math.random()<ch)spawnDrop(id,q||1,n.x+(Math.random()-.5)*.8,n.y-.8)});
 NPCQ.push({t:T0,l:rnd(T0.respawn[0],T0.respawn[1])*(T0.boss?1:RESP_K)})}
const wpn=()=>eqItems(look).find(i=>i.weapon&&i.dmg),dmgNow=()=>{const w=wpn();return Math.round((w?w.dmg*(w.style==='mount'&&P.mt?MSEQ[P.mt.k].mul:1)*(CAEL.crit?1.6:1):PUNCH_DMG)*narDmgK())};
let RNG=0,farT=0;
// area serang: kotak 3 blok ke atas, bawah, kiri, kanan dari pemain
const inBox=n=>{const T0=n.t;return Math.abs(n.x-P.x)-T0.w/2<=atkR()&&Math.abs((n.y-T0.h*.5)-(P.y-.5))-T0.h/2<=atkR()};
function npcPick(){if(!isForest(name))return null;let best=null,bd=1e9;
 for(const n of NPCS){if(n.st==='die'||!inBox(n))continue;
  const d=Math.hypot(n.x-P.x,(n.y-n.t.h*.5)-(P.y-.5))+(((n.x-P.x)*P.f)>=-.3?0:2.5);if(d<bd){bd=d;best=n}}return best}
function npcAtPointer(){if(!isForest(name))return null;
 for(const n of NPCS){if(n.st==='die')continue;const T0=n.t;
  if(Math.abs(PTRW.x-n.x)<=T0.w/2+.5&&PTRW.y<=n.y+.35&&PTRW.y>=n.y-T0.h-.35)return n}return null}
function npcStrike(n){const T0=n.t,d=dmgNow(),dx=n.x-P.x;
 if(Math.abs(dx)>.15)P.f=dx>0?1:-1;
 const dyc=(n.y-T0.h*.5)-(P.y-.8);P.aim=clamp(Math.atan2(dyc,Math.max(Math.abs(dx),.5)),-1.25,1.25);P.aimD=Math.hypot(dx,dyc);RNG=.7;
 n.hp-=d;n.hurt=.18;n.kvx=(dx>=0?1:-1)*T0.kb;if(T0.fly)n.vy=-2;n.at=n.st==='atk'?n.at:0;DMGT.push({x:n.x,y:n.y-T0.h,t:0,v:d});skHitFx(n);skVamp();
 burst(n.x,n.y-T0.h*.5,wpn()?'#a070ff':'#ffffff',wpn()?10:6);snd(240,.07,'square',.05,120);if(wpn())snd(90,.14,'sawtooth',.06,40);
 {const wi=wpn();if(wi&&(wi.impact||wi.slashDir))impactAt(n.x,n.y-T0.h*.5)}if(n.hp<=0)npcKill(n);return true}
function swing(){P.sc=(P.sc|0)+1;narSwing();const w=wpn();if(w&&w.style==='mount'){mountStart();return}pcd=w&&w.hit?w.hit.dur+.02:w?.36:.32;P.pt=w&&w.hit?w.hit.dur:.3;P.arm=.15;snd(wpn()?320:200,.08,'square',.05,90)}
function npcMove(n,dt,T0){   // ground physics with walls, 1-tile jumps and one-way platforms
 const hw=T0.w/2,sg=Math.sign(n.vx+n.kvx);let vx=n.vx+n.kvx;n.kvx*=Math.pow(.02,dt);if(Math.abs(n.kvx)<.2)n.kvx=0;
 if(vx){const nx=n.x+vx*dt,ex=Math.floor(nx+sg*hw);
  if(isS(ex,Math.floor(n.y-.2))||isS(ex,Math.floor(n.y-.9))){if(n.g&&!isS(ex,Math.floor(n.y-1.4))&&!isS(ex,Math.floor(n.y-2.3))&&Math.abs(n.kvx)<1)n.vy=-9.5;else n.vx=0}
  else n.x=clamp(nx,1.5,W-1.5)}
 n.vy=Math.min(n.vy+40*dt,25);const ny=n.y+n.vy*dt,fx=Math.floor(n.x);n.g=false;
 if(n.vy>0){const fy=Math.floor(ny);if(isS(fx,fy)||(isPF(fx,fy)&&n.y<=fy+.001)){n.y=fy-.001;n.vy=0;n.g=true}else n.y=ny}
 else{if(isS(fx,Math.floor(ny-T0.h)))n.vy=0;else n.y=ny}}
function npcFly(n,dt,T0,tx,ty){const sp=T0.speed;let dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy)||1;if(d>.3){dx=dx/d*sp;dy=dy/d*sp}else{dx=dy=0}
 dx+=n.kvx;n.kvx*=Math.pow(.02,dt);if(Math.abs(n.kvx)<.2)n.kvx=0;n.vy*=Math.pow(.05,dt);dy+=n.vy;
 const nx=n.x+dx*dt,ny=n.y+dy*dt;if(!isS(Math.floor(nx),Math.floor(n.y-T0.h*.5)))n.x=clamp(nx,1.5,W-1.5);if(!isS(Math.floor(n.x),Math.floor(ny-T0.h*.5))&&ny>2&&ny<H-4)n.y=ny;n.vx=dx}
function npcUpdate(dt){
 for(let i=DMGT.length-1;i>=0;i--){DMGT[i].t+=dt;if(DMGT[i].t>.7)DMGT.splice(i,1)}
 for(let i=HFX.length-1;i>=0;i--){HFX[i].t+=dt;if(HFX[i].t>HFX[i].dur)HFX.splice(i,1)}
 if(!isForest(name)||!playing)return;
 for(let i=NPCQ.length-1;i>=0;i--){NPCQ[i].l-=dt;if(NPCQ[i].l<=0){const q=NPCQ[i].t;if(NPCS.filter(n=>n.t===q&&n.st!=='die').length<npcCount(q))npcSpawn(q,!q.boss);NPCQ.splice(i,1)}}
 for(let i=FBALL.length-1;i>=0;i--){const b=FBALL[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;
  if(b.l<=0||isS(Math.floor(b.x),Math.floor(b.y))){burst(b.x,b.y,'#ff8a2a',5);FBALL.splice(i,1);continue}
  if(Math.hypot(b.x-P.x,b.y-(P.y-.5))<.5){hitPlayer(b.d,b.o);burst(b.x,b.y,'#ff8a2a',8);FBALL.splice(i,1)}}
 for(let i=NPCS.length-1;i>=0;i--){const n=NPCS[i],T0=n.t;if(n.st!=='die'&&Math.abs(n.x-P.x)>70)continue;   // mob jauh "tidur" (hemat CPU di world besar)
  n.at+=dt;n.hurt=Math.max(0,n.hurt-dt);n.cd-=dt;
  if(n.y>H+2){NPCS.splice(i,1);NPCQ.push({t:T0,l:3});continue}
  if(n.st==='die'){n.dead+=dt;n.vx=0;if(T0.fly){n.vy+=30*dt;const ny=n.y+n.vy*dt;if(isS(Math.floor(n.x),Math.floor(ny)))n.vy=0;else n.y=ny}else npcMove(n,dt,T0);if(n.dead>1.7)NPCS.splice(i,1);continue}
  const dx=P.x-n.x,dy=(P.y-.5)-(n.y-T0.h*.5),adx=Math.abs(dx),near=hp>0&&adx<T0.aggro&&Math.abs(dy)<7;
  if(near&&n.st!=='atk')n.f=dx>0?1:-1;
  if(n.st==='atk'){const fr=Math.min(3,Math.floor(n.at/T0.atkT*4));
   if(!n.hit&&fr>=T0.atkHit){n.hit=true;
    if(T0.fly||T0.shoot){const sx=n.x+n.f*.6,sy=n.y-T0.h*.5,ax=P.x-sx,ay=(P.y-.5)-sy,ad=Math.hypot(ax,ay)||1;FBALL.push({x:sx,y:sy,vx:ax/ad*(T0.fire||8),vy:ay/ad*(T0.fire||8),l:T0.boss?4:3,d:T0.dmg,o:n,c:T0.orb});snd(520,.15,'sawtooth',.05,260)}
    else if(((P.x-n.x)*n.f)>-.3&&adx<T0.range+T0.w/2+PW+.35&&Math.abs(dy)<T0.h*.5+.5){hitPlayer(T0.dmg,n)}}
   if(n.at>=T0.atkT){n.st='idle';n.cd=T0.atkCd*(.8+Math.random()*.4)*(T0.boss&&n.hp<T0.hp*.3?.7:1)}
   if(!T0.fly){n.vx=0;npcMove(n,dt,T0)}else npcFly(n,dt,T0,n.x,n.y);continue}
  if(T0.fly){
   if(near){const hd=T0.hover||4.5,tx=P.x-Math.sign(dx||1)*hd,ty=P.y-1.7+Math.sin(n.at*2)*.4;npcFly(n,dt,T0,tx,ty);
    if(n.cd<=0&&adx<(T0.range||8)){n.st='atk';n.at=0;n.hit=false}}
   else{npcFly(n,dt,T0,n.x+Math.sin(n.at*.7)*3,n.y+Math.sin(n.at*1.3)*1.5)}
   n.st=n.st==='atk'?'atk':'idle';continue}
  if(near){
   if(adx>T0.range*.85){n.vx=Math.sign(dx)*T0.speed*(T0.boss&&n.hp<T0.hp*.3?1.4:1);n.st='walk'}
   else{n.vx=0;n.st='idle';if(n.cd<=0&&Math.abs(dy)<T0.h*.5+.6){n.st='atk';n.at=0;n.hit=false}}}
  else{n.wt-=dt;if(n.wt<=0){n.wd=[-1,0,1][rnd(0,2)];n.wt=1.5+Math.random()*2.5}n.vx=n.wd*T0.speed*.45;if(n.wd)n.f=n.wd;n.st=n.wd?'walk':'idle'}
  npcMove(n,dt,T0)}}
function npcDraw(c,t,ts){
 for(const n of NPCS){const T0=n.t,im=T0.img;if(!im.complete||!im.naturalWidth)continue;
  const px=Math.round(n.x*ts+OX),py=Math.round(n.y*ts+OY),sc=T0.h*ts/T0.body,dw=T0.cw*sc,dh=T0.ch*sc;
  if(px<-dw||px>cv.width+dw||py<-dh||py>cv.height+dh*2)continue;
  let fr;if(n.st==='die')fr=11+(n.dead<.28?0:1);else if(n.st==='atk')fr=7+Math.min(3,Math.floor(n.at/T0.atkT*4));
  else if(n.st==='walk'||(T0.fly&&Math.abs(n.vx)>.5))fr=3+Math.floor(n.at*9)%4;else fr=Math.floor(n.at*5)%3;
  if(T0.hitFrame&&n.hurt>0&&n.st!=='die'&&n.st!=='atk')fr=13;
  const al=n.st==='die'&&n.dead>1.1?Math.max(0,1-(n.dead-1.1)/.6):1,bob=T0.fly&&n.st!=='die'?Math.sin(n.at*3)*ts*.06:0;
  if(T0.fly&&n.st!=='die'){c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(px,Math.round((SU[Math.floor(n.x)]||n.y)*ts+OY),ts*.3,ts*.07,0,0,7);c.fill()}
  c.save();c.globalAlpha=al;c.translate(px,py+bob);if(n.f<0)c.scale(-1,1);if(T0.boss&&n.st==='idle')c.scale(1,1+Math.sin(n.at*2.2)*.014);
  const dx0=-dw/2,dy0=-dh+sc;c.drawImage(im,fr*T0.cw,0,T0.cw,T0.ch,dx0,dy0,dw,dh);
  if(T0.boss&&n.st!=='die'&&n.hp<T0.hp*.3){c.globalCompositeOperation='lighter';c.globalAlpha=(.18+.14*Math.sin(n.at*10))*al;c.drawImage(im,fr*T0.cw,0,T0.cw,T0.ch,dx0,dy0,dw,dh);c.globalCompositeOperation='source-over';c.globalAlpha=al}
  if(n.hurt>0){c.globalCompositeOperation='lighter';c.globalAlpha=.55*al;c.drawImage(im,fr*T0.cw,0,T0.cw,T0.ch,dx0,dy0,dw,dh)}c.restore();
  if(!T0.boss&&n.st!=='die'&&n.hp<T0.hp){const bw=Math.round(ts*.9),bh=Math.max(3,Math.round(ts*.1)),bx=px-bw/2,by=Math.round(py-T0.h*ts-bh*3);
   c.fillStyle='#000';c.fillRect(bx-1,by-1,bw+2,bh+2);c.fillStyle='#5a1a1a';c.fillRect(bx,by,bw,bh);c.fillStyle=n.hp/T0.hp>.4?'#6edb4a':'#ff5a4a';c.fillRect(bx,by,Math.round(bw*Math.max(0,n.hp)/T0.hp),bh)}}
 {let bs=null,bd=1e9;for(const n of NPCS){if(!n.t.boss||n.st==='die')continue;const d=Math.abs(n.x-P.x);if(d<bd){bd=d;bs=n}}
  if(bs&&isForest(name)){const k=cv.width/Math.max(1,innerWidth),T0=bs.t,bw=Math.min(cv.width*.5,440*k),bh=12*k,bx=(cv.width-bw)/2,by=118*k;c.save();c.textBaseline='bottom';c.textAlign='center';c.font=Math.round(10*k)+'px "Press Start 2P",monospace';
   if(bd<26){if(!bs.ann){bs.ann=1;toast('BOSS: '+T0.name+'!');snd(90,.6,'sawtooth',.08,40)}
    c.fillStyle='#000';c.fillText(T0.name.toUpperCase(),cv.width/2+k,by-5*k+k);c.fillStyle='#ffd0d0';c.fillText(T0.name.toUpperCase(),cv.width/2,by-5*k);
    c.fillStyle='#000';c.fillRect(bx-2*k,by-2*k,bw+4*k,bh+4*k);c.fillStyle='#3a0c0c';c.fillRect(bx,by,bw,bh);c.fillStyle=bs.hp/T0.hp>.3?'#d83a3a':'#ff9a2e';c.fillRect(bx,by,bw*Math.max(0,bs.hp)/T0.hp,bh)}
   else{c.globalAlpha=.85;c.font=Math.round(8*k)+'px "Press Start 2P",monospace';const t0='BOSS '+(bs.x>P.x?'>> ':'<< ')+Math.round(bd)+'m';c.fillStyle='#000';c.fillText(t0,cv.width/2+k,by+k);c.fillStyle='#ffb0b0';c.fillText(t0,cv.width/2,by)}
   c.restore()}}
 for(const b of FBALL){const px=Math.round(b.x*ts+OX),py=Math.round(b.y*ts+OY),oc=b.c||['255,140,40','#ff8a2a','#ffe08a'],r=ts*(b.o&&b.o.t.boss?.26:.14);c.fillStyle='rgba('+oc[0]+',.35)';c.beginPath();c.arc(px,py,r*2,0,7);c.fill();c.fillStyle=oc[1];c.beginPath();c.arc(px,py,r,0,7);c.fill();c.fillStyle=oc[2];c.beginPath();c.arc(px,py,r*.5,0,7);c.fill()}
 if(HFX.length){for(const e of HFX){const fim=e.im||FXIMG;if(!fim.complete||!fim.naturalWidth)continue;const p=e.t/e.dur,w=e.sz*(.55+.6*Math.min(1,p*2))*ts;c.save();c.translate(e.x*ts+OX,e.y*ts+OY);c.rotate(e.r);c.globalAlpha=Math.max(0,1-p*p);c.drawImage(fim,e.fi*160,0,160,160,-w/2,-w/2,w,w);c.restore()}c.globalAlpha=1}
 if(DMGT.length){c.textAlign='center';c.textBaseline='middle';c.font=`${Math.round(3.6*Z)}px "Press Start 2P",monospace`;
  for(const d of DMGT){const px=Math.round(d.x*ts+OX),py=Math.round(d.y*ts+OY-d.t*ts*1.2);c.globalAlpha=Math.max(0,1-d.t/.7);c.fillStyle='#000';c.fillText(d.v,px+Z/2,py+Z/2);c.fillStyle=d.pl?'#ff4a5a':'#ffd84a';c.fillText(d.v,px,py)}c.globalAlpha=1;c.textAlign='left'}}

// ---------- world sync, staff, save-on-exit ----------
function applyEdit(uid,x,y,v){
 const sn=String((RP[uid]||{}).name||'').toLowerCase();
 if(PROT()&&!WS.locked&&!isMod(sn))return;
 if(WS.locked&&!(uid===WS.owner||WS.access.includes(sn)))return;
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||x>=W-1||y<1||y>=H-2||(v!==0&&v!==-1&&!DEF[v]))return;
 const k=x*H+y;if(v===-1){BG[k]=2;delete DMG[k];return}if(v===10)SPAWN={x:x+.5,y:y+1-.001};if(v===0&&M[k]!==0)BG[k]=1;set(x,y,v);delete DMG[k];if(CT[k]&&!(DEF[v]&&DEF[v].ct))delete CT[k];if(v==12)SAP[k]=Date.now();else delete SAP[k]}
function applyData(w){let d;try{d=JSON.parse(w.data)}catch(e){return}const m=d&&d.m&&dec(d.m);if(!m)return;
 M=m;BG=(d.b&&dec(d.b))||BG;loadCT(d);if(d.su)SU=d.su;SAP={};DMG={};const now=Date.now();(d.s||[]).forEach(([i,t])=>{const g=GROWS[M[i]];if(!g)return;if(now-t>=g[1]*1e3)M[i]=g[0];else SAP[i]=t});stamp=w.updated_at||''}
async function syncWorld(){
 if(!me||!inWorld||syncing||claiming||!Net.worldMeta)return;syncing=true;const nm=name,quiet=()=>performance.now()-lastEdit>4000&&!dirty&&!EQ.length;
 try{
  if(noSave){const w=await Net.getWorld(nm);if(nm===name){if(w)applyData(w);noSave=false;toast('World loaded')}}
  else{const r=await Net.worldMeta(nm);
   if(r&&nm===name){WS={owner:r.owner,ownerName:r.owner_name||'',locked:!!r.locked,access:norm(r.access),banned:norm(r.banned)};updWorldLabel();
    if(WS.locked&&WS.banned.includes(me.username.toLowerCase())&&!isMod(me.username)){toast('You are banned from '+nm);syncing=false;enterWorld('START');return}
    if(stamp&&r.updated_at!==stamp&&quiet()){const w=await Net.getWorld(nm);if(w&&nm===name&&quiet())applyData(w)}
    stamp=r.updated_at||stamp}}}
 catch(e){}syncing=false}
setInterval(syncWorld,8000);
function flushNow(){
 const prof=me&&JSON.stringify({gems,inv,look})!==lastProf?{gems,inv,look}:null,wd=me&&dirty&&canEdit()?wdata():null;
 if(me&&Net.flush)Net.flush(name,wd,prof);
 saveAll()}

// ---------- Gold Lock <-> Diamond Lock (double-tap) ----------
let lastTap={id:-1,t:0};
function slotTap(id){const n=performance.now(),dbl=lastTap.id===id&&n-lastTap.t<450;lastTap={id,t:n};
 if(dbl&&(id===40||id===41)){lockConvert(id);return}sel=id;refreshHotbar()}
function lockConvert(id){
 if(id===40){if((inv[40]||0)>=100){inv[40]-=100;if(!inv[40])delete inv[40];add(41,1);toast('100 Gold Locks became 1 Diamond Lock');snd(520,.2,'triangle',.06,1040)}else{toast('You need 100 Gold Locks ('+(inv[40]||0)+' now)');return}}
 else if((inv[41]||0)>0){inv[41]--;if(!inv[41])delete inv[41];add(40,100);toast('Diamond Lock split into 100 Gold Locks');snd(400,.2,'triangle',.06,300)}
 refreshHotbar();saveAll()}

// ---------- custom HUD ----------
let hudEdit=false,HUD={},hsel=null;
const HUDN={side:'Sidebar',chat:'Chat',dock:'Hotbar',tL:'Left button',tR:'Right button',tJ:'Jump button',tP:'Punch button',tW:'Caelus switch button'};
try{HUD=JSON.parse(localStorage.getItem('pr1hud'))||{}}catch(e){HUD={}}
function hudApply(id){const el=$('#'+id),h=HUD[id];
 if(!h){['left','top','right','bottom','transform'].forEach(k=>el.style[k]='');return}
 el.style.left=h.x*innerWidth+'px';el.style.top=h.y*innerHeight+'px';el.style.right='auto';el.style.bottom='auto';el.style.transform=`translate(-50%,-50%) scale(${h.s})`}
const hudApplyAll=()=>Object.keys(HUDN).forEach(hudApply);
const hudSave=()=>{try{localStorage.setItem('pr1hud',JSON.stringify(HUD))}catch(e){}};
function hudSelect(id){hsel=id;Object.keys(HUDN).forEach(k=>$('#'+k).classList.toggle('sel',k===id));
 $('#hsel').textContent=id?HUDN[id]+' selected. Drag to move.':'Tap an element, then drag it';if(id&&HUD[id])$('#hsz').value=Math.round(HUD[id].s*100)}
function hudMode(v){if(v&&!playing)return;hudEdit=v;document.body.classList.toggle('hudedit',v);$('#hudbar').hidden=!v;closeModals();openPack(false);hudSelect(null);if(!v)hudSave()}
Object.keys(HUDN).forEach(id=>{const el=$('#'+id);el.classList.add('hudel');
 el.addEventListener('pointerdown',e=>{if(!hudEdit)return;e.preventDefault();e.stopPropagation();
  const r=el.getBoundingClientRect();if(!HUD[id])HUD[id]={x:(r.left+r.width/2)/innerWidth,y:(r.top+r.height/2)/innerHeight,s:1};
  hudSelect(id);const dx=e.clientX-HUD[id].x*innerWidth,dy=e.clientY-HUD[id].y*innerHeight;try{el.setPointerCapture(e.pointerId)}catch(_){}
  const mv=ev=>{HUD[id].x=clamp((ev.clientX-dx)/innerWidth,.02,.98);HUD[id].y=clamp((ev.clientY-dy)/innerHeight,.03,.97);hudApply(id)};
  const up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);hudSave()};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)},true)});
$('#hsz').oninput=()=>{if(hsel&&HUD[hsel]){HUD[hsel].s=+$('#hsz').value/100;hudApply(hsel);hudSave()}};
$('#hrs').onclick=()=>{if(hsel){delete HUD[hsel];hudApply(hsel);hudSelect(hsel);hudSave()}};
$('#hall').onclick=()=>{HUD={};hudApplyAll();hudSelect(null);hudSave()};
$('#hdn').onclick=()=>hudMode(false);$('#bH').onclick=()=>hudMode(true);
$('#hpad').onchange=e=>{document.body.classList.toggle('pad',e.target.checked);try{localStorage.setItem('pr1pad',e.target.checked?'1':'0')}catch(_){}};
{let pd;try{pd=localStorage.getItem('pr1pad')}catch(e){}if(pd===null||pd===undefined)pd=matchMedia('(pointer:coarse)').matches?'1':'0';
 document.body.classList.toggle('pad',pd==='1');$('#hpad').checked=pd==='1'}
addEventListener('resize',hudApplyAll);hudApplyAll();

// ---------- accounts / title ----------
function applyLogin({user,profile}){me={id:user.id,username:profile.username};myRole=profile.role||'player';gems=profile.gems;inv=profile.inv||{};look=Object.assign(look0(),profile.look||{});const bk=lsGet('pr1p:'+user.id);if(bk&&bk.u){gems=bk.g;inv=bk.inv||inv;look=Object.assign(look0(),bk.look||{});lastProf=''}else lastProf=JSON.stringify({gems,inv,look});lobbyInit()}
async function auth(kind){
 const u=$('#au').value.trim(),p=$('#ap').value,msg=$('#amsg');msg.textContent='Working...';
 try{const r=kind==='up'?await Net.signUp(u,p):await Net.signIn(u,p);
  await saveWorld();dirty=false;applyLogin(r);msg.textContent='';
  await loadWorld(localStorage.getItem('pr1last'));refreshHotbar();start()}
 catch(e){msg.textContent=e.message}}
$('#aIn').onclick=()=>auth('in');$('#aUp').onclick=()=>auth('up');
$('#ap').addEventListener('keydown',e=>{if(e.key==='Enter')auth('in')});

// ---------- boot ----------
(async()=>{
 buildIcons();drawHp();loadSet();
 let ses=null;if(Net.on){try{ses=await Net.session()}catch(e){}}
 if(ses)applyLogin(ses);
 else try{const d=JSON.parse(localStorage.getItem('pr1'));if(d){gems=d.g??50;inv=d.inv||inv;look=Object.assign(look0(),d.look)}}catch(e){}
 let w=null;try{w=ses?localStorage.getItem('pr1last'):(JSON.parse(localStorage.getItem('pr1'))||{}).w}catch(e){}
 await loadWorld(w);giveTest();refreshHotbar();
 if(ses){$('#auth').hidden=true;$('#welcome').hidden=false;$('#welcome').textContent='Welcome back, '+me.username;$('#play').textContent='Play';$('#play').classList.add('go')}
 else if(!Net.on){$('#auth').innerHTML='<p style="color:#b09a74;font-size:8px;line-height:1.8">Online features (accounts, multiplayer, locks) are off until Supabase is set in config.js. You can still play offline.</p>'}
 let last=0;
 const loop=ms=>{const t=ms/1000,dt=Math.min(.05,t-last||.016);last=t;try{update(dt)}catch(e){soft(e)}try{draw(t)}catch(e){soft(e)}requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
})();
setInterval(saveAll,3000);
addEventListener('beforeunload',flushNow);addEventListener('pagehide',flushNow);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushNow()});
})();
