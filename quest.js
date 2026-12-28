'use strict'
const topicsMath=[
 tr('1桁のたし算・ひき算','一位数加减法'),tr('2桁のたし算','两位数加法'),tr('2桁のひき算','两位数减法'),
 tr('3桁のたし算','三位数加法'),tr('3桁のひき算','三位数减法'),tr('かけ算','乘法'),tr('わり算','除法'),tr('ミックス','混合练习')
]
const worlds=[
 [tr('はじまりの森','初始森林'),'🌲','#207e68','#9bf7ad'],[tr('みずうみの国','湖之国'),'🌊','#1965b5','#73edfa'],
 [tr('さばくの王国','沙漠王国'),'🌵','#ae572b','#ffdc88'],[tr('火山の島','火山岛'),'🌋','#7b2548','#ff9650'],
 [tr('こおりの洞くつ','冰洞'),'❄️','#456eac','#b1f9ff'],[tr('まほうの城','魔法城堡'),'🏰','#774ab1','#edabff'],
 [tr('てんくうの神殿','天空神殿'),'☁️','#4271ba','#ffeeb7'],[tr('まおうの城','魔王城堡'),'🐉','#532774','#ff8dad']
]
const beasts=[tr('もりのポポ','森林精灵'),tr('みずたま','水球怪'),tr('サボタン','仙人球'),tr('ほのおオニ','火焰怪'),tr('こおりオオカミ','冰狼'),tr('まほうネコ','魔法猫'),tr('くもどり','云鸟'),tr('まおう','魔王'),tr('ドラゴン','巨龙')]
const gear=[tr('木のつるぎ','木剑'),tr('どうのたて','铜盾'),tr('こおりのけん','冰剑'),tr('ほしのよろい','星光铠甲'),tr('ひかりのけん','光之剑'),tr('おうごんのたて','黄金盾'),tr('にじのけん','彩虹剑')]
const treasure=()=>Math.min(gear.length-1,Math.floor(quest.total/10))
const tune=new Audio('Quest.mp3')
tune.loop=true
tune.volume=.32
let qTimer,question,input='',mistakes=0,learning=false,busy=false,world=1,questionTime,hiddenAt=0
function syncQuestMusic(){
 if(page==='quest'&&!learning&&musicEnabled&&!document.hidden&&!el('mathEnd')?.open)tune.play()?.catch(()=>{})
 else if(!tune.paused)tune.pause()
}
function navigate(next){
 if(el('mathEnd')?.open)el('mathEnd').close()
 clearTimeout(timer)
 clearTimeout(qTimer)
 window.cancelAnimationFrame?.(frame)
 window.cancelAnimationFrame?.(motionFrame)
 phase='idle'
 pausedAt=null
 clearMistake()
 document.body.classList.remove('danger','boss','safe')
 document.body.style.background=''
 page=next
 refreshDay()
 for(const id of ['home','race','quest'])el(id).hidden=id!==page
 el('homeBtn').hidden=page==='home'
 document.querySelector('h1').textContent=page==='home'?tr('🌟 ほしあつめランド','🌟 星星乐园'):page==='race'?tr('🏎️ ほしあつめレース','🏎️ 星星赛车'):tr('⚔️ さんすうクエスト','⚔️ 算术勇者')
 for(const id of ['stamps','parents','prizeLine'])el(id).hidden=page!=='home'
 el('collection').hidden=page!=='race'
 document.querySelectorAll('details[open]').forEach(d=>d.open=false)
 if(page==='race'){
  if(mission.good>=mission.goal)mission.done=true
  mission.rest=false
  start()
 }else if(page==='quest'){
  learning=false
  world=AUTO
  buildQuest()
 }else{
  updateGarage()
  renderHome()
  parentForm()
  report()
 }
 syncMusic()
 window.scrollTo?.(0,0)
}
function renderHome(){
 const card=(id,label,art,value,max,unit)=>`<button id="${id}" class="gameCard">
  <div class="cover">${art}</div><strong>${label}</strong>
  <progress max="${max}" value="${value}"></progress><div>${value} / ${max} ${unit}</div>
  <b>${value>=max?tr('✅ もっと あそぶ','✅ 继续玩'):value?tr('つづきから ▶','继续 ▶'):tr('スタート ▶','开始 ▶')}</b></button>`
 el('home').innerHTML=`<h2>${tr('きょうのチャレンジ','今日挑战')}</h2><div class="homeGrid">
 ${card('raceGo',tr('タイピングレース','打字赛车'),'<div id="redCar"></div>🏁',mission.good,mission.goal,tr('もじ','个字母'))}
 ${card('mathGo',tr('さんすうクエスト','算术勇者'),sprite(8),mission.math,mission.mathGoal,tr('もん','题'))}</div>
 <p id="both">${stamped(mission)?tr('🏆 きょうの スタンプを ゲット！','🏆 今天的印章已获得！'):tr('🏎️ と ⚔️ の りょうほうで スタンプ！','🏎️ 打字和 ⚔️ 算术都完成就能获得印章！')}</p>`
 const mini=el('car').querySelector('svg').cloneNode(true)
 mini.querySelector('defs').remove()
 mini.querySelector('[fill="url(#red)"]').setAttribute('fill',cars[stats.vehicle][2])
 for(const wheel of mini.querySelectorAll('use')){
  const copy=el('wheel').cloneNode(true)
  copy.removeAttribute('id')
  copy.setAttribute('transform','translate('+wheel.getAttribute('x')+' '+wheel.getAttribute('y')+')')
  wheel.replaceWith(copy)
 }
 el('redCar').append(mini)
 el('raceGo').onclick=()=>navigate('race')
 el('mathGo').onclick=()=>navigate('quest')
}
function parentTabs(){
 const bar=el('parentTabs')
 bar.setAttribute('aria-label',tr('保護者向けメニュー','家长菜单'))
 const tabs=Array.from(bar.children)
 const names=[tr('成績','成绩'),tr('学習設定','学习设置'),tr('プレゼント','礼物')]
 el('raceHeading').textContent=tr('タイピング','打字')
 el('resetHeading').textContent=tr('リセット操作','重置操作')
 function selectTab(index){
  tabs.forEach((tab,i)=>{
   tab.setAttribute('aria-selected',String(index===i))
   tab.tabIndex=index===i?0:-1
   el(tab.getAttribute('aria-controls')).hidden=index!==i
  })
  el('resetBox').open=false
 }
 tabs.forEach((tab,i)=>{
  tab.textContent=names[i]
  tab.onclick=()=>selectTab(i)
  tab.onkeydown=e=>{
   const target={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key]
   if(typeof target!=='number')return
   e.preventDefault()
   selectTab(target)
   tabs[target].focus()
  }
 })
}
function boot(){
 parentTabs()
 document.title=tr('ほしあつめランド','星星乐园')
 el('homeBtn').textContent=tr('🏠 ホーム','🏠 首页')
 el('homeBtn').onclick=()=>navigate('home')
 el('dailyHome').textContent=el('homeBtn').textContent
 el('dailyHome').onclick=()=>{daily.close();navigate('home')}
 navigate('home')
}
function rand(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function regroup(a,b,op){
 for(let d=10;d<=1000;d*=10){
  if(op==='+'?a%d+b%d>=d:a%d<b%d)return true
 }
 return false
}
function valid(q){
 if(!pref.weights[q.k])return false
 if(q.k>=5)return q.row<=pref.table
 const rule=q.op==='+'?pref.plus:pref.minus
 return rule==='any'||(rule==='yes')===regroup(q.a,q.b,q.op)
}
function generate(k){
 let a,b,op,row
 if(k>=5){
  row=rand(1,pref.table)
  const f=rand(1,9)
  return k===5?{k,a:row,b:f,op:'×',answer:row*f,row}:{k,a:row*f,b:row,op:'÷',answer:f,row}
 }
 // A single-digit subtraction never needs borrowing.
 op=k===0?(pref.minus==='yes'||Math.random()<.5?'+':'−'):k%2?'+':'−'
 const min=k===0?1:k<=2?10:100
 const max=min*10-1
 for(let attempt=0;attempt<200;attempt++){
  a=rand(min,max);b=rand(min,max)
  if(op==='−'&&a<b)[a,b]=[b,a]
  const q={k,a,b,op,answer:op==='+'?a+b:a-b}
  if(valid(q))return q
 }
 a=min===1?6:min+6
 b=min===1?(pref.plus==='no'?2:5):min+2
 if(op==='+'&&pref.plus==='yes')b=min===1?5:min+5
 if(op==='−'&&pref.minus==='yes'){a=min+10;b=min+2}
 return {k,a,b,op,answer:op==='+'?a+b:a-b}
}
function mixType(){
 const counts=mission.distribution||Array(7).fill(0)
 const total=counts.reduce((a,b)=>a+b,0)+1
 const sum=pref.weights.reduce((a,b)=>a+b,0)
 let best=-Infinity,pick=1
 pref.weights.forEach((weight,i)=>{
  const deficit=weight*total/sum-counts[i]
  if(weight>0&&deficit>best){pick=i;best=deficit}
 })
 return pick
}
const formula=q=>q.a+' '+q.op+' '+q.b
const AUTO=8
const stepSize=5
quest.steps??={}
function route(){
 const steps=[]
 for(const [k,op,regrouping] of [
  [0,'+',false],[0,'−',false],
  [1,'+',false],[2,'−',false],[1,'+',true],[2,'−',true],
  [3,'+',false],[4,'−',false],[3,'+',true],[4,'−',true]
 ]){
  const rule=op==='+'?pref.plus:pref.minus
  if(!pref.weights[k]||rule!=='any'&&(rule==='yes')!==regrouping)continue
  const name=k===0?tr('1けたの','一位数')+(op==='+'?tr('たし算','加法'):tr('ひき算','减法')):
   topicsMath[k]+' · '+tr((op==='+'?'くり上がり':'くり下がり')+(regrouping?'あり':'なし'),(regrouping?'':'不')+(op==='+'?'进位':'退位'))
  steps.push({k,op,regrouping,id:k+op+Number(regrouping),name})
 }
 // If the only allowed single-digit additions require carrying, keep them available.
 if(pref.weights[0]&&pref.plus==='yes')steps.unshift({k:0,op:'+',regrouping:true,id:'0+1',name:tr('1けたのたし算・くり上がり','一位数进位加法')})
 for(const k of [5,6]){
  if(!pref.weights[k])continue
  for(let row=1;row<=pref.table;row++){
   steps.push({k,row,id:k+':'+row,name:topicsMath[k]+' · '+row+tr('のだん','的口诀')})
  }
 }
 return steps
}
function currentStep(){
 if(world!==AUTO)return null
 const steps=route()
 const index=steps.findIndex(step=>(quest.steps[step.id]||0)<stepSize)
 return index<0?null:{...steps[index],number:index+1}
}
function showStep(step){
 const label=el('pathInfo')
 label.hidden=world!==AUTO
 if(label.hidden)return
 label.textContent=step?'STEP '+step.number+'　'+step.name+'　'+(quest.steps[step.id]||0)+' / '+stepSize:
  tr('🏆 ぜんぶクリア！ ミックスで れんしゅう','🏆 全部过关！混合练习')
}
function fitsStep(q,step){
 if(!step)return true
 if(q.k!==step.k)return false
 if(q.k>=5)return q.row===step.row
 return q.op===step.op&&regroup(q.a,q.b,q.op)===step.regrouping
}
function stepProblem(step){
 const {k,op,row,regrouping}=step
 if(k>=5){
  const f=rand(1,9)
  return k===5?{k,row,op:'×',a:row,b:f,answer:row*f}:{k,row,op:'÷',a:row*f,b:row,answer:f}
 }
 const min=k===0?1:k<=2?10:100
 // Construct from the units up. Only the units column may carry or borrow.
 let a=0,b=0
 for(let d=1;d<=min;d*=10){
  const lo=d===min?1:0
  const change=regrouping&&d===1
  let x,y
  if(op==='+'){
   x=rand(change?1:lo,change?9:9-lo-(regrouping&&d===10?1:0))
   y=change?rand(10-x,9):rand(lo,9-x-(regrouping&&d===10?1:0))
  }else{
   const borrow=regrouping&&d===10?1:0
   x=rand(lo+borrow,change?8:9)
   y=change?rand(x+1,9):rand(lo,x-borrow)
  }
  a+=d*x;b+=d*y
 }
 return {k,a,b,op,answer:op==='+'?a+b:a-b}
}
function newQuestion(){
 const step=currentStep()
 showStep(step)
 const k=step?step.k:world>=7?mixType():world
 let q=quest.missed.find(item=>item.day!==today&&item.k===k&&valid(item)&&fitsStep(item,step))
 if(!q){
  for(let i=0;i<25;i++){
   q=step?stepProblem(step):generate(k)
   if(!quest.recent?.includes(formula(q)))break
  }
 }
 question=q
 questionTime=performance.now()
 hiddenAt=0
 busy=false
 input=''
 mistakes=0
 drawBattle()
}
function recordAnswer(){
 const q=question
 const key=q.k+':'+q.op+':'+(q.k<5&&regroup(q.a,q.b,q.op)?1:0)
 const r=quest.records[key]??={n:0,first:0,ms:0}
 r.n++
 if(!mistakes)r.first++
 r.ms+=Math.max(0,performance.now()-questionTime)
 quest.missed=quest.missed.filter(item=>formula(item)!==formula(q))
 if(mistakes)quest.missed.push({...q,day:today})
 quest.recent=[...(quest.recent||[]),formula(q)].slice(-12)
 mission.math++
 const step=currentStep()
 if(step){
  quest.steps[step.id]=(quest.steps[step.id]||0)+1
  showStep(step)
 }else if(world>=7){
  mission.distribution??=Array(7).fill(0)
  mission.distribution[q.k]++
 }
 quest.total++
 quest.combo=mistakes?0:quest.combo+1
 if(quest.total%10===0&&!quest.book.includes(enemy))quest.book.push(enemy)
 save()
 report()
}
function hints(q,step){
 const {a,b,op,answer}=q
 if(op==='×'||op==='÷'){
  const groups=b
  const size=op==='×'?a:answer
  const pics=Array.from({length:groups},()=>'<b>'+'🍎'.repeat(size)+'</b>').join('')
  const note=op==='×'?tr(size+'こずつ '+groups+'くみ', '每组'+size+'个，共'+groups+'组'):tr(a+'こを '+b+'人で おなじかずに わけよう',a+'个苹果平均分给'+b+'人')
  return `<div>${note}</div><div class="apples">${pics}</div>${Array(groups).fill(size).join(' + ')} = ${groups*size}<br>${formula(q)} = ${step===3?answer:'？'}`
 }
 const split=b>=10?Math.floor(b/10)*10:Math.floor(b/2)
 const part=op==='+'?a+split:a-split
 const note=split&&b!==split?`${a} ${op} ${split} = ${part}　→　${part} ${op} ${b-split} = ?`:
  tr('一のくらいから けいさんしよう','从个位开始计算')
 if(step===2)return note
 const width=Math.max(String(a).length,String(b).length,String(answer).length)
 let marks='',carry=0
 const steps=[]
 for(let d=1;d<=a||d<=b;d*=10){
  const x=Math.floor(a/d)%10,y=Math.floor(b/d)%10
  const value=op==='+'?x+y+carry:x-y-carry
  const next=value>=10||value<0?1:0
  const label=({1:tr('一','个'),10:tr('十','十'),100:tr('百','百')})[d]
  steps.push(label+tr('の位','位')+'　'+x+(carry?' '+op+' 1':'')+(value<0?' + 10':'')+' '+op+' '+y+' = '+(value<0?value+10:value)+(next?(op==='+'?tr('（1くり上げ）','（进1）'):tr('（1くり下げ）','（借1）')):''))
  marks=(next?'¹':' ')+marks
  carry=next
 }
 // Give the operator its own column regardless of the font used for minus.
 const row=(value,sign='',kind='')=>{
  const digits=String(value).padStart(width)
  return `<div class="arithRow ${kind}"><b>${sign}</b>${[...digits].map(d=>'<b>'+d+'</b>').join('')}</div>`
 }
 const carryRow=op==='+'&&marks.trim()?row((marks+' ').slice(-width),'','carry'):''
 return '<div class="columnSum">'+carryRow+row(a)+row(b,op)+row(answer,'','sumResult')+'</div><div>'+steps.join('<br>')+'</div>'
}
// Original pixel sprites assembled from a small palette.
function sprite(kind){
 const hero=kind===-1
 const pixels=hero?[
 '.....aa......w.','....aaaa.....w.','...abbbaa...ww.','..abbbbbba..ww.','..aaaaaaa...ww.','...wkwkw....ww.','...wwwww...yyyy','..aaayaaa...y..','.yyyabbaa..ay..','ybbbybbbaaa....','ybybyyyy.......','.yyyabba.......','...aa.aa.......','..kkk.kkk......'
 ]:[
 '..a.........a..','..aa.......aa..','..aba.aaa.aba..','...aabbbbbaa...','..abbbbbbbbba..','.abwwkbbbkwwba.','.abwwkbbbkwwba.','aabbbbyyybbbbaa','aabbwwwwwwwbbaa','a.abbwkkkwbba.a','...abbbbb bba...'.replace(' ',''),'..aaaab bbaaaa..'.replace(' ',''),'..ayyya.ayyya..'
 ]
 const colors=['#69d883','#51befb','#bdd346','#ff6c38','#cffcff','#ca76ff','#efcada','#934bfc','#fb4856']
 if(kind===8){
  pixels[0]='a.a...y...a.a..'
  pixels[1]='aba.ayyy.aaba..'
  pixels[7]='abbbbyyyybbbbaa'
  pixels[10]='aaaaabbbbbaaaaa'
 }else if(kind===1||kind===6){
  pixels[0]='.......b.......'
  pixels[1]='......aba......'
  pixels[2]='.....abbba.....'
  pixels[3]='...aabbbbbaa...'
 }else if(kind===2){
  pixels[0]='.....yyy.......'
  pixels[1]='....ababa......'
  pixels[2]='a...abbba....a.'
  pixels[3]='a..aabbbbbaa.a.'
 }
 const palette={a:hero?'#7445d9':'#392458',b:hero?'#8e9dff':colors[kind],k:'#160f36',w:'#fff6e9',y:'#ffdc49'}
 let paths=''
 pixels.forEach((row,y)=>[...row].forEach((c,x)=>{
  if(palette[c])paths+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+palette[c]+'"/>'
 }))
 const feature=['🌱','💧','🌵','🔥','❄️','🔮','☁️','👑','🐲'][kind]||''
 return '<div class="pixel"><i>'+feature+'</i><svg viewBox="0 0 15 14" shape-rendering="crispEdges" aria-hidden="true">'+paths+'</svg></div>'
}
let enemy
function buildQuest(){
 el('quest').innerHTML=`<div class="tabs"><button id="battle">${tr('⚔️ バトル','⚔️ 战斗')}</button><button id="learn">${tr('📖 まなぶ','📖 学习')}</button>
 <select id="world" aria-label="${tr('ワールド','世界')}"></select></div>
 <div id="pathInfo" style="color:#ffdf7b;font-size:15px"></div><div id="field"></div><div id="mathGame"></div>
 <details><summary>${tr('📚 モンスターずかん と そうび','📚 怪物图鉴和装备')}</summary><div id="book"></div></details>
 <dialog id="mathEnd"><h2></h2><p></p><button id="leaveMath"></button><button id="moreMath">${tr('もっと あそぶ','继续玩')}</button><button id="mathHome"></button></dialog>`
 for(const [k,[name,icon]] of worlds.entries()){
  const lock=k!==7&&!pref.weights[k]
  const opt=new Option((lock?'🔒 ':icon+' ')+name+' · '+topicsMath[k],k)
  opt.disabled=lock
  el('world').add(opt)
 }
 el('world').add(new Option(tr('🌱 おまかせ・やさしい順','🌱 自动练习・由易到难'),AUTO),0)
 el('world').value=world
 el('world').onchange=()=>{world=Number(el('world').value);el('world').blur();setMode(learning)}
 el('learn').onclick=()=>setMode(true)
 el('battle').onclick=()=>setMode(false)
 el('moreMath').onclick=()=>{el('mathEnd').close();setMode(false)}
 el('mathEnd').oncancel=e=>e.preventDefault()
 setMode(false)
}
function setMode(learn){
 clearTimeout(qTimer)
 learning=learn
 for(const id of ['learn','battle'])el(id).setAttribute('aria-pressed',String((id==='learn')===learn))
 const game=el('mathGame')
 game.innerHTML=learning?'':`<div id="problem" class="sum"></div>
 <div id="feedback" role="status"></div><div id="explain"></div><div id="pad"></div>`
 if(learning){
  busy=true
  const step=currentStep()
  showStep(step)
  const k=step?step.k:world>=7?mixType():world
  const q=step?stepProblem(step):k===5?{k,a:Math.min(3,pref.table),b:4,op:'×',answer:Math.min(3,pref.table)*4}:k===6?{k,a:Math.min(3,pref.table)*4,b:Math.min(3,pref.table),op:'÷',answer:4}:generate(k)
  el('field').innerHTML='<h3>'+worlds[k][1]+' '+topicsMath[k]+'　⚔️ '+mission.math+' / '+mission.mathGoal+'</h3>'
  game.innerHTML=`<h2>${formula(q)} = ${q.answer}</h2><div class="lesson">${hints(q,3)}</div>
  <p><button id="nextExample">${tr('つぎの れい','下一个例子')}</button></p><small>${tr('れんしゅうは バトルで！','去战斗模式练习吧！')}</small>`
  el('nextExample').onclick=()=>example(k)
 }else{
  for(const key of ['1','2','3','4','5','6','7','8','9','⌫','0','OK']){
   const button=document.createElement('button')
   button.textContent=key
   button.onclick=()=>mathKey(key)
   el('pad').append(button)
  }
  newQuestion()
 }
 updateBook()
 syncQuestMusic()
}
function example(k){
 const step=currentStep()
 const q=step?stepProblem(step):generate(k)
 el('mathGame').querySelector('h2').textContent=formula(q)+' = '+q.answer
 el('mathGame').querySelector('.lesson').innerHTML=hints(q,3)
}
function updateBook(){
 el('book').innerHTML='<p>'+gear.map((g,i)=>i<=treasure()?'✦ '+g:'🔒').join('　')+'</p><div class="bestiary">'+beasts.map((b,j)=>quest.book.includes(j)?'<div>'+sprite(j)+b+'</div>':'<div>？</div>').join('')+'</div>'
}
function drawBattle(){
 const bossRound=quest.total%30>=20
 const region=world>=7?question.k:world
 if(!quest.encounter||quest.encounter.number!==Math.floor(quest.total/10)||quest.encounter.world!==world){
  quest.encounter={number:Math.floor(quest.total/10),world,region}
 }
 const arena=quest.encounter.region
 enemy=bossRound?8:arena
 const [name,icon,shade,sky]=worlds[bossRound?7:arena]
 el('field').style.setProperty('--shade',shade)
 el('field').style.setProperty('--sky',sky)
 el('field').innerHTML=`<div class="questInfo"><b>${icon} ${bossRound?'BOSS':name}</b><b>⚔️ ${mission.math} / ${mission.mathGoal}</b><b>🔥 ${quest.combo}</b></div>
 <div id="arena"><div id="hero">${sprite(-1)}<b>${gear[treasure()]}</b></div>
 <div id="foe">${sprite(enemy)}<b>${beasts[enemy]}</b><progress id="hp" value="${10-quest.total%10}" max="10"></progress></div><div id="impact"></div></div>`
 renderDigits()
 el('explain').replaceChildren()
}
function endMath(){
 const dialog=el('mathEnd')
 dialog.querySelector('h2').textContent=stamped(mission)?tr('🏆 ふたつとも クリア！','🏆 两项任务都完成了！'):tr('⚔️ さんすう クリア！','⚔️ 算术完成！')
 dialog.querySelector('p').textContent='⚔️ '+mission.math+' / '+mission.mathGoal+'　🏎️ '+mission.good+' / '+mission.goal
 const target=stamped(mission)?'home':'race'
 el('leaveMath').textContent=target==='home'?tr('きょうは おしまい','今天就到这里'):tr('タイピングへ','去打字')
 el('leaveMath').onclick=()=>{dialog.close();navigate(target)}
 el('mathHome').hidden=target==='home'
 el('mathHome').textContent=el('homeBtn').textContent
 el('mathHome').onclick=()=>navigate('home')
 dialog.showModal()
 syncQuestMusic()
}
function unitsFirst(){
 return question.op==='+'||question.op==='−'
}
function renderDigits(){
 const {a,b,op,answer}=question
 const problem=el('problem')
 if(!unitsFirst()){
  problem.innerHTML=formula(question)+' = <output id="answer">'+(input||'?')+'</output>'
  el('feedback').textContent=tr('ひだりから いれて OK！','从左往右输入后按 OK！')
  return
 }
 const length=String(answer).length
 const width=Math.max(String(a).length,String(b).length,length)
 const next=width-1-input.length
 function row(value,sign='',result=false){
  const digits=[...String(value).padStart(width)].map((digit,j)=>{
   const active=input.length<length&&j===next
   const slot=result&&j>=width-length
   return '<b class="'+(active?'focusDigit ':'')+(slot?'slot':'')+'">'+digit+'</b>'
  }).join('')
  return '<div '+(result?'id="answer" ':'')+'class="arithRow'+(result?' sumResult':'')+'"><b>'+sign+'</b>'+digits+'</div>'
 }
 problem.innerHTML='<div class="columnSum">'+row(a)+row(b,op)+row(input,'',true)+'</div>'
 const place=['一','十','百','千'][input.length]
 el('feedback').textContent=input.length===length?tr('こたえを たしかめて OK！','检查答案后按 OK！'):
  tr(place+'のくらいを いれよう！', '请输入'+(input.length===0?'个':place)+'位数字！')
}
function mathKey(key){
 if(page!=='quest'||learning||busy||el('mathEnd').open)return
 if(day(new Date())!==today){checkDate();return}
 if(key!=='OK'){
  if(key==='⌫')input=unitsFirst()?input.slice(1):input.slice(0,-1)
  else if(unitsFirst()){
   if(input.length<String(question.answer).length)input=key+input
  }else input=(input+key).slice(0,4)
  renderDigits()
  return
 }
 if(!input||(unitsFirst()&&input.length<String(question.answer).length))return
 if(soundEnabled&&window.AudioContext){
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
 }
 syncQuestMusic()
 if(Number(input)!==question.answer){
  mistakes++
  quest.combo=0
  if(!quest.missed.some(q=>formula(q)===formula(question)))quest.missed.push({...question,day:today})
  save()
  input=''
  renderDigits()
  el('field').querySelector('.questInfo b:last-child').textContent='🔥 0'
  el('feedback').textContent=mistakes===1?tr('もういちど かんがえよう！','再想一想！'):mistakes===2?tr('ヒントを みてね','看看提示'):tr('いっしょに かくにんしよう','一起看看解法')
  if(mistakes>1)el('explain').innerHTML=hints(question,Math.min(3,mistakes))
  effect(320,160,.14)
  return
 }
 busy=true
 const before=treasure()
 recordAnswer()
 const special=quest.combo>0&&quest.combo%5===0
 const defeated=quest.total%10===0
 el('hp').value=defeated?0:10-quest.total%10
 el('arena').classList.add('strike')
 el('impact').textContent=special?'⚡⚡⚡':quest.combo>1?'💥':'⚔️'
 if(special)el('arena').classList.add('super')
 el('feedback').textContent=(special?tr('⚡ ひっさつ！','⚡ 必杀！'):quest.combo>1?tr('💥 クリティカル！','💥 暴击！'):tr('⭕ せいかい！','⭕ 正确！'))+
 (defeated?beasts[enemy]+tr('を たおした！',' 已击败！'):'')+(before!==treasure()?' 🎁 '+gear[treasure()]:'')
 el('field').querySelector('.questInfo b:nth-child(2)').textContent='⚔️ '+mission.math+' / '+mission.mathGoal
 el('field').querySelector('.questInfo b:last-child').textContent='🔥 '+quest.combo
 effect(special?300:540,defeated?1650:950,defeated ? .6 : .24)
 updateBook()
 qTimer=setTimeout(()=>{if(mission.math===mission.mathGoal)endMath();else newQuestion()},defeated?1800:special?1000:680)
}
document.addEventListener('keydown',e=>{
 if(page!=='quest'||learning||e.repeat||e.ctrlKey||e.metaKey||e.altKey||el('mathEnd').open||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
 const key=e.key==='Enter'?'OK':e.key==='Backspace'?'⌫':e.key
 if(/^\d$/.test(key)||key==='OK'||key==='⌫'){e.preventDefault();mathKey(key)}
})
document.addEventListener('visibilitychange',()=>{
 if(page!=='quest')return
 if(document.hidden)hiddenAt=performance.now()
 else if(hiddenAt){questionTime+=performance.now()-hiddenAt;hiddenAt=0}
 syncQuestMusic()
})
function parentForm(){
 const selectRule=(id,label)=>`<label>${label}<select id="${id}">${['any','yes','no'].map((v,i)=>'<option value="'+v+'" '+(pref[id]===v?'selected':'')+'>'+[tr('両方','两种'),tr('ありのみ','仅有'),tr('なしのみ','仅无')][i]+'</option>').join('')}</select></label>`
 el('settings').innerHTML=`<form id="practice">
 <div class="parentCard"><h3>${tr('毎日の目標','每日目标')}</h3>
 <label>${tr('タイピング（文字）','打字（字母）')}<input id="typeGoal" type="number" min="0" max="2000" required value="${pref.typing}"></label>
 <label>${tr('算数（問）','算术（题）')}<input id="mathGoal" type="number" min="1" max="200" required value="${pref.math}"></label>
 <p><small>${tr('文字数は0で自動（150〜250文字）。今日の達成済み目標は翌日から変更されます。','字母数填0自动调整（150至250）。已完成的目标从明天起变更。')}</small></p>
 </div><div class="parentCard"><h3>${tr('算数の出題範囲と比率','算术范围及比例')}</h3>
 <small>${tr('チェックで解放。数字の比率でミックスに出題します。','勾选即可解锁。混合练习按数字比例出题。')}</small>
 ${pref.weights.map((v,k)=>`<div class="weight"><label><input type="checkbox" id="use${k}" ${v?'checked':''}>${worlds[k][1]} ${topicsMath[k]}</label><input type="number" aria-label="${topicsMath[k]}" id="weight${k}" min="1" max="100" required value="${v||10}" ${v?'':'disabled'}></div>`).join('')}
 </div><div class="parentCard"><h3>${tr('計算の条件','计算条件')}</h3>
 ${selectRule('plus',tr('繰り上がり','进位'))}${selectRule('minus',tr('繰り下がり','退位'))}
 <label>${tr('九九・割り算（何の段まで）','乘除法（最大乘数或除数）')}<input type="number" min="1" max="9" id="table" required value="${pref.table}"></label>
 </div><p><button>${tr('学習設定を保存','保存学习设置')}</button></p><div id="settingsMessage" role="status"></div></form>`
 el('mathScores').innerHTML=`<h3>${tr('算数','算术')}</h3><table><thead><tr><th>${tr('分類','类型')}</th><th>${tr('問題数','题数')}</th><th>${tr('初回正解率','首次答对率')}</th><th>${tr('平均時間','平均时间')}</th></tr></thead><tbody id="mathHistory"></tbody></table>`
 for(const [key,r] of Object.entries(quest.records)){
  const [k,op,flag]=key.split(':')
  const row=el('mathHistory').insertRow()
  const kind=topicsMath[k]+(k==='0'?' '+op:'')+(Number(flag)?(op==='+'?tr('・繰り上がり','·进位'):tr('・繰り下がり','·退位')):'')
  for(const v of [kind,r.n,Math.round(r.first/r.n*100)+'%',(r.ms/r.n/1000).toFixed(1)+tr('秒','秒')])row.insertCell().textContent=v
 }
 if(!Object.keys(quest.records).length){
  const empty=el('mathHistory').insertRow().insertCell()
  empty.colSpan=4;empty.textContent=tr('まだ記録がありません','暂无记录')
 }
 pref.weights.forEach((v,k)=>el('use'+k).onchange=()=>el('weight'+k).disabled=!el('use'+k).checked)
 el('practice').onsubmit=e=>{
  e.preventDefault()
  const weights=pref.weights.map((v,k)=>el('use'+k).checked?Number(el('weight'+k).value):0)
  if(!weights.some(Boolean)){el('settingsMessage').textContent=tr('1種類以上選択してください。','请至少选择一项。');return}
  if((!pref.weights[5]&&weights[5]||!pref.weights[6]&&weights[6])&&!confirm(tr('保護者の方へ：選択した掛け算・割り算を解放しますか？','请家长确认：解锁选中的乘法或除法吗？')))return
  if(weights.some((w,i)=>w!==pref.weights[i]))mission.distribution=Array(7).fill(0)
  Object.assign(pref,{weights,plus:el('plus').value,minus:el('minus').value,table:+el('table').value,typing:+el('typeGoal').value,math:+el('mathGoal').value})
  if(mission.math<mission.mathGoal)mission.mathGoal=pref.math
  if(mission.good<mission.goal)mission.goal=pref.typing||Math.min(250,150+10*Math.floor(completedDays()/5))
  save();renderMission();renderHome();report();renderCards(true)
  el('settingsMessage').textContent=tr('保存しました。','已保存。')
 }
}
