// Sprite builder: karakter gaya Growtopia (kepala besar, badan mungil), digambar prosedural dan diwarnai per look. Pure pixel buffers, tanpa canvas.
(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SKINN=['Pale','Light','Medium','Tan','Deep Tan','Dark'];
const SKINT=['#f7cdb4','#ecab89','#d38f62','#b27244','#865030','#5a3322'];
const HAIR=[['spiky','#d92f2f','Spiky Red'],['pomp','#2f6fe0','Blue Pompadour'],['mohawk','#3fc24d','Green Mohawk'],['wavy','#7a4a2b','Long Brown Wavy'],['bob','#9b4fd0','Purple Bob'],['afro','#1b1b22','Black Afro'],['messy','#2fae55','Green Messy'],['wavy','#c0392b','Long Red Wavy'],['slick','#d94a3a','Red Slick'],['spiky','#f2c94c','Spiky Blonde'],['pomp','#1f4fb0','Navy Pompadour'],['pomp','#3fc24d','Green Pompadour'],['mohawk','#2a9d44','Forest Mohawk'],['bob','#7a4a2b','Brown Bob'],['bob','#b06ae0','Lilac Bob'],['afro','#33261c','Dark Afro'],['afro','#7a4a2b','Brown Afro'],['spiky','#2f6fe0','Spiky Blue'],['messy','#f2c94c','Messy Blonde'],['wavy','#9b4fd0','Long Purple Wavy']];
const SHIRT=[['hoodie','#2f6fd0','#1d4a95','Blue Hoodie'],['tee','#3fa34d','#2a7a36','Green T-Shirt'],['armor','#a4adba','#6b7380','Armor Plate'],['vest','#c0392b','#f1f1f1','Red Vest'],['vest','#b3261e','#2b2b33','Dark Red Vest'],['sweater','#8a5a2b','#c98e63','Striped Hoodie'],['stripe','#3fa34d','#e6c229','Green Stripe'],['armor','#c3ccd8','#7b8696','Steel Plate'],['sweater','#2f7fd1','#e8e8ee','Blue Sweater'],['puffer','#c0392b','#f1f1f1','Red Puffer'],['hoodie','#5a3a2a','#3a2418','Brown Hoodie'],['tee','#e0642b','#a63f1b','Orange T-Shirt'],['armor','#8a93b8','#5e6785','Iron Plate'],['jacket','#2f6fd0','#f1f1f1','Blue Jacket'],['vest','#2f6fd0','#f1f1f1','Blue Vest'],['stripe','#2b3a67','#f1f1f1','Sailor Stripe'],['jacket','#f2c94c','#c9a227','Yellow Jacket'],['tee','#9b4fd0','#6e2fa0','Purple T-Shirt'],['jacket','#e8b82c','#2b2b33','Gold Jacket'],['stripe','#c0392b','#f1f1f1','Red Stripe']];
const PANTS=[['jeans','#3a5fa0','#2a4580','Denim Jeans'],['shorts','#a58d5a','#7d6a3f','Cargo Shorts'],['jeans','#26262e','#15151a','Black Trousers'],['jeans','#2f7a3a','#1f5a28','Green Slacks'],['skirt','#8a8f9c','#5e6370','Chainmail Skirt'],['track','#2f5fc0','#f1f1f1','Blue Trackpants'],['jeans','#2a3a6a','#1b2748','Dark Denim'],['track','#26262e','#3fb34d','Black Trackpants'],['shorts','#3a5fa0','#2a4580','Denim Shorts'],['skirt','#2f7a3a','#1f5a28','Green Skirt'],['jeans','#7a2a2a','#521b1b','Maroon Trousers'],['track','#3fa34d','#f1f1f1','Green Trackpants'],['jeans','#8a8f9c','#5e6370','Gray Slacks'],['shorts','#26262e','#15151a','Black Shorts'],['jeans','#c9b27a','#a38f57','Khaki Pants'],['track','#c0392b','#f1f1f1','Red Trackpants'],['skirt','#7a4a2b','#523119','Leather Skirt'],['jeans','#5a3a7a','#3b2552','Purple Slacks'],['shorts','#2f7a3a','#1f5a28','Green Shorts'],['track','#e8e8ee','#2f6fd0','White Trackpants']];
const SHOES=[['sneaker','#f1f1f1','#2f6fd0','Sneakers'],['boot','#8a5a2b','#5a3a1b','Combat Boots'],['sandal','#c9a06a','#7a5a2b','Sandals'],['formal','#1b1b22','#4a4a55','Formal Shoes'],['formal','#6b3f2f','#9a6a4a','Brown Formal'],['hiker','#b8873a','#6b4a1f','Hiker Boots'],['hightop','#d92f2f','#f1f1f1','Red High-tops'],['sandal','#8a5a2b','#4a2f18','Leather Sandals'],['sneaker','#f1f1f1','#2f6fd0','White Sneakers'],['boot','#26262e','#15151a','Black Boots'],['sneaker','#d92f2f','#f1f1f1','Red Sneakers'],['formal','#2b3a67','#4a5a8a','Navy Shoes'],['hiker','#7a8f5a','#4a5a33','Moss Hikers'],['hightop','#2f6fd0','#f1f1f1','Blue High-tops'],['sandal','#e8e8ee','#9a9aa8','White Sandals'],['boot','#7a4a2b','#4a2a18','Brown Boots'],['sneaker','#3fb34d','#f1f1f1','Green Sneakers'],['hightop','#1b1b22','#f1f1f1','Black High-tops'],['hiker','#c0392b','#7a2418','Red Hikers'],['formal','#e8e8ee','#9a9aa8','White Shoes']];
// ---------- gaya Growtopia: kepala besar bulat, badan mungil, tangan bulat, sepatu besar, garis tepi tebal ----------
// Semua digambar prosedural (bentuk + bayangan tepi), tanpa gambar eksternal. Kotak kerja 25x44, kaki di baris 43.
const CW=56,CH=56,BX=8,BY=12;
const K=[34,20,14],WHITE=[255,255,255];
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
const mul=(c,k)=>c.map(v=>clamp(Math.round(v*k),0,255));
const mkBuf=()=>new Uint8ClampedArray(CW*CH*4);
const has=(b,x,y)=>x>=0&&y>=0&&x<CW&&y<CH&&b[(y*CW+x)*4+3]>0;
function put(b,x,y,c){if(x<0||y<0||x>=CW||y>=CH)return;const i=(y*CW+x)*4;b[i]=c[0];b[i+1]=c[1];b[i+2]=c[2];b[i+3]=255}
function rect(b,x,y,w,h,c,atop){for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(atop&&!has(b,x+i,y+j))continue;put(b,x+i,y+j,c)}}
function tri(b,cx,top,h,w,c){for(let i=0;i<h;i++){const ww=Math.max(1,Math.round((i+1)*w/h));rect(b,cx-(ww>>1),top+i,ww,1,c)}}
function disc(b,cx,cy,rx,ry,c){for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-y*y/(ry*ry)));rect(b,cx-w,cy+y,w*2+1,1,c)}}
function blit(dst,src,outline){
 if(outline)for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(!has(src,x,y)&&(has(src,x-1,y)||has(src,x+1,y)||has(src,x,y-1)||has(src,x,y+1)))put(dst,x,y,K);
 for(let i=0;i<src.length;i+=4)if(src[i+3]){dst[i]=src[i];dst[i+1]=src[i+1];dst[i+2]=src[i+2];dst[i+3]=255}}

