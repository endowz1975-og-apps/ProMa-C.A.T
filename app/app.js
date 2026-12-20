const $=id=>document.getElementById(id),c=$('c'),g=c.getContext('2d')
function sample(k){
let a=document.createElement('canvas');a.width=1200;a.height=630;let x=a.getContext('2d')
function rect(l,t,w,h,color,r=10){x.fillStyle=color;x.beginPath();x.roundRect(l,t,w,h,r);x.fill()}
function txt(str,l,t,size=26,color='#effaff'){x.fillStyle=color;x.font='bold '+size+'px sans-serif';x.fillText(str,l,t)}
let grad=x.createLinearGradient(0,0,1200,630);grad.addColorStop(0,'#7e919e');grad.addColorStop(.5,'#e2e8eb');grad.addColorStop(1,'#84949d');rect(0,0,1200,630,grad);rect(74,29,1052,580,'#202930',26);rect(105,60,990,518,'#102238');txt('VISION   /   02',145,119,30);txt('●   ONLINE',890,117,21,'#58e1c6')
;['履歴','ロット','検査結果','保存'].forEach((v,j)=>{rect(145,158+j*95,215,77,j===k?'#008f86':'#29445e');txt(v,198,207+j*95)})
rect(390,158,660,362,'#1e354e');txt('LOT   2026 - 081',433,218);txt('PASS',866,218,32,'#54dfb1')
for(let j=0;j<16;j++)rect(435+j*35,430-(j*37%111),21,35+j*37%111,'#3fbfb4',3)
txt('検査数    128',433,501,23);txt('合格率    100 %',800,501,23);return a}
let steps=['履歴を開く','ロットを選ぶ','検査結果を確認する','結果を保存する'].map((t,k)=>({t,d:['メニューの「履歴」を押します。','「ロット」を押し、対象の番号を選びます。','左側の「検査結果」を押して、合格率を確認します。','「保存」を押します。'][k],n:'作業票のロット番号と照合してください。',a:sample(k),z:1,x:0,y:0,m:[[3,132,148+k*95,374,245+k*95],[1,535,100+k*95,381,185+k*95]]}))
let i,s,tool=1,phone=false,start,temp
let movingMark=null,numberOverride=false
function nextStamp(p){
 let n=0
 for(let a of p.m)if(a[0]===5)n=Math.max(n,a[3])
 return n+1
}
function syncNumber(){
 if(!numberOverride)$('stampNo').value=nextStamp(pic(s,activePic))
}
$('stampNo').oninput=()=>numberOverride=true
// Hints per tool; the first is shown on selection, the rest are messages the tool shows while in use.
const toolHelp=[
 ['番号・吹き出し・元の枠をドラッグして位置を調整。余白をドラッグすると写真が動きます。'],
 ['ドラッグで矢印を描きます。押した位置が始点、離した位置が矢先です。'],
 ['ドラッグで囲んだ範囲に丸を描きます。'],
 ['ドラッグで囲んだ範囲に四角を描きます。'],
 ['クリックした位置に文字を入れます。'],
 ['クリックで連番を配置。番号は写真ごとに進みます。位置調整は「移動」で。','1〜999の番号を指定してください。','続けてクリックで連番を配置。「移動」で位置を調整できます。'],
 ['拡大したい部分をドラッグで囲みます。クリックだけでも作成できます。','指やマウスを離して確定。「移動」で拡大図と元の枠を動かせます。','範囲を小さくするか、倍率を下げてください。','「移動」で拡大図と元の枠を別々に動かせます。','範囲が大きすぎます。小さく囲むか倍率を下げてください。']
]
function panelFor(j,text){
 $('markPanel').hidden=false
 $('numSet').hidden=$('sizeSet').hidden=j!==5
 $('lensSet').hidden=j!==6
 $('markHelp').textContent=text
}
// The settings bar sits above the photo, so its height is fixed to the tallest content any tool can show
// at the current width; switching tools or showing a message then never moves the photo.
function fitMarkPanel(){
 let panel=$('markPanel')
 if(panel.hidden||!panel.offsetParent)return
 let text=$('markHelp').textContent,max=0
 panel.style.minHeight=''
 toolHelp.forEach((list,j)=>list.forEach(t=>{panelFor(j,t);max=Math.max(max,panel.getBoundingClientRect().height)}))
 panelFor(tool,text);panel.style.minHeight=Math.ceil(max)+'px'
}
addEventListener('resize',()=>{cancelAnimationFrame(fitMarkPanel.frame);fitMarkPanel.frame=requestAnimationFrame(fitMarkPanel)})
function mode(j){
 tool=j
 document.querySelectorAll('nav button').forEach((v,k)=>v.classList.toggle('on',j===k))
 $('gallery').classList.toggle('moving',j===0)
 panelFor(j,toolHelp[j][0]);fitMarkPanel()
 if(j===5)syncNumber()
}
function refreshMarks(){
 numberOverride=false;syncNumber();draw();checkpoint();statusDoc()
 let img=$('list').querySelector('.on img')
 if(img)img.src=thumbnail(s).src
}
function paintSpecial(ctx,p,m){
 let [type,x,y,w,h,bx,by,mag]=m
 ctx.save()
 if(type===5){
  ctx.beginPath();ctx.arc(x,y,h,0,Math.PI*2)
  ctx.fillStyle='#c52f24';ctx.fill();ctx.lineWidth=h*.11;ctx.strokeStyle='white';ctx.stroke()
  ctx.fillStyle='white';ctx.font='bold '+h*(w>99?.82:w>9?1.04:1.32)+'px Arial, sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(w),x,y+h*.05)
 }else{
  let W=w*mag,H=h*mag,r=Math.min(1200/p.a.width,630/p.a.height)
  let line=Math.min(5/p.z,w/5,h/5)
  ctx.lineJoin='round'
  const dx=bx+W/2-x-w/2,dy=by+H/2-y-h/2
  const edge=0.5/Math.max(Math.abs(dx)/w,Math.abs(dy)/h,0.001)
  for(let [color,size] of [['white',line*1.9],['#db3926',line]]){
   ctx.strokeStyle=color;ctx.lineWidth=size
   ctx.beginPath();ctx.moveTo(x+w/2+edge*dx,y+h/2+edge*dy);ctx.lineTo(bx+W/2,by+H/2);ctx.stroke()
  }
  ctx.lineWidth=line*2;ctx.strokeStyle='white';ctx.strokeRect(x,y,w,h)
  ctx.lineWidth=line;ctx.strokeStyle='#db3926';ctx.strokeRect(x,y,w,h)
  ctx.save();ctx.beginPath();ctx.rect(bx,by,W,H);ctx.clip()
  ctx.fillStyle='#e7edf1';ctx.fillRect(bx,by,W,H)
  ctx.translate(bx-x*mag,by-y*mag);ctx.scale(mag,mag)
  ctx.drawImage(p.a,600-p.a.width*r/2,315-p.a.height*r/2,p.a.width*r,p.a.height*r)
  ctx.restore()
  ctx.strokeStyle='white';ctx.lineWidth=line*2.4;ctx.strokeRect(bx,by,W,H)
  ctx.strokeStyle='#db3926';ctx.lineWidth=line;ctx.strokeRect(bx,by,W,H)
 }
 ctx.restore()
}
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v))}
function bounds(p){
 let z=p.z,l=600-(600+p.x)/z,t=315-(315+p.y)/z
 return {l,t,r:l+1200/z,b:t+630/z}
}
function lens(p,from,to){
 let {l,t,r,b}=bounds(p),z=p.z,m=+$('lensZoom').value,pad=14/z
 let cx=(from[0]+to[0])/2,cy=(from[1]+to[1])/2
 let w=Math.abs(to[0]-from[0]),h=Math.abs(to[1]-from[1])
 if(Math.max(w,h)*z<9){w=340/z/m;h=208/z/m}
 w=Math.max(18/z,w);h=Math.max(18/z,h)
 if(w*m*z>555||h*m*z>596)return null
 let x=clamp(cx-w/2,l+pad,r-pad-w),y=clamp(cy-h/2,t+pad,b-pad-h)
 let bx=cx<(l+r)/2?r-pad-w*m:l+pad
 let by=cy<(t+b)/2?b-pad-h*m:t+pad
 if(bx<x+w&&bx+w*m>x&&by<y+h&&by+h*m>y)return null
 return [6,x,y,w,h,bx,by,m]
}
function hitMark(p,[x,y]){
 for(let j=p.m.length-1;j>=0;j--){
  let m=p.m[j],inside=(a,b,w,h)=>x>=a&&x<=a+w&&y>=b&&y<=b+h
  if(m[0]===5&&Math.hypot(x-m[1],y-m[2])<=m[4]+6/p.z)return {m,idx:1}
  if(m[0]===6){
   if(inside(m[5],m[6],m[3]*m[7],m[4]*m[7]))return {m,idx:5}
   if(inside(m[1],m[2],m[3],m[4]))return {m,idx:1}
  }
 }
}
function shiftMark(p,q){
 let {m,idx,orig}=movingMark,{l,t,r,b}=bounds(p)
 let d=m[0]===5?m[4]:0,scale=idx===5?m[7]:1
 let w=d||m[3]*scale,h=d||m[4]*scale
 m[idx]=clamp(orig[idx]+q[0]-start[0],l+d+5/p.z,r-w-5/p.z)
 m[idx+1]=clamp(orig[idx+1]+q[1]-start[1],t+d+5/p.z,b-h-5/p.z)
}
function paint(s,g,temp){
g.fillStyle='#e7edf1';g.fillRect(0,0,1200,630);g.save();g.translate(s.x+600,s.y+315);g.scale(s.z,s.z);g.translate(-600,-315)
let a=s.a,r=Math.min(1200/a.width,630/a.height);g.drawImage(a,600-a.width*r/2,315-a.height*r/2,a.width*r,a.height*r)
for(let m of temp?[...s.m,temp]:s.m){let [k,x,y,u,v]=m;if(k===5||k===6){paintSpecial(g,s,m);continue}g.strokeStyle=g.fillStyle='#ff503d';g.lineWidth=8;g.beginPath()
if(k===4){g.save();g.font='bold 46px sans-serif';g.textAlign='left';g.lineWidth=7;g.strokeStyle='white';g.strokeText(u,x,y);g.fillStyle='#c93520';g.fillText(u,x,y);g.restore();continue}
 if(k===3)g.rect(x,y,u-x,v-y)
if(k===2)g.ellipse((x+u)/2,(y+v)/2,Math.abs(x-u)/2,Math.abs(y-v)/2,0,0,7)
if(k===1){let h=Math.atan2(v-y,u-x);g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.beginPath();g.moveTo(u,v);for(let j of [-.42,.42])g.lineTo(u-32*Math.cos(h+j),v-32*Math.sin(h+j));g.closePath();g.fill()}g.stroke()}
g.restore()}
let draggingStep=null
const thumbs=new WeakMap()
function thumbnail(o){
 let el=new Image();el.alt='';el.draggable=false
 let key=JSON.stringify([o.x,o.y,o.z,o.m,o.layout==='only'])
 let item=thumbs.get(o)
 if(!item||item.key!==key||item.a!==o.a){
  let cv=document.createElement('canvas');cv.width=360;cv.height=189
  let ctx=cv.getContext('2d');ctx.scale(.3,.3)
  if(o.layout==='only'||(o.empty&&!o.m.length)){
   ctx.fillStyle='#e9f1fa';ctx.fillRect(0,0,1200,630);ctx.fillStyle='#194779';ctx.font='bold 104px sans-serif';ctx.textAlign='center'
   ctx.fillText(o.layout==='only'?'表':'写真なし',600,352)
  }else paint(o,ctx,null)
  item={key,a:o.a,src:cv.toDataURL('image/jpeg',.8)};thumbs.set(o,item)
 }
 el.src=item.src;return el
}
function jump(j){
 select(j)
 if(phone||innerWidth<851)scrollTo(0,0)
 else scrollTo(0,0)
 if(!phone)document.querySelector('#list .on')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function moveStep(from,to){
 if(phone||pendingPictures||from===to||from<0||to<0||to>=steps.length)return
 steps.splice(to,0,steps.splice(from,1)[0]);jump(to);statusDoc()
}
function copyStep(){
 if(phone||pendingPictures)return
 const {a,extras,backup,...rest}=s
 let copy={...structuredClone(rest),a,t:(s.t||'手順')+'（コピー）'}
 if(extras)copy.extras=extras.map(({a,...p})=>({...structuredClone(p),a}))
 steps.splice(i+1,0,copy);jump(i+1);$('heading').select();statusDoc()
}
function removeCurrent(){
 if(phone||pendingPictures||steps.length===1)return
 if(!confirm('手順 '+(i+1)+'「'+s.t+'」を削除しますか？'))return
 steps.splice(i,1);jump(Math.min(i,steps.length-1));statusDoc()
}
function side(){
 $('up').disabled=i===0;$('down').disabled=i===steps.length-1;$('removeStep').disabled=steps.length===1
 let list=$('list'),top=list.scrollTop,left=list.scrollLeft
 list.replaceChildren()
 steps.forEach((o,j)=>{
  let b=document.createElement('button'),name=document.createElement('span')
  name.textContent=(j+1)+' '+(o.chapter?o.chapter+' ／ ':'')+(o.t||'無題')
  b.append(thumbnail(o),name);b.onclick=()=>jump(j);if(i===j)b.className='on'
  b.draggable=true;b.title='ドラッグでこの位置へ並べ替え'
  b.ondragstart=e=>{draggingStep=j;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(j))}
  b.ondragover=e=>{if(draggingStep!==null){e.preventDefault();b.classList.add('over')}}
  b.ondragleave=()=>b.classList.remove('over')
  b.ondragend=()=>{draggingStep=null;b.classList.remove('over')}
  b.ondrop=e=>{e.preventDefault();b.classList.remove('over');if(draggingStep!==null)moveStep(draggingStep,j);draggingStep=null}
  list.append(b)
 })
 let b=document.createElement('button');b.textContent='＋ 手順を追加'
 b.onclick=()=>{steps.push({layout:'photo',t:'新しい手順',n:'',d:'',m:[],a:blankPhoto(),empty:true,x:0,y:0,z:1});jump(steps.length-1)}
 list.append(b);list.scrollTop=top;list.scrollLeft=left
}
function openContents(){
 $('query').value='';fillContents();$('contents').showModal()
 if(!phone)$('query').focus()
}
function fillContents(){
 let q=$('query').value.normalize('NFKC').toLowerCase().trim(),box=$('matches')
 box.replaceChildren()
 steps.forEach((o,j)=>{
  let search=[o.t,o.d,o.n,o.caption,o.chapter]
  if(withTable(o.layout))search.push(...o.grid.flat())
  if(o.layout==='captions')search.push(o.extras?.[0]?.caption)
  if(!search.join(' ').normalize('NFKC').toLowerCase().includes(q))return
  let btn=document.createElement('button'),num=document.createElement('b'),title=document.createElement('span'),note=document.createElement('small')
  num.textContent='STEP '+String(j+1).padStart(2,'0')+(i===j?'　表示中':'')
  title.textContent=o.t||'無題';note.textContent=layouts[o.layout||'photo']
  btn.append(thumbnail(o),num,title,note);if(j===i)btn.className='on'
  btn.onclick=()=>{$('contents').close();jump(j)}
  box.append(btn)
 })
 if(!box.childElementCount)box.textContent='一致する手順がありません。'
}
async function batchPhotos(files){
 if(phone||busy||pendingPictures||!files.length)return
 let sorted=Array.from(files).sort((a,b)=>a.name.localeCompare(b.name,'ja',{numeric:true}))
 let items=[],errors=0
 lock(true)
 try{
  for(let file of sorted){
   $('state').textContent='写真を読み込み中　'+(items.length+errors+1)+' / '+sorted.length
   try{
    let a=await restorePic(file)
    items.push({layout:'photo',t:file.name.replace(/\.[^.]+$/,''),a,m:[],d:'',n:'',x:0,y:0,z:1})
   }catch{errors++}
  }
  if(items.length){
   if(steps.length===1&&s.empty&&s.t==='手順 1'&&!s.d&&!s.n&&!s.m.length&&!s.grid&&!s.extras&&s.layout==='photo')steps.pop()
   let first=steps.length;steps.push(...items);jump(first)
  }
  if(errors)alert(errors+'枚の画像が読み込めませんでした。')
 }finally{lock(false);checkpoint()}
}
$('batchFiles').onchange=e=>{batchPhotos(Array.from(e.target.files));e.target.value=''}
function select(j){numberOverride=false;activePic=0;i=j;s=steps[j];$('count').textContent=(s.chapter?s.chapter+'　／　':'')+'STEP '+String(i+1).padStart(2,'0');$('prog').value=(i+1)/steps.length;$('page').textContent=(i+1)+' / '+steps.length;$('prev').disabled=!i;$('next').disabled=i===steps.length-1
for(let [id,key] of [['heading','t'],['desc','d'],['note','n']]){let f=$(id);f.value=s[key];f.readOnly=phone;f.oninput=()=>{s[key]=f.value;if(key==='t')side()};f.style.height='';if(phone&&key!='t')f.style.height=f.scrollHeight+3+'px'}side();draw();renderLayout()}
function preview(){phone=!phone;document.body.classList.toggle('phone',phone);$('docTitle').readOnly=phone;$('toggle').textContent=phone?'編集に戻る':'スマホで確認';select(i)}
let activePic=0,pendingPictures=0
const canvases=[c,...Array.from({length:3},()=>{let a=document.createElement('canvas');a.width=1200;a.height=630;return a})]
function amount(o){return o.layout==='four'?4:['duo','vertical','captions','judge','pair'].includes(o.layout)?2:1}
function withTable(key){return ['split','stack','pair','only'].includes(key)}
function pic(o,k){return k?o.extras[k-1]:o}
function prepare(o){
 if(amount(o)>1){
  o.extras??=[]
  while(o.extras.length<amount(o)-1)o.extras.push({a:blankPhoto(),m:[],z:1,x:0,y:0,empty:true})
 }
}
function columns(o){
 if(o.layout==='vertical'||amount(o)===1)return 'minmax(0,1fr)'
 let n=o.layout==='four'?50:o.ratio||50
 return 'minmax(0,'+n+'fr) minmax(0,'+(100-n)+'fr)'
}
function labelPic(o,k,fig){
 if(o.layout==='judge'){
  let tag=document.createElement('figcaption');tag.className=k?'badPhoto':'good';tag.textContent=k?'NG':'OK';fig.append(tag)
 }
}
function captionPic(o,k,fig,edit){
 if(o.layout!=='captions')return
 let p=pic(o,k),field=document.createElement(edit?'input':'figcaption')
 if(edit){
  field.className='caption';field.placeholder='写真'+(k+1)+'の説明';field.value=p.caption||''
  field.oninput=()=>p.caption=field.value
 }else field.textContent=p.caption||''
 fig.append(field)
}
function activate(k){if(k!==activePic)numberOverride=false;
 activePic=k
 syncNumber()
 Array.from($('gallery').children).forEach((f,j)=>f.classList.toggle('active',!phone&&j===k))
 $('changePic').textContent=amount(s)>1?'写真'+(k+1)+'を変更':'写真を変更'
 $('scale').textContent=Math.round(pic(s,k).z*100)+'%'
}
function renderPics(){
 prepare(s)
 let gallery=$('gallery')
 gallery.replaceChildren();gallery.style.gridTemplateColumns=columns(s)
 $('ratioBar').hidden=amount(s)!==2||s.layout==='vertical'
 $('ratio').value=s.ratio||50
 $('ratioText').textContent=$('ratio').value+' : '+(100-$('ratio').value)
 for(let k=0;k<amount(s);k++){
  let fig=document.createElement('figure')
  if(!phone&&amount(s)>1){
   let line=document.createElement('div');line.className='bar'
   let b=document.createElement('button');b.className='pick';b.textContent='写真 '+(k+1)
   b.onclick=()=>activate(k)
   let change=document.createElement('button');change.className='push';change.textContent='画像を選択'
   change.onclick=()=>{activate(k);$('file').click()}
   line.append(b,change);fig.append(line)
  }
  labelPic(s,k,fig)
  fig.append(canvases[k]);captionPic(s,k,fig,!phone)
  gallery.append(fig)
 }
 activate(activePic<amount(s)?activePic:0);draw();fitMarkPanel()
}
$('ratio').oninput=()=>{
 s.ratio=+$('ratio').value;$('gallery').style.gridTemplateColumns=columns(s)
 $('ratioText').textContent=s.ratio+' : '+(100-s.ratio)
}
function draw(){
 prepare(s)
 for(let k=0;k<amount(s);k++){
  let p=pic(s,k),ctx=canvases[k].getContext('2d')
  paint(p,ctx,k===activePic?temp:null)
  if(p.empty&&!phone&&!p.m.length&&!temp){
   ctx.fillStyle='#60778a';ctx.font='bold 42px sans-serif';ctx.textAlign='center';ctx.fillText('＋ 写真をドロップ',600,330)
  }
 }
 $('scale').textContent=Math.round(pic(s,Math.min(activePic,amount(s)-1)).z*100)+'%'
}
function zoom(r){let p=pic(s,activePic),z=Math.min(5,Math.max(1,p.z*r));p.x*=z/p.z;p.y*=z/p.z;p.z=z;if(z===1)p.x=p.y=0;draw()}
function fit(){let p=pic(s,activePic);p.x=p.y=0;p.z=1;draw()}
canvases.forEach((cv,k)=>{
 function point(e){let r=cv.getBoundingClientRect(),p=pic(s,k);return [((e.clientX-r.left)*1200/r.width-600-p.x)/p.z+600,((e.clientY-r.top)*630/r.height-315-p.y)/p.z+315]}
 cv.onpointerdown=e=>{
  if(phone||!e.isPrimary||e.button!==0)return
  activate(k);checkpoint();let p=pic(s,k),q=point(e)
  if(tool===4){
   let str=prompt('写真に入れる文字')
   if(str?.trim()){p.m.push([4,...q,str.trim()]);refreshMarks()}
   return
  }
  if(tool===5){
   let n=$('stampNo').valueAsNumber
   if(!Number.isInteger(n)||n<1||n>999){$('markHelp').textContent='1〜999の番号を指定してください。';return}
   let radius=+$('stampSize').value/p.z,d=radius+4/p.z,{l,t,r,b}=bounds(p)
   p.m.push([5,clamp(q[0],l+d,r-d),clamp(q[1],t+d,b-d),n,radius])
   refreshMarks()
   $('stampNo').value=n+1;numberOverride=true
   $('markHelp').textContent='続けてクリックで連番を配置。「移動」で位置を調整できます。'
   return
  }
  cv.setPointerCapture(e.pointerId);start=q;temp=null;movingMark=null
  if(tool===0){
   movingMark=hitMark(p,q)
   if(movingMark)movingMark.orig=movingMark.m.slice()
  }
 }
 cv.onpointermove=e=>{
  if(!start||activePic!==k||!e.isPrimary)return
  let q=point(e),p=pic(s,k)
  if(tool===6){
   temp=lens(p,start,q)
   $('markHelp').textContent=temp?'指やマウスを離して確定。「移動」で拡大図と元の枠を動かせます。':'範囲を小さくするか、倍率を下げてください。'
   draw()
   if(!temp){
    let ctx=cv.getContext('2d');ctx.save();ctx.translate(p.x+600,p.y+315);ctx.scale(p.z,p.z);ctx.translate(-600,-315)
    ctx.strokeStyle='#cf3824';ctx.setLineDash([10/p.z,8/p.z]);ctx.lineWidth=4/p.z;ctx.strokeRect(...start,q[0]-start[0],q[1]-start[1]);ctx.restore()
   }
   return
  }
  if(tool)temp=[tool,...start,...q]
  else if(movingMark)shiftMark(p,q)
  else{p.x+=(q[0]-start[0])*p.z;p.y+=(q[1]-start[1])*p.z}
  draw()
 }
 cv.onpointerup=cv.onpointercancel=e=>{
  if(!start||k!==activePic||!e.isPrimary)return
  let p=pic(s,k)
  if(movingMark){
   let {m,orig}=movingMark,final=m.slice()
   m.splice(0,m.length,...orig)
   if(e.type!=='pointercancel'&&String(final)!==String(orig)){m.splice(0,m.length,...final)}
  }else if(e.type!=='pointercancel'){
   if(tool===6){
    temp=lens(p,start,point(e))
    $('markHelp').textContent=temp?'「移動」で拡大図と元の枠を別々に動かせます。':'範囲が大きすぎます。小さく囲むか倍率を下げてください。'
   }
   if(temp){p.m.push(temp)}
  }
  movingMark=temp=start=null;refreshMarks()
 }
 cv.ondragover=e=>e.preventDefault()
 cv.ondrop=e=>{e.preventDefault();if(!phone){activate(k);loadGroup(e.dataTransfer.files)}}
})
function loadGroup(files){
 let images=Array.from(files).filter(f=>f.type.startsWith('image/'))
 images.slice(0,amount(s)-activePic).forEach((f,j)=>load(f,activePic+j))
}
async function load(f,k=activePic){
 if(document.body.classList.contains('printing')||phone||!f?.type.startsWith('image/'))return
 let owner=s,p=pic(s,k)
 pendingPictures++
 try{
  let a=await restorePic(f)
  Object.assign(p,{a,m:[],x:0,y:0,z:1,empty:false});if(s===owner&&k===activePic){numberOverride=false;syncNumber()}
  if(s===owner){side();draw()}
 }catch{alert('画像を読み込めませんでした。別の画像でお試しください。')}
 finally{pendingPictures--;checkpoint();statusDoc()}
}
$('file').onchange=e=>{loadGroup(e.target.files);e.target.value=''}
// A frame is blank when no photo was set and nothing was drawn on it; blank frames are left out of print.
function blankPic(p){return !!p?.empty&&!p.m?.length}
function printedPhotos(o){
 let kept=[]
 for(let k=0;k<amount(o);k++)if(!blankPic(pic(o,k)))kept.push(k)
 if(!kept.length)return null
 let gallery=document.createElement('div');gallery.className='prints'
 gallery.style.gridTemplateColumns=kept.length===amount(o)?columns(o):kept.length===1||o.layout==='vertical'?'minmax(0,1fr)':'repeat(2,minmax(0,1fr))'
 for(let k of kept){
  let fig=document.createElement('figure'),image=new Image()
  labelPic(o,k,fig)
  image.src=canvases[k].toDataURL('image/jpeg',.94)
  fig.append(image);captionPic(o,k,fig,false);gallery.append(fig)
 }
 return gallery
}
function blankCount(o){
 if(o.layout==='only')return 0
 let n=0
 for(let k=0;k<amount(o);k++)if(blankPic(pic(o,k)))n++
 return n
}
const layouts={photo:'写真1枚',duo:'2枚・左右',vertical:'2枚・上下',captions:'2枚・個別説明',judge:'OK／NG',four:'4枚（2×2）',split:'写真＋表（左右）',stack:'写真＋表（上下）',pair:'写真2枚＋比較表',only:'表のみ'}
for(const [key,name] of Object.entries(layouts)){
 let btn=document.createElement('button')
 btn.textContent=name;btn.dataset.layout=key
 btn.onclick=()=>{s.layout=key;renderLayout()}
 $('layouts').append(btn)
}
const addTable=document.createElement('button')
addTable.id='newTable'
addTable.textContent='＋ 表を作成'
$('layouts').append(addTable)
function highlight(){
 let r=$('rows').valueAsNumber,k=$('cols').valueAsNumber
 Array.from($('picker').children).forEach((btn,j)=>btn.classList.toggle('selected',Math.floor(j/8)<r&&j%8<k))
 $('createGrid').textContent=$('tableForm').matches(':valid')?r+'行 × '+k+'列で作成':'表を作成'
}
for(let y=1;y<=6;y++)for(let x=1;x<=8;x++){
 const btn=document.createElement('button')
 btn.type='button';btn.title=y+'行 × '+x+'列';btn.setAttribute('aria-label',btn.title)
 btn.onclick=()=>{$('rows').value=y;$('cols').value=x;highlight()}
 $('picker').append(btn)
}
$('tableForm').oninput=highlight
addTable.onclick=()=>{
 $('replaceNote').hidden=!s.grid?.some(row=>row.some(v=>v!==''))
 $('creator').showModal();highlight()
}
$('tableForm').onsubmit=e=>{
 e.preventDefault()
 let r=$('rows').valueAsNumber,k=$('cols').valueAsNumber
 s.fmt=blankFormat();owner=null
 s.grid=Array.from({length:r},()=>Array(k).fill(''))
 if(!withTable(s.layout))s.layout=amount(s)>1?'pair':'split'
 $('creator').close()
 renderLayout('1行目に見出しを入力。Tabで右へ、Enterで下へ移動できます。')
 $('scroll').querySelector('th').focus()
}
$('scroll').onkeydown=e=>{
 if(phone||e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229)return
 const cell=e.target.closest('[data-x]')
 if(!cell)return
 e.preventDefault()
 let x=+cell.dataset.x,y=+cell.dataset.y+cell.rowSpan
 if(y===s.grid.length)resizeGrid(1,0)
 let m=s.fmt.spans.find(a=>a.l<=x&&a.r>=x&&a.t<=y&&a.b>=y)
 if(m){x=m.l;y=m.t}
 $('scroll').querySelector('[data-x="'+x+'"][data-y="'+y+'"]').focus()
}
steps[2].layout='split'
steps[2].grid=[['確認項目','画面の表示'],['ロット番号','2026 - 081'],['検査数','128'],['合格率','100 %']]
let anchor,extent,owner,dragging=false
function blankFormat(){return {spans:[],styles:{},widths:[]}}
function normalize(){
 let f=s.fmt??=blankFormat(),w=s.grid[0].length,h=s.grid.length
 if(f.widths.length!==w)f.widths=Array(w).fill(100/w)
 f.spans=f.spans.filter(m=>m.b<h&&m.r<w)
 for(let key in f.styles){let [y,x]=key.split(',').map(Number);if(y>=h||x>=w)delete f.styles[key]}
 if(owner!==s||!extent||extent.x>=w||extent.y>=h||anchor.x>=w||anchor.y>=h){
  owner=s;anchor=extent={x:0,y:0}
 }
}
function intersects(a,b){return a.l<=b.r&&a.r>=b.l&&a.t<=b.b&&a.b>=b.t}
function pos(cell){return {x:+cell.dataset.x,y:+cell.dataset.y}}
function range(){
 let a={l:Math.min(anchor.x,extent.x),r:Math.max(anchor.x,extent.x),t:Math.min(anchor.y,extent.y),b:Math.max(anchor.y,extent.y)}
 let changed
 do{
  changed=false
  for(let m of s.fmt.spans)if(intersects(a,m)&&(m.l<a.l||m.r>a.r||m.t<a.t||m.b>a.b)){
   a={l:Math.min(a.l,m.l),r:Math.max(a.r,m.r),t:Math.min(a.t,m.t),b:Math.max(a.b,m.b)};changed=true
  }
 }while(changed)
 return a
}
function mark(){
 let a=range(),count=0
 for(let cell of $('scroll').querySelectorAll('[data-x]')){
  let {x,y}=pos(cell),yes=x>=a.l&&x<=a.r&&y>=a.t&&y<=a.b
  cell.classList.toggle('picked',yes);if(yes)count++
 }
 $('merge').disabled=count<2
 $('splitCell').disabled=!s.fmt.spans.some(m=>intersects(a,m))
}
function combine(split){
 let a=range()
 s.fmt.spans=s.fmt.spans.filter(m=>!intersects(a,m))
 if(!split)s.fmt.spans.push(a)
 anchor=extent={x:a.l,y:a.t}
 renderLayout(split?'結合を解除しました。':'左上の値を表示しています。他のセルの値は結合解除で再表示されます。')
}
function styleRange(prop,value){
 let a=range()
 for(let y=a.t;y<=a.b;y++)for(let x=a.l;x<=a.r;x++){
  let style=s.fmt.styles[[y,x]]??={}
  style[prop]=value
 }
 renderLayout('選択した範囲に書式を適用しました。')
}
for(let color of ['#ffffff','#ffdfda','#fff1b6','#d4f4de','#dbeaff','#ecdefa','#e2e6ec']){
 let b=document.createElement('button');b.className='swatch';b.title=color;b.style.background=color
 b.onclick=()=>styleRange('bg',color);$('colors').insertBefore(b,$('tint'))
}
function equalize(){s.fmt.widths=[];renderLayout()}
function railFor(table){
 let rail=document.createElement('div'),widths=s.fmt.widths
 rail.className='rail';rail.style.minWidth=table.style.minWidth
 let offset=0
 widths.slice(0,-1).forEach((width,j)=>{
  offset+=width
  let grip=document.createElement('span'),base=offset-width,sum=width+widths[j+1]
  grip.className='grip';grip.textContent='↔';grip.title='列幅を調整';grip.style.left=offset+'%'
  rail.append(grip)
  grip.onpointerdown=e=>{
   e.preventDefault()
   grip.setPointerCapture(e.pointerId)
   let start=e.clientX,initial=widths[j],unit=100/rail.clientWidth,min=Math.min(42*unit,sum/2)
   grip.onpointermove=ev=>{
    let value=Math.max(min,Math.min(sum-min,initial+(ev.clientX-start)*unit))
    widths[j]=value;widths[j+1]=sum-value
    let cols=table.querySelectorAll('col')
    for(let k of [j,j+1])cols[k].style.width=widths[k]+'%'
    grip.style.left=(base+value)+'%'
   }
   grip.onlostpointercapture=()=>{grip.onpointermove=null;renderLayout('列幅を調整しました。')}
  }
 })
 return rail
}
$('scroll').onmousedown=e=>{
 const cell=e.target.closest('[data-x]')
 if(!cell||e.button!==0)return
 if(e.shiftKey)e.preventDefault()
 else anchor=pos(cell)
 extent=pos(cell);dragging=true;mark()
}
$('scroll').onmouseover=e=>{
 let cell=e.target.closest('[data-x]')
 if(!dragging||!cell||!(e.buttons&1))return
 $('scroll').classList.add('dragging')
 window.getSelection().removeAllRanges()
 extent=pos(cell);mark()
}
window.addEventListener('mouseup',()=>{
 if(dragging&&$('scroll').classList.contains('dragging'))window.getSelection().removeAllRanges()
 dragging=false;$('scroll').classList.remove('dragging')
})
$('scroll').onfocusin=e=>{
 if(!dragging&&e.target.matches('[data-x]')){anchor=extent=pos(e.target);mark()}
}
function makeTable(data,edit=false,step=s){
 let table=document.createElement('table'),f=step.fmt||blankFormat()
 table.setAttribute('aria-label','手順の表')
 if(edit)table.style.minWidth=data[0].length*90+'px'
 let group=document.createElement('colgroup');table.append(group)
 for(let w of f.widths){let col=document.createElement('col');col.style.width=w+'%';group.append(col)}
 data.forEach((row,y)=>{
  let tr=table.insertRow()
  row.forEach((value,x)=>{
   let m=f.spans.find(a=>a.l<=x&&a.r>=x&&a.t<=y&&a.b>=y)
   if(m&&(m.l!==x||m.t!==y))return
   let cell=document.createElement(y?'td':'th'),style=f.styles[[y,x]]||{}
   if(m){cell.colSpan=m.r-m.l+1;cell.rowSpan=m.b-m.t+1}
   cell.textContent=value;tr.append(cell)
   if(style.align)cell.style.textAlign=style.align
   if(style.bg){
    cell.style.backgroundColor=style.bg
    let [r,g,b]=style.bg.slice(1).match(/../g).map(v=>parseInt(v,16))
    cell.style.color=r*.299+g*.587+b*.114<135?'white':'#142d40'
   }
   if(edit&&!phone){
    cell.contentEditable='plaintext-only'
    cell.dataset.x=x;cell.dataset.y=y
    cell.oninput=()=>data[y][x]=cell.innerText
   }
  })
 })
 return table
}
function renderLayout(message='セルを直接編集できます。1行目は見出しです。'){
 let key=s.layout||'photo'
 $('media').className=key
 $('photo').hidden=key==='only'
 renderPics();$('gridBox').hidden=!withTable(key)
 for(let b of $('layouts').querySelectorAll('button'))b.classList.toggle('on',key===b.dataset.layout)
 if(!withTable(key))return
 s.grid??=[['項目','内容'],['',''],['','']]
 normalize()
 let table=makeTable(s.grid,true)
 if(phone)$('scroll').replaceChildren(table)
 else {$('scroll').replaceChildren(railFor(table),table);mark()}
 $('msg').textContent=message
}
function resizeGrid(dy,dx){
 let a=s.grid,h=a.length+dy,w=a[0].length+dx
 if(!h||!w)return
 s.grid=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>a[y]?.[x]??''))
 renderLayout()
}
function parseExcel(text){
 let rows=[],row=[],v='',quoted=false
 text=text.replace(/\r\n?/g,'\n').replace(/\n$/,'')
 for(let j=0;j<text.length;j++){
  let ch=text[j]
  if(ch==='"'&&quoted){if(text[j+1]==='"'){v+='"';j++}else quoted=false}
  else if(ch==='"'&&!v&&text.indexOf('"',j+1)>=0)quoted=true
  else if(!quoted&&(ch==='\t'||ch==='\n')){
   row.push(v);v=''
   if(ch==='\n'){rows.push(row);row=[]}
  }else v+=ch
 }
 row.push(v);rows.push(row)
 return rows
}
document.onpaste=e=>{if(organizing||document.querySelector("dialog[open]"))return;if($("creator").open)return;
 if(phone||document.body.classList.contains('printing'))return
 let cell=e.target.closest('[data-x]'),box=e.target===$('pasteBox')
 if(!box&&!cell&&e.target.matches('input,textarea'))return
 let clip=e.clipboardData,t=clip.getData('text/plain')
 if(t&&(box||cell||t.includes('\t')||clip.getData('text/html').includes('<table'))){
  e.preventDefault()
  let a=parseExcel(t),x=cell?+cell.dataset.x:0,y=cell?+cell.dataset.y:0
  let old=cell?s.grid:[],h=Math.max(old.length,y+a.length),w=Math.max(old[0]?.length||0,x+a.reduce((m,r)=>Math.max(m,r.length),0))
  if(h*w>10000){alert('範囲が大きすぎます。1万セル以内で貼り付けてください。');return}
  if(!withTable(s.layout))s.layout=amount(s)>1?'pair':'split'
  if(!cell){s.fmt=blankFormat();owner=null}else{let area={l:x,t:y,r:x+Math.max(...a.map(r=>r.length))-1,b:y+a.length-1};if(area.l!==area.r||area.t!==area.b)s.fmt.spans=s.fmt.spans.filter(m=>!intersects(m,area))}
  s.grid=Array.from({length:h},(_,r)=>Array.from({length:w},(_,k)=>a[r-y]?.[k-x]??old[r]?.[k]??''))
  $('pasteBox').value=''
  renderLayout(h+'行 × '+w+'列の表に更新しました。')
 }else if(!cell&&!box&&s.layout!=='only')load(clip.files[0])
}

