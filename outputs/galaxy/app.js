const c=sky.getContext('2d'),map=new Image(),rad=Math.PI/180,ly=3.26156
let w,h,k,a,x,y,selected,filter=false,visible=[],dots=[],base
const stars=catalog.map(([n,l,b,d,t,r,m,p])=>({n,d,t,r,m,p,z:d*Math.sin(b*rad),x:d*Math.cos(b*rad)*Math.sin(l*rad),y:8200-d*Math.cos(b*rad)*Math.cos(l*rad)}))
const palette={
 red:['Red dwarf','#ff635b'],white:['White dwarf','#ffffff'],orange:['K dwarf','#ffa341'],sun:['G dwarf','#ffe375'],
 hot:['O, B, A or F star','#72c4ff'],giant:['Giant','#ff80c3'],sub:['Subgiant','#c49aff'],cool:['L, T or Y object','#ce805d'],other:['Other or unclassified','#899bad']
}
function category(s){
 const {spec,t,r,g}=s
 const type=spec.replace(/\s/g,'')
 if(/^D|^WD/.test(type))return ['white',false]
 if(/^[LTY]/.test(type))return ['cool',false]
 if(/III|II$/.test(type))return ['giant',false]
 if(/IV/.test(type))return ['sub',false]
 if(/^sd/.test(type))return ['other',false]
 if((g!=null&&g>=6.7)||(r>0&&r<.04&&t>4500))return ['white',true]
 if(/^[OBAF]/.test(type))return ['hot',false]
 const dwarf=/V$/.test(type)
 if(!dwarf){
 if((r>=4&&t>0&&t<6500)||(g!=null&&g<3.4&&r>2))return ['giant',true]
 if(r>=1.5&&r<4&&g!=null&&g<4.1&&t>0&&t<6500)return ['sub',true]
 }
 const letter=/^[MKG]/.test(type)?type[0]:!t||t<2400?'':t<3900?'M':t<5200?'K':t<6000?'G':'F'
 if(letter==='F'&&r>0.7)return ['hot',true]
 const maxR={M:.85,K:1.15,G:1.5}[letter]
 if(maxR&&(dwarf||(r>=.075&&r<=maxR&&(g==null||g>=3.9))||(r==null&&g>=4.2&&g<5.7)))
 return [{M:'red',K:'orange',G:'sun'}[letter],!dwarf]
 return ['other',false]
}
function dotSize(m,r){
 const brightness=m==null?0:Math.tanh((11-m)/5)
 const radius=r>0?Math.tanh(Math.log2(r)/2.2):0
 return 3.7+1.55*brightness+1.15*radius
}
for(const s of stars){
 ;[s.spec,s.g]=spectra[s.n]||['',null]
 const [kind,approx]=category(s)
 s.kind=kind;s.approx=approx;s.color=palette[kind][1];s.size=dotSize(s.m,s.r)
}
const hostCount=stars.length
const fullSky=new Float64Array(hyg.length*5)
const noPlanets=[]
for(const s of stars)s.lookup=(s.n+' '+(hostAliases[s.n]||'')).toLowerCase()
for(let index=0;index<hyg.length;index++){
 const [a,b,m,ci,d,n,spec,hip,hd]=hyg[index]
 const X=Math.cos(a*rad)*Math.cos(b*rad),Y=Math.sin(a*rad)*Math.cos(b*rad),Z=Math.sin(b*rad)
 const j=index*5
 fullSky[j]=X;fullSky[j+1]=Y;fullSky[j+2]=Z;fullSky[j+3]=m??12;fullSky[j+4]=ci??.45
 if(!d)continue
 // ICRS to Galactic Cartesian, aligned with the original NASA layer.
 const s={n,d,m,spec,p:noPlanets,extra:true,hip,hd,
 x:d*(.4941094279*X-.44482963*Y+.7469822445*Z),
 y:8200-d*(-.0548755604*X-.8734370902*Y-.4838350155*Z),
 z:d*(-.867666149*X-.1980763734*Y+.4559837762*Z)}
 ;[s.kind,s.approx]=category(s)
 s.color=palette[s.kind][1];s.size=dotSize(m,null)
 s.lookup=(n+(hip?' HIP '+hip:'')+(hd?' HD '+hd:'')).toLowerCase()
 stars.push(s)
}
hyg.length=0
const coords=new Float64Array(stars.length*3)
stars.forEach((s,n)=>{coords[n*3]=s.x;coords[n*3+1]=s.y;coords[n*3+2]=s.z})
function chartStars(){
 const sa=Math.sin(ra0),ca=Math.cos(ra0),sb=Math.sin(dec0),cb=Math.cos(dec0)
 const ct=Math.cos(twist),st=Math.sin(twist),size=2*Math.min(w,h)*skyZoom
 const limit=Math.min(16,8.6+2.8*Math.log2(Math.max(.65,skyZoom)))
 for(let j=0;j<fullSky.length;j+=5){
 const mag=fullSky[j+3]
 if(mag>limit)break
 const X=fullSky[j],Y=fullSky[j+1],Z=fullSky[j+2],r=X*ca+Y*sa
 const z=sb*Z+cb*r
 if(z<-.8)continue
 const f=size/(1+z),u=(sa*X-ca*Y)*f,v=(sb*r-cb*Z)*f
 const i=w/2+u*ct-v*st,b=h/2+u*st+v*ct
 if(i<-6||i>w+6||b<-6||b>h+6)continue
 const bv=fullSky[j+4]
 if(mag>6){
 c.fillStyle=mag<7.5?'#dceaffc0':mag<9?'#becfe691':'#a4b6d973'
 const side=Math.max(.85,2.8-.18*mag)
 c.fillRect(i-side/2,b-side/2,side,side);continue
 }
 const color=bv>1.3?'#ffb578':bv>.66?'#ffe3ad':bv<.1?'#a3cdff':'#f5faff'
 if(mag<2){c.shadowColor=color;c.shadowBlur=10}
 c.beginPath();c.arc(i,b,Math.max(1,3.75-mag*.47),0,7);c.fillStyle=color;c.fill();c.shadowBlur=0
 }
}