// ---------- kepala ----------
const HCX=12,HCY=11.5,HRX=10.6,HRY=11.2,HPW=2.6;
const inHead=(x,y)=>Math.pow(Math.abs(x-HCX)/HRX,HPW)+Math.pow(Math.abs(y-HCY)/HRY,HPW)<=1;
const HS=[];for(let y=0;y<24;y++){let a=-1,z=-1;for(let x=0;x<25;x++)if(inHead(x,y)){if(a<0)a=x;z=x}HS[y]=a<0?null:[a,z]}

// ---------- ekspresi wajah: grid 15x15, asal di (6,7) pada kotak kerja; mata menoleh ke kanan ----------
const FACE_COL={K:K,W:[255,255,255],D:[168,48,48],T:[108,196,240],P:[255,143,122],B:[90,140,240]};
const FW=15,FH=15,FX=6,FY=7;
const cutEye=(base,fn)=>base.map((row,y)=>[...row].map((ch,x)=>{const ly=Math.floor(fn(x));return y<ly?'.':y===ly?(ch==='.'?'.':'K'):ch}).join(''));
const EYE={
 open:['.KKKK.','KWWWWK','KWWWKK','KWWKKK','KWWKKK','KWWKKK','KWWWWK','.KKKK.'],
 wide:['.KKKK.','KWWWWK','KWWWWK','KWKKWK','KWKKWK','KWWWWK','KWWWWK','.KKKK.'],
 happy:['......','......','......','..KK..','.K..K.','K....K','......','......'],
 shut:['......','......','......','......','KKKKKK','......','......','......'],
 lid:['......','......','KKKKKK','KWWKKK','KWWKKK','KWWWWK','.KKKK.','......']};
