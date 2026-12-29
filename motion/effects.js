import {PerspectiveCamera} from 'three/src/cameras/PerspectiveCamera.js'; import {Vector3} from 'three/src/math/Vector3.js'; import {Euler} from 'three/src/math/Euler.js'
import {animate, inView} from 'framer-motion/dom'

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function enter(el){
  if(!reduced.matches) animate(el,{opacity:[0,1],transform:['translateY(18px) scale(.98)','translateY(0) scale(1)']},{duration:.38,ease:[.22,1,.36,1]})
}
inView('.case',el=>{enter(el)})
for(const el of document.querySelectorAll('.roles')){
  el.addEventListener('toggle',()=>{if(el.open&&!reduced.matches) animate(el.querySelectorAll('div'),{opacity:[0,1],x:[document.dir==='rtl'?12:-12,0]},{duration:.3,delay:i=>i*.04})})
}
for(const el of document.querySelectorAll('.network,.primary,.expand')){
  const spring=scale=>{if(!reduced.matches)animate(el,{scale},{type:'spring',stiffness:340,damping:19})}
  const target=el.closest('summary')||el
  target.addEventListener('pointerenter',()=>spring(1.09))
  target.addEventListener('pointerleave',()=>spring(1))
}
// Project a rippling ribbon around the portrait. Paint the front and back
// on separate layers so the photo occludes the far side of each orbit.
const hero=document.querySelector('.portrait')
const camera=new PerspectiveCamera(45,1,.1,20)
camera.position.z=5
camera.updateMatrixWorld()
const point=new Vector3(), rotation=new Euler()
const layers=[0,1].map(index=>{
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  canvas.className='orbit'
  if(index)hero.append(canvas);else hero.prepend(canvas)
  return canvas.getContext('2d')
})
new ResizeObserver(()=>{
  for(const {canvas} of layers)canvas.width=canvas.height=Math.ceil(canvas.clientWidth*Math.min(1.5,devicePixelRatio))
}).observe(hero)
let dx=0,dy=0,x=0,y=0,last=0,frame,visible=false
document.querySelector('.intro').addEventListener('pointermove',e=>{
  dx=e.clientX/innerWidth-.5
  dy=e.clientY/innerHeight-.5
})
function render(now){
  frame=requestAnimationFrame(render)
  if(now-last<33)return
  last=now
  const t=now*.00055,size=layers[0].canvas.width
  x+=(dx-x)*.065;y+=(dy-y)*.065
  rotation.set(.83+y*.28,.14+x*.45,-.35+.12*Math.sin(t))
  for(const ctx of layers)ctx.clearRect(0,0,size,size)
  for(let j=0;j<11;j++){
    for(const ctx of layers){ctx.beginPath();ctx.strokeStyle=j%4?'#8ce4ce':'#c1fa88';ctx.lineWidth=size*.00125;ctx.globalAlpha=.18+.24*Math.sin(Math.PI*j/11)}
    let prev
    for(let i=0;i<=142;i++){
      const a=i*Math.PI/71,r=1.55+.014*j+.06*Math.sin(a*5-t*2+j*.18)
      point.set(r*Math.cos(a),r*Math.sin(a),.11*Math.sin(3*a+t+j*.23)).applyEuler(rotation)
      const ctx=layers[+(point.z>0)]
      point.project(camera)
      const u=(1+point.x)*size/2,v=(1-point.y)*size/2
      if(ctx===prev)ctx.lineTo(u,v);else ctx.moveTo(u,v)
      prev=ctx
    }
    for(const ctx of layers)ctx.stroke()
  }
}
function sync(){
  cancelAnimationFrame(frame)
  if(visible&&!document.hidden&&!reduced.matches&&!document.querySelector("dialog[open]"))frame=requestAnimationFrame(render)
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero)
reduced.addEventListener('change',sync)
document.addEventListener('visibilitychange',sync)
document.addEventListener('projectopen',sync)
document.addEventListener('close',sync,true)

// Keep the heading and close control available while the story arrives.
document.addEventListener('projectopen',({target:panel})=>{
  if(reduced.matches)return
  const ease=[.2,.82,.22,1]
  animate(panel,{opacity:[0,1],transform:['translateY(24px) scale(.94)','translateY(0) scale(1)']},{duration:.32,ease})
  const parts=panel.querySelectorAll('.reader > *')
  parts.forEach((part,i)=>{
    part.style.opacity='0'
    animate(part,{opacity:[0,1],transform:['translateY(14px) scale(.95)','translateY(0) scale(1)']},
      {delay:.12+.055*i,duration:.46,ease})
  })
})

// Use independent depths for the photo, the two orbits and the previews.
// Only active viewport items participate in a scroll frame.
const previews=new Set()
let pending=false
function depth(){
  pending=false
  if(reduced.matches)return
  const h=innerHeight
  const measured=[...previews].map(el=>[el,el.getBoundingClientRect()])
  for(const [el,box] of measured){
    const progress=Math.max(-1,Math.min(1,(h-2*box.top-box.height)/(h+box.height)))
    const mobile=innerWidth<=820
    const range=el.id==='audiya' ? (mobile?33:82) : (mobile?26:46)
    const delta=el===hero
      ? Math.min(scrollY*.32,box.height*.24)
      : Math.max(-1,Math.min(1,progress*1.55))*range
    el.style.setProperty('--depth',delta.toFixed(2)+'px')
  }
}
function schedule(){
  if(!pending&&!reduced.matches){pending=true;requestAnimationFrame(depth)}
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting)previews.add(entry.target)
    else previews.delete(entry.target)
  }
  schedule()
},{rootMargin:'90px'})
observer.observe(hero)
observer.observe(document.querySelector('#audiya'))
for(const card of document.querySelectorAll('.cases .case'))observer.observe(card)
window.addEventListener('scroll',schedule,{passive:true})
window.addEventListener('resize',schedule)
reduced.addEventListener('change',schedule)
if(!reduced.matches){
  animate('.bio > *',{opacity:[0,1],y:[16,0]},{duration:.53,delay:i=>.06*i,ease:[.22,1,.36,1]})
  animate(hero,{opacity:[0,1],scale:[.92,1]},{duration:.78,ease:[.22,1,.36,1]})
}