for(const [key,[title,color]] of Object.entries(palette)){
 const b=document.createElement('button')
 const example=stars.find(s=>s.kind===key&&!s.approx)||stars.find(s=>s.kind===key)
 b.innerHTML='<span style="color:'+color+'">●</span> '+title+'<small>'+stars.filter(s=>s.kind===key).length.toLocaleString('en-US')+'</small>'
 b.onclick=()=>{if(example){legend.close();if(filter&&example.p.length<5)multi.click();choose(example)}}
 legendItems.append(b)
}
let z=0,U,V,N
function view(angle=0){
 U=[1,0,0];V=[0,Math.cos(angle),Math.sin(angle)];N=[0,-Math.sin(angle),Math.cos(angle)]
}
function mixAxes(u,v,t){
 const co=Math.cos(t),si=Math.sin(t)
 return [u.map((n,i)=>co*n+si*v[i]),v.map((n,i)=>co*n-si*u[i])]
}
let pivot=null
function rotationTarget(){
 if(!observed.checked)return null
 let best=null,r=Infinity
 for(const [i,j,star] of visible){
 const distance=Math.hypot(i-w/2,j-h/2)
 if(distance<r||(distance===r&&star===selected)){best=star;r=distance}
 }
 return best
}
function orbit(dx,dy,roll=0,preset=false){
 if(atlas)return skyMotion(dx*250,dy*250,1,roll)
 if(!pivot)pivot=rotationTarget()
 const offset=pivot&&point(pivot.x,pivot.y,pivot.z)
 if(preset)view()
 if(roll)[U,V]=mixAxes(U,V,-roll)
 // Rotate in the plane spanned by screen travel and depth. The perpendicular axis stays fixed.
 const theta=Math.hypot(dx,dy)
 if(theta){
 const a=dx/theta,b=dy/theta
 const travel=U.map((v,i)=>a*v+b*V[i])
 const [rotated,depth]=mixAxes(travel,N,theta)
 const change=rotated.map((v,i)=>v-travel[i])
 U=U.map((v,i)=>v+a*change[i])
 V=V.map((v,i)=>v+b*change[i])
 N=depth
 }
 // Keep the same projected location and put the pivot on the focal plane.
 if(pivot){
 x=pivot.x;y=pivot.y;z=pivot.z
 shift(w/2-offset[0],h/2-offset[1])
 }
 draw()
}
function point(X,Y,Z=0){
 const i=X-x,j=Y-y,l=Z-z
 return [w/2+k*(U[0]*i+U[1]*j+U[2]*l),h/2+k*(V[0]*i+V[1]*j+V[2]*l)]
}
// Separate illustrative sky layer, projected from the current focus toward the core.
const panorama=document.createElement('canvas'),dust=panorama.getContext('2d')
panorama.width=1400;panorama.height=820
let skyOrigin=null
function skyBand(opacity){
 if(opacity<=0||!volume.checked)return
 if(!skyOrigin||Math.hypot(x-skyOrigin[0],y-skyOrigin[1],z-skyOrigin[2])>Math.max(3,Math.hypot(x,y,z)*.003)){
 skyOrigin=[x,y,z]
 const bearing=Math.atan2(-x,y),elev=Math.atan2(-z,Math.hypot(x,y))
 dust.clearRect(0,0,1400,820)
 dust.globalCompositeOperation='lighter'
 for(let n=0;n<cloud.length;n+=4){
 const dx=cloud[n]-x,dy=cloud[n+1]-y,dz=cloud[n+2]-z
 const az=Math.atan2(dx,-dy)-bearing
 const lon=Math.atan2(Math.sin(az),Math.cos(az))
 const lat=Math.atan2(dz,Math.hypot(dx,dy))-elev
 const i=700+lon*370,j=410-lat*370
 if(i<0||j<0||i>=1400||j>=820)continue
 dust.globalAlpha=.24;dust.fillStyle=cloud[n+3]?'#ffbb7b':'#809ffe'
 dust.fillRect(i,j,1.15,1.15)
 }
 const layer=document.createElement('canvas')
 layer.width=1400;layer.height=820
 const g=layer.getContext('2d')
 for(const [blur,alpha] of [[38,3],[12,2],[3,1]]){
 g.filter='blur('+blur+'px)'
 g.globalCompositeOperation='lighter'
 for(let n=0;n<alpha;n++)g.drawImage(panorama,0,0)
 }
 dust.globalAlpha=.9;dust.drawImage(layer,0,0);dust.globalAlpha=1
 }
 c.save()
 c.translate(w/2,h/2);c.rotate(-.29)
 const size=Math.max(w*1.24,h*1.6)
 c.globalCompositeOperation='screen';c.globalAlpha=.48*opacity
 c.drawImage(panorama,-size/2,-size*410/1400,size,size*820/1400)
 c.restore()
}
function locationMap(){
 const show=k>base*1.5&&texture.checked&&map.naturalWidth
 locator.hidden=!show
 if(!show)return
 const ctx=overview.getContext('2d'),span=Math.max(18000,Math.abs(x)*1.12,Math.abs(y)*1.12)
 const s=160/span
 ctx.fillStyle='#050915';ctx.fillRect(0,0,320,320)
 ctx.drawImage(map,160-18000*s,160-18000*s,36000*s,36000*s)
 const i=160+x*s,j=160+y*s
 ctx.beginPath();ctx.arc(i,j,12,0,Math.PI*2);ctx.lineWidth=7;ctx.strokeStyle='#041724';ctx.stroke()
 ctx.lineWidth=4;ctx.strokeStyle='#86ffe1';ctx.stroke()
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(i,j,4,0,Math.PI*2);ctx.fill()
}
function background(){
 const immersion=Math.min(1,Math.max(0,Math.log2(k/base/2)/3))
 skyBand(immersion)
 locationMap()
 skyCaption.hidden=!(immersion>.2&&volume.checked)

 const face=Math.abs(N[2]),fade=Math.min(1,(base/k)**.5)
 const [i,j]=point(0,0)
 c.save()
 if(texture.checked&&map.naturalWidth&&face>.015){
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.85*fade*Math.min(1,face*4)
 c.transform(k*U[0],k*V[0],k*U[1],k*V[1],i,j)
 c.drawImage(map,-18000,-18000,36000,36000);c.restore()
 }
 if(volume.checked){
 c.globalCompositeOperation='lighter'
 c.globalAlpha=fade*(texture.checked ? .32 : .85)
 for(let n=0;n<cloud.length;n+=4){
 const [u,v]=point(cloud[n],cloud[n+1],cloud[n+2])
 if(u<0||v<0||u>w||v>h)continue
 const warm=cloud[n+3]
 c.fillStyle=warm?'#ffad61':'#8cb8ff'
 c.fillRect(u,v,1.25,1.25)
 }
 }
 c.restore()
 angleRead.textContent=Math.round(Math.acos(Math.min(1,face))/rad)+'°'
}
let atlas=false,ra0=0,dec0=0,skyZoom=1,twist=0,skyHits=[]
const figures=new Map()
for(const [id,title,lines] of outlines){
 if(!figures.has(id))figures.set(id,{id,title,lines:[]})
 figures.get(id).lines.push(...lines)
}
for(const f of [...figures.values()].sort((a,b)=>a.title.localeCompare(b.title))){
 const pts=f.lines.flat()
 const sum=fn=>pts.reduce((s,[a,b])=>s+fn(a*rad,b*rad),0)
 const A=sum((a,b)=>Math.cos(a)*Math.cos(b)),B=sum((a,b)=>Math.sin(a)*Math.cos(b))
 f.ra=Math.atan2(B,A);f.dec=Math.atan2(sum((a,b)=>Math.sin(b)),Math.hypot(A,B))
 figureSelect.add(new Option(f.title,f.id))
}
figureSelect.value='Ori'
function locateFigure(){
 const f=figures.get(figureSelect.value)
 ra0=f.ra;dec0=f.dec;twist=0;skyZoom=1
 let radius=.15
 for(const [a,b] of f.lines.flat()){
 const [i,j]=projectSky(a,b)
 radius=Math.max(radius,Math.hypot(i-w/2,j-h/2)/Math.min(w,h))
 }
 skyZoom=Math.max(.38,Math.min(4,.32/radius));draw()
}
function projectSky(a,b){
 const d=a*rad-ra0,lat=b*rad,m=Math.cos(lat),p=Math.sin(lat),r=Math.cos(d)*m
 const z=Math.sin(dec0)*p+Math.cos(dec0)*r
 const f=2*Math.min(w,h)*skyZoom/Math.max(.0001,1+z)
 const i=-m*Math.sin(d)*f,j=(Math.sin(dec0)*r-Math.cos(dec0)*p)*f
 return [w/2+i*Math.cos(twist)-j*Math.sin(twist),h/2+j*Math.cos(twist)+i*Math.sin(twist),z]
}
function skyMotion(dx,dy,z=1,r=0){
 const f=Math.min(w,h)*skyZoom
 ra0+=(dx*Math.cos(twist)+dy*Math.sin(twist))/f/Math.max(.22,Math.cos(dec0))
 dec0=Math.max(-Math.PI/2,Math.min(Math.PI/2,dec0+(dy*Math.cos(twist)-dx*Math.sin(twist))/f))
 skyZoom=Math.min(12,Math.max(.38,skyZoom*z));twist+=r;draw()
}
function drawAtlas(){
 visible=[];skyHits=[]
 const bg=c.createRadialGradient(w*.5,h*.46,0,w*.5,h*.46,Math.max(w,h)*.68)
 bg.addColorStop(0,'#102441');bg.addColorStop(1,'#020610');c.fillStyle=bg;c.fillRect(0,0,w,h)
 const names=[]
 for(const f of figures.values()){
 const active=f.id===figureSelect.value
 c.strokeStyle=active?'#84ffe2':'#5779a59a';c.lineWidth=active?1.8:1
 let top=Infinity,bottom=-Infinity
 for(const line of f.lines){
 let prev
 c.beginPath()
 for(const pos of line){
 const [i,j,z]=projectSky(...pos)
 if(z>-.7){
 if(prev)c.lineTo(i,j);else c.moveTo(i,j)
 top=Math.min(top,j);bottom=Math.max(bottom,j)
 if(i>=0&&i<=w&&j>=0&&j<=h)skyHits.push([i,j,f.id])
 }
 prev=z>-.7
 }
 c.stroke()
 }
 const [i,j]=projectSky(f.ra/rad,f.dec/rad)
 if(i>0&&i<w&&j>0&&j<h&&isFinite(top))names.push([f,i,top,bottom,active])
 }
 chartStars()
 c.save();c.textAlign='center'
 const occupied=[]
 for(const [f,i,top,bottom,active] of names.sort((a,b)=>b[4]-a[4])){
 c.font=active?'bold 17px system-ui':'13px system-ui'
 const y=bottom<h-120?bottom+27:top-18,L=c.measureText(f.title).width+16
 if(y<90||y>h-90||i<L/2||i>w-L/2||occupied.some(([u,v,size])=>Math.abs(y-v)<27&&Math.abs(i-u)<(L+size)/2))continue
 occupied.push([i,y,L]);skyHits.push([i,y-5,f.id])
 c.fillStyle='#071323dc';c.beginPath();c.roundRect(i-L/2,y-18,L,25,7);c.fill()
 c.fillStyle=active?'#8fffe7':'#b2cae9';c.fillText(f.title,i,y)
 }
 c.restore()
}
function toggleAtlas(on){
 atlas=on;neutral();document.body.classList.toggle('atlas',on)
 skyToggle.textContent=on?'Back to galaxy':'Constellations'
 if(on){locator.hidden=skyCaption.hidden=true;locateFigure()}else draw()
}
skyToggle.onclick=()=>toggleAtlas(!atlas)
figureSelect.onchange=locateFigure