EYE.angryL=cutEye(EYE.open,x=>1+x*.6);EYE.angryR=cutEye(EYE.open,x=>1+(5-x)*.6);
EYE.sadL=cutEye(EYE.open,x=>3-x*.35);EYE.sadR=cutEye(EYE.open,x=>3-(5-x)*.35);
const MOUTH={
 flat:['KKKKK'],smile:['K...K','.KKK.'],grin:['K.....K','.KKKKK.'],frown:['.KKK.','K...K'],wavy:['K.K.K','.K.K.'],
 laugh:['KKKKKKK','KWWWWWK','KDDDDDK','.KDDDK.'],open:['.KKK.','KDDDK','.KKK.'],oh:['.KKK.','KDDDK','KDDDK','.KKK.'],
 rage:['KKKKKKK','KWKWKWK','KDDDDDK','.KKKKK.'],small:['.KK.','K..K','.KK.']};
function mkFace(eL,eR,mouth,ex,mx){
 const g=Array.from({length:FH},()=>Array(FW).fill('.')),pp=(pat,ox,oy)=>pat.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'&&g[oy+j]&&g[oy+j][ox+i]!==undefined)g[oy+j][ox+i]=ch}));
 pp(eL,1,2);pp(eR,8,2);if(mouth)pp(mouth,7+(mx||0)-(mouth[0].length>>1),11);
 (ex||[]).forEach(([x,y,c])=>{if(g[y]&&g[y][x]!==undefined)g[y][x]=c});return g.map(r=>r.join(''))}
const TEARS=[[2,10,'T'],[2,11,'T'],[2,12,'T'],[12,10,'T'],[12,11,'T'],[12,12,'T']],BLUSH=[[0,10,'P'],[1,10,'P'],[0,11,'P'],[1,11,'P'],[13,10,'P'],[14,10,'P'],[13,11,'P'],[14,11,'P']];
const FACES=[
 mkFace(EYE.open,EYE.open,MOUTH.flat),                                        // 0 biasa
 mkFace(EYE.open,EYE.open,MOUTH.grin),                                        // 1 senyum
 mkFace(EYE.happy,EYE.happy,MOUTH.laugh),                                     // 2 tawa
 mkFace(EYE.happy,EYE.happy,MOUTH.smile,BLUSH),                               // 3 senang
 mkFace(EYE.angryL,EYE.angryR,MOUTH.frown),                                   // 4 marah
 mkFace(EYE.angryL,EYE.angryR,MOUTH.rage),                                    // 5 murka
 mkFace(EYE.open,EYE.open,MOUTH.open,TEARS),                                  // 6 menangis
 mkFace(EYE.sadL,EYE.sadR,MOUTH.frown,[[2,10,'T'],[2,11,'T']]),               // 7 sedih
 mkFace(EYE.happy,EYE.happy,MOUTH.laugh,TEARS),                               // 8 haru
 mkFace(EYE.wide,EYE.wide,MOUTH.wavy,[[2,10,'T'],[2,11,'T'],[12,10,'T'],[12,11,'T'],[14,2,'T'],[14,3,'T']]), // 9 panik
 mkFace(EYE.sadL,EYE.sadR,MOUTH.wavy,[[14,2,'T'],[14,3,'T'],[14,4,'T']]),     // 10 khawatir
 mkFace(EYE.lid,EYE.lid,MOUTH.frown),                                         // 11 kecewa
 mkFace(EYE.wide,EYE.wide,MOUTH.oh),                                          // 12 kaget
 mkFace(EYE.shut,EYE.shut,MOUTH.small,[[13,0,'B'],[14,0,'B'],[13,1,'B'],[14,1,'B']]), // 13 ngantuk
 mkFace(EYE.lid,EYE.angryR,MOUTH.flat,null,2),                                // 14 serius
 mkFace(EYE.open,EYE.lid,MOUTH.wavy,null,1)];                                 // 15 bingung
const FACE_DEF=mkFace(EYE.open,EYE.open,MOUTH.smile);

