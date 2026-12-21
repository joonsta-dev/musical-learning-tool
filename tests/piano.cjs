const fs=require('fs'),vm=require('vm'),assert=require('assert'),html=fs.readFileSync('index.html','utf8'),nodes={},made=[];
class El{
 constructor(){this.style={};this.dataset={};this.textContent='';this.value='0';this.children=[];this.options=this.children;this.selectedIndex=0;this.classList={toggle(){},add(){},remove(){}}}
 append(...x){this.children.push(...x)} appendChild(x){this.append(x)} add(x){this.append(x)}
 setAttribute(k,v){this[k]=v} addEventListener(k,f){this['on'+k]=f} closest(){return null} blur(){} setPointerCapture(){} hasPointerCapture(){return false}
}
const el=k=>nodes[k]??=new El(),doc=Object.assign(new El(),{querySelector:s=>el(s.slice(1)),getElementById:el,createElement:s=>{let b=new El();made.push(b);return b}});
const param=()=>({value:1,cancelAndHoldAtTime(){},cancelScheduledValues(){},setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}})
let tones=0
const audioNode=()=>({connect:x=>x,disconnect(){},frequency:param(),gain:param(),threshold:param(),ratio:param(),attack:param(),release:param(),knee:param(),detune:param(),Q:param(),start(){tones++},stop(){}})
class AudioContext{
 currentTime=1;sampleRate=44100;destination={};state='running';resume(){return Promise.resolve()}
 createBuffer(n,length){return {getChannelData:()=>new Float32Array(length)}}
 createBufferSource=audioNode;createGain=audioNode;createOscillator=audioNode;createDynamicsCompressor=audioNode;createBiquadFilter=audioNode;createStereoPanner=audioNode
}
const w=Object.assign(new El(),{document:doc,AudioContext,Option:class{constructor(t,v){this.text=t;this.value=v}},console,setTimeout,clearTimeout});w.window=w;w.addEventListener=w.addEventListener.bind(w);
el("quality").value="none";el("root").value="0";el("quality").options=[{text:'Minor'}];el('voice').value='grand'
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],w)
const keys=el('keyboard').children,read=()=>el('chord').textContent;
assert.equal(keys.length,24)
function send(c,up=false){w[up?'onkeyup':'onkeydown']({code:c.length===1?'Key'+c:c,key:c.toLowerCase(),target:new El(),preventDefault(){}})}
const hold=s=>[...s].forEach(c=>send(c))
hold('ASDFG')
console.log(read(),el('held').innerHTML)
w.onblur();hold('ADG');assert.match(read(),/^C major$|^C$/)
const clear=()=>w.onblur()
clear();hold("ASDFG");assert.equal(read(),"Cadd9(add11)");assert.equal(el('received').textContent,'5 physical · A S D F G')
send('G',true);assert(!el('held').innerHTML.includes('G4'))
clear()
const codes=[...'AWSEDFTGYHUJKOLP','Semicolon','Quote','BracketLeft','Z','BracketRight','X','Backslash','C']
for(const [i,k] of codes.entries()){send(k);assert.equal(el('note').textContent,'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[i%12]+(4+Math.floor(i/12)))}
assert.equal(el('held').innerHTML.match(/chip/g).length,24)
assert.equal(el('received').textContent.split(' ')[0],'24')
clear();assert.equal(read(),'No keys held')
el('voice').value='rhodes'
el('latch').onclick()
for(let c of 'ADG'){send(c);send(c,true)}
assert.equal(read(),'C');send('G');assert.match(el('why').textContent,/C \(add G\)/)
el('latch').onclick()
for(const [combo,name] of Object.entries({AEG:'Cm',ADGJ:'Cmaj7',ADGU:'C7',ADGS:'Cadd9',ADGUS:'C9',DGK:'C/E',AFG:'Csus4',AG:'C5'})){clear();hold(combo);assert.equal(read(),name)}
clear();el('quality').value='minor';el('root').value='2';hold('ADG');el('play').onclick();assert.equal(read(),'C')
clear();let count=0
for(const steps of [[0,4,7],[0,3,7],[0,3,6],[0,4,8],[0,4,7,11],[0,3,7,10],[0,4,7,10]]){
 for(let root=0;root<12;root++)for(let i=0;i<steps.length;i++){
 const chord=steps.map((s,j)=>root+s+(j<i?12:0));if(chord.some(m=>m>=24))continue
 for(const id of chord)keys[id].onpointerdown({pointerId:id,preventDefault(){}})
 assert(!/unknown|partial|cluster|\?/i.test(read()),read())
 for(const id of chord)keys[id].onpointercancel({pointerId:id})
 assert.equal(read(),'No keys held');count++
 }}
console.log(count,'voicings, 24 inputs, latch, guide and both mock audio paths passed')