function home(){x=y=z=0;view(.59);k=base;clearStar()}
function size(){
 w=innerWidth;h=innerHeight;let ratio=Math.min(devicePixelRatio,2)
 sky.width=w*ratio;sky.height=h*ratio;sky.style.width=w+'px';sky.style.height=h+'px';c.setTransform(ratio,0,0,ratio,0,0)
 base=Math.min(w,h*.94)/35000
 dots=Array.from({length:w*h/700},()=>[Math.random()*w,Math.random()*h,Math.random()*1.3])
 home()
}
function nameVisibleStars(blocked){
 const collides=(a,b,L,H)=>blocked.some(([x,y,r,t])=>a<r+3&&a+L>x-3&&b<t+3&&b+H>y-3)
 for(const el of document.querySelectorAll('header,aside,nav,section,footer,#hint,#modes,video,#list,#locator,#skyCaption')){
 const r=el.getBoundingClientRect()
 if(r.width&&r.height)blocked.push([r.left,r.top,r.right,r.bottom])
 }
 for(const [i,j] of visible)blocked.push([i-7,j-7,i+7,j+7])
 for(const [i,j,s] of visible){
 const text=s===pivot?'Pivot · '+s.n:s.n
 const color=s===pivot?'#ffcf82':s===selected?'#8dfbe5':'#edf5ff'
 c.font=(s===pivot||s===selected?'bold ':'')+(visible.length>30?'11px':'12px')+' system-ui'
 const L=Math.min(w-8,Math.ceil(c.measureText(text).width)+14),H=21
 let left,top,best=Infinity
 function check(u,v){
 const a=Math.max(4,Math.min(w-L-4,u)),b=Math.max(4,Math.min(h-H-4,v))
 const score=Math.hypot(Math.max(a-i,i-a-L,0),Math.max(b-j,j-b-H,0))
 if(score>=best||collides(a,b,L,H))return
 best=score;left=a;top=b
 }
 for(let d=0;d<=h;d+=25){
 for(const y of [j-H/2-d,j-H/2+d]){
 check(i+16,y);check(i-16-L,y)
 if(d)check(i-L/2,y)
 }
 if(best<d+14)break
 }
 if(!Number.isFinite(best)){
 for(let b=5;b<h-H;b+=H+4)for(let a=5;a<w-L;a+=18)check(a,b)
 }
 if(left===undefined){left=Math.min(w-L-4,Math.max(4,i+14));top=Math.min(h-H-4,Math.max(4,j-28))}
 blocked.push([left,top,left+L,top+H])
 const endX=Math.min(left+L,Math.max(left,i)),endY=Math.min(top+H,Math.max(top,j))
 if(Math.hypot(endX-i,endY-j)>19){
 c.strokeStyle='#bcd8edaa';c.lineWidth=1;c.beginPath();c.moveTo(i,j);c.lineTo(endX,endY);c.stroke()
 }
 if(s===selected||s===pivot){
 c.strokeStyle=color;c.lineWidth=1.5;c.beginPath();c.arc(i,j,11,0,7);c.stroke()
 }
 c.fillStyle='#071222e6';c.beginPath();c.roundRect(left,top,L,H,6);c.fill()
 c.fillStyle=color;c.fillText(text,left+7,top+15,L-14)
 }
}
function draw(){
 if(atlas)return drawAtlas()
 c.fillStyle='#03060e';c.fillRect(0,0,w,h)
 background()
 if(observed.checked){
 const sizeScale=Math.min(1.15,.47+.15*Math.log2(1+k/base))
 visible=[]
 const cell=Math.max(4,Math.min(9,Math.sqrt(w*h/20000))),cols=Math.ceil(w/cell)+1
 const bins=new Uint8Array(cols*(Math.ceil(h/cell)+1))
 const count=(filter||!extended.checked)?hostCount:stars.length
 const small=.24+.43*Math.min(1,k*35/Math.min(w,h))
 for(let n=0;n<count;n++){
 const s=stars[n]
 if(filter&&s.p.length<5)continue
 const idx=n*3,dx=coords[idx]-x,dy=coords[idx+1]-y,dz=coords[idx+2]-z
 const i=w/2+k*(U[0]*dx+U[1]*dy+U[2]*dz)
 if(i<0||i>w)continue
 const j=h/2+k*(V[0]*dx+V[1]*dy+V[2]*dz)
 if(j<0||j>h)continue
 const bin=Math.floor(i/cell)+cols*Math.floor(j/cell)
 if(bins[bin]&&s!==selected&&s!==pivot)continue
 bins[bin]=1;visible.push([i,j,s])
 const dot=s.size*sizeScale*(s.extra?small:1)
 c.fillStyle=s.color
 if(dot<1.5){c.fillRect(i-dot,j-dot,2*dot,2*dot);continue}
 c.beginPath();c.arc(i,j,dot,0,7);c.fill()
 }
 }else visible=[]
 const blocked=[]
 function mark(X,Y,n,color,Z=0){

 let [i,j]=point(X,Y,Z)
 if(i<-100||j<-30||i>w+100||j>h+30)return
 c.strokeStyle=color;c.lineWidth=1.5;c.beginPath();c.arc(i,j,9,0,7);c.stroke()
 c.font='bold 13px system-ui';let L=c.measureText(n).width+18
 let left=i+15+L>w?i-L-15:i+15
 blocked.push([left,j-14,left+L,j+14])
 c.fillStyle='#071222df';c.beginPath();c.roundRect(left,j-14,L,28,7);c.fill();c.fillStyle=color;c.fillText(n,left+9,j+5)
 }
 if(!selected||Math.hypot(selected.x,selected.y)*k>80)mark(0,0,'Galactic center','#fff2cd')
 const [sunX,sunY]=point(0,8200)
 if(sunX>=-24&&sunY>=-24&&sunX<=w+24&&sunY<=h+24){
 const radius=Math.min(9,5.5+Math.log2(1+k/base)*.35)
 const glow=c.createRadialGradient(sunX,sunY,0,sunX,sunY,radius*3)
 for(const [stop,color] of [[0,'#ffffff'],[.18,'#fffbd6'],[.29,'#ffdf61'],[.33,'#ffb321'],[.35,'#ffad2980'],[.6,'#ffab202f'],[1,'#ff980000']])glow.addColorStop(stop,color)
 c.fillStyle=glow;c.beginPath();c.arc(sunX,sunY,radius*3,0,Math.PI*2);c.fill()
 blocked.push([sunX-12,sunY-12,sunX+12,sunY+12])
 if(!selected||selected.d*k>90)mark(0,8200,'Sun','#ffdb75')
 }
 if(visible.length>0&&visible.length<=50)nameVisibleStars(blocked)
 else {
 if(selected&&observed.checked)mark(selected.x,selected.y,selected.n,'#8dfbe5',selected.z)
 if(pivot&&observed.checked){
 const [u,v]=point(pivot.x,pivot.y,pivot.z)
 c.strokeStyle='#ffcf82';c.lineWidth=1.6;c.beginPath();c.arc(u,v,13,0,Math.PI*2);c.stroke()
 const label='Pivot · '+pivot.n
 c.font='bold 12px system-ui'
 const width=c.measureText(label).width+16,left=Math.max(0,Math.min(w-width,u-width/2)),top=v>56?v-48:v+20
 c.fillStyle='#101725ed';c.beginPath();c.roundRect(left,top,width,24,7);c.fill()
 c.fillStyle='#ffcf82';c.fillText(label,left+8,top+16)
 }
 }
 let unit=10**Math.floor(Math.log10(105*ly/k)),v=[5,2,1].find(f=>f*unit*k/ly<=105)*unit
 scale.textContent=v.toLocaleString('en-US')+' ly';bar.style.width=v*k/ly+'px'
}
function shift(u,v){
 x+=(u*U[0]+v*V[0])/k;y+=(u*U[1]+v*V[1])/k;z+=(u*U[2]+v*V[2])/k
}
function move(i,j,I,J,factor=1,r=0){
 if(atlas)return skyMotion(I-i,J-j,factor,r)
 pivot=null
 shift(i-w/2,j-h/2)
 if(r)[U,V]=mixAxes(U,V,-r)
 k=Math.max(base*.6,Math.min(500,k*factor))
 shift(w/2-I,h/2-J);draw()
}
function zoom(z,r=0){move(w/2,h/2,w/2,h/2,z,r)}
function clearStar(){pivot=null;selected=null;details.hidden=true;intro.hidden=false;draw()}
function choose(s,keepView=false){
 pivot=null;selected=s;intro.hidden=true;details.hidden=false
 if(!keepView){observed.checked=true;if(s.extra)extended.checked=true;x=s.x;y=s.y;z=s.z;k=Math.max(k,Math.min(100,h/Math.max(6,s.d*.15)))}
 details.innerHTML='<button class=close onclick="clearStar()">×</button><em>'+(s.extra?'HYG 4.1':'NASA · HOST STAR')+'</em><h1>'+s.n+'</h1><span style="color:'+s.color+'">● '+palette[s.kind][0]+(s.approx?' (estimated)':'')+'</span><hr>'+[['Spectral type',s.spec||'—'],['Distance from Sun',(s.d*ly).toLocaleString('en-US',{maximumFractionDigits:2})+' ly'],['Effective temperature',s.t?Math.round(s.t)+' K':'—'],['Radius',s.r?s.r+' R☉':'—'],['Apparent magnitude (V)',s.m??'—']].map(([l,v])=>'<div><small>'+l+'</small>'+v+'</div>').join('')+(s.extra?'<hr><small>'+[s.hip?'HIP '+s.hip:'',s.hd?'HD '+s.hd:''].filter(Boolean).join(' · ')+'</small>':'<hr><em>EXOPLANETS · '+s.p.length+'</em><p>'+s.p.join(' · ')+'</p>')
 draw()
}
q.oninput=q.onfocus=()=>{
 list.replaceChildren()
 const term=q.value.trim().toLowerCase().replace(/^(hip|hd) *(\d)/,'$1 $2')
 const hits=[],partial=[]
 for(const s of stars){
 if(filter&&s.p.length<5)continue
 if(s.n.toLowerCase()===term||s.hip&&term==='hip '+s.hip||s.hd&&term==='hd '+s.hd)hits.push(s)
 else if(s.lookup.includes(term)&&partial.length<6)partial.push(s)
 if(!term&&partial.length===6)break
 }
 for(const s of hits.concat(partial).slice(0,6)){
 let b=document.createElement('button');b.textContent=s.n;b.onclick=()=>{choose(s);list.replaceChildren();q.value=''};list.append(b)
 }
 if(!list.children.length)list.innerHTML='<button disabled>No stars found</button>'
}
q.onkeydown=e=>{if(e.key==='Enter')list.firstChild?.click();if(e.key==='Escape')list.replaceChildren()}
document.onpointerdown=e=>{if(!search.contains(e.target))list.replaceChildren()}
all.onclick=reset.onclick=()=>{if(atlas)toggleAtlas(false);filter=false;multi.classList.remove('active');home()}
near.onclick=()=>{x=z=0;y=8200;k=Math.min(w,h)/35;clearStar()}
core.onclick=()=>{x=y=z=0;k=Math.min(w,h)/2800;clearStar()}
multi.onclick=()=>{filter=!filter;multi.classList.toggle('active',filter);clearStar()}
plus.onclick=()=>zoom(2);minus.onclick=()=>zoom(.5);rotate.onclick=()=>orbit(0,0,Math.PI/6)
sky.onwheel=e=>{e.preventDefault();move(e.clientX,e.clientY,e.clientX,e.clientY,Math.exp(-e.deltaY*.002))}
sky.oncontextmenu=e=>e.preventDefault()
let pointers=new Map(),tap
function pair([i,j],[u,v]){return [(i+u)/2,(j+v)/2,Math.max(1,Math.hypot(u-i,v-j)),Math.atan2(v-j,u-i)]}
function transform(p,t){move(p[0],p[1],t[0],t[1],t[2]/p[2],t[3]-p[3])}
sky.onpointerdown=e=>{sky.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);tap=pointers.size===1&&e.button===0?[e.clientX,e.clientY]:null}
sky.onpointermove=e=>{
 let p=pointers.get(e.pointerId);if(!p)return
 let before=[...pointers.values()],i=e.clientX,j=e.clientY
 pointers.set(e.pointerId,[i,j])
 if(tap&&Math.hypot(i-tap[0],j-tap[1])>5)tap=null
 if(pointers.size===2)transform(pair(...before),pair(...pointers.values()))
 else if(e.buttons===2||e.shiftKey)orbit((i-p[0])*.006,(j-p[1])*.006)
 else move(...p,i,j)
}
sky.onpointercancel=e=>{pointers.delete(e.pointerId);tap=null}
sky.onpointerup=e=>{
 pointers.delete(e.pointerId);if(!tap)return
 if(atlas){
 let hit=null,best=26
 for(const [i,j,id] of skyHits){const d=Math.hypot(i-e.clientX,j-e.clientY);if(d<best){hit=id;best=d}}
 if(hit){figureSelect.value=hit;locateFigure()}
 tap=null;return
 }
 let best=18,hit
 for(let [i,j,s] of visible){let d=Math.hypot(i-e.clientX,j-e.clientY);if(d<best){best=d;hit=s}}
 if(hit)choose(hit);tap=null
}
map.onload=draw;map.src='milkyway.jpg';onresize=size;size()
let stream,model,normal=hint.textContent
const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'
const guide=document.createElementNS('http://www.w3.org/2000/svg','svg')
guide.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:none;filter:drop-shadow(0 1px 3px #000)'
guide.innerHTML=`<g stroke="#8affeb" stroke-width="2">
 <circle fill="#56ffdf0d" stroke-opacity=".55" stroke-dasharray="5 7"/>
 <path stroke-dasharray="6 5"/>
 <g fill="#8affeb" stroke="#fff"><circle r="8"/><circle r="8"/></g>
 <g fill="#07172699"><circle r="12"/><path d="M-6 0H6 M0 -6V6" /></g>
</g>`
sky.after(guide)
const [area,line,tips,focusRing]=guide.firstChild.children
function showGuide([i,j,d,r],two){
 guide.style.display='block'
 guide.firstChild.setAttribute('transform',`translate(${i} ${j}) rotate(${r/rad})`)
 for(const el of [area,line,focusRing,tips.lastChild])el.style.display=two?'':'none'
 area.setAttribute('r',d/2)
 line.setAttribute('d',`M${-d/2} 0H${d/2}`)
 tips.firstChild.setAttribute('cx',-d/2)
 tips.lastChild.setAttribute('cx',d/2)
}
const skeleton=document.createElement('canvas'),ink=skeleton.getContext('2d')
skeleton.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none'
guide.after(skeleton)
let poseHistory=[],hover=null,latched=null
function paint(palms,time){
 if(skeleton.width!==w||skeleton.height!==h){skeleton.width=w;skeleton.height=h}
 ink.clearRect(0,0,w,h)
 ink.globalAlpha=.48;ink.lineCap='round';ink.lineJoin='round'
 const prev=poseHistory;poseHistory=[]
 palms.forEach(({hand,joined},index)=>{
 const color=tool==='aim'||joined===false?'#ffcb7a':'#7dfbe5'
 const prevHand=prev.length===palms.length?prev[index]:null
 const pts=hand.map((v,i)=>{
 let u=(1-v.x)*w,j=v.y*h
 if(prevHand&&Math.hypot(u-prevHand[i][0],j-prevHand[i][1])<85){
 u=.58*u+.42*prevHand[i][0];j=.58*j+.42*prevHand[i][1]
 }
 return [u,j]
 })
 poseHistory.push(pts)
 ink.strokeStyle=color;ink.lineWidth=2.4
 for(const path of [[0,1,2,3,4],[0,5,9,13,17,0],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]]){
 ink.beginPath();path.forEach(n=>ink.lineTo(...pts[n]))
 if(path[1]===5){ink.fillStyle=color+'24';ink.fill()}
 ink.stroke()
 }
 pts.forEach(([i,j],n)=>{
 ink.fillStyle=n===4||n===8?'white':color
 ink.beginPath();ink.arc(i,j,n===4||n===8?5:3,0,7);ink.fill()
 })
 })
}
function aimAt(i,j,time){
 ink.globalAlpha=1
 let nearest=null,range=23
 for(const item of visible){
 const d=Math.hypot(item[0]-i,item[1]-j)
 if(d<range){nearest=item;range=d}
 }
 ink.strokeStyle='#ffcb7a';ink.lineWidth=1.5
 ink.beginPath();ink.arc(i,j,16,0,7);ink.stroke()
 if(!nearest){hover=null;latched=null;return}
 const [u,v,star]=nearest
 if(hover?.star!==star||Math.hypot(hover.i-i,hover.j-j)>12)hover={star,i,j,since:time}
 const progress=Math.min(1,(time-hover.since)/400)
 ink.beginPath();ink.arc(u,v,11,-Math.PI/2,Math.PI*(progress*2-.5));ink.lineWidth=4;ink.stroke()
 ink.font='bold 14px system-ui'
 const width=ink.measureText(star.n).width+16,left=Math.max(0,Math.min(w-width,u-width/2)),top=v>56?v-50:v+22
 ink.fillStyle='#091627';ink.fillRect(left,top,width,26);ink.fillStyle='#ffdf9a';ink.fillText(star.n,left+8,top+18)
 if(progress===1&&!latched){
 latched=star;choose(star,true);hint.textContent=star.n+' selected · Move your hand to point to another star'
 }
 if(latched!==star)latched=null
}
let tool='explore'
const prompts={explore:'One hand to pan · Two open palms to rotate · Make a fist to pause',aim:'Point with just your index finger for 0.4 seconds'}
let tracking=null,raf=0,lockUntil=0
function release(){
 hover=latched=null;poseHistory=[];ink.clearRect(0,0,w,h);tracking=null;cancelAnimationFrame(raf);raf=0;guide.style.display='none'
}
addEventListener('resize',release)
document.addEventListener('visibilitychange',release)
for(const box of [observed,extended,volume,texture])box.onchange=()=>{pivot=null;if(selected?.extra&&!extended.checked)clearStar();else draw()}
faceOn.onclick=()=>orbit(0,0,0,true)
edgeOn.onclick=()=>orbit(Math.PI/2,0,0,true)
const clamp=(v,m)=>Math.max(-m,Math.min(m,v))
function displayPose(s){
 const [i,j,d,r]=s.shown
 showGuide([i,j,s.two?Math.exp(d)/Math.cos(s.line):0,s.two?s.line:0],s.two)

}
function tick(time){
 raf=0
 const s=tracking
 if(!s)return
 if(time-s.seen>260){neutral();hint.textContent='Show your hand again';return}
 raf=requestAnimationFrame(tick)
 const dt=Math.max(0,Math.min(34,time-s.frame))/1000
 s.frame=time
 if(s.mode==="rotate"){
 if(dt&&time-s.seen<150&&s.speed)orbit(s.speed*dt*s.ax,s.speed*dt*s.ay)
 return
 }
 if(!dt||!s.ready||s.mode==='aim')return
 const p=s.shown,t=s.target
 const dx=t[0]-p[0],dy=t[1]-p[1],len=Math.hypot(dx,dy)
 const gain=1-Math.exp(-dt/.085)
 const f=Math.min(gain,dt*Math.min(w,h)/Math.max(.001,len))
 const dz=s.mode==='zoom'?t[2]-p[2]:0,dr=t[3]-p[3]
 if(len<.04&&Math.abs(dz)<.0001&&Math.abs(dr)<.0001)return
 const next=[p[0]+dx*f,p[1]+dy*f,p[2]+clamp(dz*gain,dt*1.4),p[3]+clamp(dr*gain,dt*1.8)]
 move(p[0],p[1],next[0],next[1],Math.exp(next[2]-p[2]))
 s.shown=next;displayPose(s)
}
let approach=[],lastSample=-Infinity,coolUntil=0
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t))
function neutral(){
 approach=[];release()
}
function feedback(name,message){
 tool=name
 modes.textContent=({explore:'Explore',orbit:'3D rotation',pause:'Paused',aim:'Select a star',zoom:'Zoom',home:'Full galaxy'})[name]
 hint.textContent=message
}
function clap(palms,time){
 if(palms.length!==2||palms.some(p=>p.spread<.45||p.count<3)){
 approach=[];return false
 }
 const [[l,a],[r,b]]=palms.map(p=>[p.center[0]/w,p.center[1]/h])
 const gap=r-l
 approach=approach.filter(sample=>time-sample.time<450)
 const contact=gap<.135&&Math.abs(a-b)<.18
 const hit=contact&&approach.length>=2&&approach.some(p=>{
 const dt=time-p.time
 return dt>=60&&p.gap>.32&&gap<p.gap*.42&&l-p.l>.06&&p.r-r>.06&&(p.gap-gap)*1000/dt>.78
 })
 approach.push({l,r,gap,time})
 return hit
}
function depthOrbit(palms,time){
 let s=tracking
 if(s?.mode!=='rotate'){
 release()
 s=tracking={mode:'rotate',seen:time,frame:time,speed:0,side:0,candidate:0,since:time}
 raf=requestAnimationFrame(tick)
 }
 const dt=time-s.seen
 s.seen=time
 // Follow the same end of the line as the hands pass through vertical.
 let dx=palms[1].center[0]-palms[0].center[0],dy=palms[1].center[1]-palms[0].center[1]
 if(s.ax!==undefined&&s.ax*dx+s.ay*dy<0){
 palms.reverse();dx=-dx;dy=-dy
 }
 const theta=Math.atan2(dy,dx)
 const angle=s.angle===undefined?theta:s.angle+wrap(theta-s.angle)*(1-Math.exp(-dt/55))
 s.angle=angle;s.ax=Math.cos(angle);s.ay=Math.sin(angle)
 // Compare projected palm lengths, independent of finger spread and camera resolution.
 const ratio=Math.log(palms[1].scale/palms[0].scale)
 const direction=Math.sign(ratio)
 const amount=Math.abs(ratio)
 if(amount<Math.log(1.07)||direction!==s.side){
 s.side=0;s.speed=0
 }
 if(!s.side){
 const wanted=amount>=Math.log(1.12)?direction:0
 if(wanted!==s.candidate){s.candidate=wanted;s.since=time}
 if(wanted&&time-s.since>=95)s.side=wanted
 }
 if(s.side){
 const goal=s.side*.6*Math.min(1.15,Math.max(0,amount-Math.log(1.07))*3.15)
 s.speed+=(goal-s.speed)*(1-Math.exp(-dt/90))
 }
 for(let i=0;i<2;i++)palms[i].joined=!s.side||s.side===2*i-1
 paint(palms,time)
 const centerStar=atlas?null:pivot||rotationTarget()
 const [cx,cy]=centerStar?point(centerStar.x,centerStar.y,centerStar.z):[w/2,h/2]
 ink.save()
 ink.translate(cx,cy);ink.rotate(angle)
 const len=Math.min(w,h)*.22
 ink.globalAlpha=.88;ink.lineWidth=1.6;ink.strokeStyle='#ffcf82';ink.setLineDash([5,6])
 ink.beginPath();ink.moveTo(0,-len);ink.lineTo(0,-16);ink.moveTo(0,16);ink.lineTo(0,len);ink.stroke()
 ink.setLineDash([])
 if(s.side){
 ink.scale(s.side,1);ink.strokeStyle='#90ffe5';ink.lineWidth=2.5
 ink.beginPath();ink.moveTo(18,0);ink.lineTo(54,0);ink.lineTo(46,-6);ink.moveTo(54,0);ink.lineTo(46,6);ink.stroke()
 }
 ink.restore()
 feedback('orbit',s.side?'Rotating toward the closer palm · Match hand sizes to stop':'Tilt the hand pair to set the axis · Bring one palm closer')

}
function gesture({multiHandLandmarks:hands=[]},time=performance.now()){
 if(!stream||document.hidden)return
 if(time-lastSample>260)neutral()
 lastSample=time
 if(help.open||legend.open||document.activeElement===q){neutral();return}
 if(time<coolUntil)return
 if(!hands.length){neutral();feedback('explore',prompts.explore);return}
 let s=tracking
 const two=hands.length===2
 const aspect=vid.videoWidth/vid.videoHeight||4/3
 const palms=hands.map((hand,index)=>{
 const center=[0,5,9,13,17].reduce((v,n)=>[v[0]+(1-hand[n].x)*w/5,v[1]+hand[n].y*h/5],[0,0])
 const dist=(i,j)=>Math.hypot((hand[i].x-hand[j].x)*aspect,hand[i].y-hand[j].y)
 const size=Math.max(.04,dist(5,17),dist(0,9)*.8)
 const fingers=[8,12,16,20].map(n=>dist(n,0)>dist(n-2,0)*1.13&&dist(n,n-3)>size*.45)
 const count=fingers.filter(Boolean).length
 const spread=dist(4,8)/size
 const pointing=count===1&&fingers[0]&&dist(4,9)<size*1.07
 const scale=Math.max(.001,(dist(0,5)+dist(0,9)+dist(0,13)+dist(0,17)+dist(5,17))/5)
 return {center,hand,count,pointing,spread,scale}
 }).sort((u,v)=>u.center[0]-v.center[0])
 const first=palms[0]
 if(clap(palms,time)){
 neutral();all.click();coolUntil=time+850;lockUntil=coolUntil
 feedback('home','Clap detected · Full galaxy');return
 }
 if(two)lockUntil=time+300
 if(palms.some(p=>p.count===0)){
 neutral();feedback('pause','Open your hand to resume');return
 }
 if(!two&&time<lockUntil){neutral();feedback('explore','Hold still');return}
 if(two&&palms.every(p=>p.count===4&&p.spread>.45)&&Math.hypot((palms[1].center[0]-first.center[0])/w,(palms[1].center[1]-first.center[1])/h)>.15){
 depthOrbit(palms,time);return
 }
 const mode=two?'zoom':first.pointing?'aim':'pan'
 if(!two&&first.count===1&&!first.pointing){neutral();feedback('explore','Extend only your index finger to select a star');return}
 if(mode==='aim'&&s?.mode!=='aim')feedback('aim',prompts.aim)
 if(mode==='pan'&&s?.mode!=='pan')feedback('explore',prompts.explore)
 if(two)feedback('zoom','Spread hands to zoom in · Bring them together to zoom out · Release to stop')
 if(mode==='zoom'){
 // A wider release threshold prevents chatter near fingertip contact.
 const threshold=s?.mode==='zoom' ? .39 : .31
 for(const palm of palms)palm.joined=palm.spread<=threshold
 if(!palms.every(p=>p.joined)){
 if(s?.mode!=='hold'){
 release()
 tracking={mode:'hold',seen:time,frame:time}
 raf=requestAnimationFrame(tick)
 }else s.seen=time
 paint(palms,time)
 hint.textContent='Zoom locked · Open both palms to rotate or pinch both to zoom'
 return
 }
 }
 const pairData=two?pair(...palms.map(p=>p.center)):null
 const gap=two?palms[1].center[0]-first.center[0]:0
 if(two&&gap<Math.max(55,w*.065)){
 release();hint.textContent='Move your hands a little farther apart';return
 }
 const lineAngle=two?pairData[3]:0
 const raw=two?[pairData[0],pairData[1],Math.log(gap),0]:[...first.center,0,0]
 if(!raw.every(Number.isFinite)){release();return}
 const span=Math.min(w,h)
 if(s&&s.mode===mode&&two===s.two){
 raw[3]+=Math.round((s.raw[3]-raw[3])/(2*Math.PI))*2*Math.PI
 const dt=Math.max(1,time-s.seen)
 const jump=Math.hypot(raw[0]-s.raw[0],raw[1]-s.raw[1])>span*.14||
 Math.abs(raw[2]-s.raw[2])>.31||Math.abs(raw[3]-s.raw[3])>.48
 if(!jump){
 s.seen=time;s.raw=raw
 paint(palms,time)
 if(mode==='aim'){
 if(atlas){
 const [u,v]=poseHistory[0][8]
 const hit=skyHits.find(([i,j])=>Math.hypot(i-u,j-v)<24)
 if(!hit)hover=null
 else if(hover?.id!==hit[2])hover={id:hit[2],since:time}
 else if(time-hover.since>=400&&figureSelect.value!==hit[2]){figureSelect.value=hit[2];locateFigure();hover=null}
 return
 }
 guide.style.display='none';aimAt(...poseHistory[0][8],time);return
 }

 const alpha=1-Math.exp(-dt/52)
 s.line+=(lineAngle-s.line)*alpha
 const v=s.filtered.map((n,i)=>n+(raw[i]-n)*alpha)
 s.filtered=v
 if(++s.count<3||time-s.start<90){
 s.target=s.shown=v;displayPose(s);return
 }
 s.ready=true
 const t=s.target,dx=v[0]-t[0],dy=v[1]-t[1]
 const length=Math.hypot(dx,dy),band=Math.max(4,span*.007)
 const f=Math.max(0,1-band/Math.max(.001,length))
 const zoomDelta=v[2]-t[2],angle=v[3]-t[3]
 s.target=[t[0]+dx*f,t[1]+dy*f,t[2]+zoomDelta-clamp(zoomDelta,Math.max(.016,5/Math.max(1,gap))),t[3]+angle-clamp(angle,.042)]

 if(two)displayPose(s)
 return
 }
 }
 release()
 tracking={two,mode,seen:time,start:time,frame:time,count:1,raw,filtered:raw,shown:raw,target:raw,line:lineAngle}
 paint(palms,time)
 if(mode!=='aim')displayPose(tracking)
 raf=requestAnimationFrame(tick)
}
function stopCamera(msg){
 neutral();modes.hidden=true;document.body.classList.remove('live')
 stream?.getTracks().forEach(t=>t.stop());stream=null;vid.srcObject=null;vid.hidden=true;release()
 cam.textContent='Enable gestures';hint.textContent=msg||normal
}
cam.onclick=async()=>{
 if(stream)return stopCamera()
 cam.disabled=true;cam.textContent='Starting…'
 try{
 if(!window.Hands)await new Promise((ok,fail)=>{
 let script=document.createElement('script');script.src=cdn+'hands.js';script.onload=ok;script.onerror=fail;document.head.append(script)
 })
 if(!model){
 model=new Hands({locateFile:f=>cdn+f})
 model.setOptions({maxNumHands:2,modelComplexity:1,minDetectionConfidence:.65,minTrackingConfidence:.65})
 model.onResults(results=>gesture(results))
 }
 stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false})
 vid.srcObject=stream;vid.hidden=false;await vid.play()
 modes.hidden=false;document.body.classList.add('live');neutral();coolUntil=lockUntil=0;feedback('explore',prompts.explore);cam.textContent='Stop gestures';hint.textContent='Loading hand tracking…'
 const active=stream
 async function frame(){
 if(stream!==active)return

 try{await model.send({image:vid});requestAnimationFrame(frame)}
 catch{if(stream===active){model=null;stopCamera('Tracking failed · Check your connection and browser')}}
 }
 frame()
 }catch(e){stopCamera(window.Hands?'Check camera access and connection':'Model download failed · Check your connection')}
 finally{cam.disabled=false}
}
onpagehide=()=>stopCamera()