let savedScroll=0
function paperView(){
 $('controls').querySelector('button').textContent=organizing?'← 構成管理に戻る':'← 編集に戻る';savedScroll=scrollY
 document.body.classList.add('printing')
 paginate()
}
function closePaper(){
 document.body.classList.remove('printing')
 $('paper').replaceChildren()
 scrollTo(0,savedScroll)
}
function paginate(){
 const paper=$('paper'),limit=Number($('limit').value),max=limit||4
 paper.replaceChildren()
 paper.style.setProperty('--slot',245/max+'mm')
 const pages=[],bad=[],blanks=[]
 let sheet,used=0,n=0
 function addPage(){
  sheet=document.createElement('div');sheet.className='sheet'
  sheet.innerHTML='<h2>検査結果の確認<small>操作要領書　／　A4</small></h2><div class=folio><span>手順ノート</span><b></b></div>'
  sheet.querySelector("h2").firstChild.nodeValue=$("docTitle").value||"無題の手順書";paper.append(sheet);pages.push(sheet);used=n=0
 }
 addPage()
 const mm=sheet.getBoundingClientRect().width/210
 const capacity=245.5*mm
 const height=row=>row.getBoundingClientRect().height
 // A chapter heading is printed where the chapter name changes, and again at the top of a page the chapter carries over to.
 const HEAD=10
 function chapterHead(name,more){
  let h=document.createElement('div');h.className='chapterHead';h.textContent=name
  if(more){let m=document.createElement('small');m.textContent='（続き）';h.append(m)}
  return h
 }
 // Long names get a smaller font before they are cut off.
 function fitHead(h){for(let size of [14,12,11])if(h.scrollWidth>h.clientWidth)h.style.fontSize=size+'px'}
 steps.forEach((o,j)=>{
  s=o;prepare(s);for(let k=0;k<amount(s);k++)paint(pic(s,k),canvases[k].getContext('2d'),null)
  let head=o.chapter&&o.chapter!==steps[j-1]?.chapter?chapterHead(o.chapter,false):null
  const slot=245/max-(head?HEAD:0)
  let row=document.createElement('section')
  row.style.setProperty('--slot',slot+'mm')
  row.innerHTML='<img alt="作業画像"><div><b></b><h3></h3><div></div></div>'
  row.firstChild.src=c.toDataURL('image/jpeg',.94)
  let info=row.lastChild
  info.firstChild.textContent='STEP '+String(j+1).padStart(2,'0')
  info.children[1].textContent=o.t
  info.children[2].textContent=o.d
  if(o.n){let p=document.createElement('p');p.textContent='注意　'+o.n;info.append(p)}
  if(head){sheet.lastChild.before(head);fitHead(head)}
  sheet.lastChild.before(row)
  if(blankCount(o))blanks.push(j+1)
  const gallery=amount(o)>1?printedPhotos(o):null
  if(amount(o)>1&&!gallery&&o.layout!=='pair'||amount(o)===1&&(o.layout||'photo')==='photo'&&blankPic(o)){
   // Nothing to show but the text.
   row.firstChild.remove();row.className='textOnly'
  }else if(amount(o)>1){
   row.className='tabular'
   const wrap=document.createElement('div')
   if(gallery)wrap.append(gallery)
   if(o.layout==='pair')wrap.append(makeTable(o.grid))
   row.firstChild.replaceWith(wrap)
   let lines=['vertical','four'].includes(o.layout)?2:1
   row.style.setProperty('--pic','28mm')
   row.style.minHeight='0'
   let spare=slot-height(row)/mm
   row.style.setProperty('--pic',Math.max(28,Math.min(o.layout==='vertical'?93:48,28+(spare-1)/lines))+'mm')
   row.style.minHeight=''
  }else if(o.layout&&o.layout!=='photo'){
   row.className='tabular'
   const block=document.createElement('div'),pic=row.firstChild
   let showPic=o.layout!=='only'&&!blankPic(o)
   block.className='block '+(showPic?o.layout:'only')
   if(showPic)block.append(pic);else pic.remove()
   block.append(makeTable(o.grid))
   row.prepend(block)
   row.style.setProperty('--pic','30mm')
   row.style.minHeight='0'
   const free=slot+30-height(row)/mm
   row.style.setProperty('--pic',Math.max(30,Math.min(o.layout==='stack'?95:47,free-.5))+'mm')
   row.style.minHeight=''
  }else if(max<=2||height(row)>slot*mm+1){

   let original=height(row)
   row.className='wide'
   row.style.setProperty('--photo','30mm')
   let space=slot+30-height(row)/mm
   if(space>=30)row.style.setProperty('--photo',Math.min(97,space-.4)+'mm')
   else if(height(row)>=original)row.className=''
  }
  const total=()=>height(row)+(head?height(head):0)
  if(n&&(o.pageBreak||n>=max||used+total()>capacity)){
   addPage()
   if(!head&&o.chapter){head=chapterHead(o.chapter,true);row.style.setProperty('--slot',245/max-HEAD+'mm')}
   if(head){sheet.lastChild.before(head);fitHead(head)}
   sheet.lastChild.before(row)
  }
  if(total()>capacity||row.scrollWidth>row.clientWidth+1){bad.push(j+1);row.classList.add('bad')}
  used+=total();n++
 })
 s=steps[i];draw()
 pages.forEach((p,j)=>p.querySelector('.folio b').textContent=(j+1)+' / '+pages.length)
 $('total').textContent=steps.length+'手順　全'+pages.length+'ページ'
 $('notice').textContent=(bad.length?'手順 '+bad.join('、')+' がA4の1ページに収まりません。編集に戻り、表や説明を複数の手順に分けてください。':(limit?'指定した手順数を上限に、':'最大4手順まで、')+'写真と説明が一緒に収まる位置で自動改ページします。')
  +(blanks.length?'　手順 '+blanks.join('、')+' の写真のない枠は印刷しません。':'')
 $('output').disabled=!!bad.length
 scrollTo(0,0)
}
window.addEventListener('beforeprint',()=>{if(!document.body.classList.contains('printing'))paperView()})
window.addEventListener('keydown',e=>{if(!creator.open&&document.body.classList.contains('printing')&&e.key==='Escape')closePaper()})
mode(1);select(0);if(innerWidth<850)preview()
let docKey=null,revision=0,stored='',records=[],busy=false,dbPromise
const imageIds=new WeakMap(),imageData=new WeakMap()
let imageSeq=0
function imgKey(obj){
 if(!obj)return 0
 if(!imageIds.has(obj))imageIds.set(obj,++imageSeq)
 return imageIds.get(obj)
}
function signature(){
 return JSON.stringify([$('docTitle').value,$('limit').value,steps.map(({a,backup,extras,...fields})=>[fields,imgKey(a),extras?.map(({a,...q})=>[q,imgKey(a)])])])
}
function statusDoc(){
 $('docTitle').readOnly=phone
 let dirty=stored!==signature()
 $('state').classList.toggle('dirty',dirty)
 $('state').textContent=busy?'処理中…':dirty?'未保存の変更があります':docKey?'第'+revision+'版 ・ 保存済み（このブラウザ内）':'未保存 ・ 保存すると一覧に追加されます'
}
function database(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  // v2: 'images' holds each photo once, keyed by its SHA-256; manuals refer to it by id.
  let req=indexedDB.open('tejun-note-local-v1',2)
  req.onupgradeneeded=()=>{
   for(let store of ['index','manuals','images'])if(!req.result.objectStoreNames.contains(store))req.result.createObjectStore(store,{keyPath:'id'})
  }
  req.onsuccess=()=>{
   let db=req.result
   db.onversionchange=()=>{db.close();dbPromise=null}
   resolve(db)
  }
  req.onerror=()=>reject(req.error)
  req.onblocked=()=>{$('state').textContent='別のタブの手順ノートを閉じてください（保存形式を更新中）'}
 }).catch(e=>{dbPromise=null;throw e})
 return dbPromise
}
async function readDB(store,key){
 const db=await database()
 return new Promise((resolve,reject)=>{
  let obj=db.transaction(store).objectStore(store)
  let request=key?obj.get(key):obj.getAll()
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
}
async function writeDB(meta,content,expected,images=[]){
 const db=await database()
 return new Promise((resolve,reject)=>{
  let tx=db.transaction(['index','manuals','images'],'readwrite')
  let idx=tx.objectStore('index'),req=idx.get(meta.id),conflict=false
  tx.oncomplete=()=>resolve()
  tx.onabort=()=>reject(conflict?new Error('conflict'):tx.error)
  req.onsuccess=()=>{
   if((req.result?.revision||0)!==expected){conflict=true;tx.abort();return}
   // Photos already stored under the same hash are skipped, so a save only adds new photos.
   const store=tx.objectStore('images')
   for(let img of images){
    let added=store.add(img)
    added.onerror=e=>{if(added.error?.name==='ConstraintError'){e.preventDefault();e.stopPropagation()}}
   }
   const docs=tx.objectStore('manuals')
   // Archive the old head and write its successor in the same transaction.
   function commit(){idx.put(meta);docs.put(content)}
   if(!expected){commit();return}
   const previous=docs.get(meta.id)
   previous.onsuccess=()=>{
    if(!previous.result||previous.result.revision!==expected){tx.abort();return}
    docs.add({...previous.result,id:['archive',meta.id,expected]})
    docs.add({...req.result,id:['summary',meta.id,expected]})
    commit()
   }
  }
 })
}
async function picture(a){
 if(imageData.has(a))return imageData.get(a)
 let blob=a.toBlob?await new Promise(resolve=>a.toBlob(resolve,'image/png')):await (await fetch(a.src)).blob()
 if(!blob)throw Error('picture')
 imageData.set(a,blob);return blob
}
const imageHash=new WeakMap()
async function pictureId(a){
 if(imageHash.has(a))return imageHash.get(a)
 let id=await blobId(await picture(a))
 imageHash.set(a,id);return id
}
async function blobId(blob){
 let data=await blob.arrayBuffer()
 // crypto.subtle exists only on https or localhost; over plain http on a LAN the same SHA-256 is computed in JS.
 let digest=crypto.subtle?await crypto.subtle.digest('SHA-256',data):sha256(new Uint8Array(data))
 return 'sha256-'+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
}
const sha256K=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2])
function sha256(bytes){
 const len=bytes.length,total=Math.ceil((len+9)/64)*64,buf=new Uint8Array(total)
 buf.set(bytes);buf[len]=0x80
 const view=new DataView(buf.buffer)
 view.setUint32(total-8,Math.floor(len/0x20000000));view.setUint32(total-4,(len*8)>>>0)
 const h=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]),w=new Uint32Array(64)
 const rot=(x,n)=>(x>>>n)|(x<<(32-n))
 for(let off=0;off<total;off+=64){
  for(let t=0;t<16;t++)w[t]=view.getUint32(off+t*4)
  for(let t=16;t<64;t++){
   const a=w[t-15],b=w[t-2]
   w[t]=w[t-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[t-7]+(rot(b,17)^rot(b,19)^(b>>>10))
  }
  let [A,B,C,D,E,F,G,H]=h
  for(let t=0;t<64;t++){
   const t1=(H+(rot(E,6)^rot(E,11)^rot(E,25))+((E&F)^(~E&G))+sha256K[t]+w[t])>>>0
   const t2=((rot(A,2)^rot(A,13)^rot(A,22))+((A&B)^(A&C)^(B&C)))>>>0
   H=G;G=F;F=E;E=(D+t1)>>>0;D=C;C=B;B=A;A=(t1+t2)>>>0
  }
  h[0]+=A;h[1]+=B;h[2]+=C;h[3]+=D;h[4]+=E;h[5]+=F;h[6]+=G;h[7]+=H
 }
 const out=new DataView(new ArrayBuffer(32))
 h.forEach((v,k)=>out.setUint32(k*4,v))
 return out.buffer
}
// crypto.randomUUID is also https/localhost only; getRandomValues works everywhere.
function newId(){
 if(crypto.randomUUID)return crypto.randomUUID()
 const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128
 const x=Array.from(b,v=>v.toString(16).padStart(2,'0')).join('')
 return x.slice(0,8)+'-'+x.slice(8,12)+'-'+x.slice(12,16)+'-'+x.slice(16,20)+'-'+x.slice(20)
}
// For saving: replace each photo with its hash id and collect the photos to store (each one once).
async function storeSteps(list){
 let images=new Map()
 async function ref(a){
  let key=await pictureId(a)
  if(!images.has(key))images.set(key,{id:key,blob:await picture(a)})
  return key
 }
 let items=await Promise.all(list.map(async({a,backup,extras,...fields})=>({...fields,a:await ref(a),extras:await Promise.all((extras||[]).map(async({a,...q})=>({...q,a:await ref(a)})))})))
 return {items,images:[...images.values()]}
}
async function restorePic(blob){
 let a=new Image()
 a.src=URL.createObjectURL(blob)
 await a.decode();imageData.set(a,blob)
 return a
}
function lock(value){
 busy=value;historyButtons();$('board').inert=value;$('workspaceTabs').inert=value
 $('saveBtn').disabled=value
 document.querySelector('main').inert=value
 document.querySelector('header').inert=value
 $('library').inert=value;$('versions').inert=value
 statusDoc()
}
async function saveDoc(){
 if(pendingPictures){alert('写真の読み込みが終わってから保存してください。');return false}if(busy)return false
 let title=$('docTitle').value.trim()
 if(!title){$('docTitle').focus();alert('手順書名を入力してください。');return false}
 $('docTitle').value=title;checkpoint();lastTyping=null;lock(true)
 try{
  let id=docKey||newId()
  let meta={id,title,revision:revision+1,time:Date.now(),count:steps.length}
  let {items,images}=await storeSteps(steps)
  await writeDB(meta,{...meta,items,limit:$('limit').value},revision,images)
  docKey=id;revision=meta.revision;stored=signature();rememberDoc(id)
  return true
 }catch(e){
  if(e?.message==='conflict'){
   if(confirm('別の画面で更新されています。上書きせずに別の手順書として保存しますか？')){
    docKey=null;revision=0;$('docTitle').value=title.slice(0,55)+'（コピー）'
    lock(false);return await saveDoc()
   }
  }else alert('保存できませんでした。ブラウザの保存設定と空き容量を確認してください。編集内容は画面に残っています。')
  return false
 }finally{lock(false)}
}
function showDocs(){
 let box=$('docs'),q=$('filterDoc').value.toLowerCase().trim()
 box.replaceChildren()
 for(let record of records){
  if(!record.title.toLowerCase().includes(q))continue
  let row=document.createElement('div'),btn=document.createElement('button'),block=document.createElement('div'),caption=document.createElement('small'),link=document.createElement('b'),del=document.createElement('button')
  row.className='docRow'
  block.textContent=record.title
  caption.textContent='第'+record.revision+'版　・　'+record.count+' 手順　・　更新 '+new Date(record.time).toLocaleString('ja-JP')
  link.textContent=record.id===docKey?'編集中':'開く ›'
  block.append(caption);btn.append(block,link);btn.onclick=()=>openDoc(record.id)
  del.className='del';del.textContent='削除';del.setAttribute('aria-label',record.title+' を削除');del.onclick=()=>deleteDoc(record)
  row.append(btn,del);box.append(row)
 }
 if(!box.childElementCount)box.textContent=q?'一致する手順書はありません。':'まだ保存された手順書はありません。編集画面の「保存」でここに追加できます。'
}
async function libraryView(){
 if(busy)return
 $('filterDoc').value='';$('libMsg').textContent=''
 $('docs').textContent='読み込み中…'
 $('library').showModal()
 try{records=(await readDB('index')).sort((a,b)=>b.time-a.time);showDocs()}
 catch{$('docs').textContent='一覧を読み込めません。このブラウザでサイトデータの保存が許可されているか確認してください。'}
}
// Removes a manual with all its older versions, then every photo no remaining record refers to, in one transaction.
async function removeManual(id){
 const db=await database()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['index','manuals','images'],'readwrite')
  const docs=tx.objectStore('manuals'),pics=tx.objectStore('images')
  let removed=0
  tx.oncomplete=()=>resolve(removed)
  tx.onabort=()=>reject(tx.error)
  tx.objectStore('index').delete(id)
  docs.delete(id)
  for(let kind of ['archive','summary'])docs.delete(IDBKeyRange.bound([kind,id,0],[kind,id,Number.MAX_SAFE_INTEGER]))
  const all=docs.getAll()
  all.onsuccess=()=>{
   const used=new Set()
   for(let rec of all.result)for(let o of rec.items||[]){
    if(typeof o.a==='string')used.add(o.a)
    for(let q of o.extras||[])if(typeof q.a==='string')used.add(q.a)
   }
   const keys=pics.getAllKeys()
   keys.onsuccess=()=>{for(let key of keys.result)if(!used.has(key)){pics.delete(key);removed++}}
  }
 })
}
async function deleteDoc(record){
 if(busy)return
 let versions=0
 try{versions=(await summaries(record.id)).filter(Boolean).length}catch{}
 const open=record.id===docKey
 if(!confirm('「'+record.title+'」を削除しますか？\n\n改訂履歴（'+(versions||record.revision)+'版分）もすべて削除され、元に戻せません。'+(open?'\n\nこの手順書は編集中です。画面の内容は未保存として残り、保存すると新しい手順書になります。':'')+'\n\n残しておきたい場合は、先に「すべてバックアップ」でファイルに保存してください。'))return
 lock(true)
 try{
  const freed=await removeManual(record.id)
  try{if(localStorage.getItem(lastDocKey)===record.id)localStorage.removeItem(lastDocKey)}catch{}
  if(open){docKey=null;revision=0;stored=''}
  records=records.filter(r=>r.id!==record.id);showDocs()
  $('libMsg').textContent='「'+record.title+'」を削除しました。'+(freed?'使われなくなった写真'+freed+'枚も整理しました。':'')
 }catch(e){
  $('libMsg').textContent='削除できませんでした。もう一度お試しください。'
 }finally{lock(false)}
}
function canSwitch(){
 return (!pendingPictures&&stored===signature())||confirm('保存していない変更を破棄して切り替えますか？\n変更を残すにはキャンセルしてから保存してください。')
}
function installDoc(doc,items){
 if(organizing){organizing=false;document.body.classList.remove('organizing');$('editTab').classList.add('on');$('boardTab').classList.remove('on');$('boardRows').replaceChildren()}
 picked.clear()
 steps=items;docKey=doc.id;revision=doc.revision;owner=null;if(doc.id)rememberDoc(doc.id)
 $('docTitle').value=doc.title;$('limit').value=doc.limit
 $('library').close();select(0);stored=signature();clearHistory();statusDoc();scrollTo(0,0)
}
async function decodeSteps(doc){
  // Items saved before v2 hold the Blob itself; newer items hold an id into the 'images' store.
  const blobs=new Map()
  async function image(a){
   if(typeof a!=='string')return restorePic(a)
   if(!blobs.has(a))blobs.set(a,readDB('images',a).then(r=>{if(!r)throw Error('image '+a);return r.blob}))
   let el=await restorePic(await blobs.get(a))
   imageHash.set(el,a);return el
  }
  const items=await Promise.all(doc.items.map(async({a,extras,other,...fields})=>{
   let o={...fields,a:await image(a),extras:await Promise.all((extras||[]).map(async({a,...q})=>({...q,a:await image(a)})))}
   if(other&&!o.extras.length){let blob=await (await fetch(other)).blob();o.extras.push({a:await restorePic(blob),m:[],x:0,y:0,z:1})}
   prepare(o);return o
  }))
  return items
}
async function openDoc(id){
 if(busy||!canSwitch())return
 lock(true)
 try{
  let doc=await readDB('manuals',id)
  const items=await decodeSteps(doc)
  installDoc(doc,items)
 }catch(e){alert('手順書を開けませんでした。ほかの手順書を選ぶか、再度お試しください。')}
 finally{lock(false)}
}
function blankPhoto(){
 let a=document.createElement('canvas');a.width=1200;a.height=630
 let x=a.getContext('2d');x.fillStyle='#e7edf1';x.fillRect(0,0,1200,630)
 return a
}
function newDoc(){
 if(busy||!canSwitch())return
 phone=false;document.body.classList.remove('phone');$('toggle').textContent='スマホで確認'
 installDoc({title:'',id:null,revision:0,limit:'0'},[{layout:'photo',a:blankPhoto(),empty:true,t:'手順 1',d:'',n:'',m:[],x:0,y:0,z:1}])
 $('docTitle').focus()
}
window.addEventListener('beforeunload',e=>{if(busy||pendingPictures||signature()!==stored){e.preventDefault();e.returnValue=true}})
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
  e.preventDefault()
  if(!phone&&!document.querySelector('dialog[open]')&&!document.body.classList.contains('printing'))saveDoc()
 }
})
let frame
for(let type of ['input','change','click','pointerup','paste','lostpointercapture'])document.addEventListener(type,()=>{
 cancelAnimationFrame(frame);frame=requestAnimationFrame(statusDoc)
},true)
stored=signature();statusDoc()
const past=[],future=[]
let baseline,lastTyping=null,composing=false,sliding=false
function snapshot(key=signature()){
 return {key,step:i,photo:activePic,images:steps.map(o=>[o.a,...(o.extras||[]).map(p=>p.a)])}
}
function historyButtons(){
 for(let [id,stack,label,keys] of [['undoBtn',past,'元に戻す','Ctrl+Z'],['redoBtn',future,'やり直す','Ctrl+Y / Ctrl+Shift+Z']]){
  let btn=$(id)
  btn.disabled=!stack.length||busy||!!pendingPictures
  btn.title=label+'（'+keys+'）　'+stack.length+'件'
 }
}
function clearHistory(){
 past.length=future.length=0
 lastTyping=null;baseline=snapshot();historyButtons()
}
function checkpoint(field=null){
 if(!baseline||busy||pendingPictures||start||sliding||composing)return
 const key=signature()
 if(key===baseline.key){baseline.step=i;baseline.photo=activePic;historyButtons();return}
 let now=Date.now()
 const group=field&&lastTyping?.field===field&&now-lastTyping.time<1200&&past.length
 const after=snapshot(key)
 if(group)past.at(-1).after=after
 else{
  past.push({before:baseline,after})
  if(past.length>50)past.shift()
 }
 lastTyping=field?{field,time:now}:null
 future.length=0
 baseline={...after}
 historyButtons()
 statusDoc()
}
function restoreSnapshot(entry){
 let [title,limit,rows]=JSON.parse(entry.key)
 steps=rows.map(([data,id,extras],index)=>{
  data.a=entry.images[index][0]
  if(extras)data.extras=extras.map(([other],k)=>({...other,a:entry.images[index][k+1]}))
  return data
 })
 $('docTitle').value=title;$('limit').value=limit
 owner=null;lastTyping=null;numberOverride=false
 const changedStep=i!==entry.step
 select(entry.step);if(organizing){picked=new Set([s]);pivot=i;renderBoard()}
 activate(Math.min(entry.photo,amount(s)-1))
 if(changedStep&&!organizing){
  document.querySelector('#list .on')?.scrollIntoView({block:'nearest',inline:'nearest'})
  scrollTo(0,0)
 }
 baseline=snapshot()
 historyButtons();statusDoc()
}
function travel(forward){
 if(phone||busy||pendingPictures||start||sliding||composing||document.querySelector('dialog[open]')||document.body.classList.contains('printing'))return
 checkpoint()
 const source=forward?future:past,target=forward?past:future
 if(!source.length)return
 const entry=source.pop()
 target.push(entry)
 restoreSnapshot(forward?entry.after:entry.before)
}
function editableField(el){
 return el.matches?.('#heading,#desc,#note,#docTitle,.caption,[data-x]')
}
document.addEventListener('compositionstart',e=>{if(editableField(e.target))composing=true},true)
document.addEventListener('compositionend',e=>{if(composing){composing=false;checkpoint(e.target)}})
document.addEventListener('input',e=>{
 if(editableField(e.target))checkpoint(e.target)
})
document.addEventListener('focusout',e=>{if(lastTyping?.field===e.target)lastTyping=null})
document.addEventListener('pointerdown',e=>{
 if(e.target.matches('canvas,.grip,#ratio')){
  checkpoint()
  if(e.target.matches('.grip,#ratio'))sliding=true
 }
},true)
for(let type of ['pointerup','pointercancel','lostpointercapture','click','paste','change','drop','submit','keyup']){
 document.addEventListener(type,e=>{
  if(['pointerup','pointercancel','lostpointercapture'].includes(type))sliding=false
  if(type==='keyup'&&e.key!=='Enter')return
  if(type==='click'&&e.target.closest('#undoBtn,#redoBtn'))return
  checkpoint()
 })
}
document.addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||e.altKey||e.isComposing||composing||phone||document.querySelector('dialog[open]')||document.body.classList.contains('printing'))return
 let key=e.key.toLowerCase()
 if(key!=='z'&&key!=='y')return
 if(e.target.matches?.('input,textarea')&&!editableField(e.target)&&e.target.id!=='ratio')return
 e.preventDefault()
 travel(key==='y'||e.shiftKey)
},true)
clearHistory()
let versionRequest=0,chosenVersion=null
function freePreviewImages(list){
 for(let o of list)for(let p of [o,...(o.extras||[])])if(p.a.src?.startsWith('blob:'))URL.revokeObjectURL(p.a.src)
}
function revisionPreview(doc,items){
 const area=$('revPages')
 let title=document.createElement('h2');title.textContent=doc.title
 let desc=document.createElement('small');desc.textContent=items.length+'手順　／　A4 '+(Number(doc.limit)?'最大'+doc.limit+'手順／ページ':'自動配置')
 area.replaceChildren(title,desc)
 items.forEach((o,j)=>{
  let row=document.createElement('div'),heading=document.createElement('h3'),media=document.createElement('div')
  row.className='revStep';heading.textContent=(o.chapter?o.chapter+'　／　':'')+'STEP '+String(j+1).padStart(2,'0')+'　'+o.t
  if(o.layout==='split')media.className='revSplit'
  if(o.layout!=='only'){
   let pics=document.createElement('div');pics.className='revPics';pics.style.gridTemplateColumns=columns(o)
   for(let k=0;k<amount(o);k++){
    let fig=document.createElement('figure'),cv=document.createElement('canvas')
    cv.width=800;cv.height=420
    let ctx=cv.getContext('2d');ctx.scale(2/3,2/3);paint(pic(o,k),ctx,null)
    labelPic(o,k,fig);fig.append(cv);captionPic(o,k,fig,false);pics.append(fig)
   }
   media.append(pics)
  }
  if(withTable(o.layout)&&o.grid)media.append(makeTable(o.grid,false,o))
  row.append(heading,media)
  for(let [text,cls] of [[o.d,''],[o.n,'revNote']])if(text){
   let p=document.createElement('p');p.className=cls;p.textContent=(cls?'注意　':'')+text;row.append(p)
  }
  area.append(row)
 })
 area.scrollTop=0
}
async function chooseVersion(meta,btn){
 const request=++versionRequest,id=docKey
 chosenVersion=null
 $('restoreVersion').disabled=true
 $('versionLabel').textContent='第'+meta.revision+'版　プレビュー'
 $('revPages').textContent='読み込み中…'
 for(let b of $('revList').children)b.classList.toggle('on',b===btn)
 let items
 try{
  const doc=await readDB('manuals',meta.revision===revision?id:['archive',id,meta.revision])
  if(request!==versionRequest)return
  if(!doc||doc.revision!==meta.revision)throw Error('version')
  items=await decodeSteps(doc)
  if(request!==versionRequest)return
  revisionPreview(doc,items)
  chosenVersion={...doc,id}
  $('restoreVersion').disabled=meta.revision===revision||stored!==signature()||!!pendingPictures
 }catch{
  if(request===versionRequest)$('revPages').textContent='この版を読み込めませんでした。手順書一覧から最新版を開き直してください。'
 }finally{if(items)freePreviewImages(items)}
}
function summaries(id){
 return database().then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction(['index','manuals'])
  const current=tx.objectStore('index').get(id)
  const old=tx.objectStore('manuals').getAll(IDBKeyRange.bound(['summary',id,0],['summary',id,Number.MAX_SAFE_INTEGER]))
  tx.oncomplete=()=>resolve([current.result,...old.result.reverse()])
  tx.onabort=()=>reject(tx.error)
 }))
}
async function versionsView(){
 if(busy)return
 const rev=$('versions'),info=$('revInfo'),list=$('revList'),request=++versionRequest
 if(!rev.open)rev.showModal()
 chosenVersion=null;list.replaceChildren();$('revPages').replaceChildren();$('versionLabel').textContent=''
 $('restoreVersion').disabled=true;$('revGrid').hidden=true
 if(!docKey){info.textContent='手順書に名前を付けて保存すると、第1版から記録されます。';return}
 if(pendingPictures){info.textContent='写真の読み込み後にもう一度開いてください。';return}
 info.textContent='改訂履歴を読み込み中…'
 try{
  let records=await summaries(docKey)
  if(request!==versionRequest)return
  if(records[0]?.revision!==revision){info.textContent='別の画面で更新されています。手順書一覧で最新版を開いてください。';return}
  $('revGrid').hidden=false
  info.textContent='保存した版を選ぶと内容を確認できます。復元すると新しい版が追加され、現在の版も残ります。'
  if(records.at(-1).revision>1)info.textContent+='　履歴は第'+records.at(-1).revision+'版から記録されています。'
  if(stored!==signature()){
   info.textContent='未保存の変更があります。復元する前に、現在の編集内容を保存してください。'
   let save=document.createElement('button');save.textContent='現在の編集を保存'
   save.onclick=async()=>{if(await saveDoc())await versionsView()}
   info.append(save)
  }
  records.forEach((meta,j)=>{
   let btn=document.createElement('button'),tag=document.createElement('b'),time=document.createElement('small'),label=document.createElement('span')
   tag.textContent='第'+meta.revision+'版'+(!j?'　最新版':'')
   time.textContent=new Date(meta.time).toLocaleString('ja-JP')+'　'+meta.count+'手順'
   label.textContent=meta.title+(meta.restoredFrom?'　／　第'+meta.restoredFrom+'版から復元':'')
   btn.append(tag,time,label);btn.onclick=()=>chooseVersion(meta,btn);list.append(btn)
  })
  list.scrollTop=0
  await chooseVersion(records[0],list.firstChild)
 }catch{if(request===versionRequest)info.textContent='改訂履歴を読み込めませんでした。手順書の内容は変更されていません。'}
}
$('versions').onclose=()=>{versionRequest++;chosenVersion=null;$('revPages').replaceChildren()}
$('versions').oncancel=e=>{if(busy)e.preventDefault()}
async function restoreVersionNow(){
 let source=chosenVersion
 if(!source||busy||source.id!==docKey||source.revision>=revision||pendingPictures||signature()!==stored)return false
 if(!confirm('第'+source.revision+'版を復元して第'+(revision+1)+'版として保存しますか？ 現在の第'+revision+'版も履歴に残ります。'))return false
 lock(true)
 let items
 try{
  items=await decodeSteps(source)
  const meta={id:docKey,revision:revision+1,title:source.title,time:Date.now(),count:items.length,restoredFrom:source.revision}
  const packed=await storeSteps(items)
  const data={...meta,items:packed.items,limit:source.limit}
  await writeDB(meta,data,revision,packed.images)
  $('versions').close()
  installDoc(data,items)
  return true
 }catch(e){
  if(items&&steps!==items)freePreviewImages(items)
  $('revInfo').textContent=e?.message==='conflict'?'別の画面で更新されたため復元を中止しました。一覧から最新版を開いてください。':'復元できませんでした。ブラウザの保存設定や空き容量を確認してください。'
  return false
 }finally{lock(false)}
}
let organizing=false,picked=new Set(),pivot=0,stepClipboard=[],boardDrag=false
const boardEl=(tag,cls,text)=>{let el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el}
function boardButton(text,fn,cls){
 let b=boardEl('button',cls,text)
 b.onclick=e=>{e.stopPropagation();fn(e)}
 return b
}
function showStructure(value,j=organizing&&picked.size?steps.indexOf(selectedSteps()[0]):i){
 if(busy||pendingPictures||phone)return
 organizing=value;document.body.classList.toggle('organizing',value)
 $('editTab').classList.toggle('on',!value);$('boardTab').classList.toggle('on',value)
 if(value){picked=new Set([s]);pivot=i;renderBoard()}
 else{select(j);$('boardRows').replaceChildren()}
 scrollTo(0,0)
}
function selectedSteps(){return steps.filter(o=>picked.has(o))}
function pickAll(){
 picked=picked.size===steps.length?new Set():new Set(steps);pivot=0;syncBoard()
}
function chooseCard(j,e,toggle=false){
 let multi=toggle||e.ctrlKey||e.metaKey
 if(e.shiftKey){
  if(!multi)picked.clear()
  steps.slice(Math.min(pivot,j),Math.max(pivot,j)+1).forEach(o=>picked.add(o))
 }else{
  if(!multi)picked.clear()
  if(multi&&picked.has(steps[j]))picked.delete(steps[j]);else picked.add(steps[j])
  pivot=j
 }
 syncBoard()
}
function syncBoard(msg=''){
 $('boardMsg').textContent=msg
 let n=picked.size
 $('boardCount').textContent=steps.length+'手順　／　'+n+'件選択中'
 for(let b of $('actions').querySelectorAll('[data-need]'))b.disabled=!n
 $('pickAll').textContent=n===steps.length?'選択解除':'全選択'
 $('delPicked').disabled=!n||n===steps.length
 $('putSteps').disabled=!stepClipboard.length
 $('breakBtn').textContent=n&&selectedSteps().every(o=>o.pageBreak)?'改ページ解除':'直前で改ページ'
 for(let card of $('boardRows').querySelectorAll('.tile')){
  let on=picked.has(steps[+card.dataset.index])
  card.classList.toggle('selected',on);let b=card.querySelector('.tick')
  b.textContent=on?'✓':'';b.setAttribute('aria-pressed',on)
 }
}
function stepClone(o){
 let {a,backup,extras,...fields}=o
 let out={...structuredClone(fields),a}
 if(extras)out.extras=extras.map(({a,...attr})=>({...structuredClone(attr),a}))
 return out
}
function boardCommit(sel,msg){
 picked=new Set(sel);pivot=Math.max(0,steps.indexOf(sel[0]))
 select(pivot);renderBoard();checkpoint();statusDoc();syncBoard(msg)
}
function insertBoard(items,pos,msg){
 steps.splice(pos,0,...items);boardCommit(items,msg)
}
function afterSelection(){return picked.size?steps.indexOf(selectedSteps().at(-1))+1:steps.length}
function addBoardStep(){
 let pos=afterSelection(),o={t:'新しい手順',layout:'photo',d:'',n:'',m:[],empty:true,a:blankPhoto(),x:0,y:0,z:1}
 if(steps[pos-1]?.chapter)o.chapter=steps[pos-1].chapter
 insertBoard([o],pos,'手順を追加しました。')
 showStructure(false,pos);$('heading').select()
}
function copyPicked(){
 if(!picked.size)return
 stepClipboard=selectedSteps().map(stepClone);syncBoard(stepClipboard.length+'手順をアプリ内にコピーしました。')
}
function pastePicked(){
 if(stepClipboard.length)insertBoard(stepClipboard.map(stepClone),afterSelection(),'選択位置の後に貼り付けました。')
}
function duplicatePicked(){
 if(picked.size)insertBoard(selectedSteps().map(stepClone),afterSelection(),'手順を複製しました。')
}
function deletePicked(){
 if(!picked.size||picked.size===steps.length||!confirm('選択した'+picked.size+'手順を削除しますか？'))return
 let pos=steps.indexOf(selectedSteps()[0]);steps=steps.filter(o=>!picked.has(o))
 boardCommit([steps[Math.min(pos,steps.length-1)]],'削除しました。「元に戻す」で取り消せます。')
}
function moveBoard(list,pos){
 let chosen=new Set(list),index=steps.slice(0,pos).filter(o=>!chosen.has(o)).length
 steps=steps.filter(o=>!chosen.has(o));insertBoard(list,index,'手順を移動しました。')
}
function shiftGroup(dir){
 let a=selectedSteps()
 if(!a.length)return
 if(dir<0){for(let j=1;j<steps.length;j++)if(picked.has(steps[j])&&!picked.has(steps[j-1]))[steps[j-1],steps[j]]=[steps[j],steps[j-1]]}
 else{for(let j=steps.length-2;j>=0;j--)if(picked.has(steps[j])&&!picked.has(steps[j+1]))[steps[j+1],steps[j]]=[steps[j],steps[j+1]]}
 boardCommit(a,'順序を更新しました。')
}
function toggleBreak(){
 let a=selectedSteps(),on=!a.every(o=>o.pageBreak)
 for(let o of a){if(on)o.pageBreak=true;else delete o.pageBreak}
 boardCommit(a,on?'選択した手順の直前で改ページします。':'改ページを解除しました。')
}
function chapterDialog(){
 let a=selectedSteps()
 if(!a.length)return
 $('chapterNames').replaceChildren(...Array.from(new Set(steps.map(o=>o.chapter).filter(Boolean)),v=>new Option(v,v)))
 $('chapterName').value=a[0].chapter||''
 $('chapterBox').showModal();$('chapterName').select()
}
$('chapterForm').onsubmit=e=>{
 e.preventDefault();let name=$('chapterName').value.trim(),a=selectedSteps()
 for(let o of a){if(name)o.chapter=name;else delete o.chapter}
 $('chapterBox').close();boardCommit(a,name?'章を設定しました。':'章を解除しました。')
}
function cardFor(o,j){
 const el=boardEl('div','tile'),top=boardEl('div','bar'),bottom=boardEl('div','bar')
 el.dataset.index=j;el.tabIndex=0;el.draggable=true
 let tick=boardButton('',e=>chooseCard(j,e,true),'tick push')
 tick.setAttribute('aria-label','手順'+(j+1)+'を選択')
 top.append(boardEl('b','', 'STEP '+String(j+1).padStart(2,'0')))
 if(o.pageBreak)top.append(boardEl('span','badge','改ページ'))
 top.append(tick)
 let pics=boardEl('div','miniPics')
 if(o.layout==='only'){
  let mini=boardEl('table','miniTable')
  for(let [r,row] of o.grid.slice(0,4).entries()){let tr=mini.insertRow();for(let v of row.slice(0,3))tr.append(boardEl(r?'td':'th','',v))}
  pics.append(mini)
 }else{
  pics.style.gridTemplateColumns=columns(o)
  for(let k=0;k<amount(o);k++)pics.append(thumbnail(pic(o,k)))
 }
 bottom.append(boardEl('small','',layouts[o.layout||'photo']),boardButton('編集',()=>showStructure(false,j),'push'))
 el.append(top,pics,boardEl('h3','',o.t||'無題'),boardEl('p','',o.d||o.n),bottom)
 el.onclick=e=>chooseCard(j,e)
 el.ondblclick=e=>{if(!e.target.closest('button'))showStructure(false,j)}
 el.onkeydown=e=>{if(e.target!==el)return;if(e.key==='Enter')showStructure(false,j);if(e.key===' '){e.preventDefault();chooseCard(j,e,true)}}
 el.ondragstart=e=>{
  if(!picked.has(o))chooseCard(j,{})
  boardDrag=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(j))
 }
 function right(e){let box=el.getBoundingClientRect();return e.clientX>box.left+box.width/2}
 el.ondragover=e=>{if(boardDrag){e.preventDefault();el.classList.toggle('before',!right(e));el.classList.toggle('after',right(e))}}
 el.ondragleave=()=>el.classList.remove('before','after')
 el.ondragend=()=>{boardDrag=false;el.ondragleave()}
 el.ondrop=e=>{if(!boardDrag)return;e.preventDefault();boardDrag=false;moveBoard(selectedSteps(),j+Number(right(e)))}
 return el
}
function renderBoard(){
 if(!organizing)return
 let groups=[],rows=$('boardRows');rows.replaceChildren()
 for(let [j,o] of steps.entries()){
  let name=o.chapter||''
  if(!groups.length||groups.at(-1).name!==name)groups.push({name,first:j,items:[]})
  groups.at(-1).items.push(o)
 }
 let num=0
 groups.forEach(({name,first,items},index)=>{
  let heading=boardEl('div','bar chapter')
  heading.append(boardEl('strong','',name?'第'+(++num)+'章　'+name:'章なし'),boardEl('small','',items.length+'手順'))
  let pick=()=>{picked=new Set(items);pivot=first;syncBoard()}
  heading.append(boardButton('まとめて選択',pick,'push'),boardButton(name?'章名を変更':'章を作成',()=>{pick();chapterDialog()}))
  if(index>0)heading.append(boardButton('↑ 章を移動',()=>moveBoard(items,groups[index-1].first)))
  if(index+1<groups.length)heading.append(boardButton('↓ 章を移動',()=>moveBoard(items,groups[index+1].first+groups[index+1].items.length)))
  let cards=boardEl('div','cards');items.forEach((o,k)=>cards.append(cardFor(o,first+k)))
  rows.append(heading,cards)
 })
 syncBoard()
}
document.addEventListener('keydown',e=>{
 if(!organizing||busy||e.isComposing||document.querySelector('dialog[open]')||document.body.classList.contains('printing')||e.target.closest('input,select,textarea,[contenteditable]'))return
 let cmd=e.ctrlKey||e.metaKey,key=e.key.toLowerCase()
 if(cmd&&['c','v','a','d'].includes(key)){
  e.preventDefault();({c:copyPicked,v:pastePicked,a:pickAll,d:duplicatePicked})[key]()
 }else if(key==='delete'){e.preventDefault();deletePicked()}
})