// ---------- bentuk dengan garis tepi + bayangan (terang di kiri-atas, gelap di kanan-bawah) ----------
function shape(buf,x0,y0,x1,y1,test,col,dy){
 dy=dy||0;const w=x1-x0+3,m=new Uint8Array(w*(y1-y0+3)),ix=(x,y)=>(y-y0+1)*w+(x-x0+1),cf=typeof col==='function'?col:()=>col;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(test(x,y))m[ix(x,y)]=1;
 const inn=(x,y)=>x>=x0-1&&x<=x1+1&&y>=y0-1&&y<=y1+1&&m[ix(x,y)]===1;
 for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++)if(!inn(x,y)&&(inn(x-1,y)||inn(x+1,y)||inn(x,y-1)||inn(x,y+1)))put(buf,x+BX,y+BY+dy,K);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inn(x,y)){let k=1;
  if(!inn(x+1,y)||!inn(x,y+1))k=.8;else if(!inn(x+1,y+1)||!inn(x+2,y)||!inn(x,y+2))k=.91;else if(!inn(x-1,y)||!inn(x,y-1))k=1.12;
  put(buf,x+BX,y+BY+dy,mul(cf(x,y),k))}
 return{inn,D:(x,y,w2,h2,c)=>{for(let j=0;j<h2;j++)for(let i=0;i<w2;i++)if(inn(x+i,y+j))put(buf,x+i+BX,y+j+BY+dy,c)}}}

// ---------- rambut (menyesuaikan kepala besar) ----------
function hairLayers(H,back,front){
 const hs=H[0],hc=hex(H[1]),hl=mul(hc,1.4),hd=mul(hc,.66);
 const B=(x,y,w,h,c)=>rect(back,x+BX,y+BY,w,h,c),F=(x,y,w,h,c)=>rect(front,x+BX,y+BY,w,h,c);
 const FT=(cx,top,h,w,c)=>tri(front,cx+BX,top+BY,h,w,c);
 const cap=n=>{for(let r=1;r<=n;r++){const s=HS[r];if(s)F(s[0],r,s[1]-s[0]+1,1,hc)}};
 const sides=n=>{F(2,8,3,n,hc);F(20,8,3,n,hc)};
 if(hs==='spiky'){cap(7);sides(5);FT(7,-6,10,7,hc);FT(12,-11,14,8,hc);FT(18,-7,11,7,hc);FT(3,-1,7,5,hc);FT(21,-2,8,5,hc);F(11,-8,1,7,hl);F(6,-3,1,4,hl);F(17,-4,1,4,hl);F(8,3,6,1,hl)}
 else if(hs==='pomp'){cap(6);sides(5);disc(front,13+BX,-1+BY,11,7,hc);F(15,-1,9,8,hc);F(6,-6,9,1,hl);F(5,-3,3,1,hl);F(18,-3,5,1,hl);F(8,3,9,1,hl);F(13,-4,1,7,hd)}
 else if(hs==='mohawk'){cap(2);F(9,3,7,3,hc);F(9,-9,7,12,hc);FT(12,-14,6,7,hc);F(11,-8,1,10,hl);F(14,-6,1,8,hd);F(7,5,2,3,hc);F(16,5,2,3,hc)}
 else if(hs==='wavy'){B(1,2,23,27,hc);B(0,12,25,14,hc);for(const x of[3,6,18,21])B(x,12,1,15,hd);B(2,27,5,3,hc);B(10,28,6,2,hc);B(18,27,5,3,hc);cap(7);F(2,8,4,14,hc);F(19,8,4,14,hc);F(10,2,5,4,hl);F(7,5,3,3,hc);F(15,5,3,3,hc)}
 else if(hs==='bob'){B(1,3,23,19,hc);B(1,19,5,4,hc);B(19,19,5,4,hc);cap(7);F(2,8,4,12,hc);F(19,8,4,12,hc);F(7,7,12,3,hc);F(9,2,7,1,hl);F(4,10,1,5,hd);F(20,10,1,5,hd)}
 else if(hs==='afro'){disc(back,12+BX,3+BY,15,14,hc);disc(back,12+BX,-3+BY,11,9,hc);cap(5);F(6,5,14,3,hc);F(2,7,3,7,hc);F(20,7,3,7,hc);F(7,-9,5,1,hl);F(15,-6,4,1,hl);F(2,-1,3,1,hl)}
 else if(hs==='messy'){cap(6);sides(5);FT(7,-3,8,7,hc);FT(12,-6,11,7,hc);FT(18,-4,9,7,hc);FT(3,1,6,5,hc);FT(21,0,7,5,hc);F(8,6,4,3,hc);F(14,6,5,3,hc);F(11,-4,1,4,hl);F(6,-1,1,3,hl);F(9,2,6,1,hl)}
 else{cap(7);sides(5);F(4,-1,17,3,hc);F(8,-3,9,2,hc);F(9,2,8,1,hl);F(8,4,1,3,hd);F(5,6,15,2,hc)}
}

