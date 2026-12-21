const fs=require('fs'),vm=require('vm'),assert=require('assert'),html=fs.readFileSync('index.html','utf8'),nodes={},made=[];
class El{
 constructor(){this.style={};this.dataset={};this.textContent='';this.value='0';this.children=[];this.options=this.children;this.selectedIndex=0;this.classList={toggle(){},add(){},remove(){}}}
 append(...x){this.children.push(...x)} appendChild(x){this.append(x)} add(x){this.append(x)}
 setAttribute(k,v){this[k]=v} addEventListener(k,f){this['on'+k]=f} closest(){return null} blur(){} setPointerCapture(){} hasPointerCapture(){return false}
}
const el=k=>nodes[k]??=new El(),doc=Object.assign(new El(),{querySelector:s=>el(s.slice(1)),getElementById:el,createElement:s=>{let b=new El();made.push(b);return b}});
let tones=0;
class AudioContext{resume(){return Promise.resolve()} currentTime=1;createOscillator(){return {frequency:{setValueAtTime(){}},start(){tones++},stop(){},connect:x=>x}} createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}},connect:x=>x}}}
const w=Object.assign(new El(),{document:doc,AudioContext,Option:class{constructor(t,v){this.text=t;this.value=v}},console,setTimeout,clearTimeout});w.window=w;w.addEventListener=w.addEventListener.bind(w);
el("quality").value="none";el("root").value="0";el("quality").options=[{text:'Minor'}];
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],w)
const keys=el('keyboard').children,read=()=>el('chord').textContent;
assert.equal(keys.length,24)
function send(c,up=false){w[up?'onkeyup':'onkeydown']({code:'Key'+c,target:new El(),preventDefault(){}})}
for(const c of 'ADG')send(c)
assert.equal(read(),'C major')
el('quality').value='minor';el('root').value='2';el('root').onchange({target:new El()});el('play').onclick();assert.equal(read(),'C major');assert.equal(tones,6)
send('A',true);assert.equal(read(),'Partial chord');send('Q');assert.equal(read(),'C major / E');send('A');assert.equal(read(),'C major');w.onblur();assert.equal(read(),'No keys held')
let n=0
for(const [name,steps] of Object.entries({'major':[0,4,7],'minor':[0,3,7],'augmented':[0,4,8],'diminished':[0,3,6],'dominant 7':[0,4,7,10],'major 7':[0,4,7,11],'minor 7':[0,3,7,10]})){
 for(let root=0;root<12;root++)for(let i=0;i<steps.length;i++){
 let chord=steps.map((s,j)=>(root+s+(j<i?12:0)));if(chord.some(m=>m>=24))continue;
 for(let id of chord)keys[id].onpointerdown({pointerId:id,preventDefault(){}})
 assert(read().includes(' '+name),read());n++
 for(let id of chord)keys[id].onpointercancel({pointerId:id})
 assert.equal(read(),'No keys held')
 }}
for(let c of 'ASD')send(c);assert.equal(read(),'Unknown chord')
assert(html.indexOf('id="keyboard"')<html.indexOf('id="root"'));console.log(n,'chord voicings passed, keyboard, inversion, duplicate, unknown, partial, reset, guide independence passed')
w.onblur()
for(const c of 'ADJ')send(c)
assert.equal(read(),'Partial chord')
assert.match(el('why').textContent,/C major 7 \(add G\)/)
send('G');assert.equal(read(),'C major 7')
w.onblur()
for(const c of 'AD')send(c)
assert.match(el('why').textContent,/C major \(add G\)/)
doc.hidden=true;doc.onvisibilitychange();assert.equal(read(),'No keys held')
console.log('Partial chord suggestions and visibility checks passed')