function encodePhoto(a){
 return picture(a).then(blob=>new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);if(/svg/i.test(blob.type)){let cv=document.createElement("canvas");cv.width=a.naturalWidth||a.width;cv.height=a.naturalHeight||a.height;cv.getContext("2d").drawImage(a,0,0);resolve(cv.toDataURL())}else reader.readAsDataURL(blob)
 }))
}
// `shared` lets a backup reuse one images array across manuals; photos are matched by content hash when known.
// With shared.files (a Map) the photos go into the .nyar file as they are and images[] holds their paths;
// without it images[] holds data URLs, as in the older JSON files.
async function packSteps(items,title=$('docTitle').value.trim()||'手順書',limit=$('limit').value,shared={images:[],refs:new Map(),files:new Map()}){
 const pack={format:'tejun-note',version:1,title,limit,items:[],images:shared.images},refs=shared.refs
 async function index(a){
  let key=await pictureId(a)
  if(!refs.has(key)){
   let n=pack.images.length;refs.set(key,n)
   if(shared.files){
    let blob=await photoBlob(a),path='images/'+key+'.'+(imageExt[blob.type]||'png')
    shared.files.set(path,blob);pack.images.push(path)
   }else pack.images.push(await encodePhoto(a))
  }
  return refs.get(key)
 }
 for(let o of items){
  let {a,extras,...row}=stepClone(o)
  row.a=await index(a);row.extras=[]
  for(let {a,...parts} of extras||[])row.extras.push({...parts,a:await index(a)})
  pack.items.push(row)
 }
 return pack
}
async function exportSteps(part){
 let included=part?selectedSteps():steps
 if(!included.length||busy||pendingPictures)return
 lock(true);syncBoard('ファイルを準備中…')
 try{
  if(included.some(o=>(o.extras?.length||0)>amount(o)-1||o.grid&&!withTable(o.layout)||o.layout==='only'&&!o.empty)&&!confirm('選択した手順に、現在の配置では表示されない写真や表があります。再編集用のファイルにはこれらも含まれます。書き出しますか？')){syncBoard('書き出しを中止しました。');return}
  let files=new Map(),data=await packSteps(included,undefined,undefined,{images:[],refs:new Map(),files})
  await downloadNyar(safeFileName(data.title)+(part?'_選択分':'')+'.nyar',data,files)
  syncBoard(included.length+'手順を書き出しました。改訂履歴は含みません。')
 }catch{syncBoard('書き出せませんでした。手順を分けてお試しください。')}
 finally{lock(false)}
}
function safeFileName(title){return (title||'手順書').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,60)||'手順書'}
// ---- .nyar files: a ZIP holding mimetype, manifest.json (the same data as a JSON export, with photo paths)
// and images/<sha256>.<ext>. Written uncompressed (photos are already compressed); read stored or deflated.
const nyarType='application/vnd.tejun-note.nyar',imageExt={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/bmp':'bmp','image/avif':'avif'}
const extType=Object.fromEntries(Object.entries(imageExt).map(([t,e])=>[e,t]))
const crcTable=(()=>{let t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})()
function crc32(bytes){let c=0xffffffff;for(let j=0;j<bytes.length;j++)c=crcTable[(c^bytes[j])&255]^(c>>>8);return (c^0xffffffff)>>>0}
// SVG photos are turned into PNG; other photos are kept byte for byte.
async function photoBlob(a){
 let blob=await picture(a)
 if(!/svg/i.test(blob.type))return blob
 let cv=document.createElement('canvas');cv.width=a.naturalWidth||a.width;cv.height=a.naturalHeight||a.height;cv.getContext('2d').drawImage(a,0,0)
 return new Promise((resolve,reject)=>cv.toBlob(b=>b?resolve(b):reject(Error('picture')),'image/png'))
}
async function zipBlob(entries){
 const parts=[],central=[],enc=new TextEncoder(),now=new Date()
 const time=now.getHours()<<11|now.getMinutes()<<5|now.getSeconds()>>1,date=(now.getFullYear()-1980)<<9|(now.getMonth()+1)<<5|now.getDate()
 let offset=0
 for(let {name,data} of entries){
  let bytes=data instanceof Uint8Array?data:new Uint8Array(await data.arrayBuffer()),file=enc.encode(name),crc=crc32(bytes)
  let head=new DataView(new ArrayBuffer(30))
  head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(6,0x0800,true);head.setUint16(8,0,true)
  head.setUint16(10,time,true);head.setUint16(12,date,true);head.setUint32(14,crc,true);head.setUint32(18,bytes.length,true);head.setUint32(22,bytes.length,true)
  head.setUint16(26,file.length,true);head.setUint16(28,0,true)
  let dir=new DataView(new ArrayBuffer(46))
  dir.setUint32(0,0x02014b50,true);dir.setUint16(4,20,true);dir.setUint16(6,20,true);dir.setUint16(8,0x0800,true);dir.setUint16(10,0,true)
  dir.setUint16(12,time,true);dir.setUint16(14,date,true);dir.setUint32(16,crc,true);dir.setUint32(20,bytes.length,true);dir.setUint32(24,bytes.length,true)
  dir.setUint16(28,file.length,true);dir.setUint32(42,offset,true)
  parts.push(head.buffer,file,bytes);central.push(dir.buffer,file)
  offset+=30+file.length+bytes.length
  if(offset>0xfffffff0)throw Error('too large')
 }
 let size=central.reduce((n,p)=>n+p.byteLength,0),end=new DataView(new ArrayBuffer(22))
 end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true)
 end.setUint32(12,size,true);end.setUint32(16,offset,true)
 return new Blob([...parts,...central,end.buffer],{type:'application/octet-stream'})
}
// Returns Map(name -> Uint8Array). Rejects encrypted, ZIP64, damaged (CRC) or oversized archives.
async function unzip(buffer){
 const view=new DataView(buffer),u8=new Uint8Array(buffer),files=new Map(),dec=new TextDecoder()
 let eocd=-1
 for(let p=buffer.byteLength-22;p>=Math.max(0,buffer.byteLength-65557);p--)if(view.getUint32(p,true)===0x06054b50){eocd=p;break}
 requireFormat(eocd>=0)
 let count=view.getUint16(eocd+10,true),pos=view.getUint32(eocd+16,true),total=0
 requireFormat(count>0&&count<=20000&&pos<eocd)
 for(let k=0;k<count;k++){
  requireFormat(pos+46<=buffer.byteLength&&view.getUint32(pos,true)===0x02014b50)
  let flags=view.getUint16(pos+8,true),method=view.getUint16(pos+10,true),crc=view.getUint32(pos+16,true)
  let csize=view.getUint32(pos+20,true),size=view.getUint32(pos+24,true),nlen=view.getUint16(pos+28,true),xlen=view.getUint16(pos+30,true),clen=view.getUint16(pos+32,true),local=view.getUint32(pos+42,true)
  let name=dec.decode(u8.subarray(pos+46,pos+46+nlen))
  pos+=46+nlen+xlen+clen
  if(name.endsWith('/'))continue
  requireFormat(!(flags&1)&&(method===0||method===8)&&csize!==0xffffffff&&size!==0xffffffff)
  total+=size;requireFormat(total<=1024*1024*1024)
  requireFormat(local+30<=buffer.byteLength&&view.getUint32(local,true)===0x04034b50)
  let start=local+30+view.getUint16(local+26,true)+view.getUint16(local+28,true)
  requireFormat(start+csize<=buffer.byteLength)
  let raw=u8.subarray(start,start+csize),data
  if(method===0)data=raw
  else{
   requireFormat(typeof DecompressionStream==='function')
   data=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
  }
  requireFormat(data.length===size&&crc32(data)===crc)
  files.set(name,data)
 }
 return files
}
async function downloadNyar(name,data,files){
 const enc=new TextEncoder(),entries=[{name:'mimetype',data:enc.encode(nyarType)},{name:'manifest.json',data:enc.encode(JSON.stringify(data))}]
 for(let [path,blob] of files)entries.push({name:path,data:blob})
 let url=URL.createObjectURL(await zipBlob(entries))
 let link=document.createElement('a');link.href=url;link.download=name
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
// Reads a .nyar (ZIP) or a JSON file and returns its manuals.
async function parseFile(file){
 requireFormat(file.size<=1024*1024*1024)
 let buffer=await file.arrayBuffer(),u8=new Uint8Array(buffer,0,Math.min(4,buffer.byteLength))
 if(u8[0]!==0x50||u8[1]!==0x4b)return parseStepSource(new TextDecoder().decode(buffer))
 let all=await unzip(buffer)
 // A file unzipped and zipped again may sit inside one folder: use the folder that holds manifest.json.
 let manifests=[...all.keys()].filter(k=>k==='manifest.json'||/^[^/]+\/manifest\.json$/.test(k))
 requireFormat(manifests.length===1)
 let base=manifests[0].slice(0,-'manifest.json'.length),files=new Map()
 for(let [k,v] of all)if(k.startsWith(base))files.set(k.slice(base.length),v)
 let type=files.get('mimetype')
 requireFormat(!type||new TextDecoder().decode(type).trim()===nyarType)
 let images=new Map()
 for(let [k,v] of files){
  let m=/^images\/[^/]+\.([a-z0-9]+)$/i.exec(k)
  if(m&&extType[m[1].toLowerCase()])images.set(k,new Blob([v],{type:extType[m[1].toLowerCase()]}))
 }
 return parseStepSource(new TextDecoder().decode(files.get('manifest.json')),images)
}
function requireFormat(test){if(!test)throw Error('format')}
// Returns a list of manuals: one for a normal export, several for a backup file.
// `files` holds the photos of a .nyar file by path; JSON files carry data URLs instead.
function parseStepSource(raw,files=null){
 let data
 try{data=JSON.parse(raw.replace(/^\uFEFF/,''))}catch{throw Error('format')}
 if(data?.format==='tejun-note-backup'){
  requireFormat(data.version===1&&Array.isArray(data.manuals)&&data.manuals.length&&Array.isArray(data.images))
  let cache=new Map()
  return data.manuals.map(m=>parseBackupManual(m,data.images,cache,files))
 }
 // Files from the interim build: {format:'tejun-note',version:1,manuals:[...],images:{id:dataURL}}
 if(data?.format==='tejun-note'&&Array.isArray(data.manuals)&&data.images&&typeof data.images==='object'&&!Array.isArray(data.images)){
  let keys=Object.keys(data.images),pos=new Map(keys.map((k,j)=>[k,j])),images=keys.map(k=>data.images[k])
  let fix=p=>({...p,a:pos.has(p?.a)?pos.get(p.a):-1})
  return data.manuals.map(m=>parsePack({format:'tejun-note',version:1,title:String(m?.title??''),limit:String(m?.limit??'0'),images,
   items:(Array.isArray(m?.items)?m.items:[]).map(o=>({d:'',n:'',...fix(o),extras:(o?.extras||[]).map(fix)}))}))
 }
 return [parsePack(data,new Map(),files)]
}
// A backup manual may carry its revision number, time and older versions (history, oldest first).
function parseBackupManual(m,images,cache,files=null){
 const asVersion=v=>parsePack({...v,format:'tejun-note',version:1,images},cache,files)
 let head=asVersion(m),rev=m?.revision
 if(!Number.isInteger(rev)||rev<1)return head
 head.revision=rev
 if(Number.isFinite(m.time))head.time=m.time
 if(Number.isInteger(m.restoredFrom)&&m.restoredFrom>=1&&m.restoredFrom<rev)head.restoredFrom=m.restoredFrom
 let seen=new Set()
 head.history=(Array.isArray(m.history)?m.history:[]).map(h=>{
  requireFormat(Number.isInteger(h?.revision)&&h.revision>=1&&h.revision<rev&&!seen.has(h.revision))
  seen.add(h.revision)
  let v=asVersion(h)
  v.revision=h.revision;v.time=Number.isFinite(h.time)?h.time:head.time??Date.now()
  if(Number.isInteger(h.restoredFrom)&&h.restoredFrom>=1&&h.restoredFrom<h.revision)v.restoredFrom=h.restoredFrom
  return v
 }).sort((a,b)=>a.revision-b.revision)
 return head
}
function parsePack(pack,blobs=new Map(),files=null){
 const ok=requireFormat,str=v=>typeof v==='string',num=Number.isFinite,int=Number.isInteger
 ok(pack?.format==='tejun-note'&&pack.version===1&&str(pack.title)&&Array.isArray(pack.items)&&pack.items.length&&Array.isArray(pack.images))
 function imageBlob(n){
  ok(int(n)&&n>=0&&n<pack.images.length)
  if(blobs.has(n))return blobs.get(n)
  let url=pack.images[n];ok(str(url))
  if(files&&!url.startsWith('data:')){ok(files.has(url));blobs.set(n,files.get(url));return files.get(url)}
  let head=/^data:(image\/[a-z0-9.+-]+|application\/octet-stream)?;base64,/i.exec(url)
  ok(head&&!/svg/i.test(head[1]||''))
  let bytes=atob(url.slice(head[0].length)),arr=new Uint8Array(bytes.length)
  for(let j=0;j<arr.length;j++)arr[j]=bytes.charCodeAt(j)
  let blob=new Blob([arr],{type:head[1]||'image/png'});blobs.set(n,blob);return blob
 }
 function photo(p){
  ok(p&&num(p.x)&&num(p.y)&&num(p.z)&&p.z>=1&&p.z<=5&&Array.isArray(p.m))
  for(let m of p.m){
   ok(Array.isArray(m)&&int(m[0])&&m[0]>=1&&m[0]<=6&&m.length===(m[0]===4?4:m[0]===6?8:5))
   ok(m.every((v,j)=>m[0]===4&&j===3?str(v):num(v)))
   if(m[0]===5)ok(m[4]>0)
   if(m[0]===6)ok(m[3]>0&&m[4]>0&&m[7]>0)
  }
  let pic={x:p.x,y:p.y,z:p.z,m:p.m,a:imageBlob(p.a)}
  if(p.empty)pic.empty=true
  if(str(p.caption))pic.caption=p.caption
  return pic
 }
 let items=pack.items.map(o=>{
  let key=o.layout||'photo'
  ok(str(key)&&Object.hasOwn(layouts,key)&&str(o.t)&&str(o.d)&&str(o.n)&&Array.isArray(o.extras)&&o.extras.length<=3)
  let result={...photo(o),layout:key,t:o.t,d:o.d,n:o.n,extras:o.extras.map(photo)}
  if(str(o.chapter))result.chapter=o.chapter.slice(0,60)
  if(o.pageBreak)result.pageBreak=true
  if(num(o.ratio))result.ratio=clamp(o.ratio,20,80)
  if(o.grid||withTable(key)){
   let a=o.grid
   ok(Array.isArray(a)&&a.length&&a[0].length&&a.every(r=>Array.isArray(r)&&r.length===a[0].length&&r.every(str)))
   result.grid=a
   let f=o.fmt||blankFormat()
   ok(Array.isArray(f.spans)&&Array.isArray(f.widths)&&f.widths.every(v=>num(v)&&v>0))
   let fmt=blankFormat();fmt.widths=f.widths.length===a[0].length?f.widths:Array(a[0].length).fill(100/a[0].length)
   for(let {l,r,t,b} of f.spans){
    ok([l,r,t,b].every(int)&&l>=0&&r>=l&&t>=0&&b>=t&&r<a[0].length&&b<a.length)
    fmt.spans.push({l,r,t,b})
   }
   for(let [key,v] of Object.entries(f.styles||{})){
    ok(/^\d+,\d+$/.test(key)&&v&&(!v.bg||str(v.bg)&&/^#[0-9a-f]{6}$/i.test(v.bg))&&(!v.align||['left','center','right'].includes(v.align)))
    fmt.styles[key]={bg:v.bg||'',align:v.align||''}
   }
   result.fmt=fmt
  }
  return result
 })
 return {title:pack.title.slice(0,60),limit:['0','1','2','3','4'].includes(pack.limit)?pack.limit:'0',items}
}
let incoming=[],importToken=0,loadingImport=false
function importCount(){
 let n=incoming.reduce((n,g)=>n+g.items.filter(o=>o.checked).length,0)
 $('importCount').textContent=n+'手順を選択中'
 $('applyImport').disabled=!n||loadingImport
}
function checkImports(checked){for(let g of incoming)for(let row of g.items)row.checked=checked;renderImports()}
function renderImports(){
 let box=$('importItems');box.replaceChildren()
 incoming.forEach((group,idx)=>{
  let top=boardEl('div','bar')
  top.append(boardEl('b','',group.title+'（'+group.items.length+'）'))
  let swap=d=>{let pos=idx+d;if(incoming[pos]){incoming.splice(idx,1);incoming.splice(pos,0,group);renderImports()}}
  top.append(boardButton('↑',()=>swap(-1),'push'),boardButton('↓',()=>swap(1)),boardButton('外す',()=>{incoming.splice(idx,1);renderImports()}))
  box.append(top)
  group.items.forEach((item,j)=>{
   let label=boardEl('label'),ch=document.createElement('input')
   ch.type='checkbox';ch.checked=item.checked;ch.onchange=()=>{item.checked=ch.checked;importCount()}
   let o=item.step
   label.append(ch,thumbnail(o),boardEl('span','',(j+1)+'. '+(o.chapter?o.chapter+' ／ ':'')+(o.t||'無題')))
   box.append(label)
  })
 })
 importCount()
}
async function openImport(){
 if(busy||pendingPictures)return
 incoming=[];let token=++importToken
 $('savedSource').replaceChildren(new Option('保存済み手順書を選択',''))
 $('localImport').disabled=true
 $('importInfo').textContent='必要な手順だけチェック。複数の手順書は ↑ ↓ で結合順を変更できます。'
 for(let opt of $('insertWhere').options)opt.disabled=!picked.size&&['after','before','replace'].includes(opt.value)
 $('insertWhere').value=steps.length===1&&s.empty&&!s.grid&&!s.m.length&&!s.d&&!s.n&&s.t==='手順 1'&&picked.size?'replace':'end'
 renderImports();$('importBox').showModal()
 try{
  let docs=await readDB('index')
  if(token!==importToken)return
  for(let d of docs.sort((a,b)=>b.time-a.time))$('savedSource').add(new Option(d.title+' ・ 第'+d.revision+'版',d.id))
  $('localImport').disabled=!docs.length
 }catch{$('importInfo').textContent='保存済み一覧を取得できません。ファイル（.nyar / .json）から取り込めます。'}
}
$('importBox').onclose=()=>{incoming=[];importToken++;$('importItems').replaceChildren()}
$('importBox').oncancel=e=>{if(loadingImport)e.preventDefault()}
async function readSources(sources){
 if(loadingImport||!sources.length)return
 loadingImport=true;$('importBox').inert=true
 $('importInfo').textContent='写真と手順を確認中…'
 let failed=[]
 try{
  for(let source of sources){
   try{
    let docs=typeof source==='string'?[await readDB('manuals',source)]:await parseFile(source)
    for(let doc of docs){
     let items=await decodeSteps(doc)
     incoming.push({title:doc.title,limit:doc.limit,items:items.map(step=>({step,checked:true}))})
    }
   }catch{failed.push(source.name||'保存済み手順書')}
  }
 }finally{
  loadingImport=false;$('importBox').inert=false
  $('importInfo').textContent=failed.length?'読み込めませんでした（形式または画像を確認）　'+failed.join('、'):'必要な手順だけチェックし、下の取り込み先を選んでください。'
  renderImports()
 }
}
$('jsonFiles').onchange=e=>{readSources(Array.from(e.target.files));e.target.value=''}
function loadSavedSteps(){let id=$('savedSource').value;if(id)return readSources([id])}
function applyImport(){
 let parts=incoming.filter(g=>g.items.some(x=>x.checked))
 let a=parts.flatMap(g=>g.items.filter(x=>x.checked).map(x=>x.step)),where=$('insertWhere').value
 if(!a.length||loadingImport)return
 if(where==='new'){
  if(!canSwitch())return
  let title=parts.length===1?parts[0].title:'結合した手順書'
  $('importBox').close();installDoc({id:null,revision:0,title,limit:parts[0].limit||'0'},a)
  stored='';statusDoc();showStructure(true);syncBoard('新しい手順書として開きました。「保存」で一覧に登録できます。');return
 }
 let pos=steps.length
 if(where==='before'||where==='replace')pos=steps.indexOf(selectedSteps()[0])
 if(where==='after')pos=afterSelection()
 if(pos<0)return
 if(where==='replace'){
  if(!confirm('選択した'+picked.size+'手順を、取り込む'+a.length+'手順に置き換えますか？'))return
  steps=steps.filter(o=>!picked.has(o))
 }
 $('importBox').close();insertBoard(a,pos,a.length+'手順を取り込みました。')
}
// ---- Backup of every saved manual / adding manuals from a file (list dialog) ----
// Backup file: {format:'tejun-note-backup',version:1,exported,images:[dataURL],
//   manuals:[{title,limit,items,revision,time,restoredFrom?,history:[{title,limit,items,revision,time,restoredFrom?}]}]}
// Items use the same shape as a normal export, so the 取り込み・結合 dialog can read backups too (latest versions only).
// Photos are stored once for the whole file, so older versions cost little more than their text.
async function backupAll(){
 if(busy)return
 lock(true)
 try{
  let list=(await readDB('index')).sort((a,b)=>b.time-a.time)
  if(!list.length){$('libMsg').textContent='保存された手順書がありません。先に「保存」してください。';return}
  let shared={images:[],refs:new Map(),files:new Map()},manuals=[],versions=0,missing=0
  async function pack(doc,meta){
   let items=await decodeSteps(doc)
   try{
    let p=await packSteps(items,doc.title,doc.limit,shared)
    let rec={title:p.title,limit:p.limit,revision:doc.revision,time:meta.time,items:p.items}
    if(meta.restoredFrom)rec.restoredFrom=meta.restoredFrom
    return rec
   }finally{freePreviewImages(items)}
  }
  for(let meta of list){
   let [head,...older]=await summaries(meta.id)
   let entry=await pack(await readDB('manuals',meta.id),head),history=[]
   for(let v of older){
    // An unreadable old version is skipped and reported instead of failing the whole backup.
    try{
     let doc=await readDB('manuals',['archive',meta.id,v.revision])
     if(!doc||doc.revision!==v.revision)throw Error('version')
     history.push(await pack(doc,v))
    }catch{missing++}
   }
   entry.history=history.reverse()
   manuals.push(entry);versions+=1+history.length
  }
  await downloadNyar('手順ノート_バックアップ_全'+manuals.length+'件_'+new Date().toLocaleDateString('sv')+'.nyar',
   {format:'tejun-note-backup',version:1,exported:new Date().toISOString(),manuals,images:shared.images},shared.files)
  $('libMsg').textContent=manuals.length+'件の手順書を、改訂履歴（計'+versions+'版）ごとバックアップしました。'+(missing?'　読み込めなかった古い版が'+missing+'件あり、含めていません。':'')
 }catch{alert('バックアップを作成できませんでした。')}
 finally{lock(false)}
}
// Photos in a parsed file are Blobs; each distinct Blob is checked to decode and hashed once.
async function storeParsed(v,hashes,images){
 async function ref(blob){
  if(!hashes.has(blob)){
   (await createImageBitmap(blob)).close()
   hashes.set(blob,await blobId(blob))
  }
  let id=hashes.get(blob);images.set(id,{id,blob});return id
 }
 let items=[]
 for(let {a,extras,...fields} of v.items)items.push({...fields,a:await ref(a),extras:await Promise.all((extras||[]).map(async({a,...q})=>({...q,a:await ref(a)})))})
 return {...v,items}
}
function versionMeta(id,v){
 let m={id,title:v.title,revision:v.revision,time:v.time,count:v.items.length}
 if(v.restoredFrom)m.restoredFrom=v.restoredFrom
 return m
}
// Writes a new manual with its older versions in one transaction, in the same records writeDB produces.
async function writeManual(id,head,history,images){
 const db=await database()
 return new Promise((resolve,reject)=>{
  let tx=db.transaction(['index','manuals','images'],'readwrite')
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error)
  let store=tx.objectStore('images')
  for(let img of images){
   let added=store.add(img)
   added.onerror=e=>{if(added.error?.name==='ConstraintError'){e.preventDefault();e.stopPropagation()}}
  }
  let docs=tx.objectStore('manuals')
  for(let v of history){
   let meta=versionMeta(id,v)
   docs.put({...meta,items:v.items,limit:v.limit,id:['archive',id,v.revision]})
   docs.put({...meta,id:['summary',id,v.revision]})
  }
  let meta=versionMeta(id,head)
  tx.objectStore('index').put(meta)
  docs.put({...meta,items:head.items,limit:head.limit})
 })
}
async function addFromFile(file){
 if(!file||busy)return
 lock(true)
 let added=[]
 try{
  let docs=await parseFile(file),hashes=new Map()
  let titles=new Set((await readDB('index')).map(r=>r.title)),prepared=[]
  // Check every photo first so a bad one stops the import before anything is written.
  for(let doc of docs){
   let title=doc.title.trim()||'無題の手順書'
   if(titles.has(title))title=title.slice(0,56)+'（読込）'
   titles.add(title)
   let images=new Map()
   let head=await storeParsed({...doc,title,revision:doc.revision||1,time:doc.time??Date.now()},hashes,images)
   let history=[]
   for(let v of doc.history||[])history.push(await storeParsed(v,hashes,images))
   prepared.push({head,history,images:[...images.values()]})
  }
  for(let {head,history,images} of prepared){
   let id=newId()
   await writeManual(id,head,history,images)
   added.push({id,title:head.title,versions:1+history.length})
  }
 }catch(e){
  alert(added.length?added.length+'件まで追加したところで失敗しました。ブラウザの空き容量を確認してください。'
   :'読み込めませんでした。手順ノートで書き出した .nyar ファイル（以前の .json も可）、またはバックアップファイルを選んでください。')
 }finally{lock(false)}
 if(!added.length)return
 records=(await readDB('index')).sort((a,b)=>b.time-a.time);showDocs()
 let versions=added.reduce((n,a)=>n+a.versions,0)
 $('libMsg').textContent=(added.length===1?'「'+added[0].title+'」を一覧に追加しました。':added.length+'件の手順書を一覧に追加しました。')+(versions>added.length?'（改訂履歴 計'+versions+'版を含む）':'')
 if(added.length===1)await openDoc(added[0].id)
}
$('restoreFile').onchange=e=>{addFromFile(e.target.files[0]);e.target.value=''}
// Reopen the manual that was open last (or the newest one) instead of the sample.
const lastDocKey='tejun-note-last-doc'
function rememberDoc(id){try{localStorage.setItem(lastDocKey,id)}catch{}}
async function openLastDoc(){
 lock(true)
 let problem=null
 try{
  let list
  try{list=await readDB('index')}
  catch(e){
   problem=e?.name==='VersionError'
    ?'このブラウザの保存データは、より新しい版の手順ノートで作られています。\n新しい版の手順ノートで開いてください。\n\n表示中はサンプルです。保存済みの手順書は消えていません。'
    :'保存データを読み込めませんでした。\nブラウザでサイトデータの保存が許可されているか確認してください。\n\n表示中はサンプルです。（'+(e?.name||'error')+'）'
   return
  }
  if(!list.length)return
  let last=null
  try{last=localStorage.getItem(lastDocKey)}catch{}
  let meta=list.find(r=>r.id===last)||list.sort((a,b)=>b.time-a.time)[0]
  try{
   let doc=await readDB('manuals',meta.id)
   installDoc(doc,await decodeSteps(doc))
  }catch{
   problem='前回の手順書「'+meta.title+'」を開けませんでした。\n表示中はサンプルです。保存済みの手順書は消えていません。\n\n「手順書一覧」から開き直すか、別の手順書を選んでください。'
  }
 }finally{
  lock(false)
  if(problem){$('state').textContent='前回の手順書を開けませんでした';alert(problem)}
 }
}
const startup=openLastDoc()
// ---- Installed app (PWA): offline support, and .nyar files opened by double-click ----
// The service worker needs https or localhost; opened as a file or over plain http the app works as before.
if("serviceWorker" in navigator&&isSecureContext&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js").catch(()=>{})
// One exported manual opens in the editor (unsaved); a backup or several files are added to the list.
async function openLaunchedFiles(handles){
 await startup
 let files=[]
 for(let h of handles){try{files.push(await h.getFile())}catch{}}
 if(!files.length||busy)return
 if(files.length===1){
  let file=files[0],docs
  try{docs=await parseFile(file)}catch{alert("「"+file.name+"」を開けませんでした。手順ノートの .nyar ファイルか確認してください。");return}
  if(docs.length===1&&!docs[0].revision){
   if(!canSwitch())return
   lock(true)
   try{
    let doc=docs[0],items=await decodeSteps(doc)
    installDoc({id:null,revision:0,title:doc.title,limit:doc.limit},items)
    stored="";statusDoc()
   }catch{alert("「"+file.name+"」の写真を読み込めませんでした。")}
   finally{lock(false)}
   return
  }
  let versions=docs.reduce((n,d)=>n+1+(d.history?.length||0),0)
  if(!confirm("「"+file.name+"」には手順書"+docs.length+"件"+(versions>docs.length?"（改訂履歴 計"+versions+"版）":"")+"が入っています。\n手順書一覧に追加しますか？"))return
  await libraryView();await addFromFile(file);return
 }
 if(!confirm(files.length+"個のファイルの手順書を、手順書一覧に追加しますか？"))return
 await libraryView()
 for(let f of files)await addFromFile(f)
}
if("launchQueue" in window)launchQueue.setConsumer(params=>{if(params.files?.length)openLaunchedFiles(params.files)})