function build(L,frame){
 const H=HAIR[(L.h|0)%20],S=SHIRT[(L.s|0)%20],Pn=PANTS[(L.p|0)%20],Sh=SHOES[(L.o|0)%20],sk=hex(SKINT[(L.k|0)%6]);
 const st=S[0],c1=hex(S[1]),c2=hex(S[2]),tp=Pn[0],p1=hex(Pn[1]),p2=hex(Pn[2]),sht=Sh[0],s1=hex(Sh[1]),s2=hex(Sh[2]);
 const punch=frame>=3&&frame<7,noarm=frame===7,noarmL=frame===8,ph=frame-3,xp=(L.xp|0)===L.xp&&L.xp>=0&&L.xp<FACES.length?L.xp:-1;
 const sleeveEnd=({tee:26,vest:-1,armor:24})[st]??29;
 const back=mkBuf(),front=mkBuf(),b=mkBuf(),wing=mkBuf();
 const lift1=frame===1?-2:0,lift2=frame===2?-2:0;
 // sayap malaikat
 if(L.w&&!L.nw){const w1=[244,248,255],w2=[188,208,238];for(let k=0;k<6;k++){const y=17+k*3,ln=13-k;rect(wing,5-ln+BX,y+BY,ln,2,k%2?w2:w1);rect(wing,19+BX,y+BY,ln,2,k%2?w2:w1)}rect(wing,2+BX,15+BY,3,3,w1);rect(wing,19+BX,15+BY,4,3,w1)}
 if(!L.nh)hairLayers(H,back,front);
 // kaki + celana
 const pend=tp==='shorts'?36:tp==='skirt'?35:39,legC=(x,y)=>y<=pend?p1:sk;
 const LL=shape(b,7,34,10,39,()=>true,legC,lift1),LR=shape(b,14,34,17,39,()=>true,legC,lift2);
 if(tp==='track'){LL.D(7,34,1,6,p2);LR.D(17,34,1,6,p2)}
 else if(tp==='jeans'){LL.D(9,36,1,3,mul(p1,.72));LR.D(15,36,1,3,mul(p1,.72))}
 else if(tp==='shorts'){LL.D(7,36,4,1,p2);LR.D(14,36,4,1,p2)}
 // sepatu
 const top=({boot:37,hiker:38,hightop:37,sandal:40})[sht]??41;
 const shoe=(x0,lx,dy)=>{
  const t=(x,y)=>{if(y<40&&top<40)return x>=lx&&x<=lx+3;if(y===top)return x>=lx-1&&x<=lx+4;if(y===43&&x===x0)return false;return true};
  const col=(x,y)=>sht==='sandal'&&y<=41?sk:s1,sp=shape(b,x0,top,x0+6,43,t,col,dy);
  if(sht==='sneaker'){sp.D(x0,43,7,1,s2);sp.D(x0+4,42,3,1,s2)}
  else if(sht==='boot'){sp.D(lx,top,4,1,s2);sp.D(x0,43,7,1,mul(s1,.6))}
  else if(sht==='hiker'){sp.D(lx+1,top+1,2,1,[241,241,241]);sp.D(lx+1,top+3,2,1,[241,241,241]);sp.D(x0,43,7,1,s2)}
  else if(sht==='hightop'){sp.D(lx,top+1,4,1,s2);sp.D(lx,top+3,4,1,s2);sp.D(x0+4,41,3,2,s2)}
  else if(sht==='formal'){sp.D(x0+1,42,5,1,s2)}
  else{sp.D(x0,42,7,2,s1);sp.D(x0+2,41,1,1,s2);sp.D(x0+4,41,1,1,s2)}};
 shoe(6,7,lift1);shoe(13,14,lift2);
 // rok
 if(tp==='skirt'){shape(b,6,33,18,37,(x,y)=>x>=6-((y-33)>>1)+((y-33)>>1)*0&&true,(x,y)=>y%2?p1:mul(p1,1.15));rect(b,5+BX,37+BY,15,1,p2)}
 // lengan kiri (di belakang badan), badan, tangan
 const armC=(x,y)=>y<=sleeveEnd?c1:sk;
 let LA=null,RA=null;
 if(!noarmL)LA=shape(b,4,24,6,29,()=>true,armC);
 if(!punch&&!noarm)RA=shape(b,18,24,20,29,()=>true,armC);
 // badan
 const TO=shape(b,8,22,16,33,(x,y)=>!(y===33&&(x===8||x===16)),c1);
 if(st==='tee'){TO.D(10,24,5,1,mul(c1,.65))}
 else if(st==='hoodie'){TO.D(9,24,7,2,c2);TO.D(10,26,1,4,[244,244,248]);TO.D(14,26,1,4,[244,244,248]);TO.D(10,30,5,3,mul(c1,.72))}
 else if(st==='armor'){TO.D(8,24,9,10,mul(c1,1.1));TO.D(12,24,1,10,c2);TO.D(8,31,9,2,[74,50,32])}
 else if(st==='vest'){TO.D(11,24,3,10,c2);TO.D(8,24,1,10,mul(c1,.7));TO.D(16,24,1,10,mul(c1,.7))}
 else if(st==='sweater'){for(const y of[26,29,32]){TO.D(8,y,9,1,c2);if(LA)LA.D(4,y,3,1,c2);if(RA)RA.D(18,y,3,1,c2)}}
 else if(st==='stripe'){for(let y=24;y<=32;y+=2){TO.D(8,y,9,1,c2);if(LA&&y<=28)LA.D(4,y,3,1,c2);if(RA&&y<=28)RA.D(18,y,3,1,c2)}}
 else if(st==='puffer'){TO.D(9,24,7,2,c2);for(const y of[27,30]){TO.D(8,y,9,1,mul(c1,.62));if(LA)LA.D(4,y,3,1,mul(c1,.62));if(RA)RA.D(18,y,3,1,mul(c1,.62))}}
 else if(st==='jacket'){TO.D(12,24,1,10,c2);TO.D(9,24,7,1,mul(c1,.78));TO.D(9,30,2,1,mul(c1,.65));TO.D(14,30,2,1,mul(c1,.65))}
 if(tp==='jeans'||tp==='track'||tp==='shorts')TO.D(8,32,9,1,mul(p1,.9));   // pinggang celana
 // bahu armor
 if(st==='armor'){shape(b,3,23,7,26,(x,y)=>!(y===23&&x===3),c2);shape(b,17,23,21,26,(x,y)=>!(y===23&&x===21),c2)}
 // tangan bulat
 const hand=(cx)=>shape(b,cx-2,30,cx+2,33,(x,y)=>(x-cx)*(x-cx)+(y-31.5)*(y-31.5)<=4.6,sk);
 if(!noarmL)hand(5);
 if(!punch&&!noarm)hand(19);
 // lengan memukul
 if(punch){
  const Ln=[3,9,12,6][ph],y0=25,sl=({tee:3,vest:0,armor:2})[st]??Ln;
  shape(b,18,y0,18+Ln+1,y0+2,()=>true,(x,y)=>x-18<sl?c1:sk);
  const fx=18+Ln+1;shape(b,fx,y0-1,fx+4,y0+3,(x,y)=>!((x===fx||x===fx+4)&&(y===y0-1||y===y0+3)),sk);
  if(ph===2){rect(b,fx+7+BX,y0-3+BY,6,1,WHITE);rect(b,fx+8+BX,y0+1+BY,8,1,WHITE);rect(b,fx+7+BX,y0+5+BY,5,1,WHITE)}
 }
 // kepala + wajah
 const HD=shape(b,1,0,23,23,inHead,sk);
 const fc=xp>=0?FACES[xp]:FACE_DEF;
 for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const ch=fc[j][i];if(ch==='.')continue;const x=FX+i,y=FY+j;if(inHead(x,y)&&!(ch==='K'&&false))put(b,x+BX,y+BY,FACE_COL[ch])}
 const out=mkBuf();blit(out,wing,true);blit(out,back,true);blit(out,b,false);blit(out,front,true);
 return{w:CW,h:CH,data:out};
}
window.PRSprite={FACES,SKINN,SKINT,HAIR,SHIRT,PANTS,SHOES,build,CW,CH,CX:BX+12};
})();
