(() => {
const defs={'./activities':function(require,module){
'use strict'
const T=require('./treasure')
const S=require('./sea')
const {vocabulary}=require('./words')
const {clamp,ink,white,TAU}=require('./paint')
const {sin,cos}=Math
// Optical centers and sprite bounds on the 1254px master. No opaque tile behind the art.
const atlas=[
  [42,64,258,243],[341,49,254,265],[644,75,267,220],[946,42,282,274],
  [31,339,263,276],[339,344,247,259],[636,360,279,236],[921,365,318,228],
  [61,646,204,267],[314,632,293,280],[634,637,278,278],[980,619,205,296],
  [19,933,282,295],[330,932,275,292],[633,931,280,294],[944,927,293,303]
]
function positions(count){
  const cols=count===4||count===2?2:count===8?4:3
  const rows=Math.ceil(count/cols), dx=cols===4?80:cols===3?103:132,dy=rows===3?87:116
  const size=Math.min(dx-10,dy-10,96)
  return Array.from({length:count},(_,i)=>{
    const row=Math.floor(i/cols),n=Math.min(cols,count-row*cols)
    return {x:195+(i%cols-(n-1)/2)*dx,offset:(row-(rows-1)/2)*dy,size}
  })
}
module.exports={
  jewel(id,x,y,size,angle=0){
    if(id>=16){this.image(S.friends[id-16][0],x,y,size,angle);return}
    const im=this.images.treasures
    if(!im||size<=0||!atlas[id])return
    const [sx,sy,w,h]=atlas[id],c=this.c,k=im.width/1254,f=size/Math.max(w,h)
    c.save();c.translate(x,y);if(angle)c.rotate(angle)
    c.drawImage(im,sx*k,sy*k,w*k,h*k,-w*f/2,-h*f/2,w*f,h*f);c.restore()
  },
  // The fan stays behind the prize, leaving its silhouette and text clear.
  rays(x,y,r){
    const c=this.c,t=this.time
    c.save();c.translate(x,y);c.rotate(t*.29)
    const light=c.createRadialGradient(0,0,0,0,0,r)
    light.addColorStop(0,'rgba(255,255,252,.92)')
    light.addColorStop(.58,'rgba(255,249,163,.24)')
    light.addColorStop(1,'rgba(255,251,194,0)')
    for(let i=0;i<14;i++){
      c.rotate(TAU/14);c.beginPath();c.moveTo(0,0);c.lineTo(r,-r*.091);c.lineTo(r,r*.091);c.closePath();this.fill(light)
    }
    c.restore()
    this.glow(x,y,r*.65)
    for(let i=0;i<9;i++){
      const a=i/9*TAU+t*.34,b=r*(.38+.12*sin(i*13+t*2))
      this.shine(x+cos(a)*b,y+sin(a)*b,5+3*sin(i+t*4),i%2?'#fff497':white)
    }
  },
  giftView(){
    const {run:r,h,time:t,profile:p}=this,y=h*.49
    const chosen=r.opened>=0,age=this.age-this.rewardTime
    if(!chosen){
      this.title('惊喜礼盒',195,y-218,34)
      this.hero(128,y-108+sin(t*2)*5,201,-.05)
      this.image('shark',292,y-105+sin(t*2+2)*6,132)
      this.panel(195,y+52,357,203)
      this.caption('点开一个礼盒',187,y-9,22,234)
      this.readButton(328,y-9,['gift'],38)
      for(let i=0;i<3;i++){
        const x=195+(i-1)*111,phase=t*3-i*1.9
        const yy=y+78+sin(phase)*6
        this.glow(x,yy,62,i===0?'255,176,211':i===1?'137,254,251':'215,171,255')
        this.jewel(i+12,x,yy,101,.06*sin(phase))
        this.shine(x+27,yy-27,6+4*sin(phase))
        this.hit('gift'+i,['粉色礼盒','蓝色礼盒','紫色礼盒'][i],x,y+77,110,120,()=>this.unbox(i))
      }
      this.pill('下一关，宝贝会飞过来！',195,y+207,264,47,18)
      return
    }
    const u=this.data.low?1:clamp(age/.54,0,1)
    const show=1-Math.pow(1-u,3),x=195+(r.opened-1)*111*(1-show)
    const rise=y+62-137*show,prize=r.gifts[r.opened]
    this.rays(195,y-56,244*show+1)
    this.title(r.freshGift?'新宝贝！':'宝贝来啦！',195,y-219,33)
    this.jewel(15,195,y+96,135)
    this.jewel(prize,x,rise+sin(t*3)*5,55+101*show,.11*sin(t*3))
    this.shine(x+50,rise-41,12+5*sin(t*4))
    this.pill(T.treasures[prize]+'   '+p.magic.length+' / 12',195,y+199,210,52,22)
    this.title('它会帮你吸宝贝！',195,y+257,19)
  },
  eventView(){
    const {run:r,h,time:t}=this,m=r.event,ok=r.eventStar,watch=this.replayStart!==null
    const name=T.instruction(r),task=vocabulary[name]
    const y=h*.51
    const board=[r.nums,r.cards,r.tiles,r.grid,r.hunt,r.options][m]
    const heading=ok?['排好啦！','都配对啦！','全记住啦！','找到啦！','全找到啦！','接对啦！'][m]:task[0]
    this.title(heading,195,y-254,29)
    if(ok){
      this.jewel(r.bonus,195,y-196,62,.09*sin(t*4))
      this.shine(216,y-215,8)
    }else{
      this.pill('小游戏',195,y-201,104,36,16)
    }
    this.panel(195,y+11,354,356,30)
    const message=ok?'宝贝 +1':m===0?'点数字 '+r.order[r.step]:
      m===1?'配成 '+r.solved.length/2+' / '+board.length/2+' 对':
      m===2?watch?'先看，记住顺序':'照着点  '+r.step+' / '+r.melody.length:
      m===3?'哪一个不一样？':m===4?'还要找 '+(r.targets-r.step)+' 个':'点下面的图案'
    this.caption(message,m===4&&!ok?137:ok?195:182,y-130,20,m===4?145:219,'#146489')
    if(m===4&&!ok)this.jewel(r.sample,243,y-129,46)
    if(!ok)this.readButton(331,y-130,[name],39)
    if(m===5)r.pattern.forEach((id,j)=>{
      const x=195+(j-2.5)*52
      if(j===5&&!ok){
        this.box(x,y-46,44,51,15,'#fff1af','#efba51',2)
        this.text('?',x,y-46,30,'#ad5a18')
      }else this.jewel(id,x,y-46,49)
    })
    const layout=positions(board.length)
    board.forEach((val,i)=>{
      const {x,offset,size}=layout[i],yy=y+(m===5?85:36)+offset
      const fl=this.flash, active=fl&&fl.index===i&&this.age-fl.at<.51
      const solved=r.solved.includes(i)
      const shown=m!==1||r.flips.includes(i)||solved
      const wrong=active&&fl.res==='again'
      const bright=solved||m===2&&active||m===1&&shown
      const color=wrong?'rose':bright?'gold':m===1?'sea':'blue'
      const y1=yy+(active&&!this.data.low?-5*sin((this.age-fl.at)*6):0)
      if(bright)this.glow(x,y1,size*.77)
      const radius=m===0||m===2?size/2:19
      this.plaque(x,y1,size,size,color,radius,3)
      if(m===0){
        if(solved)this.icon('check',x,y1,size*.24,'#ab5417')
        else this.text(val,x,y1,32)
      }else if(!shown)this.image('shell',x,y1,size*.75,-.06)
      else {
        const flip=m===1&&active&&!this.data.low?clamp((this.age-fl.at)*9,.24,1):1
        const zoom=m===2&&active?1.13:1
        this.jewel(val,x,y1,size*.75*zoom*flip)
        if(bright){
          this.shine(x+size*.29,y1-size*.29,7+2*sin(t*5))
          if(solved){this.dot(x+size*.36,y1+size*.36,10,'#05885f',white,1.6);this.icon('check',x+size*.36,y1+size*.36,6)}
        }
      }
      if(!ok&&!watch&&!solved)this.hit('event'+i,m===0?'数字 '+val:m===1?'贝壳 '+(i+1):'图案 '+(i+1),x,yy,size+4,size+4,()=>this.eventTap(i))
    })
    if(!ok){
      if(m===2&&!watch)this.button('replay','再看一遍',119,y+248,145,50,()=>this.replay(),'gold',18)
      this.button('sail','跳过',m===2&&!watch?276:195,y+248,128,49,()=>this.enter('swim'),'blue',17,'next')
    }
  },
  openCollection(back){
    this.collectionBack=back
    this.go('collection')
    this.locked=-1
    this.tell([this.profile.magic.length?'shelf':'unlock'])
  },
  collectionView(){
    const {profile:p,h,time:t}=this,y=(h-710)/2
    const ready=p.magic.length>0,locked=this.locked>=0&&this.clock<this.lockedUntil
    this.header('我的宝贝',()=>this.go(this.collectionBack))
    const count=p.stash[this.locked]
    const hint=locked?(count?'捡到 '+count+' 件，还没点亮':'还没点亮'):
      ready?'点亮了 '+p.magic.length+' 种，共 12 种':'过了第 4 关，开礼盒'
    this.pill(hint,195,y+99,276,43,17)
    this.readButton(this.r-36,37,[locked||!ready?'unlock':'shelf'],42)
    for(let i=0;i<12;i++){
      const x=195+(i%3-1)*116,cy=y+198+Math.floor(i/3)*123
      const found=p.magic.includes(i),wear=p.charm===i
      this.plaque(x,cy,104,111,found?'gold':locked&&this.locked===i?'rose':'blue',21,3)
      if(found)this.glow(x,cy-17,43)
      this.fade(found||p.stash[i]?1:.34,()=>this.jewel(i,x,cy-11,61,wear?.08*sin(t*3):0))
      if(found)this.shine(x-26,cy-32,7+sin(t*3+i)*3)
      if(found){
        this.dot(x+34,cy-37,13,'#02836f',white,1.8)
        this.icon('play',x+35,cy-37,7)
      }else{
        this.dot(x+34,cy-38,5,null,'#678fa9',2.5)
        this.box(x+34,cy-33,15,12,4,'#678fa9')
        this.dot(x+34,cy-33,1.8,white)
      }
      if(p.stash[i]){
        this.box(x-26,cy-40,41,18,9,'#127ab1')
        this.text('×'+p.stash[i],x-26,cy-40,13,white,37)
      }
      this.caption(T.treasures[i],x,cy+33,16,96,ink)
      this.hit('pick'+i,found?'带'+T.treasures[i]+'去游泳':T.treasures[i]+'还没点亮',x,cy,107,114,()=>{
        if(!found){
          this.locked=i;this.lockedUntil=this.clock+4.8
          this.note('pop');this.tell(['unlock']);return
        }
        p.charm=i;this.dive(S.nextRoute(p))
      })
    }
    if(ready)this.pill(locked?'过了第 4 关，开礼盒':'点金色卡片，去游泳',195,y+663,305,48,18)
    else this.button('goPlay',p.run?'接着闯关':'去闯关',195,y+663,220,52,()=>{
      if(p.run)this.continueRun();else this.go('map')
    },'gold',20,'play')
  }
}

},
'./adventure':function(require,module){
'use strict'
const {Paint,clamp,TAU}=require('./paint')
const S=require('./sea')
const {autoPrompt,narration}=require('./words')
const T=require('./treasure')
const activities=require('./activities')
const {help}=require('./math')
const screens=require('./screens')
const play=require('./play')
class Adventure extends Paint {
  constructor(context,images,env) {
    super(context,images)
    this.env=env
    this.data=S.readSave(env.read())
    this.clock=0;this.age=0;this.page='home';this.back='home'
    this.paused=false;this.hidden=false;this.audioUnlocked=false
    this.fly=[];this.fx=[];this.anim=0;this.last=0;this.message='';this.lastSave=0
    this.reading=false
    this.keys={}
    this.guide=0;this.bob=.5;this.aim=.5;this.speed=0
  }
  get profile(){return this.data.profiles[this.data.grade]}
  get run(){return this.profile.run}
  get swimming(){return this.page==='game'&&(this.approach||this.run.mode==='swim')}
  get time(){return this.data.low?0:this.clock}
  get sceneId(){
    if(this.page==='end'||this.page==='parade')return this.page==='parade'?'palace':S.routes[this.result.route].bg
    return this.page==='game'?S.routes[this.run.route].bg:'reef'
  }
  save(){
    if(!this.env.save(this.data))this.unsaved=true
    this.lastSave=this.clock
  }
  music(){
    this.env.music(this.audioUnlocked && this.data.sound && !this.hidden && !this.paused)
  }
  note(id){
    if(this.data.sound && !this.hidden && !this.paused)this.env.note(id)
  }
  sound(){
    if(this.reading)this.silence()
    this.data.sound=!this.data.sound; this.music();this.note('pop');this.save()
  }
  notify(msg){this.message=msg;this.until=this.clock+1.8}
  tell(ids,role='read'){
    if(this.audioUnlocked&&this.data.sound&&this.data.autoRead&&!this.paused&&!this.hidden)this.say(ids,role,true)
  }
  letterAudio(){
    const r=this.run
    return ['begin'+r.id]
  }
  coach(){
    const q=this.run.qs[this.run.i]
    return narration(q,help(q))
  }
  explain(timed=false){
    this.guide=1;this.explainAt=this.clock
    this.tell(timed?['time',...this.coach()]:this.coach(),'explain')
  }
  describe(){
    const r=this.run
    if(r.mode==='letter')this.tell(this.letterAudio())
    if(r.mode==='swim'&&!r.i){
      if(r.diveLetter)this.tell(this.letterAudio())
      else if(!this.profile.stamps.length)this.tell(['swim2d'])
    }
    if(r.mode==='question'){
      if(r.assist)this.explain()
      else {
        const ids=autoPrompt(r.qs[r.i])
        if(ids.length)this.tell(ids)
      }
    }
    if(r.mode==='event'&&!r.eventStar)this.tell([T.instruction(r)])
    if(r.mode==='gift'&&r.opened<0)this.tell(['gift'])
  }
  say(ids,role='read',automatic=false){
    const wasSame=this.reading&&this.speechRole===role
    if(this.reading)this.silence()
    if(wasSame&&!automatic)return
    this.speechRole=role
    this.reading=true
    this.env.speak(ids,ok=>{
      this.reading=false
      this.last=0
      if(!ok)this.notify('还没听清？再点一次喇叭')
    },id=>{
      if(role==='explain'&&id!=='time')this.explainAt=this.clock
    })
  }
  silence(){
    this.reading=false;this.last=0
    this.env.stopSpeech()
  }
  readButton(x,y,ids,size=43){
    const active=this.reading&&this.speechRole==='read'
    this.round('read',active?'停止朗读':'听一听',active?'pause':'sound',x,y,()=>this.say(ids),size)
  }
  go(page) {
    this.silence()
    this.fly=[];this.keys={};this.page=page;this.age=0;this.fx=[];this.message='';this.paused=false
    this.last=0;this.mismatch=0;this.replayStart=null;this.flash=null; this.guide=0;this.approach=false
    this.music()
    if(page==='map')this.tell(['journey'])
  }
  pause(){
    if(this.paused)return
    this.silence();this.keys={};this.paused=true;this.save();this.music()
  }
  resume(){
    this.paused=false;this.last=0;this.music()
  }
  visibility(visible) {
    this.hidden=!visible;this.last=0
    if(!visible){
      this.silence()
      if(this.page==='game' || this.page==='parade')this.pause()
      else this.save()
    }
    this.music()
  }
  home(){
    this.go('home'); this.save()
  }
  openSettings(back){
    this.back=back;this.go('settings')
  }
  start(route){
    if(this.run) return
    this.fly=[]
    S.startRun(this.data,route);this.go('game');this.save();this.describe()
  }
  // A shortcut is a real dive. Fold the letter into the first leg so a
  // child sees the chosen companion immediately without losing the story.
  dive(route){
    const p=this.profile
    if(!p.run)S.startRun(this.data,route)
    const r=p.run
    if(r.mode==='letter'){
      r.diveLetter=true
      r.legs[0].seconds=Math.max(7.2,r.legs[0].seconds)
      this.go('game');this.enter('swim')
    }else if(r.mode==='swim'){
      this.continueRun();this.save()
    }else{
      // Swim back to the interrupted task. Never replace a question, replay
      // a prize, or consume its timer while the player is still swimming.
      this.go('game');this.approach=true
      this.bob=this.aim=.5;this.speed=0;this.combo=0
      this.save()
    }
    this.note('chime3')
    this.burst(195,this.h*.5,12)
  }
  enter(mode){
    this.silence()
    const r=this.run
    this.age=0; this.last=0;this.flash=null;this.message=''; this.mismatch=0
    this.replayStart=null;this.guide=0;this.missAt=-2
    this.fly=[];this.combo=0;this.keys={};this.rewardTime=0
    r.mode=mode
    if(mode==='swim'){this.speed=0;this.bob=this.aim=.5}
    if(mode==='question'){S.enterMath(r);this.note('pop')}
    if(mode==='event' && r.event===2)this.replay()
    this.save();this.describe()
  }
  continueRun(){
    this.go('game')
    const r=this.run
    this.combo=0;this.rewardTime=0
    if(r.mode==='event'){
      if(r.flips.length===2)r.flips=[]
      if(r.event===2&&!r.eventStar)this.replay()
    }
    if(r.mode==='question'&&r.assist)this.guide=1
    this.bob=this.aim=.5;this.speed=0;this.missAt=-2
    this.describe()
  }
  reveal(){
    this.silence();this.run.assist=true;this.run.chosen=[];this.explain();this.save()
  }
  answer(v){
    const r=this.run, q=r.qs[r.i]
    if(r.mode!=='question')return
    if(q.kind==='pair') {
      const i=r.chosen.indexOf(v)
      if(i!==-1)r.chosen.splice(i,1)
      else r.chosen.push(v)
      this.note('pop')
      if(r.chosen.length<2){this.save();return}
      v=r.chosen.slice()
    }
    this.silence()
    if(S.answer(r,v)) {
      this.age=0;this.note('right');this.burst(195,this.h*.48,25)
      if(r.assist)this.tell(['againGame'],'praise')
    } else {
      this.note('again');this.missAt=this.clock
      if(r.assist)this.explain();else this.tell(['try'],'retry')
    }
    this.save()
  }
  next(){
    if(!this.run||this.run.mode!=='right')return
    this.result=S.advance(this.data)
    if(this.result){
      this.go('end')
      this.note('win');this.burst(195,this.h*.32,40);this.save();this.tell(this.endAudio())
    } else this.enter(this.run.mode)
  }
  replay(){
    this.run.step=0;this.replayStart=this.age+.52;this.bell=-1
  }
  eventTap(index){
    if(this.replayStart!==null||this.mismatch)return
    const r=this.run,res=S.touchEvent(r,index)
    if(!res)return
    if(this.reading)this.silence()
    this.flash={index,at:this.age,res}
    this.message=''
    if(res==='again'){
      this.note('again')
      if(r.event===2)this.replay()
      else this.notify(r.event===0?'点数字 '+r.order[r.step]:'再试试')
    }else if(res==='reset'){
      this.mismatch=this.age+.86;this.note('pop')
    }else if(res==='star'){
      T.collect(this.profile,{id:100,type:r.bonus})
      this.rewardTime=this.age;this.note('sparkle');this.burst(195,this.h*.45,26)
    }else this.note(r.event===2?'note'+index:res==='hit'?'chime1':'pop')
    this.save()
  }
  unbox(i){
    if(!T.openGift(this.profile,i))return
    this.silence();this.rewardTime=this.age;this.note('unbox')
    this.burst(195,this.h*.45,36)
    this.tell(['boost'],'prize');this.save()
  }
  pickup(item){
    if(!T.collect(this.profile,item))return
    this.combo=(this.combo||0)+1
    this.note('chime'+Math.min(4,this.combo-1))
    this.burst(item.x,item.y,10)
    if(!this.data.low)this.fly.push({x:item.x,y:item.y,type:item.type,born:this.clock})
    this.save()
  }
  burst(x,y,count) {
    if(this.data.low)return
    for(let j=0;j<count;j++) {
      const angle=j/count*TAU, s=35+Math.random()*155
      this.fx.push({x,y,u:Math.cos(angle)*s,v:Math.sin(angle)*s-72,born:this.clock,col:j%4})
    }
  }
  scatter(){
    if(!this.fx.length)return
    this.fx=this.fx.filter(p=>this.clock-p.born<1.25)
    this.fx.forEach(p=>{
      const t=this.clock-p.born
      this.shine(p.x+t*p.u,p.y+t*p.v+110*t*t,8*(1-t/1.26),['#ffce46','#fff','#9affdf','#ffaadb'][p.col])
    })
  }
  steer(x,y){
    if(this.swimming&&!this.paused){
      this.aim=clamp(y/this.h,.2,.78)
    }
  }
  act(fn) {
    if(!this.audioUnlocked) {this.audioUnlocked=true;this.music()}
    fn()
    this.draw()
  }
  touch(x,y) {
    for(let i=this.targets.length-1;i>=0;i--){
      const b=this.targets[i]
      if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){this.act(b.run);return true}
    }
    if(this.swimming&&!this.paused){
      const hits=this.stars().filter(a=>!this.run.caught.includes(a.id)&&Math.hypot(a.x-x,a.y-y)<42)
      if(hits.length){this.pickup(hits[0]);this.aim=hits[0].y/this.h;return true}
    }
    this.steer(x,y);return false
  }
  get swimTime(){return this.approach?3.8:this.run.legs[this.run.i].seconds}
  stars(){
    if(this.approach)return []
    const r=this.run,span=Math.min(this.w,900),hand=195-span*.063
    const items=r.legs[r.i].items
    const progress=this.age/this.swimTime
    return items.map((item,j)=>{
      const when=.24+j*.56/(items.length-1)
      const offset=when-progress
      const pull=r.opened>=0?clamp(1-offset/.22,0,1):0
      const x=hand+span*1.02*offset
      const anchor=item.y*this.h+(this.data.low?0:Math.sin(this.clock*2.4+j*3)*9)
      return {...item,x,y:anchor+(this.bob*this.h-anchor)*pull*pull}
    })
  }
  tick(now) {
    const ms=this.last?Math.max(0,now-this.last):0;this.last=now
    if(this.paused||this.hidden)return
    const dt=Math.min(.12,ms/1000)
    this.age+=dt;this.clock+=dt
    if(this.page==='parade'&&this.age>11){this.go(this.paradeBack);return}
    if(this.page!=='game')return
    const r=this.run
    if(!this.approach&&this.reading&&(r.mode==='question'||(r.mode==='event'&&r.event===2))){this.age-=dt;return}
    if(this.swimming) {
      const k=this.keys
      this.aim=clamp(this.aim+((k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0))*dt*.76,.18,.81)
      const old=this.bob
      this.bob+=(this.aim-this.bob)*(1-Math.exp(-dt*9))
      this.speed=dt?(this.bob-old)/dt:0
      const hx=195-Math.min(this.w,900)*.063
      for(const star of this.stars()){
        if(Math.abs(star.x-hx)<38&&Math.abs(star.y-this.bob*this.h)<60)this.pickup(star)
      }
      if(this.age>=this.swimTime){
        if(this.approach)this.continueRun()
        else this.enter('question')
      }
    } else if(r.mode==='question'){
      if(S.tick(r,ms)){r.chosen=[];this.explain(true);this.note('pop');this.save()}
      if(!r.assist && this.clock-this.lastSave>=1)this.save()
    } else if(r.mode==='right' && this.age>=1.22){
      this.next()
    } else if(r.mode==='gift'&&r.opened>=0&&this.age-this.rewardTime>=2.6){
      this.enter('swim')
    } else if(r.mode==='event'){
      if(r.eventStar){if(this.age-this.rewardTime>=1.55)this.enter('swim');return}
      if(this.mismatch&&this.age>=this.mismatch){r.flips=[];this.mismatch=0}
      if(this.replayStart!==null) {
        const n=Math.floor((this.age-this.replayStart)/.82)
        if(n>=r.melody.length){this.replayStart=null;this.flash=null}
        else if(n>=0 && n!==this.bell){
          this.bell=n;this.flash={index:r.melody[n],at:this.age};this.note('note'+r.melody[n])
        }
      }
    }
  }
  hero(x,y,width,angle=0){
    this.image('hero',x,y,width,angle)
    const pulse=Math.sin(this.time*2.7)
    this.shine(x+width*.26,y-width*.223,width*.021*(1+pulse*.52))
    this.shine(x-width*.164,y+width*.178,width*.016*(1-pulse*.72),'#c4fbff')
    if(!this.data.low){
      for(let i=0;i<5;i++){
        const a=this.time*.56+i/5,u=a-Math.floor(a)
        this.fade(.84*Math.sin(Math.PI*u),()=>this.shine(x-width*(.06+.36*u),y+width*(.18-.17*u+.05*Math.sin(i+this.time*1.6)),width*.012))
      }
    }
  }
  draw(){
    this.begin()
    this.scene(this.sceneId,this.time,['settings','map','album'].includes(this.page),this.data.low)
    if(this.page==='game')this.gameView()
    else this[this.page+'View']()
    this.scatter()
    if(this.unsaved)this.pill('存档不可用，进度仅本次有效',195,this.h-18,246,29,14)
    if(this.message&&this.clock<this.until)this.pill(this.message,195,this.h*.13,266,42,17)
    if(this.paused) this.pauseView()
  }
}
Object.assign(Adventure.prototype,screens,play,activities)
module.exports={Adventure}

},
'./boot':function(require,module){
'use strict'
const {Adventure}=require('./adventure')
const {STORE}=require('./sea')
const files={}
;['treasures','hero','shark','logo','star','fish','jelly','shell','whale','turtle','octopus','horse'].forEach(n=>{files[n]=n+'.png'})
;['reef','lagoon','palace','reefWide','lagoonWide','palaceWide'].forEach(n=>{files[n]=n+'.jpg'})
function boot(host) {
  const canvas=host.canvas,c=canvas.getContext('2d')
  const images={},sounds={}
  let app,view,raf,muted=false,hidden=false,playing=false,loaded=0
  const names=Object.keys(files)
  const deferred=new Set()
  let total=names.length
  let loadFailed=false
  function sound(name) {
    if(!sounds[name]){
      const a=host.audio('assets/'+name+'.mp3')
      a.loop=name==='tide';a.volume=a.loop?.39:.68
      sounds[name]=a
    }
    return sounds[name]
  }
  function start(a){
    const p=a.play()
    if(p&&p.catch)p.catch(()=>{if(a===sounds.tide)playing=false})
  }
  let speaking=null,serial=0,pendingTimer=0
  const packages={}
  function prepare(name,ok,fail){
    if(!host.prepareVoice||packages[name]===true){ok();return}
    if(packages[name]){packages[name].push({ok,fail});return}
    const waiting=packages[name]=[{ok,fail}]
    const cancel=setTimeout(()=>done(false),8800)
    const done=ready=>{
      if(packages[name]!==waiting)return
      clearTimeout(cancel)
      packages[name]=ready
      waiting.forEach(fn=>ready?fn.ok():fn.fail())
    }
    try{host.prepareVoice(name,()=>done(true),()=>done(false))}catch(e){done(false)}
  }
  function stopSpeech(){
    serial++;clearTimeout(pendingTimer)
    if(speaking){
      if(speaking.destroy)speaking.destroy()
      else speaking.pause()
    }
    speaking=null
    if(sounds.tide)sounds.tide.volume=.39
  }
  function speak(ids,finish,onClip){
    stopSpeech()
    const token=serial
    let i=0
    const end=ok=>{if(token===serial){stopSpeech();finish(ok)}}
    const next=()=>{
      if(token!==serial)return
      if(i>=ids.length){end(true);return}
      clearTimeout(pendingTimer)
      pendingTimer=setTimeout(()=>end(false),16500)
      try{
        const id=ids[i++]
        const a=host.audio((id.includes('/')?id:'voice/'+id)+'.mp3')
        speaking=a;a.volume=.98
        if(onClip)onClip(id)
        const advance=()=>{
          if(token!==serial)return
          if(a.destroy)a.destroy()
          speaking=null;next()
        }
        if(a.onEnded){a.onEnded(advance);a.onError(()=>end(false))}
        else{a.onended=advance;a.onerror=()=>end(false)}
        const p=a.play()
        if(p&&p.catch)p.catch(()=>end(false))
      }catch(e){end(false)}
    }
    if(sounds.tide)sounds.tide.volume=.075
    const packs=Array.from(new Set(ids.map(id=>id.includes('/')?id.split('/')[0]:'voice')))
    let left=packs.length
    pendingTimer=setTimeout(()=>end(false),9200)
    for(const pack of packs)prepare(pack,()=>{if(!--left)next()},()=>end(false))
  }
  function stop(){
    stopSpeech()
    Object.keys(sounds).forEach(n=>sounds[n].pause());playing=false
  }
  const env={
    speak,stopSpeech,
    read(){try{return host.read(STORE)}catch(e){return null}},
    save(data){try{host.write(STORE,data);return true}catch(e){return false}},
    note(name){
      try{
        const a=sound(name)
        if(a.stop)a.stop();else a.currentTime=0
        start(a)
      }catch(e){/* a missing audio device must not block game progress */}
    },
    music(on){
      try {
        if(!on||muted||hidden)stop()
        else if(!playing){playing=true;start(sound('tide'))}
      }catch(e){playing=false}
    }
  }
  function resize(){
    view=host.size()
    const {width,height,dpr,top,bottom}=view
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
    if(app){app.resize(width,height,dpr,top,bottom,view.side);app.draw();sync()}
    else waiting()
  }
  function waiting(error=loadFailed){
    const {width:w,height:h,dpr:k}=view
    c.setTransform(k,0,0,k,0,0)
    c.fillStyle='#0d91c0';c.fillRect(0,0,w,h)
    c.textAlign='center';c.fillStyle='#fff';c.font='bold 19px sans-serif'
    c.fillText(error?'图片没加载好，请重新打开游戏':'彩虹美人鱼',w/2,h/2-26)
    c.fillStyle='#0673aa';c.fillRect(w/2-90,h/2,180,7)
    c.fillStyle='#ffdc74';c.fillRect(w/2-90,h/2,180*loaded/total,7)
  }
  function sync(){
    if(host.access)host.access(app)
  }
  function loop(){
    if(hidden)return
    const now=Date.now()
    if(!app.paused){app.tick(now);app.draw();sync()}
    raf=host.frame(loop)
  }
  function launch(){
    if(host.prepareVoice)prepare('voice',()=>{},()=>{})
    app=new Adventure(c,images,env)
    resize()
    host.touch((x,y)=>{
      const p=app.point(x,y)
      app.touch(p[0],p[1]);sync()
    },(x,y)=>{
      const p=app.point(x,y);app.steer(p[0],p[1])
    })
    host.lifecycle(on=>{
      if(on===!hidden)return
      hidden=!on;app.visibility(on)
      if(hidden){host.cancel(raf)}
      else{resize();loop()}
    },resize,on=>{muted=on;if(on)app.silence();app.music()})
    loop()
    // Fetch the other seas after play starts, with the current orientation first.
    const wide=view.width>view.height
    for(const n of [...deferred].sort((a,b)=>Number(b.endsWith('Wide')===wide)-Number(a.endsWith('Wide')===wide))){
      loadImage(n)
    }
  }
  resize()
  if(host.stagedBackgrounds){
    const reef=view.width>view.height?'reefWide':'reef'
    for(const n of names)if(files[n].endsWith('.jpg')&&n!==reef)deferred.add(n)
    total-=deferred.size
  }
  function loadImage(n,attempt=0){
    const im=host.image()
    im.onload=()=>{
      images[n]=im
      if(deferred.has(n))return
      loaded++;if(loaded===total)launch();else waiting()
    }
    im.onerror=()=>{
      if(host.retryImages&&attempt<2){
        setTimeout(()=>loadImage(n,attempt+1),400*(attempt+1))
      }else if(!deferred.has(n)){
        loadFailed=true;console.error('无法加载 '+n);waiting()
      }
    }
    im.src=host.url('assets/'+files[n])
  }
  for(const n of names)if(!deferred.has(n))loadImage(n)
}
module.exports={boot}

},
'./lesson':function(require,module){
'use strict'
const {compute}=require('./math')
// Use the original relationship even when the arithmetic hint uses its inverse.
function pearls(q,first){
  if(!['+','−'].includes(q.op)||q.next||q.kind==='seq')return null
  const minus=q.op==='−', pair=q.kind==='pair', gap=q.kind==='missing'
  const total=minus?q.a:q.a+q.b
  if(total>20)return null
  const edge=pair?(first||0):minus?q.a-q.b:q.a
  const rest=minus?'cross':pair||gap?'hole':'gold'
  return Array.from({length:total},(_,i)=>i<edge?'blue':rest)
}
function bridge(q) {
  if(!['calc','word'].includes(q.kind)||!['+','−'].includes(q.op))return null
  const a=q.a,b=q.b,n=compute(a,q.op,b)
  if(q.op==='+'&&a<10&&b<10&&n>10)return [10-a,n-10]
  if(q.op==='−'&&a>10&&n<10&&b<10)return [a-10,10-n]
  return null
}
function equation(q,first){
  if(q.kind==='pair')return (first||'?')+' + ? = '+q.ans
  if(q.kind==='word')return q.a+' '+q.op+' '+q.b+' = ?'
  return q.formula
}
module.exports={pearls,bridge,equation}

},
'./math':function(require,module){
'use strict'
// All number limits cover operands, intermediate values and final answers.
const grades = ['一年级','二年级','三年级']
const levels = ['轻松','标准','挑战']
const ranges = [
  [[10,'10 以内加减'], [20,'20 以内加减 · 含进退位'], [100,'100 以内加减与连算']],
  [[100,'100 以内加减'], [100,'100 以内加减、表内乘除'], [100,'表内乘除、余数与混合运算']],
  [[999,'三位数加减'], [999,'三位数加减、乘除与余数'], [999,'三位数、乘除与混合运算']]
]
function rand(lo,hi) { return lo+Math.floor(Math.random()*(hi-lo+1)) }
function pick(a) { return a[rand(0,a.length-1)] }
function shuffle(list) {
  const a=list.slice()
  for(let i=a.length-1;i>0;i--) {
    const j=rand(0,i), v=a[j]
    a[j]=a[i]; a[i]=v
  }
  return a
}
function getRules(g,l,focus) {
  const canTimes = g>0 && l>0
  return {g,l,cap:ranges[g][l][0],times:canTimes && focus!==1,
    onlyTimes:canTimes && focus===2, remainder:canTimes && (g===2||l===2) && focus!==1,
    chain:l===2 || g===2 && l===1, big:g===2, focus:canTimes?focus:0}
}
function compute(a,op,b) {
  switch(op) {
    case '+':return a+b
    case '−':return a-b
    case '×':return a*b
    case '÷':return Math.floor(a/b)
    case '%':return a%b
  }
  throw Error('unknown operator')
}
function key(a,op,b) {
  return (op==='+'||op==='×')?[op,Math.min(a,b),Math.max(a,b)].join(':'):[op,a,b].join(':')
}
function choices(ans,cap,op,b) {
  const wrong=[]
  function add(n) {
    if(n!==ans && n>=(op==='%'?0:1) && n<=cap && wrong.indexOf(n)<0) wrong.push(n)
  }
  const offset=cap>100?100:10
  if (op==='×') add(pick([ans-10,ans+10,ans-b,ans+b]))
  if (op==='÷') add(pick([ans-1,ans+1,ans+10,ans-10]))
  for(const d of shuffle([-offset,offset,-10,10,-1,1,-2,2,5,-5,9,-9,-b,b,11,-11])) add(ans+d)
  for(let n=op==='%'?0:1;wrong.length<3 && n<=cap;n++) add(n)
  const ds=wrong.slice(0,3)
  const all=ds.concat(ans)
  if(Math.max.apply(null,all)-Math.min.apply(null,all)===3 && wrong.length>3) {
    const far=wrong.find(x=>Math.abs(ans-x)>3)
    if(far!==undefined) ds[2]=far
  }
  return shuffle([ans].concat(ds))
}
// In the first-grade standard mode each voyage includes both crossing 10
// and borrowing from 10. Generate subtraction via a pair of positive parts.
function fact(rule,op,cross) {
  let a,b
  if(op==='+' || op==='−') {
    let x,y
    if(rule.cap===20 && cross) {
      x=rand(2,9); y=rand(11-x,9)
    } else {
      const sum=rand(rule.cap===999?202:Math.ceil(rule.cap*.4),rule.cap)
      x=rand(rule.big?101:1,sum-(rule.big?100:1)); y=sum-x
    }
    a=op==='+'?x:x+y; b=y
  } else {
    const divisor=rand(op==='%'?4:2,9)
    const m=rule.big?rand(11,Math.floor((rule.cap-(divisor-1))/divisor)):rand(2,9)
    a=op==='×'?m:m*divisor+(op==='%'?rand(1,divisor-1):0)
    b=divisor
  }
  return {a,b,op,n:compute(a,op,b)}
}
function textOf(a,op,b) {return `${a} ${op==='%'?'÷':op} ${b}`}
function word(a,op,b,obj) {
  return {
    '+':[`有 ${a} ${obj}，又找到 ${b} ${obj}。`,'现在共有多少？'],
    '−':[`有 ${a} ${obj}，送出 ${b} ${obj}。`,'还剩多少？'],
    '×':[`有 ${b} 个盒子，每盒 ${a} ${obj}。`,'一共有多少？'],
    '÷':[`把 ${a} ${obj} 平均装进 ${b} 个盒子。`,'每盒有多少？']
  }[op]
}
function make(rule,spec,obj,chosen) {
  let {op,kind,cross}=spec
  const {cap}=rule
  if(kind==='pair') {
    const target=chosen||rand(Math.max(6,Math.ceil(.45*cap)),cap)
    const x=rand(1,Math.floor((target-1)/2))
    const cards=[x,target-x]
    const pool=Array.from({length:Math.max(7,target-1)},(_,i)=>i+1)
    cards.push(...shuffle(pool.filter(v=>!cards.includes(v))).slice(0,4))
    return {kind,op:'+',a:x,b:target-x,ans:target,options:shuffle(cards),key:'pair:'+target,
      title:'点两个数，凑成',formula:String(target)}
  }
  if(kind==='seq') {
    const seq=chosen||sequence(cap)
    const step=seq[1]-seq[0]
    const ans=seq[4]
    return {kind,op:step>0?'+':'−',a:seq[3],b:Math.abs(step),seq,ans,options:choices(ans,cap,'seq',Math.abs(step)),
      key:'seq:'+seq.join(','),title:'顺着水流找规律', formula:seq.slice(0,4).join('、')+'、？'}
  }
  const {a,b,n}=chosen||fact(rule,op,cross)
  const q={a,b,op,kind,key:key(a,op,b),ans:n,title:'算一算，点亮珍珠',formula:textOf(a,op,b)+' = ?'}
  if(kind==='missing') {
    q.ans=b; q.title='问号里填几？'; q.formula=`${a} ${op} ？ = ${n}`
    q.known=n
  } else if(kind==='compare') {
    const other=Math.max(1,Math.min(cap,n+pick([-5,-2,-1,0,0,1,2,5])))
    q.title='中间放哪个符号？'; q.formula=`${textOf(a,op,b)}  ○  ${other}`
    q.other=other; q.ans=n<other?'<':n>other?'>':'='
    q.options=['<','=','>']
    return q
  } else if(kind==='word') {
    q.lines=word(a,op,b,obj);q.title='海底小故事';q.formula=''
  } else if(kind==='chain') {
    const op2 = rule.onlyTimes?'÷':n<=2?'+':n>=cap-2?'−':pick(['+','−'])
    const c=op2==='÷'?b:rand(1,Math.min(99,op2==='+'?cap-n:n-1))
    q.next={op:op2,b:c}; q.ans=compute(n,op2,c)
    q.key+='/'+op2+c
    q.title='接力算一算'; q.formula=textOf(a,op,b)+` ${op2} ${c} = ?`
  } else if(op==='%') {
    q.title='余数是几？'
    q.formula=`${a} ÷ ${b} = ${Math.floor(a/b)} … ?`
  }
  const limit=op==='%'?b-1:op==='÷' && !rule.big?9:kind==='missing'&&op==='×'?9:cap
  q.options=choices(q.ans,limit,op,b)
  return q
}
function plan(r) {
  const plus=r.onlyTimes?'×':'+', minus=r.onlyTimes?'÷':'−'
  const extra=r.times?pick(r.remainder?['×','÷','%']:['×','÷']):pick(['+','−'])
  const first=pick([plus,minus])
  const second=first===plus?minus:plus
  const other=r.times?pick(['×','÷']):pick(['+','−'])
  const mid=pick(r.onlyTimes?['compare','missing']:['pair','seq','compare'])
  const final=r.chain && !r.onlyTimes?{kind:'chain',op:r.times?'×':other}:{kind:'missing',op:other}
  const tasks=[
    {kind:'calc',op:first,cross:true},
    {kind:'word',op:second,cross:true},
    {kind:mid,op:other},
    {kind:extra==='%'?'rem':pick(['calc','word',mid==='compare'?'missing':'compare']),op:extra},
    final
  ]
  if(rand(0,1)) {tasks[0].kind='word'; tasks[1].kind='calc'}
  if (r.onlyTimes && mid==='missing') tasks[4]={kind:'compare',op:other}
  // Reserve the two constrained facts first, then vary their position.
  if(tasks[3].kind==='word')tasks[3].kind='calc'
  return tasks
}
function sequence(cap,step,base) {
  if(!step)step=rand(1,Math.min(12,Math.floor((cap-1)/4)))*pick([1,-1])
  if(!base)base=rand(1,cap-4*Math.abs(step))
  return Array.from({length:5},(_,i)=>base+(step>0?i:i-4)*step)
}
// Deal small domains without replacement. Commutative facts share one key
// across picture, blank and arithmetic formats. Keep the last occurrence.
function smallPool(rule,spec){
  const {cap}=rule,{kind,op,cross}=spec, pool=[]
  if(kind==='pair'){
    for(let n=Math.max(6,Math.ceil(.45*cap));n<=cap;n++)pool.push(['pair:'+n,n])
  }else if(kind==='seq'&&cap<=100){
    for(let d=1;d<=Math.min(12,Math.floor((cap-1)/4));d++){
      for(let b=1;b<=cap-4*d;b++)for(const step of [d,-d]){
        const seq=sequence(cap,step,b);pool.push(['seq:'+seq.join(','),seq])
      }
    }
  }else if(kind!=='chain'&&cap<=20){
    for(let x=1;x<cap;x++)for(let y=1;x+y<=cap;y++){
      if(cross&&cap===20&&(x>9||y>9||x+y<=10))continue
      if(op==='+'&&x>y)continue
      const a=op==='+'?x:x+y
      pool.push([key(a,op,y),{a,b:y,n:compute(a,op,y)}])
    }
  }else if(kind!=='chain'&&!rule.big&&['×','÷','%'].includes(op)){
    for(let b=op==='%'?4:2;b<=9;b++)for(let m=2;m<=9;m++){
      if(op==='×'&&m>b)continue
      for(let e=op==='%'?1:0;e<(op==='%'?b:1);e++){
        const a=op==='×'?m:m*b+e
        pool.push([key(a,op,b),{a,b,n:compute(a,op,b)}])
      }
    }
  }
  return pool
}
function generate(g,l,focus,recent=[],objects=['颗珍珠']) {
  const rule=getRules(g,l,focus), used=new Set()
  const age=new Map(recent.map((id,i)=>[id,i]))
  const rank=id=>age.has(id)?age.get(id):-1
  const result=plan(rule).map((spec,i)=>{
    const obj=objects[i%objects.length]
    const deck=smallPool(rule,spec)
    let q
    if(deck.length){
      let oldest=Infinity,choice
      for(const [id,candidate] of shuffle(deck)){
        if(used.has(id)||rank(id)>=oldest)continue
        choice=candidate; oldest=rank(id)
        if(oldest===-1)break
      }
      if((spec.op==='+'||spec.op==='×')&&choice.a&&rand(0,1)){
        [choice.a,choice.b]=[choice.b,choice.a]
      }
      q=make(rule,spec,obj,choice)
    }else{
      for(let n=0;n<128;n++){
        const candidate=make(rule,spec,obj)
        if(used.has(candidate.key))continue
        if(!q||rank(candidate.key)<rank(q.key))q=candidate
        if(rank(q.key)===-1)break
      }
    }
    if(!q||used.has(q.key))throw Error('无法生成不同的题目')
    used.add(q.key)
    if(q.kind==='word')q.art=shuffle(Array.from({length:12},(_,j)=>j)).slice(0,2)
    return q
  })
  const first=pick(result.filter(q=>q.kind==='calc'||q.kind==='word'))
  return [first,...shuffle(result.filter(q=>q!==first))]
}
function correct(q,answer) {
  if(q.kind!=='pair') return q.ans===answer
  return Array.isArray(answer) && answer.length===2 && answer[0]!==answer[1] &&
    answer.every(n=>q.options.includes(n)) && answer[0]+answer[1]===q.ans
}
// The hint diagram and the written method always operate on the same numbers.
function help(q) {
  let {op,a,b}=q
  const n=compute(a,op,b)
  if(q.kind==='pair') return {type:'split',vals:[a,b,q.ans],lines:['试着从 '+a+' 开始，找它的好朋友。',`${q.ans} − ${a} = ${b}，再把它们合起来。`]}
  if(q.kind==='seq') return {type:'steps',vals:q.seq.slice(2),sign:op+b,lines:[`每次都${op==='+'?'多':'少'} ${b}。`,`${textOf(a,op,b)} = ${n}`]}
  if(q.kind==='compare') return {type:'compare',vals:[n,q.other],lines:[`先算左边，${textOf(a,op,b)} = ${n}。`,n===q.other?'两边一样多，用等号。':'开口朝大数，尖尖指小数。']}
  if(q.kind==='chain') return {type:'steps',vals:[textOf(a,op,b),n,q.ans],sign:q.next.op+q.next.b,lines:[`第一步，${textOf(a,op,b)} = ${n}`,`第二步，${textOf(n,q.next.op,q.next.b)} = ${q.ans}`]}
  if(q.kind==='missing') {
    if(op==='+') {op='−'; b=a; a=n}
    else if(op==='−') b=n
    else if(op==='×') {op='÷'; b=a;a=n}
    else b=n
  }
  const res=compute(a,op,b), eq=`${textOf(a,op,b)} = ${res}`
  const intro=q.kind==='missing'?'倒过来想。':''
  if(op==='%') {
    const k=Math.floor(a/b)
    return {type:'split',vals:[k*b,res,a],lines:[`${k} 篮装了 ${k} × ${b} = ${k*b} 个。`,`${a} − ${k*b} = ${res}，余数比 ${b} 小。`]}
  }
  if(op==='×'||op==='÷') {
    const prod=op==='×'?res:a
    // On picture questions b is the number of boxes, not always the smaller factor.
    const groups=q.kind==='word'?q.b:Math.min(b,op==='×'?a:res), each=prod/groups
    return {type:each<=9?'array':'split',vals:[groups,each,prod],product:true,lines:[intro+`${groups} 份，每份 ${each}，共 ${prod}。`,eq]}
  }
  if(Math.max(a,b,res)<=20) {
    let tip=op==='+'?'把两种颜色的珍珠合起来。':'划掉送出的，数一数剩下的。'
    if(op==='+'&&a<10&&res>10&&b<=10) tip=`先拿 ${10-a} 颗凑到 10，再加 ${res-10}。`
    if(op==='−'&&a>10&&res<10) tip=`先减 ${a-10} 到 10，再减 ${10-res}。`
    return {type:'dots',vals:[a,b,res],op,lines:[intro+tip,eq]}
  }
  // Break the smaller operand into a multiple of ten and its ones.
  if(op==='+' && b>a) [a,b]=[b,a]
  let cut=b>=10?b-b%10:Math.min(b,op==='+'?10-a%10:a%10 || b)
  if(cut===b&&b>1)cut=b%100===0&&b>100?b-100:b%10===0&&b>10?b-10:Math.floor(b/2)
  const half=compute(a,op,cut)
  return {type:'steps',vals:[a,half,res],sign:op+(b-cut),first:op+cut,
    lines:[intro+`先算 ${textOf(a,op,cut)} = ${half}`,b===cut?eq:`再算 ${textOf(half,op,b-cut)} = ${res}`]}
}
module.exports={grades,levels,ranges,rand,pick,shuffle,getRules,compute,generate,correct,help}

},
'./paint':function(require,module){
'use strict'
const {reading,han}=require('./pinyin')
const TAU=2*Math.PI, ink='#134076', navy='#0a487c', white='#ffffff'
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const themes={
  gold:['#fff88c','#ffc635','#ff951f','#df5e25','#843510'],
  sea:['#8ff8f9','#24d9e7','#0daccf','#0870a7','#fff'],
  blue:['#ffffff','#eafaff','#bef1ff','#4faccf','#13518b'],
  jade:['#c1ff9e','#68e8af','#20c99f','#0d8c91','#0a5657'],
  rose:['#fff2f1','#ffd8e3','#ffb6cb','#d778a4','#ad3e6b'],
  ice:['#cff5ff','#4bbdeb','#3271d7','#2858a9','#fff']
}
class Paint {
  constructor(ctx,images) {this.c=ctx;this.images=images}
  resize(width,height,dpr,top=0,bottom=0,side=0) {
    this.dpr=dpr
    // Keep play controls clear of a side notch. The sea still spans the entire canvas.
    this.s=Math.min((width-2*side)/390,(height-top-bottom)/710)
    this.edge=side/this.s
    this.w=(width-2*side)/this.s
    this.h=(height-top-bottom)/this.s
    this.l=195-this.w/2
    this.r=195+this.w/2
    this.t=-top/this.s
    this.b=this.h+bottom/this.s
    this.wide=this.w>690
  }
  point(x,y){return [x/this.s+this.l-this.edge,y/this.s+this.t]}
  begin() {
    const k=this.s*this.dpr,c=this.c
    c.setTransform(k,0,0,k,(this.edge-this.l)*k,-this.t*k)
    c.lineCap='round';c.lineJoin='round'; c.textAlign='center'; c.textBaseline='middle'
    this.targets=[]
  }
  hit(id,name,x,y,w,h,run) {
    this.targets.push({id,name,x:x-w/2,y:y-h/2,w,h,run})
  }
  fade(alpha,draw){this.c.save();this.c.globalAlpha*=alpha;draw();this.c.restore()}
  gradient(top,height,colors) {
    const g=this.c.createLinearGradient(0,top,0,top+height)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  path(x,y,w,h,r) {
    const c=this.c
    r=Math.min(r,w/2,h/2)
    c.beginPath()
    c.moveTo(x+r,y)
    c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r)
    c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath()
  }
  fill(fill,stroke,lw=1) {
    const c=this.c
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  }
  box(x,y,w,h,r,fill,stroke,lw) {this.path(x-w/2,y-h/2,w,h,r);this.fill(fill,stroke,lw)}
  dot(x,y,r,fill,stroke,lw) {
    const c=this.c
    c.beginPath();c.arc(x,y,r,0,TAU);this.fill(fill,stroke,lw)
  }
  line(x1,y1,x2,y2,stroke,width=2) {
    const c=this.c
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);this.fill(null,stroke,width)
  }
  text(str,x,y,size,color=ink,max=360,weight=700,stroke='',line=3,align='center') {
    const c=this.c
    const label=String(str)
    c.font=weight+' '+size+'px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    const width=c.measureText(label).width
    if(width>max)c.font=weight+' '+(Math.floor(10*size*max/width)/10)+'px "PingFang SC","Microsoft YaHei",sans-serif'
    c.textAlign=align
    if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.strokeText(label,x,y)}
    c.fillStyle=color;c.fillText(label,x,y)
  }
  // Center the two rows as one. A long syllable gets more room than a short one.
  caption(text,x,y,size=18,max=300,color=ink,options={}) {
    const py=options.py||reading(text)
    if(!py){this.text(text,x,y,size,color,max);return}
    const c=this.c, small=options.small||Math.min(15,Math.max(11,size*.62))
    const key=[text,py,size,small,max].join('|')
    if(!this.captions||this.captions.size>200)this.captions=new Map()
    let row=this.captions.get(key)
    if(!row){
      let idx=0,total=0
      const sounds=py.split(' ')
      c.font='600 '+small+'px "PingFang SC","Microsoft YaHei",sans-serif'
      const cells=Array.from(text,letter=>{
        const sound=han.test(letter)?sounds[idx++]:''
        const syllable=sound==='_'?'':sound
        const width=syllable?Math.max(size*1.17,c.measureText(syllable).width+4):sound==='_'?size*1.1:
          /\s/.test(letter)?size*.19:/[，。！？、]/.test(letter)?size*.82:size*.71
        const pos=total+width/2;total+=width
        return {letter,syllable,width,pos}
      })
      const scale=Math.min(1,max/total)
      row={cells,scale,total}
      this.captions.set(key,row)
    }
    const {total,cells,scale}=row
    const left=options.left?x:x-total*scale/2
    const top=y-size*.52-1,base=y+small*.53+1
    const outline=options.outline||''
    const tone=options.tone||color
    const font=Math.min(size, ...cells.filter(a=>a.syllable).map(a=>a.width*scale*.96))
    c.save()
    c.translate(left,top);c.scale(scale,1)
    c.font='600 '+small+'px "PingFang SC","Microsoft YaHei",sans-serif'
    c.textAlign='center';c.fillStyle=tone
    if(outline){c.strokeStyle=outline;c.lineWidth=3.2}
    for(const a of cells)if(a.syllable){
      if(outline)c.strokeText(a.syllable,a.pos,0)
      c.fillText(a.syllable,a.pos,0)
    }
    c.restore()
    c.font='800 '+font+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
    c.fillStyle=color;c.textAlign='center'
    if(outline){c.strokeStyle=outline;c.lineWidth=size>20?4:2.8}
    for(const a of cells)if(a.letter!==' '){
      const xx=left+a.pos*scale+(/[，。！？、]/.test(a.letter)?font*.13:0)
      if(outline)c.strokeText(a.letter,xx,base)
      c.fillText(a.letter,xx,base)
    }
  }
  title(str,x,y,size=30,max=350) {
    if(reading(str))return this.caption(str,x,y,size,max,'#fffcef',{outline:'#0b578e'})
    this.text(str,x,y+3,size,'#15479b',max,900,'#144886',6)
    this.text(str,x,y,size,'#fffcef',max,900,'#1267a5',4)
  }
  image(id,x,y,w,angle=0,flip=false){
    const c=this.c,im=this.images[id]
    if(!im||w<=0)return
    const h=w*im.height/im.width
    c.save();c.translate(x,y);if(angle)c.rotate(angle);if(flip)c.scale(-1,1)
    c.drawImage(im,-w/2,-h/2,w,h);c.restore()
  }
  shine(x,y,r,color=white) {
    const c=this.c
    c.beginPath(); c.moveTo(x,y-r)
    for(let i=0;i<4;i++){
      const a=TAU*(i-1)/4,b=a+Math.PI/2
      c.quadraticCurveTo(x+Math.cos(a+Math.PI/4)*r*.17,y+Math.sin(a+Math.PI/4)*r*.17,x+Math.cos(b)*r,y+Math.sin(b)*r)
    }
    this.fill(color)
  }
  glow(x,y,r,rgb='255,248,162') {
    const g=this.c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,'rgba('+rgb+',.93)');g.addColorStop(.37,'rgba('+rgb+',.5)');g.addColorStop(1,'rgba('+rgb+',0)')
    this.dot(x,y,r,g)
  }
  pearl(x,y,r,style=0){
    const c=this.c,g=c.createRadialGradient(x-r*.29,y-r*.37,0,x,y,r)
    const cols=[['#fff','#fffcd7','#ffbed8','#be93ef','#fff'],['#fff','#b7ffff','#53dcef','#138ac9','#ddfdff'],
      ['#fff','#fffcbb','#ffb03c','#db6c32','#fff8cd'],['#fff','#ddffb5','#78f0b2','#00b0bb','#fff']][style]
    cols.forEach((v,i)=>g.addColorStop([0,.35,.68,.91,1][i],v))
    this.dot(x,y,r,g,'rgba(255,255,255,.8)',1)
    this.dot(x-r*.36,y-r*.42,r*.21,white)
  }
  bubble(x,y,r){
    const c=this.c
    this.dot(x,y,r,'rgba(141,240,255,.11)','rgba(215,252,255,.64)',Math.max(.65,r*.05))
    c.beginPath();c.arc(x,y,r*.77,3.72,4.42);this.fill(null,'rgba(255,255,255,.88)',r*.15)
    c.beginPath();c.arc(x,y,r*.87,.55,1.35);this.fill(null,'rgba(197,246,255,.65)',r*.1)
  }
  icon(type,x,y,r,color=white) {
    const c=this.c
    c.save();c.translate(x,y);c.scale(r/12,r/12)
    function line(...args){c.beginPath();c.moveTo(args[0],args[1]);for(let i=2;i<args.length;i+=2)c.lineTo(args[i],args[i+1]);c.strokeStyle=color;c.lineWidth=3;c.stroke()}
    if(type==='back') {line(2,-8,-7,0,2,8);line(-6,0,10,0)}
    if(type==='close'){line(-7,-7,7,7);line(7,-7,-7,7)}
    if(type==='pause'){this.box(-4.7,0,5.3,18,2,color);this.box(4.7,0,5.3,18,2,color)}
    if(type==='play'){c.beginPath();c.moveTo(-6,-10);c.lineTo(10,0);c.lineTo(-6,10);c.closePath();this.fill(color,color,2)}
    if(type==='next')line(-4,-7,4,0,-4,7)
    if(type==='check')line(-8,0,-2,6,9,-6)
    if(type==='sound'||type==='mute'){
      c.beginPath();c.moveTo(-11,-4);c.lineTo(-7,-4);c.lineTo(-1,-9);c.lineTo(-1,9);c.lineTo(-7,4);c.lineTo(-11,4);c.closePath();this.fill(color,color,1.5)
      if(type==='sound')for(const n of [6,11]){
        c.beginPath();c.arc(-1,0,n,-.78,.78);this.fill(null,color,2.2)
      } else {line(4,-3,10,3);line(4,3,10,-3)}
    }
    if(type==='gear'){
      for(let i=0;i<8;i++) {c.rotate(Math.PI/4);this.box(0,-9,4,5,1,color)}
      this.dot(0,0,7,null,color,4.5)
    }
    if(type==='book') {
      for(const side of [-1,1]){
        c.save();c.scale(side,1);c.beginPath();c.moveTo(1,9);c.quadraticCurveTo(6,6,11,7);c.lineTo(11,-8);c.quadraticCurveTo(6,-10,1,-7);c.closePath();this.fill(color);c.restore()
      }
    }
    if(type==='lamp'){
      this.dot(0,-3,7,color);this.box(0,4,7,4,1,color);line(-2,9,2,9)
      for(let i=-1;i<2;i+=2)line(i*9,-8,i*11,-10)
    }
    c.restore()
  }
  plaque(x,y,w,h,s='blue',r=h/2,depth=4,border=2.3) {
    const a=themes[s],t=y-h/2
    this.box(x,y+depth+2,w+3,h+3,r+2,'rgba(8,55,123,.24)')
    this.box(x,y+depth,w,h,r,a[3],a[3],border)
    this.box(x,y,w,h,r,this.gradient(t,h,a.slice(0,3)),s==='gold'?'#fff7c6':white,border)
    if(h>40)this.box(x,y-h*.32,w-2*r*.7,h*.17,h*.085,this.gradient(t+h*.09,h*.19,['rgba(255,255,255,.38)','rgba(255,255,255,0)']))
  }
  button(id,label,x,y,w,h,run,s='blue',size=19,icon='') {
    this.plaque(x,y,w,h,s,Math.min(h/2,32),h>53?5:3)
    const color=themes[s][4], pad=icon?size*1.14:0
    if(reading(label)){
      const fs=Math.min(size,h*.40)
      const space=icon?fs*1.55:0
      if(icon)this.icon(icon,x-Math.min(w*.5-fs*1.26,label.length*fs*.64+fs*.4),y,fs*.53,color)
      this.caption(label,x+space*.5,y-1,fs,w-18-space,color,{small:Math.min(15,h*.256)})
      this.hit(id,label,x,y,w,h+5,run)
      return
    }
    if(icon)this.icon(icon,x-Math.min(w*.35,(label.length*size)*.5+size*.42),y,size*.55,color)
    if(s==='gold') this.text(label,x+pad/2,y+2,size,'#fff5bb',w-16-pad,900,'#fff4bf',2.6)
    this.text(label,x+pad/2,y,size,color,w-16-pad,800)
    this.hit(id,label,x,y,w,h+5,run)
  }
  round(id,name,type,x,y,run,size=44) {
    this.plaque(x,y,size,size,'sea',size/2,3,2)
    this.icon(type,x,y+1,size*.283,'#0a8bac')
    this.icon(type,x,y-1,size*.283)
    this.hit(id,name,x,y,Math.max(46,size+4),Math.max(46,size+4),run)
  }
  panel(x,y,w,h,r=30){
    this.box(x,y+9,w+3,h,r,'rgba(8,52,110,.27)')
    this.box(x,y+5,w,h,r,'#48b9dc','#248ebf',2)
    this.box(x,y,w,h,r,this.gradient(y-h/2,h,['#fffef4','#f5ffff','#dff9ff']),'#fff',4)
    this.box(x,y,w-8,h-8,r-3,null,'#ade7f0',1.5)
  }
  pill(label,x,y,w,h=34,size=16,fill='rgba(5,62,124,.74)') {
    this.box(x,y,w,h,h/2,fill,'rgba(218,255,255,.65)',1.4)
    if(reading(label))this.caption(label,x,y-1,Math.min(size,h*.415),w-16,white,{small:Math.min(h*.29,13)})
    else this.text(label,x,y,size,white,w-15,700)
  }
  background(bg,wide){
    const art=this.images
    return art[bg+(wide?'Wide':'')]||art[bg]||art[bg+'Wide']||art.reef||art.reefWide
  }
  scene(bg,t,dim=false,still=false) {
    const {c,t:top,b:bottom}=this,ht=bottom-top,w=this.w+2*this.edge,l=this.l-this.edge
    const im=this.background(bg,w/ht>1)
    const drift=still?0:.025
    const sw=Math.max(w,ht*im.width/im.height)*(1+drift),sh=sw*im.height/im.width
    c.drawImage(im,195-sw/2+w*drift*.46*Math.sin(t*.2),top+(ht-sh)*.51,sw,sh)
    if(!still) {
      const n=Math.ceil(Math.min(w/13,74))
      for(let i=0;i<n;i++) {
        const x=l+(i*.618034%1)*w+8*Math.sin(t*.62+i*4.1)
        const y=bottom+18-((i*119.532+t*(14+i%7*4))%(ht+38))
        if(i%3===0) this.bubble(x,y,3+(i*2.73)%10)
        else if(i%4===1) this.shine(x,y,2+Math.sin(t*2+i)*1.5,'rgba(255,255,255,.76)')
        else this.dot(x,y,1.28,'rgba(212,253,255,.72)')
      }
    }
    if(dim) {c.fillStyle='rgba(5,50,114,.22)';c.fillRect(l,top,w,ht)}
  }
}
module.exports={Paint,TAU,clamp,ink,navy,white}

},
'./pinyin':function(require,module){
'use strict'
// One syllable per Han character. Word context resolves polyphones and neutral tones.
// Punctuation, symbols and numerals take their own space without a pronunciation.
const {story,friends,nicknames}=require('./sea')
const han=/[\u3400-\u9fff]/
const key=s=>s.replace(/[^\u3400-\u9fff]/g,'')
const book=Object.create(null)
function put(label,py){
  const text=key(label)
  if(text.length!==py.split(' ').length)throw Error('拼音和汉字未对齐 '+label)
  book[text]=py
}
const ui=`点亮了种共种 diǎn liàng le zhǒng gòng zhǒng
还没点亮 hái méi diǎn liàng
捡到件还没点亮 jiǎn dào jiàn hái méi diǎn liàng
重新开始吗 chóng xīn kāi shǐ ma
重新开始 chóng xīn kāi shǐ
过了第关开礼盒 guò le dì guān kāi lǐ hé
点金色卡片去游泳 diǎn jīn sè kǎ piàn qù yóu yǒng
去闯关 qù chuǎng guān
接着闯关 jiē zhe chuǎng guān
游回去答题 yóu huí qu dá tí
游去玩游戏 yóu qù wán yóu xì
游去开礼盒 yóu qù kāi lǐ hé
接着送信 jiē zhe sòng xìn
上下滑游起来 shàng xià huá yóu qǐ lai
先看记住顺序 xiān kàn jì zhù shùn xù
还要找个 hái yào zhǎo ge
点下面的图案 diǎn xià miàn de tú àn
点一个伙伴去送信 diǎn yí ge huǒ bàn qù sòng xìn
要从第关开始哦 yào cóng dì guān kāi shǐ o
宝贝和邮票都还在 bǎo bèi hé yóu piào dōu hái zài
乘法除法和余数 chéng fǎ chú fǎ hé yú shù
表内乘除 biǎo nèi chéng chú
填空凑数找规律比大小 tián kòng còu shù zhǎo guī lǜ bǐ dà xiǎo
新难度从下一封信开始 xīn nán dù cóng xià yì fēng xìn kāi shǐ
想听题点小喇叭 xiǎng tīng tí diǎn xiǎo lǎ ba
点伙伴听故事点问号送信 diǎn huǒ bàn tīng gù shi diǎn wèn hào sòng xìn
点问号去送信 diǎn wèn hào qù sòng xìn
选一封信听故事 xuǎn yì fēng xìn tīng gù shi
回图鉴 huí tú jiàn
回到终点 huí dào zhōng diǎn
去看巡游 qù kàn xún yóu
闯过关啦 chuǎng guò guān la
伙伴到齐啦 huǒ bàn dào qí la
封信都送到啦 fēng xìn dōu sòng dào la
看宝贝 kàn bǎo bèi
点两个数 diǎn liǎng ge shù
共有盒 gòng yǒu hé
分到盒里 fēn dào hé lǐ
爱心 ài xīn
月亮 yuè liang
钻石 zuàn shí
小花 xiǎo huā
海螺 hǎi luó
音符 yīn fú
皇冠 huáng guān
彩虹 cǎi hóng
彩虹尾巴 cǎi hóng wěi ba
水滴 shuǐ dī
珊瑚 shān hú
幸运草 xìng yùn cǎo
钥匙 yào shi
宝贝 bǎo bèi
我的宝贝 wǒ de bǎo bèi
发光宝贝 fā guāng bǎo bèi
开礼盒让宝贝发光 kāi lǐ hé ràng bǎo bèi fā guāng
答对题就能开礼盒 dá duì tí jiù néng kāi lǐ hé
答对题帮忙送信 dá duì tí bāng máng sòng xìn
第关后开礼盒 dì guān hòu kāi lǐ hé
第关 dì guān
捡到件 jiǎn dào jiàn
排好啦 pái hǎo la
都配对啦 dōu pèi duì la
全记住啦 quán jì zhu la
全找到啦 quán zhǎo dào la
接对啦 jiē duì la
上下滑接宝贝 shàng xià huá jiē bǎo bèi
宝贝飞来啦 bǎo bèi fēi lái la
惊喜礼盒 jīng xǐ lǐ hé
点开一个礼盒 diǎn kāi yí ge lǐ hé
下一关宝贝会飞过来 xià yì guān bǎo bèi huì fēi guò lái
新宝贝 xīn bǎo bèi
宝贝来啦 bǎo bèi lái la
它会帮你吸宝贝 tā huì bāng nǐ xī bǎo bèi
小游戏 xiǎo yóu xì
来玩小游戏 lái wán xiǎo yóu xì
去开礼盒 qù kāi lǐ hé
翻出一样的 fān chū yí yàng de
找到啦 zhǎo dào la
点数字 diǎn shù zì
配成对 pèi chéng duì
看谁先亮 kàn shéi xiān liàng
照着点 zhào zhe diǎn
哪一个不一样 nǎ yí ge bù yí yàng
找出个 zhǎo chū ge
看上面这一排 kàn shàng miàn zhè yì pái
跳过 tiào guò
找不同 zhǎo bù tóng
找一样的 zhǎo yí yàng de
接着放哪个 jiē zhe fàng nǎ ge
从大到小 cóng dà dào xiǎo
从小到大 cóng xiǎo dào dà
记顺序 jì shùn xù
每盒 měi hé
一共 yí gòng
平分 píng fēn
原来 yuán lái
又捡到 yòu jiǎn dào
送出去 sòng chū qù
读故事和提示 dú gù shi hé tí shì
下一封信换新难度 xià yì fēng xìn huàn xīn nán dù
算式要听点喇叭 suàn shì yào tīng diǎn lǎ ba
答对 dá duì
邮票 yóu piào
看我的宝贝 kàn wǒ de bǎo bèi
下一封信 xià yì fēng xìn
换个地方 huàn ge dì fang
接着玩 jiē zhe wán
彩虹美人鱼 cǎi hóng měi rén yú
开始冒险 kāi shǐ mào xiǎn
继续冒险 jì xù mào xiǎn
另选航线 lìng xuǎn háng xiàn
一年级 yī nián jí
二年级 èr nián jí
三年级 sān nián jí
伙伴图鉴 huǒ bàn tú jiàn
今天去哪儿 jīn tiān qù nǎr _
选个好朋友 xuǎn ge hǎo péng you
点一点选个好朋友 diǎn yi diǎn xuǎn ge hǎo péng you
珊瑚花园 shān hú huā yuán
月光水湾 yuè guāng shuǐ wān
珍珠王宫 zhēn zhū wáng gōng
换一封信吗 huàn yì fēng xìn ma
这封信要重新送 zhè fēng xìn yào chóng xīn sòng
邮票都会保留 yóu piào dōu huì bǎo liú
接着上次玩 jiē zhe shàng cì wán
换一封信 huàn yì fēng xìn
调难度 tiáo nán dù
冒险设置 mào xiǎn shè zhì
选择年级 xuǎn zé nián jí
难度 nán dù
轻松 qīng sōng
标准 biāo zhǔn
挑战 tiǎo zhàn
综合 zōng hé
加减 jiā jiǎn
乘除 chéng chú
游戏声音 yóu xì shēng yīn
自动读题和故事 zì dòng dú tí hé gù shi
减少动态效果 jiǎn shǎo dòng tài xiào guǒ
选好了 xuǎn hǎo le
星光邮局来信了 xīng guāng yóu jú lái xìn le
答对题点亮盏灯 dá duì tí diǎn liàng zhǎn dēng
出发啦 chū fā la
鲨鱼来啦 shā yú lái la
去找鲨鱼 qù zhǎo shā yú
听题中计时暂停 tīng tí zhōng jì shí zàn tíng
听图解慢慢想 tīng tú jiě màn màn xiǎng
再试试你可以的 zài shì shi nǐ kě yǐ de
时间到啦慢慢看图解 shí jiān dào la màn màn kàn tú jiě
一起想一想不计时 yì qǐ xiǎng yi xiǎng bú jì shí
再试试 zài shì shi
看图解 kàn tú jiě
收起图解 shōu qǐ tú jiě
小于 xiǎo yú
等于 děng yú
大于 dà yú
先凑十 xiān còu shí
先减到十 xiān jiǎn dào shí
合起来 hé qǐ lái
数剩下的 shǔ shèng xià de
数空位 shǔ kòng wèi
数划掉的 shǔ huà diào de
选两颗 xuǎn liǎng kē
先算左边 xiān suàn zuǒ biān
一样长 yí yàng cháng
开口朝大数 kāi kǒu cháo dà shù
每次多 měi cì duō
每次少 měi cì shǎo
分成组每组个 fēn chéng zǔ měi zǔ ge
每组个 měi zǔ ge
余 yú
先算 xiān suàn
再算 zài suàn
第一盏灯亮啦 dì yī zhǎn dēng liàng la
第三盏灯亮啦 dì sān zhǎn dēng liàng la
看海流在发光 kàn hǎi liú zài fā guāng
又亮了一颗 yòu liàng le yì kē
马上就到啦 mǎ shàng jiù dào la
五颗珍珠全亮啦 wǔ kē zhēn zhū quán liàng la
继续 jì xù
得到一颗友情星 dé dào yì kē yǒu qíng xīng
合作成功 hé zuò chéng gōng
下一颗是 xià yì kē shì
已经找到对 yǐ jīng zhǎo dào duì
仔细看记住哦 zǐ xì kàn jì zhù o
轮到你了 lún dào nǐ le
再看一遍 zài kàn yí biàn
带上星星出发 dài shàng xīng xing chū fā
继续游 jì xù yóu
休息一会儿 xiū xi yí huìr _
进度已暂停 jìn dù yǐ zàn tíng
回首页 huí shǒu yè
小丑鱼橘橘 xiǎo chǒu yú jú ju
小海龟豆豆 xiǎo hǎi guī dòu dou
水母星星 shuǐ mǔ xīng xing
小鲸鱼蓝蓝 xiǎo jīng yú lán lan
海马卷卷 hǎi mǎ juǎn juan
章鱼桃桃 zhāng yú táo tao
伙伴故事邮票 huǒ bàn gù shi yóu piào
累计题一次答对题 lěi jì tí yí cì dá duì tí
星光巡游 xīng guāng xún yóu
送出第一封信认识新朋友 sòng chū dì yī fēng xìn rèn shi xīn péng you
故事邮票 gù shi yóu piào
同行特效橙子汽水 tóng xíng tè xiào chéng zi qì shuǐ
同行特效青柠海风 tóng xíng tè xiào qīng níng hǎi fēng
同行特效紫藤星雨 tóng xíng tè xiào zǐ téng xīng yǔ
同行特效海蓝音符 tóng xíng tè xiào hǎi lán yīn fú
同行特效蜜糖流星 tóng xíng tè xiào mì táng liú xīng
同行特效桃花泡泡 tóng xíng tè xiào táo huā pào pao
第封 dì fēng
待送达 dài sòng dá
让伙伴休息 ràng huǒ bàn xiū xi
一起游吧 yì qǐ yóu ba
彩虹邮局的盛会 cǎi hóng yóu jú de shèng huì
星光大巡游 xīng guāng dà xún yóu
你的光照亮了每个家 nǐ de guāng zhào liàng le měi ge jiā
收好星光 shōu hǎo xīng guāng
封信全部送达 fēng xìn quán bù sòng dá
六个伙伴都到齐了 liù ge huǒ bàn dōu dào qí le
信送到啦 xìn sòng dào la
点亮珍珠 diǎn liàng zhēn zhū
一次答对 yí cì dá duì
收集星星 shōu jí xīng xing
收到新邮票 shōu dào xīn yóu piào
又帮了朋友一次 yòu bāng le péng you yí cì
参加星光巡游 cān jiā xīng guāng xún yóu
再送一封 zài sòng yì fēng
看图鉴 kàn tú jiàn
找一找数字 zhǎo yi zhǎo shù zì
去珊瑚花园送信吧 qù shān hú huā yuán sòng xìn ba
去月光水湾送信吧 qù yuè guāng shuǐ wān sòng xìn ba
去珍珠王宫送信吧 qù zhēn zhū wáng gōng sòng xìn ba
秒 miǎo
开 kāi
关 guān
存档不可用进度仅本次有效 cún dàng bù kě yòng jìn dù jǐn běn cì yǒu xiào
以内加减 yǐ nèi jiā jiǎn
以内加减含进退位 yǐ nèi jiā jiǎn hán jìn tuì wèi
以内加减与连算 yǐ nèi jiā jiǎn yǔ lián suàn
以内加减表内乘除 yǐ nèi jiā jiǎn biǎo nèi chéng chú
表内乘除余数与混合运算 biǎo nèi chéng chú yú shù yǔ hùn hé yùn suàn
三位数加减 sān wèi shù jiā jiǎn
三位数加减乘除与余数 sān wèi shù jiā jiǎn chéng chú yǔ yú shù
三位数乘除与混合运算 sān wèi shù chéng chú yǔ hùn hé yùn suàn
补空凑数找规律比大小 bǔ kòng còu shù zhǎo guī lǜ bǐ dà xiǎo
每题秒到时一起看图解 měi tí miǎo dào shí yì qǐ kàn tú jiě
本趟保留原题新设置下趟生效 běn tàng bǎo liú yuán tí xīn shè zhì xià tàng shēng xiào
各年级单独保存进度 gè nián jí dān dú bǎo cún jìn dù
还没听清再点一次喇叭 hái méi tīng qīng zài diǎn yí cì lǎ ba`
for(const row of ui.split('\n')){
  const i=row.indexOf(' ')
  put(row.slice(0,i),row.slice(i+1))
}
friends.forEach((f,i)=>{
  const name=nicknames[i],py=book[f[1]].split(' ').slice(-2).join(' ')
  put('去帮'+name,'qù bāng '+py)
  put(name+'谢谢你',py+' xiè xie nǐ')
})
for(const item of require('./treasure').treasures){
  put('点亮了'+item,'diǎn liàng le '+book[item])
  put('开出了'+item,'kāi chū le '+book[item])
}
for(const g of ['一年级','二年级','三年级'])for(const l of ['轻松','标准','挑战']){
  put(g+l+'调难度',[book[g],book[l],book['调难度']].join(' '))
}
function reading(text){return book[key(text)]}
module.exports={reading,han}

// Each letter has a title, two lines of narration and two closing lines.
const letters=`dòu dì di xiào|jú ju de dì di bù kāi xīn|sòng yí chuàn pào pao dòu tā xiào ba|pào pao pèng le pèng dì di de bí jiān|dì di kāi xīn de xiào le
nǎi nai de huā|nǎi nai jiā mén kǒu guāng tū tū de|bāng jú ju sòng xiē huā zǐ ba|yì duǒ liǎng duǒ huā kāi la|nǎi nai zhāi le yì duǒ sòng gěi nǐ
xiǎo yú huí jiā|tiān hēi le xiǎo yú zhǎo bu dào jiā|kuài sòng yì zhǎn bèi ké dēng ba|bèi ké dēng yì shǎn yì shǎn|xiǎo yú gēn zhe guāng yóu huí le jiā
màn màn yě néng dào|dòu dou yóu de màn pà chí dào|sòng zhāng dì tú dài tā qù wǔ huì|dòu dou gǎn shàng le wǔ huì|dà jiā gēn zhe tā màn màn tiào
hǎi cǎo qiū qiān|xiǎo xiā xiǎng dàng qiū qiān|sòng gēn hǎi cǎo dàng shéng zi ba|xiǎo xiā yí dàng dàng de hǎo gāo|tā kàn jiàn le yuǎn chù de jīng yú
bèi shàng de huā yuán|xiǎo yú xiǎng duǒ tài yáng|gěi dòu dou sòng xiē hǎi cǎo zhǒng zi ba|dòu dou bèi shàng zhǎng chū yì bǎ lǜ sǎn|xiǎo yú dōu lái chéng liáng la
yuè liang dēng|xīng xing de dēng long bú liàng le|sòng wǔ kē zhēn zhū pīn ge yuè liang|xīng xing tí zhe yuè liang dēng|tā yí zhuàn quān hǎi lǐ jiù liàng le
gēn yǐng zi tiào wǔ|xīng xing shàng tái qián yǒu diǎn pà|xiě fēng xìn gěi tā jiā yóu ba|xīng xing dú wán xìn tiào qǐ le wǔ|tā de yǐng zi yě tiào le qǐ lái
yíng huǒ xiǎo yè dēng|xiǎo xiā pà hēi shuì bu zháo|bāng xīng xing sòng yì zhǎn xiǎo yè dēng|dēng guāng luò zài xiǎo xiā de zhěn tou shàng|xiǎo xiā zuò le ge tián tián de mèng
yì qǐ chàng gē|lán lan xiǎng zhǎo péng you chàng gē|bāng tā bǎ gē shēng sòng dào duì miàn|duì miàn yě chuán lái le gē shēng|liǎng tóu jīng yú yì qǐ chàng qǐ le gē
pēn quán cǎi hóng|shēn hǎi de xiǎo yú xiǎng kàn cǎi hóng|gěi lán lan sòng yì píng yáng guāng ba|pū lán lan pēn chū yí chuàn shuǐ huā|qī sè cǎi hóng guà zài le shuǐ miàn shàng
ān jìng de shēng rì|xiǎo hǎi mǎ guò shēng rì pà chǎo|bāng lán lan sòng yì shǒu ān jìng de gē|lán lan bǎ gē chuī chéng le pào pao|xiǎo hǎi mǎ bào zhù le yí ge
dì yī fēng xìn|juǎn juan xiǎng hé zhāng yú zuò péng you|bāng hài xiū de juǎn juan sòng fēng xìn ba|zhāng yú bào le bào juǎn juan|tā men chéng le hǎo péng you
xiǎo xiǎo lǐng duì|juǎn juan dài duì gè zi tài xiǎo|sòng tā yí miàn xiǎo hóng qí ba|juǎn juan jǔ qǐ xiǎo hóng qí|dà jiā kàn jiàn tā pái hǎo le duì
xiě gěi míng tiān|juǎn juan xiǎng liú zhù jīn tiān de xiào shēng|sòng tā yí ge huì lù yīn de hǎi luó|juǎn juan bǎ hǎi luó fàng zài ěr biān|tīng lǐ miàn hái yǒu nǐ de xiào shēng
qī cǎi yāo qǐng hán|táo tao huà qǐng tiě méi mò shuǐ le|sòng xiē cǎi sè zhēn zhū gěi tā ba|táo tao huà chū le cǎi hóng qǐng tiě|xiǎo páng xiè yě lái tiào wǔ la
shéi lái zuò kè|huà lǐ de chéng bǎo kōng kōng de|bǎ péng you men de jiǎo yìn sòng qù ba|mén kǒu duō le yí chuàn xiǎo jiǎo yìn|cāi cai shéi lái zuò kè le
zuì hòu yì kē xīng|táo tao zài zuò yì dǐng huáng guān|kuài sòng qù zuì hòu yì kē xīng|xīng xing liàng le huáng guān zuò hǎo la|táo tao bǎ tā dài zài le làng huā shàng`
letters.split('\n').forEach((row,i)=>row.split('|').forEach((py,j)=>put(story(i)[j],py)))

},
'./play':function(require,module){
'use strict'
const S=require('./sea')
const T=require('./treasure')
const {vocabulary,label,sentence,narration}=require('./words')
const {help,compute}=require('./math')
const {pearls,bridge,equation}=require('./lesson')
const {ink,white,TAU,clamp}=require('./paint')
const sin=Math.sin
module.exports={
  gameView() {
    const r=this.run,mode=this.approach?'swim':r.mode
    if(mode==='letter'){this.letterView();return}
    if(mode==='event')this.eventView()
    if(mode==='gift')this.giftView()
    if(mode==='swim')this.swimView()
    if(mode==='question')this.quizView()
    if(mode==='right')this.rightView()
    this.hud()
  },
  hud(){
    const {l,r,run:v}=this
    this.round('pause','暂停','pause',l+35,36,()=>this.pause())
    const count=v.i+(v.mode==='right'?1:0)
    this.box(195,36,165,41,22,'rgba(11,74,137,.69)','rgba(201,255,255,.93)',2)
    for(let j=0;j<5;j++){
      const x=195+(j-2)*30
      if(j<count){this.pearl(x,36,11,2)}
      else {this.dot(x,36,10,'#14629b','#a3dbf7',1.3);if(j===count)this.bubble(x,36,8)}
    }
    this.box(r-49,36,75,39,21,'rgba(11,74,137,.71)','#c1faff',1.7)
    this.jewel(15,r-65,35,32)
    this.text(v.caught.length,r-34,36,18,white)
  },
  letterView() {
    const r=this.run,letter=S.story(r.id),f=S.friends[Math.floor(r.id/3)],h=this.h
    this.header(S.routes[r.route].name,()=>this.home())
    const t=this.time, y=h*.315
    this.hero(124,y-16+sin(t*1.86)*7,241,-.068+sin(t)*.04)
    this.image('shark',310,y+30+sin(t*1.86+2)*6,151,-.03)
    this.title('星光邮局来信了！',195,h*.145,25)
    const cy=h*.675
    this.panel(195,cy,348,285)
    this.image(f[0],195,cy-146+sin(t*2)*3,94)
    this.caption(letter[0],189,cy-79,23,210)
    this.readButton(322,cy-76,this.letterAudio(),39)
    this.caption(letter[1],195,cy-31,18,314)
    this.caption(letter[2],195,cy+13,18,314)
    this.line(58,cy+36,332,cy+36,'#bce5f1')
    this.jewel(12,68,cy+75,45)
    this.caption('答对 5 题，帮忙送信',210,cy+59,17,248,'#156891')
    this.caption('过了第 4 关，开礼盒',210,cy+92,15,235,'#ad5420')
    this.button('swim','出发啦',195,cy+148,214,56,()=>{this.note('right');this.enter('swim')},'gold',23,'play')
  },
  swimView(){
    const r=this.run,{time:t,h,w}=this,span=Math.min(w,900),heroW=Math.min(268,span*.475)
    const px=195-span*.063-heroW*.35,py=this.bob*h
    const intro=r.diveLetter&&!r.i&&!this.approach
    const b=this.profile.buddy,charm=this.profile.charm,c=charm>=0?T.colors[charm]:b<0?'#fff582':S.colors[b]
    const a=clamp(this.speed*.175,-.41,.41)
    if(!this.data.low){
      // Pass distant companions and follow the curve of the next pearl trail.
      const scenery=[['fish','turtle'],['jelly','whale'],['horse','octopus']][r.route]
      for(let i=0;i<5;i++){
        const depth=i%2?.43:.58,cycle=(i*.257+this.age*depth*.18+r.i*.11)%1
        const x=this.r+42-(this.w+84)*cycle, y=h*(.175+.36*(i%3===1?1.54:0)+.045*sin(t+i))
        this.fade(depth,()=>this.image(scenery[i===4?1:0],x,y,28+13*(i%3),sin(t+i)*.19))
      }
      for(const v of this.stars()){
        if(r.caught.includes(v.id)||v.x<px+heroW*.52)continue
        for(let j=0;j<7;j++){
          const u=(j+.45)/7,x=v.x+u*48,y=v.y+sin(u*3.14+t*2)*7
          this.fade(.68*(1-u),()=>this.shine(x,y,3.3+sin(t*3+j)*1.8))
        }
      }
      for(let j=0;j<16;j++){
        const z=(j/16+this.clock*.72)%1
        const x=px-heroW*.28-span*.32*z
        const y=py+heroW*.122+sin(z*8+t*3)*23*z-this.speed*54*z
        this.fade(1-z,()=>{
          if(j%3===0)this.bubble(x,y,3+z*8)
          else this.shine(x,y,3+(j%4)*1.6,c)
        })
      }
    }
    if(this.combo>=3&&!this.data.low){
      // When the third treasure lands, the wake turns into seven ribbons.
      const palette=['#ff8ca8','#ffaf6b','#ffeb75','#89ffbb','#61f3fe','#93b5ff','#e4a3ff']
      const end=px-heroW*.27, len=Math.min(end-this.l+10,204)
      this.fade(.82,()=>palette.forEach((col,i)=>{
        this.c.beginPath()
        for(let j=0;j<=18;j++){
          const u=j/18
          const x=end-u*len,y=py+heroW*.09+(i-3)*(1.1+u*4)+sin(t*5-u*6)*12*u
          if(j===0)this.c.moveTo(x,y)
          else this.c.lineTo(x,y)
        }
        this.fill(null,col,4.6)
      }))
    }
    if(b>=0)this.image(S.friends[b][0],px-44,py+heroW*.34+sin(t*2)*4,54,a,true)
    if(charm>=0){
      const gx=px-heroW*.27,gy=Math.max(99,py-heroW*.31+sin(t*3.2)*6)
      this.glow(gx,gy,43);this.jewel(charm,gx,gy,45,.16*sin(t*3))
      this.shine(gx+16,gy-14,6+sin(t*3)*2)
    }
    this.hero(px,py+sin(t*3)*3,heroW,a)
    for(const v of this.stars()){
      if(r.caught.includes(v.id))continue
      const d=clamp(1-Math.max(0,this.age/this.swimTime-.84)*7,0,1)
      this.fade(d,()=>{
        this.glow(v.x,v.y,39+4*sin(this.time*2+v.id))
        this.bubble(v.x,v.y,23)
        this.dot(v.x,v.y,24.5+sin(t*3+v.id),null,'#fff095',1.7)
        this.shine(v.x+24*Math.sin(t*2),v.y+24*Math.cos(t*2),5)
        this.jewel(v.type,v.x,v.y,41,sin(t*2+v.id)*.16)
      })
    }
    const u=clamp((this.age/this.swimTime-.69)/.31,0,1)
    if(u>0)this.image('shark',195+span*(.78-.49*u),h*.48+sin(t*2)*7,Math.min(span*.366,230))
    this.fly=this.fly.filter(v=>this.clock-v.born<.55)
    for(const item of this.fly){
      const u=clamp((this.clock-item.born)/.55,0,1),rise=sin(u*Math.PI)
      const x=item.x+(this.r-65-item.x)*u,y=item.y+(36-item.y)*u-rise*47
      this.glow(x,y,39);this.jewel(item.type,x,y,43-u*21+rise*16,u*.42)
    }
    const meet=this.age/this.swimTime>.82
    const label=this.approach?'上下滑，游起来':meet?'鲨鱼来啦！':r.opened>=0?'宝贝飞来啦！':'上下滑，接宝贝'
    if(this.approach){
      const next=r.mode==='question'?'游回去答题':r.mode==='event'&&!r.eventStar?'游去玩游戏':
        r.mode==='gift'&&r.opened<0?'游去开礼盒':'接着送信'
      this.pill(next,195,97,218,48,20)
    }else if(intro&&!meet){
      const story=S.story(r.id)
      this.box(195,105,337,81,24,'rgba(4,64,123,.86)','#c5f6ff',1.6)
      this.caption(story[1],171,86,16,278,white)
      this.caption(story[2],171,123,16,278,'#fff5b1')
      this.readButton(334,105,this.letterAudio(),38)
    }else{
      this.pill('第 '+(r.i+1)+' 关',195,92,134,42,19)
    }
    if(this.combo>=2&&!this.approach){
      this.pill(this.combo===3&&!this.data.low?'彩虹尾巴！':'捡到 '+this.combo+' 件',195,intro&&!meet?171:141,177,37,16,'#ad518a')
    }
    this.pill(label,195,h*.893,222,50,20)
    if(!meet&&!intro&&!this.approach)this.readButton(this.r-36,h*.893,r.opened>=0?['boost']:['swim2d'],42)
    const p=clamp(this.age/this.swimTime,0,1)
    this.box(195,h*.956,238,9,5,'#126485','#acf6fd',1.3)
    this.box(76+119*p,h*.956,Math.max(.1,p*238),8,4,'#ffe36d')
    this.pearl(76+238*p,h*.956,9,2)
  },
  picture(q,y){
    const [a,b]=q.art||[0,4],plus=q.op==='+'
    if((plus||q.op==='−')&&Math.max(q.a,q.ans)<=20){
      const total=plus?q.ans:q.a
      const cols=total>10?10:Math.max(5,total)
      const step=Math.min(47,298/cols)
      const rows=total>10?2:1
      for(let i=0;i<total;i++){
        const j=i%10, x=195+(j-(cols-1)/2)*step+(cols>5?(j>=5?3:-3):0)
        const cy=y+(Math.floor(i/10)-(rows-1)/2)*43
        const removed=!plus&&i>=q.ans
        this.fade(removed?.44:1,()=>this.jewel(plus&&i>=q.a?b:a,x,cy,step*.97))
        if(removed){this.line(x-11,cy+13,x+11,cy-13,white,5);this.line(x-11,cy+13,x+11,cy-13,'#d02952',3.1)}
      }
    }else{
      const times=q.op==='×',share=q.op==='÷'
      const keys=times?['每盒','共有 '+q.b+' 盒']:share?['一共','分到 '+q.b+' 盒里']:['原来',plus?'又捡到':'送出去']
      for(let i=0;i<2;i++){
        const x=195+(i-.5)*154
        this.box(x,y,144,105,19,i?'#fff3cd':'#d8f6ff',i?'#f9d792':'#a3eaf7',1.5)
        this.caption(keys[i],x,y-28,16,120)
        if(i&&(times||share)){
          const cols=Math.min(q.b,5),rows=Math.ceil(q.b/cols)
          for(let j=0;j<q.b;j++){
            const row=Math.floor(j/cols),n=Math.min(cols,q.b-row*cols)
            this.jewel(12,x+(j%cols-(n-1)/2)*25,y+16+(row-(rows-1)/2)*27,25)
          }
        }else{
          this.jewel(i&&plus?b:a,x-39,y+16,43)
          this.text('× '+(i?q.b:q.a),x+23,y+17,24,ink,82)
        }
      }
    }
  },
  timer(y) {
    const r=this.run,s=Math.ceil(r.ms/1000),pc=r.ms/20000
    if(this.reading){
      this.pill(this.speechRole==='explain'?'听图解，慢慢想':this.speechRole==='retry'?'再试试，你可以的':'听题中，计时暂停',195,y,215,35,16,'#066996')
    }else if(r.assist){
      this.pill(r.timeout?'时间到啦，慢慢看图解':'一起想一想，不计时',195,y,244,36,16,'#116d98')
    }else{
      this.box(195,y,273,39,20,'rgba(8,64,127,.81)','#d3faff',2)
      this.box(167,y,190,16,8,'#12517b')
      if(pc>0)this.box(72+95*pc,y,190*pc,15,8,this.gradient(y-8,16,pc<.25?['#ffeba7','#ff9b5a']:['#dbff9f','#4feab8']))
      this.text(s,281,y,19,'#fffbdc')
      this.caption('秒',307,y-1,15,29,'#fffbdc')
    }
  },
  quizView(){
    const r=this.run,q=r.qs[r.i],{h,time:t,wide}=this
    const base=(h-710)/2
    const missed=this.clock-this.missAt<1.35
    const xshake=!this.data.low&&missed?Math.max(0,1-(this.clock-this.missAt)*2)*sin(this.clock*38)*6:0
    const has=r.assist&&this.guide
    const y=base+(has?174:253)
    const qTop=has?y-3:y
    const artY=has?base*.63+85:base+134
    const sw=wide?220:has?76:135
    const side=Math.min(365,this.w*.336)
    const ax=wide?195-side:108
    const tx=wide?195+side:300
    this.hero(ax,wide?this.h*.41:artY+sin(t*2)*4,wide?293:has?126:198,-.054)
    this.image('shark',tx,wide?this.h*.4:artY+sin(t*2+2)*5,sw,missed?-.13+.06*sin(t*15):.038)
    this.timer(y-41)
    const bh=has?455:341
    this.panel(195,qTop+bh/2,350,bh,28)
    const type=label(q)
    const [title,py]=missed?['再试试','zài shì shi']:vocabulary[type]
    this.caption(title,195,qTop+33,22,218,missed?'#ba542f':'#12628d',{py,small:15})
    this.readButton(323,qTop+33,sentence(q))
    const selected=r.chosen[0]
    const dots=pearls(q,selected)
    const expr=equation(q,selected)
    if(q.kind==='word'&&!has)this.picture(q,qTop+117)
    else if(q.kind==='seq'&&!has){
      for(let j=0;j<5;j++){
        const x=195+(j-2)*62
        this.box(x,qTop+120,47,53,19,j===4?'#ffdc76':'#d8f5ff',j===4?'#f69e3e':'#93e1f5',2)
        this.text(j===4?'?':q.seq[j],x,qTop+120,24,ink,42)
        if(j<4)this.text('→',x+31,qTop+120,17,'#1676a7',17)
      }
    }else{
      const compare=q.kind==='compare'
      const show=dots&&!has&&(!compare||q.other<=20)&&!(q.kind==='pair'&&selected>=q.ans)
      this.text(expr,195+xshake,qTop+(has?90:show?80:118),show?32:36,ink,306,800)
      if(show&&compare){
        this.pearlRows(dots,117,qTop+137,5.8,13)
        this.text('?',195,qTop+137,22,'#1274a1')
        this.pearlRows(Array(q.other).fill('blue'),273,qTop+137,5.8,13)
      }else if(show)this.pearlRows(dots,195,qTop+136,10.7,26)
    }
    if(has){
      this.diagram(q,qTop+134)
      const active=this.reading&&this.speechRole==='explain'
      this.round('explain',active?'停止讲解':'听图解',active?'pause':'sound',329,qTop+154,()=>{
        this.explainAt=this.clock
        this.say(narration(q,help(q)),'explain')
      },33)
    }
    const optionsY=qTop+(has?332:213)
    const pair=q.kind==='pair',compare=q.kind==='compare'
    const cols=pair||compare?3:2
    const ww=cols===3?92:140,hh=compare?91:54
    q.options.forEach((n,j)=>{
      const x=195+(j%cols-(cols-1)/2)*(ww+13),yy=optionsY+Math.floor(j/cols)*68+(compare?29:0)
      const picked=r.chosen.includes(n)
      const tried=missed && (Array.isArray(r.miss)?r.miss.includes(n):r.miss===n)
      const palette=tried?'rose':picked?'gold':'blue'
      this.plaque(x+xshake,yy,ww,hh,palette,26,4)
      if(!compare&&cols===2)this.pearl(x-ww*.334,yy,10,(j+1)%4)
      this.text(n,x+(cols===2?8:0)+xshake,yy-(compare?17:0),compare?33:27,tried?'#ad3158':'#08467a',ww-35,800)
      if(compare){
        this.caption(['小于','等于','大于'][j],x,yy+17,17,82)
      }
      this.hit('answer'+j,'选择 '+n,x,yy,ww,hh+5,()=>this.answer(n))
    })
    const helpTitle=has?'收起图解':'看图解'
    this.plaque(195,base+660,190,54,'blue',27,3)
    this.icon('lamp',131,base+660,13,'#118dc5')
    this.caption(helpTitle,210,base+659,19,132,ink,{small:13})
    this.hit('help',helpTitle,195,base+660,190,57,()=>{
      if(has){this.silence();this.guide=0}else this.reveal()
    })
  },
  pearlRows(dots,x,y,r,dx,frame=false,step=0){
    const count=dots.length,cols=frame?10:Math.min(10,count)
    const rows=count>10?2:1
    const dy=dx*1.18
    if(frame)for(let j=0;j<rows;j++){
      this.box(x,y+(j-(rows-1)/2)*dy,dx*10.4,dy-1,9,
        step===j+1?'#fff1b4':'#eefcff',step===j+1?'#e8a32a':'#abdce8',1.3)
    }
    for(let i=0;i<(frame?rows*10:count);i++){
      const col=i%10
      const xx=x+(col-(cols-1)*.5)*dx+(cols>5?(col>=5?1:-1)*dx*.13:0)
      const yy=y+(Math.floor(i/10)-(rows-1)*.5)*dy
      const color=dots[i]
      if(!color)this.dot(xx,yy,r*.79,'#fbfeff','#b4dce7',1)
      else if(color==='hole')this.dot(xx,yy,r,'#fffcdb','#df8b20',1.9)
      else {
        this.pearl(xx,yy,r,color==='gold'?2:1)
        if(color==='cross')this.line(xx-r*.8,yy+r*.8,xx+r*.8,yy-r*.8,'#c72e52',Math.max(1.9,r*.31))
      }
    }
  },
  diagram(q,top) {
    const z=help(q),[a,b,v]=z.vals
    this.box(195,top+71,317,146,18,'#d7f4ff','#b8e3ef')
    const tag=(str)=>this.caption(str,195,top+90,16,277,'#156583')
    const eq=(str)=>this.text(str,195,top+125,21,ink,291,800)
    if(z.type==='dots') {
      const steps=bridge(q)
      const second=this.data.low||this.clock-this.explainAt>(q.op==='+'?2.8:2.3)
      const highlight=steps?((q.op==='+')===second?2:1):0
      const dots=pearls(q)
      this.pearlRows(dots,190,top+37,9.5,22,q.kind!=='missing',highlight)
      if(steps){
        const phases=[q.a+' '+q.op+' '+steps[0]+' = 10','10 '+q.op+' '+steps[1]+' = '+q.ans]
        for(let j=0;j<2;j++){
          const active=Number(second)===j
          const y=top+88+j*35
          this.box(195,y,243,31,12,active?'#ffecaa':'#f0fbff')
          this.dot(98,y,11,active?'#b76119':'#227fa5')
          this.text(j+1,98,y,14,white)
          this.text(phases[j],205,y,20,active?'#874316':ink)
        }
      }else{
        tag(q.kind==='missing'?(q.op==='+'?'数空位':'数划掉的'):(q.op==='+'?'合起来':'数剩下的'))
        eq(z.lines[1])
      }
      return
    }else if(z.type==='array'){
      const dx=Math.min(13,64/a)
      for(let i=0;i<a;i++)for(let j=0;j<b;j++){
        this.dot(195+(j-(b-1)/2)*16,top+39+(i-(a-1)*.5)*dx,Math.min(5,dx*.4),i%2?'#dd8746':'#16a5cd')
      }
    }else if(z.type==='split') {
      if(z.product){
        const w=220/a
        for(let i=0;i<a;i++){this.box(85+w*(i+.5),top+39,w-2,32,6,i%2?'#ffe7a8':'#fff')
          this.text(b,85+w*(i+.5),top+39,17,ink,w-4)}
      }else {
        const aw=55+130*a/v
        this.box(63+aw/2,top+26,aw,30,8,'#fff')
        this.box(63+aw+(240-aw)/2,top+26,240-aw,30,8,'#ffe59a')
        this.text(a,63+aw/2,top+26,18);this.text(b,63+aw+(240-aw)/2,top+26,18)
        this.line(65,top+48,301,top+48,'#4d92b7',2)
        this.text(v,183,top+62,17)
      }
    }else if(z.type==='compare') {
      const d=Math.max(a,b)
      ;[a,b].forEach((u,i)=>{
        const y=top+23+i*32
        this.text(u,93,y,19)
        this.box(118+92*u/d,y,184*u/d,21,7,i?'#ffbd63':'#40c8d9')
      })
    }else {
      for(let i=0;i<3;i++) {
        const x=174+(i-1)*94
        this.box(x,top+44,66,38,11,i===2?'#ffe694':'#fff')
        this.text(z.vals[i],x,top+44,18,ink,61)
        if(i<2){
          this.text('→',x+47,top+47,23,'#0d709b')
          this.text(i===0?(z.first|| (q.kind==='seq'?z.sign:'')):z.sign,x+47,top+15,14,'#0d709b',51)
        }
      }
    }
    if(z.type==='compare'){
      tag(a===b?'一样长':'开口朝大数')
      eq(q.a+' '+q.op+' '+q.b+' = '+a+'     '+a+' '+q.ans+' '+b)
    }else if(q.kind==='pair'){
      tag('点两个数')
      eq(a+' + '+b+' = '+v)
    }else if(q.kind==='seq'){
      tag((q.op==='+'?'每次多 ':'每次少 ')+q.b)
      eq(z.lines[1])
    }else if(z.product){
      tag('分成 '+a+' 组，每组 '+b+' 个')
      eq(z.lines[1])
    }else if(q.op==='%'){
      this.text(Math.floor(q.a/q.b)+' × '+q.b+' = '+a,195,top+91,19)
      eq(v+' − '+a+' = '+b)
    }else {
      z.lines.forEach((s,i)=>{
        const text=s.replace(/^[^0-9]*/,'')
        this.caption((i?'再算 ':'先算 ')+text,195,top+89+i*36,17,296,'#15547c')
      })
    }
  },
  rightView(){
    const {h,time:t,run:r}=this,q=r.qs[r.i]
    const u=this.data.low?1:clamp(this.age/.61,0,1)
    const info=q.kind==='pair'?r.chosen.join(' + ')+' = '+q.ans:q.lines?q.a+' '+q.op+' '+q.b+' = '+q.ans:q.formula.replace(/[？?○]/,String(q.ans))
    this.hero(124+15*u,h*.34+sin(t*2)*5,231,-.08)
    this.image('shark',310,h*.349+sin(t*5)*9,150,-.16+.14*sin(t*3.9))
    this.glow(195,h*.51,101);this.pearl(195,h*.51,34,2)
    this.shine(212,h*.477,11+4*sin(t*6))
    this.title(['第一盏灯亮啦！','来玩小游戏！','第三盏灯亮啦！','去开礼盒！','信送到啦！'][r.i],195,h*.611,28)
    this.pill(info,195,h*.704,281,52,23)
    const travel=clamp((this.age-.46)/.66,0,1)
    if(!this.data.low&&travel>0){
      const x=195+(r.i-2)*30*travel
      this.pearl(x,h*.51*(1-travel)+36*travel,26-14*travel,2)
    }
  },
}

},
'./screens':function(require,module){
'use strict'
const {routes,friends,nicknames,nextRoute,nextStamp,story}=require('./sea')
const {grades,levels,ranges,getRules}=require('./math')
const {clamp,ink,white}=require('./paint')
const {treasures}=require('./treasure')
const sin=Math.sin
module.exports={
  homeView(){
    const {l,r,w,h,time:t,profile:p}=this
    const side=w>635, mid=w>500
    const logoW=side?Math.min(535,w*.57):Math.min(w*.93,465)
    const dy=side?.169:.187
    const py=h*dy+sin(t*1.48)*3
    const field=Math.min(1030,w*.94)
    const mx=side?195-field*.196:195-Math.min(40,w*.09)
    const mw=side?field*.59:Math.min(402,w*.789)
    const my=h*(side?.506:.426)+sin(t*1.9)*7
    const sx=side?195+field*.32:195+w*.25
    const sy=h*(side?.51:.608)+sin(t*1.7+2)*7
    const sw=side?field*.335:Math.min(192,w*.43)
    const px=side?195+field*.126:Math.min(195+w*.394,mx+mw*.607)
    const pearlY=side?my-12:my-28
    if(side) {
      this.image('jelly',l+w*.078,h*.254+9*sin(t*1.27),72,-.23)
      this.image('jelly',l+w*.129,h*.197+8*sin(t*1.27+1),38,.24)
      this.image('fish',r-w*.133,h*.249+sin(t)*8,68,.17)
      this.image('fish',r-w*.078,h*.212+sin(t+.8)*5,43,.21)
    }
    if(!side){
      this.bubble(l+36,h*.301+sin(t)*4,15);this.bubble(l+55,h*.281+sin(t)*4,6)
      this.bubble(r-42,h*.308+sin(t)*4,8)
    }
    this.image('logo',195,py,logoW)
    const ly=Math.max(20,py-logoW*.167-9)
    ;['cǎi','hóng','měi','rén','yú'].forEach((word,i)=>{
      const lx=195+[-.334,-.169,.005,.171,.313][i]*logoW
      this.text(word,lx,ly,Math.min(20,logoW*.044),'#fffdec',logoW*.15,800,'#044b89',3.5)
    })
    this.shine(195-logoW*.366,py-8,7+sin(t*2)*5)
    this.shine(195+logoW*.295,py-30,6+sin(t*1.46)*5)
    this.glow(px,pearlY,side?60:37)
    this.pearl(px,pearlY,side?21:13)
    this.shine(px+9,pearlY-11,8+sin(t*2)*5)
    this.hero(mx,my,mw,-.046+.024*sin(t*1.9+.57))
    this.image('shark',sx,sy,sw,side?.045:-.012+sin(t*1.9+1)*.04)
    const companion=p.buddy>=0?friends[p.buddy][0]:'fish'
    this.image(companion,side?mx-mw*.31:195-w*.259,side?my+mw*.24:h*.61+sin(t*2)*8,side?94:73,-.19,true)
    if(!side&&companion==='fish')this.image('fish',195-w*.384,h*.573+sin(t*2+1)*6,40,.06,true)
    const hello=()=>{this.burst(px,pearlY,14);this.say(['intro'])}
    this.hit('mermaid','听小蓝介绍玩法',mx,my,mw,mw*.49,hello)
    this.hit('shark','听鲨鱼邮差介绍玩法',sx,sy,sw,sw*.58,hello)
    this.hit('pearl','会说话的珍珠',px,pearlY,58,58,hello)
    this.round('sound',this.data.sound?'关闭声音':'开启声音',this.data.sound?'sound':'mute',l+36,36,()=>this.sound())
    this.round('settings','冒险设置','gear',r-36,36,()=>this.openSettings('home'))
    {
      const by=side?h*.34:h*.612,pos=side?this.r-59:167
      this.jewel(15,pos,by-12+sin(t*2.8)*3,53)
      this.pill('宝贝',pos,by+29,68,32,15)
      this.hit('collection','我的宝贝',pos,by,85,92,()=>this.openCollection('home'))
    }
    const y=h*(side?.771:.765)
    const bw=side?278:246,bh=side?70:66
    this.button('start',p.run?'继续冒险':'开始冒险',195,y,bw,bh,()=>{
      this.note('right')
      if(p.run)this.continueRun();else this.go('map')
    },'gold',29,'play')
    this.shine(195+bw*.424,y-bh*.35,8+sin(t*1.78)*3)
    this.shine(195-bw*.427,y+bh*.333,6+sin(t*3)*3)
    const y2=y+(side&&!p.run?85:73)
    this.plaque(121,y2,133,49,'blue',24,3,2)
    this.icon('book',82,y2,12,'#1687bc')
    this.caption(grades[this.data.grade],128,y2-1,16,66,ink)
    this.icon('next',169,y2,8,'#1994b6')
    this.hit('level','选择年级和难度',121,y2,133,48,()=>this.openSettings('home'))
    this.plaque(269,y2,133,49,'blue',24,3,2)
    this.image('shell',224,y2-2,42,-.16)
    this.caption('伙伴图鉴',284,y2-1,16,87,ink)
    this.hit('album','伙伴图鉴',269,y2,133,48,()=>this.go('album'))
    if(p.run){
      this.pill('另选航线',195,y2+52,120,32,15)
      this.hit('new','另选航线',195,y2+55,135,42,()=>this.go('map'))
    }
  },
  header(title,back,size=28) {
    this.round('back','返回','back',this.l+36,37,back)
    this.title(title,195,38,size,246)
  },
  mapView() {
    const {profile:p,data:d,h,w}=this
    const routeW=Math.min(w-44,515), hh=Math.min(153,(h-290)/3)
    this.header('今天去哪儿？',()=>this.home())
    this.readButton(this.r-36,37,['journey'],42)
    this.pill('点一个伙伴，去送信',195,99,265,43,17)
    const top=134+Math.max(0,(h-710)*.15)
    routes.forEach((route,i)=>{
      const y=top+hh/2+i*(hh+18)
      const id=nextStamp(p,i), name=story(id)[0], friend=friends[Math.floor(id/3)]
      const n=p.stamps.filter(st=>Math.floor(st/6)===i).length
      this.plaque(195,y,routeW,hh,'blue',25,5)
      this.c.save()
      this.path(195-routeW/2+2,y-hh/2+2,routeW-4,hh-4,23);this.c.clip()
      const bg=this.background(route.bg,true)
      const scale=Math.max(routeW/bg.width,hh/bg.height)
      this.c.drawImage(bg,195-bg.width*scale/2,y-bg.height*scale/2,bg.width*scale,bg.height*scale)
      const fade=this.c.createLinearGradient(195-routeW/2,0,195+routeW/2,0)
      fade.addColorStop(0,'rgba(10,40,108,.83)');fade.addColorStop(.66,'rgba(6,57,121,.37)');fade.addColorStop(1,'rgba(36,76,100,.02)')
      this.c.fillStyle=fade;this.c.fillRect(195-routeW/2,y-hh/2,routeW,hh)
      this.c.restore()
      const left=195-routeW/2+23
      this.caption(route.name,left,y-36,23,174,'#fffad6',{left:true,outline:'#164577'})
      this.caption(friend[1],left,y+9,17,152,white,{left:true,outline:'#184e7a'})
      for(let k=0;k<6;k++) {
        const x=left+k*20+6
        if(k<n)this.pearl(x,y+45,7,2);else this.dot(x,y+45,6,'#1b6395','#94d3f6',1.5)
      }
      this.image(friend[0],195+routeW/2-95,y+sin(this.time*2+i*3)*4,hh*.85)
      this.plaque(195+routeW/2-31,y,36,36,'gold',20,2,1.5)
      this.icon('next',195+routeW/2-31,y,10,'#a25116')
      this.hit('route'+i,route.name+'，'+friend[1]+'，'+name,195,y,routeW,hh,()=>{
        this.note('pop')
        if(p.run){this.wanted=i;this.go('replace')}else this.start(i)
      })
    })
    const label=grades[d.grade]+' · '+levels[p.level]+' · 调难度'
    this.button('mapSettings',label,195,h-69,306,52,()=>this.openSettings('map'),'blue',17,'gear')
  },
  replaceView(){
    this.panel(195,this.h*.5,346,310)
    const y=this.h*.5
    this.image('shark',195,y-158,134)
    this.caption(this.run.route===this.wanted?'重新开始吗？':'换一封信吗？',195,y-94,23)
    this.caption('要从第 1 关开始哦',195,y-51,16,310)
    this.caption('宝贝和邮票都还在',195,y-17,16)
    this.button('keep','接着上次玩',195,y+33,238,50,()=>this.continueRun(),'gold')
    this.button('replace',this.run.route===this.wanted?'重新开始':'换一封信',195,y+99,208,42,()=>{this.profile.run=null;this.start(this.wanted)})
    this.round('back','取消','back',this.l+36,37,()=>this.go('map'))
  },
  settingsView(){
    const {data:d,profile:p,h}=this
    const top=(h-665)/2
    const done=()=>{this.save();this.go(this.back)}
    this.header('冒险设置',done)
    this.panel(195,top+333,350,535)
    const options=(row,labels,value,y,apply)=>{
      labels.forEach((v,i)=>{
        this.button(row+i,v,195+(i-1)*105,top+y,95,43,()=>{
          this.note('pop');apply(i);this.save()
        },i===value?'gold':'blue',17)
      })
    }
    const rule=getRules(d.grade,p.level,p.focus)
    this.caption('选择年级',195,top+94,16,220,'#226487')
    options('grade',grades,d.grade,139,i=>{d.grade=i})
    this.caption('难度',195,top+188,16,160,'#226487')
    options('difficulty',levels,p.level,232,i=>{p.level=i;if(!getRules(d.grade,i,0).times)p.focus=0})
    this.caption(rule.onlyTimes?(rule.remainder?'乘法、除法和余数':'表内乘除'):
      rule.focus===1?(rule.big?'三位数加减':'100 以内加减'):ranges[d.grade][p.level][1],195,top+284,16,312)
    if(getRules(d.grade,p.level,0).times) {
      options('focus',['综合','加减','乘除'],p.focus,333,i=>{p.focus=i})
    } else {
      this.box(195,top+330,304,39,12,'#e0f6ff')
      this.caption('填空、凑数、找规律、比大小',195,top+330,15,292,'#2e7198')
    }
    this.caption('每题 20 秒，到时一起看图解。',195,top+381,15,311,'#326891')
    this.line(54,top+410,336,top+410,'#c5e9f2')
    const toggle=(id,title,y,flag,fn)=>{
      this.caption(title,64,top+y,17,175,ink,{left:true})
      this.box(292,top+y,68,34,18,flag?'#16bda8':'#adc7d9')
      this.dot(292+(flag?16:-16),top+y,13,white)
      this.caption(flag?'开':'关',292+(flag?-14:14),top+y-1,13,27,flag?'#004d52':'#254b70',{small:10})
      this.hit(id,title+(flag?'开':'关'),195,top+y,285,46,fn)
    }
    toggle('sound','游戏声音',433,d.sound,()=>this.sound())
    toggle('autoRead','读故事和提示',479,d.sound&&d.autoRead,()=>{d.autoRead=!(d.sound&&d.autoRead);if(!d.sound)this.sound();else this.save()})
    toggle('motion','减少动态效果',525,d.low,()=>{d.low=!d.low;this.save()})
    this.caption(p.run?'新难度从下一封信开始':'想听题，点小喇叭',195,top+570,14,309,'#285e84')
    this.button('ok','选好了',195,top+641,242,54,done,'gold',22,'check')
  },
  albumView(){
    const {profile:p,h}=this
    this.header('伙伴图鉴',()=>this.home())
    this.jewel(15,this.r-40,35,50)
    this.hit('collection','我的宝贝',this.r-40,35,60,60,()=>this.openCollection('album'))
    const count=new Set(p.stamps.map(n=>Math.floor(n/3))).size
    const y0=(h-710)*.5
    this.pill('伙伴 '+count+'/6     故事邮票 '+p.stamps.length+'/18',195,y0+96,263,36,16)
    friends.forEach((a,i)=>{
      const x=195+(i%2-.5)*173,y=y0+201+Math.floor(i/2)*148
      const have=p.stamps.filter(n=>Math.floor(n/3)===i)
      const active=p.buddy===i
      this.plaque(x,y,156,133,active?'gold':'blue',22,4)
      if(have.length)this.image(a[0],x,y-25,69,sin(this.time*2+i)*.1)
      else {
        this.fade(.19,()=>this.image(a[0],x,y-21,79))
        this.title('?',x,y-19,30)
      }
      this.caption(have.length?a[1]:routes[Math.floor(i/2)].name,x,y+21,16,139)
      for(let j=0;j<3;j++){
        if(have.includes(i*3+j))this.pearl(x+(j-1)*22,y+46,7,active?0:2)
        else this.dot(x+(j-1)*22,y+46,6,'#93c5d3','#fff',1)
      }
      if(active)this.icon('check',x+53,y-44,10,'#954016')
      this.hit('friend'+i,have.length?a[1]:'去'+routes[Math.floor(i/2)].name+'送信',x,y,156,135,()=>{
        if(!have.length){
          this.wanted=Math.floor(i/2)
          if(p.run)this.go('replace')
          else this.start(this.wanted)
          return
        }
        this.friend=i;this.stamp=have[have.length-1];this.go('stamp');this.tell(['begin'+this.stamp,'end'+this.stamp])
      })
    })
    this.pill('累计 '+p.total+' 题    一次答对 '+p.first+' 题',195,y0+603,266,35,16)
    if(count===6)this.button('parade','星光巡游',195,y0+661,230,49,()=>this.parade('album'),'gold')
    else this.pill(count?'点伙伴听故事，点问号送信':'点问号，去送信',195,y0+663,314,39,16)
  },
  stampView(){
    const i=this.friend,a=friends[i],p=this.profile,y=this.h*.5
    const s=story(this.stamp)
    this.header('故事邮票',()=>this.go('album'))
    this.panel(195,y,343,497)
    this.image(a[0],195,y-155+sin(this.time*2)*4,144)
    this.caption(a[1],195,y-64,21)
    this.caption('选一封信，听故事',195,y-23,15,305,'#107485')
    const n=this.stamp%3
    for(let j=0;j<3;j++){
      const x=195+(j-1)*91,id=i*3+j
      if(p.stamps.includes(id))this.button('story'+j,'第 '+(j+1)+' 封',x,y+27,78,41,()=>{
        this.stamp=id;this.silence();this.say(['begin'+id,'end'+id])
      },j===n?'gold':'blue',15)
      else this.caption('待送达',x,y+27,15,80,'#53778b')
    }
    this.caption(s[0],195,y+85,21,199)
    this.readButton(321,y+92,['begin'+this.stamp,'end'+this.stamp],38)
    this.caption(s[3],195,y+131,17,312)
    this.caption(s[4],195,y+174,17,312)
    this.button('equip','一起游吧',195,y+242,221,54,()=>{
      p.buddy=i;this.dive(Math.floor(i/2))
    },'gold',21,'play')
    if(p.buddy===i)this.button('rest','让伙伴休息',195,y+307,173,44,()=>{
      p.buddy=-1;this.save();this.go('album');this.note('right')
    },'blue',16)
  },
  parade(from) {
    this.paradeBack=from;this.go('parade');this.note('win')
  },
  paradeView(){
    const {h,w,time:t}=this
    this.title(this.profile.stamps.length===18?'彩虹邮局的盛会':'星光大巡游',195,h*.149,32)
    this.hero(195,h*.434+sin(t*2)*6,270)
    this.image('shark',242,h*.625+sin(t*2+1)*9,138)
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3+t*.48
      const x=195+sin(a)*Math.min(w*.397,350),y=h*(.49+Math.cos(a)*.275)
      this.glow(x,y,45);this.image(friends[j][0],x,y,73,Math.cos(a)*.16,Math.cos(a)>0)
    }
    this.title('你的光，照亮了每个家！',195,h*.817,20)
    this.button('back',this.paradeBack==='album'?'回图鉴':'回到终点',195,h*.914,211,51,()=>this.go(this.paradeBack),'gold')
  },
  nextFriend(){
    return Math.floor(nextStamp(this.profile,nextRoute(this.profile,this.result.route))/3)
  },
  endAudio(){
    return ['end'+this.result.id,this.result.festival?'parade':'next'+this.nextFriend()]
  },
  endView(){
    const r=this.result,s=story(r.id),i=Math.floor(r.id/3),next=this.nextFriend()
    const y=(this.h-710)/2,t=this.time
    const prize=r.opened>=0?r.gifts[r.opened]:-1
    this.title(r.festival===2?'18 封信都送到啦！':r.festival?'伙伴到齐啦！':'闯过 5 关啦！',195,y+44,31,345)
    // These are the same five pearl lights that filled up during the swim.
    for(let j=0;j<5;j++){
      const x=195+(j-2)*34,cy=y+94+(j-2)**2*2
      const u=this.data.low?1:clamp((this.age-j*.095)*5,0,1)
      this.glow(x,cy,18+u*7);this.pearl(x,cy,10+u*2,2)
      this.shine(x+7,cy-7,3+u*3+sin(t*3+j))
    }
    this.hero(126,y+184+sin(t*2)*5,222,-.055)
    this.image(friends[i][0],302,y+178+sin(t*2+2)*5,116)
    this.panel(195,y+355,349,204,30)
    this.caption(nicknames[i]+'谢谢你！',186,y+294,23,245,'#075d92')
    this.readButton(327,y+294,this.endAudio(),40)
    this.caption(s[3],195,y+349,18,315)
    this.caption(s[4],195,y+392,18,315)
    if(prize>=0){
      const name=treasures[prize]
      this.box(195,y+450,247,52,26,this.gradient(y+424,52,['#fff9dc','#ffe6a3']),'#fff',3)
      this.jewel(prize,106,y+450,51,.09*sin(t*3))
      this.caption((r.freshGift?'点亮了':'开出了')+name,216,y+449,18,183,'#85400e')
      this.shine(87,y+437,7+sin(t*3)*3)
      this.hit('prize','查看宝贝'+name,195,y+450,247,52,()=>this.openCollection('end'))
    }
    const action=r.festival?'去看巡游':'去帮'+nicknames[next]
    this.plaque(195,y+549,325,80,'gold',40,5)
    this.dot(76,y+549,33,'#fff9d4','#fff',2)
    if(r.festival)this.image('shell',76,y+547,59)
    else this.image(friends[next][0],76,y+548+sin(t*2)*2,57)
    this.caption(action,212,y+547,27,171,'#79360e')
    this.icon('play',319+sin(t*3)*2,y+549,13,'#843510')
    this.hit('another',action,195,y+549,325,85,()=>{
      if(r.festival){r.festival=0;this.parade('end')}else this.dive(nextRoute(this.profile,r.route))
    })
    this.button('home','回首页',111,y+648,144,51,()=>this.home(),'blue',18)
    this.button('collection','看宝贝',279,y+648,144,51,()=>this.openCollection('end'),'blue',18)
  },
  pauseView(){
    this.targets=[]
    this.c.fillStyle='rgba(6,34,84,.55)';this.c.fillRect(this.l-this.edge,this.t,this.w+2*this.edge,this.b-this.t)
    const y=this.h*.5
    this.panel(195,y,321,312)
    this.image('shell',195,y-158,100)
    this.caption('休息一会儿',195,y-84,23)
    this.caption('进度已暂停',195,y-39,16,242,'#316580')
    this.button('resume','接着玩',195,y+18,222,54,()=>this.resume(),'gold',21,'play')
    this.button('home','回首页',195,y+95,182,46,()=>this.home(),'blue',18)
  }
}

},
'./sea':function(require,module){
'use strict'
const T=require('./treasure')
const {shuffle,generate,correct,getRules}=require('./math')
const routes=[
  {name:'珊瑚花园',bg:'reef',obj:['颗珍珠','枚贝壳','朵海花'],color:'#02ab9f'},
  {name:'月光水湾',bg:'lagoon',obj:['盏小灯','颗星星','个音符'],color:'#8161d7'},
  {name:'珍珠王宫',bg:'palace',obj:['枚邮票','封请帖','颗宝石'],color:'#dc6394'}
]
// A stamp is a letter really delivered. Each route tells two intertwined stories.
const friends=[
  ['fish','小丑鱼橘橘','橙子汽水',[
    ['逗弟弟笑','橘橘的弟弟不开心。','送一串泡泡，逗他笑吧！','泡泡碰了碰弟弟的鼻尖。','弟弟开心地笑了！'],
    ['奶奶的花','奶奶家门口光秃秃的。','帮橘橘送些花籽吧！','一朵、两朵，花开啦！','奶奶摘了一朵送给你！'],
    ['小鱼回家','天黑了，小鱼找不到家。','快送一盏贝壳灯吧！','贝壳灯一闪一闪。','小鱼跟着光游回了家！']
  ]],
  ['turtle','小海龟豆豆','青柠海风',[
    ['慢慢也能到','豆豆游得慢，怕迟到。','送张地图，带他去舞会！','豆豆赶上了舞会！','大家跟着他慢慢跳。'],
    ['海草秋千','小虾想荡秋千。','送根海草当绳子吧！','小虾一荡，荡得好高！','他看见了远处的鲸鱼。'],
    ['背上的花园','小鱼想躲太阳。','给豆豆送些海草种子吧！','豆豆背上长出一把绿伞。','小鱼都来乘凉啦！']
  ]],
  ['jelly','水母星星','紫藤星雨',[
    ['月亮灯','星星的灯笼不亮了。','送五颗珍珠，拼个月亮！','星星提着月亮灯。','她一转圈，海里就亮了！'],
    ['跟影子跳舞','星星上台前有点怕。','写封信给她加油吧！','星星读完信，跳起了舞。','她的影子也跳了起来！'],
    ['萤火小夜灯','小虾怕黑，睡不着。','帮星星送一盏小夜灯！','灯光落在小虾的枕头上。','小虾做了个甜甜的梦。']
  ]],
  ['whale','小鲸鱼蓝蓝','海蓝音符',[
    ['一起唱歌','蓝蓝想找朋友唱歌。','帮他把歌声送到对面！','对面也传来了歌声！','两头鲸鱼一起唱起了歌。'],
    ['喷泉彩虹','深海的小鱼想看彩虹。','给蓝蓝送一瓶阳光吧！','噗！蓝蓝喷出一串水花。','七色彩虹挂在了水面上！'],
    ['安静的生日','小海马过生日，怕吵。','帮蓝蓝送一首安静的歌！','蓝蓝把歌吹成了泡泡。','小海马抱住了一个！']
  ]],
  ['horse','海马卷卷','蜜糖流星',[
    ['第一封信','卷卷想和章鱼做朋友。','帮害羞的卷卷送封信吧！','章鱼抱了抱卷卷。','他们成了好朋友！'],
    ['小小领队','卷卷带队，个子太小。','送他一面小红旗吧！','卷卷举起小红旗。','大家看见他，排好了队！'],
    ['写给明天','卷卷想留住今天的笑声。','送他一个会录音的海螺！','卷卷把海螺放在耳边。','听，里面还有你的笑声！']
  ]],
  ['octopus','章鱼桃桃','桃花泡泡',[
    ['七彩邀请函','桃桃画请帖，没墨水了。','送些彩色珍珠给她吧！','桃桃画出了彩虹请帖。','小螃蟹也来跳舞啦！'],
    ['谁来做客','画里的城堡空空的。','把朋友们的脚印送去吧！','门口多了一串小脚印。','猜猜，谁来做客了？'],
    ['最后一颗星','桃桃在做一顶皇冠。','快送去最后一颗星！','星星亮了，皇冠做好啦！','桃桃把它戴在了浪花上。']
  ]]
]
const colors=['#ffbc56','#66ffe2','#efa4ff','#8bebff','#ffec72','#ffa4bf']
const nicknames=friends.map(f=>f[1].slice(-2))
const STORE='mermaid.starlight.v1'
function newProfile() {
  return T.upgrade({level:1,focus:0,seen:[],visits:[0,0,0],stamps:[],buddy:-1,run:null,total:0,first:0,record:0,lastEvent:-1})
}
function readSave(data) {
  if(data && data.v===1 && [0,1,2].includes(data.grade) && Array.isArray(data.profiles) && data.profiles.length===3
    && data.profiles.every(p=>p && Array.isArray(p.stamps) && Array.isArray(p.visits) && Array.isArray(p.seen)
    && [0,1,2].includes(p.level) && (!p.run || (Array.isArray(p.run.qs)&&p.run.qs.length===5)))) {
      if(typeof data.autoRead!=='boolean')data.autoRead=true
      data.profiles.forEach(T.upgrade)
      return data
    }
  return {v:1,grade:0,sound:true,autoRead:true,low:false,profiles:[newProfile(),newProfile(),newProfile()]}
}
function nextStamp(p,route) {
  const visit=p.visits[route]%6
  return (route*2+visit%2)*3+Math.floor(visit/2)
}
// Meet both neighbours in one sea, then visit the next. Prefer a new
// stamp even after the player has chosen routes in a different order.
function nextRoute(p,last=p.lastRoute){
  if(!p.stamps.length)return 0
  if(!routes[last])last=Math.floor((p.stamps[p.stamps.length-1]||0)/6)
  const start=p.visits[last]%2===1?last:(last+1)%routes.length
  for(let i=0;i<routes.length;i++){
    const route=(start+i)%routes.length
    if(!p.stamps.includes(nextStamp(p,route)))return route
  }
  return start
}
function story(id) {return friends[Math.floor(id/3)][3][id%3]}
function startRun(data,route) {
  const g=data.grade, p=data.profiles[g], id=nextStamp(p,route)
  const config=getRules(g,p.level,p.focus)
  const qs=generate(g,p.level,p.focus,p.seen,shuffle(routes[route].obj))
  // Move reused facts to the end without evicting other unseen facts.
  const keys=qs.map(q=>q.key)
  p.seen=p.seen.filter(k=>!keys.includes(k)).concat(keys).slice(-800)
  const voyage=T.planVoyage(p,config)
  p.run={...voyage,id,route,config,qs,i:0,mode:'letter',ms:20000,wrong:0,assist:false,timeout:false,
    log:[],chosen:[],caught:[],eventStar:false,flips:[],solved:[],step:0}
  return p.run
}
function enterMath(run) {
  run.mode='question';run.ms=20000;run.wrong=0;run.assist=false;run.timeout=false
  run.chosen=[];run.miss=null
}
function tick(run,dt) {
  if(run.mode!=='question'||run.assist)return false
  run.ms=Math.max(0,run.ms-dt)
  if(!run.ms) {run.assist=true;run.timeout=true;return true}
  return false
}
function answer(run,value) {
  if(run.mode!=='question')return false
  const q=run.qs[run.i]
  if(!correct(q,value)) {
    run.wrong++
    run.miss=value
    run.chosen=[]
    if(run.wrong>=2)run.assist=true
    return false
  }
  run.log.push({first:!run.wrong,help:run.assist,onTime:!run.timeout})
  run.mode='right'
  return true
}
function advance(data) {
  const p=data.profiles[data.grade],r=p.run
  if(!r||r.mode!=='right')return
  r.i++
  if(r.i===r.qs.length) {
    const oldCount=p.stamps.length
    const before=new Set(p.stamps.map(n=>Math.floor(n/3))).size
    if(!p.stamps.includes(r.id)) p.stamps.push(r.id)
    const after=new Set(p.stamps.map(n=>Math.floor(n/3))).size
    r.festival=oldCount<18&&p.stamps.length===18?2:before<6&&after===6?1:0
    r.fresh=oldCount<p.stamps.length
    p.visits[r.route]++
    p.lastRoute=r.route
    p.lastEvent=r.event
    p.total+=r.log.length
    p.first+=r.log.filter(s=>s.first).length
    p.record=Math.max(p.record,r.caught.length)
    if(p.buddy===-1 && p.stamps.length===1)p.buddy=Math.floor(r.id/3)
    r.mode='end'
    p.run=null
    return r
  }
  r.mode=r.i===2?'event':r.i===4?'gift':'swim'
}
module.exports={routes,friends,nicknames,colors,STORE,readSave,nextRoute,nextStamp,story,startRun,enterMath,tick,answer,advance,touchEvent:T.touchEvent}

},
'./treasure':function(require,module){
'use strict'
const {rand,pick,shuffle}=require('./math')
const treasures=['爱心','月亮','钻石','小花','海螺','音符','皇冠','彩虹','水滴','珊瑚','幸运草','钥匙']
const colors=['#ff88aa','#ffdb5c','#69ffff','#e29bff','#ffbea0','#75cbff','#ffab48','#ff93de','#61bcff','#ffa587','#8affa7','#ffea78']
const ids=treasures.map((_,i)=>i)
const range=n=>Array.from({length:n},(_,i)=>i)
const challenges=['order','match','listen','odd','hunt','pattern']
function upgrade(p){
  if(!Array.isArray(p.stash))p.stash=ids.map(()=>0)
  if(!Array.isArray(p.magic))p.magic=[]
  if(!p.magic.includes(p.charm))p.charm=-1
  if(!Array.isArray(p.queue))p.queue=[]
  if(!Array.isArray(p.recentGames))p.recentGames=[]
  if(p.run&&!p.run.legs){
    // Preserve the question, clock, old three-per-leg star indices and any half-finished game.
    const r=p.run
    r.legs=r.lanes.map((row,i)=>({seconds:i?4.7:6,items:row.map((y,j)=>({y,id:i*3+j,type:(i*3+j)%12}))}))
    r.order=[1,2,3,4,5];r.tiles=[16,17,18,19];r.bonus=0
    r.cards=r.cards.map(id=>16+id)
    r.legs.forEach(leg=>leg.items.forEach(item=>{if(r.caught.includes(item.id))p.stash[item.type]++}))
    r.gifts=pack(p);r.opened=-1
    if(r.eventStar){r.caught.push(100);p.stash[0]++}
  }
  return p
}
function pack(p){
  const missing=shuffle(ids.filter(i=>!p.magic.includes(i)))
  const pool=missing.length?missing:shuffle(ids.filter(i=>i!==p.charm))
  return [0,1,2].map(i=>pool[i%pool.length])
}
function deal(p){
  if(!p.queue.length){
    p.queue=shuffle(range(challenges.length))
    if(p.queue[0]===p.lastEvent)p.queue.push(p.queue.shift())
  }
  return p.queue.shift()
}
function makePuzzle(event,level,cap){
  const tier=level===0?0:level===2?2:1
  const deck=shuffle(ids.concat(range(6).map(i=>16+i))), size=pick(tier===0?[4,6]:tier===1?[4,6,8]:[6,8])
  const group=deck.slice(0,size/2)
  const cards=shuffle(group.concat(group))
  const tiles=shuffle(deck).slice(0,4)
  const melody=shuffle(range(4)).slice(0,tier===0?2:3)
  if(tier===2||tier===1&&rand(0,1))melody.push(pick(range(4).filter(n=>n!==melody[melody.length-1])))
  const desc=!!rand(0,1), length=rand(4,6)
  const order=shuffle(range(Math.min(cap,10+tier*10))).slice(0,length).map(i=>i+1).sort((a,b)=>desc?b-a:a-b)
  const nums=shuffle(order)
  if(nums.every((n,i)=>n===order[i]))nums.reverse()
  const n=pick(tier===0?[6]:[6,9])
  const odd=rand(0,n-1),grid=range(n).map(i=>tiles[+(i===odd)])
  const sample=tiles[0],targets=rand(2,n===6?3:4)
  const hunt=shuffle(range(n).map(i=>i<targets?sample:tiles[1+i%3]))
  const repeat=pick(tier===0?[[0,1]]:[[0,1],[0,0,1],[0,1,1],[0,1,2]])
  const pattern=range(6).map(i=>tiles[repeat[i%repeat.length]])
  const options=shuffle(tiles.slice(0,3))
  const sig=event+':'+[order,cards,melody,grid,hunt,pattern][event].join(',')
  return {sig,order,nums,desc,cards,tiles,melody,grid,sample,targets,hunt,pattern,options}
}
function planVoyage(p,config){
  const event=deal(p)
  let puzzle
  for(let i=0;i<20;i++){
    puzzle=makePuzzle(event,p.level,config.cap)
    if(!p.recentGames.includes(puzzle.sig))break
  }
  p.recentGames=p.recentGames.concat(puzzle.sig).slice(-24)
  const times=shuffle([rand(36,43),rand(44,49),rand(50,58),rand(59,67),rand(68,78)])
  if(!p.total&&times[0]<60){const k=times.findIndex(s=>s>=60);[times[k],times[0]]=[times[0],times[k]]}
  const types=shuffle(ids).concat(shuffle(ids),shuffle(ids))
  const paths=shuffle([[.5,.36,.25,.42,.59],[.48,.62,.74,.57,.42],[.31,.51,.68,.55,.38],[.68,.49,.31,.47,.64],[.42,.62,.41,.6,.38]])
  const legs=times.map((v,i)=>{
    const items=paths[i].slice(0,v<49?3:v<62?4:5).map((y,j)=>({y:y+rand(-3,3)/100,id:i*8+j,type:types.pop()}))
    return {seconds:v/10,items}
  })
  return {event,...puzzle,bonus:pick(ids),legs,gifts:pack(p),opened:-1}
}
function instruction(r){return r.event===0&&r.desc?'reverse':challenges[r.event]}
function collect(p,item){
  const r=p.run
  if(!r||r.caught.includes(item.id))return false
  r.caught.push(item.id);p.stash[item.type]++
  return true
}
function openGift(p,i){
  const r=p.run
  if(!r||r.mode!=='gift'||r.opened!==-1||!Number.isInteger(i)||i<0||i>2)return false
  r.opened=i
  p.charm=r.gifts[i]
  r.freshGift=!p.magic.includes(p.charm)
  if(r.freshGift)p.magic.push(p.charm)
  return true
}
function touchEvent(r,index){
  if(r.mode!=='event'||r.eventStar||!Number.isInteger(index)||index<0)return ''
  const board=[r.nums,r.cards,r.tiles,r.grid,r.hunt,r.options][r.event]
  if(!board||index>=board.length||r.solved.includes(index))return ''
  if(r.event===1){
    if(r.flips.length>=2||r.flips.includes(index))return ''
    r.flips.push(index)
    if(r.flips.length<2)return 'flip'
    if(r.cards[r.flips[0]]!==r.cards[index])return 'reset'
    r.solved.push(...r.flips);r.flips=[]
    r.eventStar=r.solved.length===r.cards.length
  }else{
    const value=board[index]
    const ok=r.event===0?value===r.order[r.step]:
      r.event===2?r.melody[r.step]===index:
      r.event===3?value===r.tiles[1]:
      r.event===4?value===r.sample:value===r.pattern[5]
    if(!ok){if(r.event===2)r.step=0;return 'again'}
    if(r.event!==2)r.solved.push(index)
    r.step++
    r.eventStar=r.step===(r.event===0?r.order.length:r.event===2?r.melody.length:r.event===4?r.targets:1)
  }
  return r.eventStar?'star':'hit'
}
module.exports={treasures,colors,challenges,upgrade,collect,openGift,planVoyage,instruction,touchEvent}

},
'./words':function(require,module){
'use strict'
const vocabulary={
  gather:['一共几件','yí gòng jǐ jiàn','把两种宝贝放在一起，一共有几件？'],
  give:['还剩几件','hái shèng jǐ jiàn','划掉的宝贝送给朋友了。还剩几件？'],
  more:['一共几件','yí gòng jǐ jiàn','原来的宝贝，加上新找到的，一共有几件？'],
  less:['还剩几件','hái shèng jǐ jiàn','从原来的宝贝里，拿出一些送给朋友。还剩下几件？'],
  boxes:['一共几件','yí gòng jǐ jiàn','每个盒子里的宝贝一样多。所有盒子里，一共有几件宝贝？'],
  share:['每盒几件','měi hé jǐ jiàn','把宝贝分到盒子里。每盒一样多，每盒放几件？'],
  odd:['找不同','zhǎo bù tóng','哪一个不一样？点一下它吧！'],
  hunt:['找一样的','zhǎo yí yàng de','看看上面的图案。把下面和它一样的，都点出来吧！'],
  pattern:['接着放哪个','jiē zhe fàng nǎ ge','看看上面这一排。问号这里，接着放哪个呢？'],
  reverse:['从大到小','cóng dà dào xiǎo','从最大的数开始，按顺序点泡泡。'],
  plus:['一共有几颗','yí gòng yǒu jǐ kē','合在一起，一共有几颗珍珠呢？'],
  minus:['还剩几颗','hái shèng jǐ kē','划掉的珍珠送给朋友啦，还剩下几颗呢？'],
  calc:['算一算','suàn yi suàn','算一算。'],
  seq:['接着是几','jiē zhe shì jǐ','找找规律，下一个数是几呢？'],
  pair:['点两个数','diǎn liǎng ge shù','点两个数，让它们加起来等于'],
  missing:['填几呢','tián jǐ ne','问号的位置，填几呢？'],
  compare:['比大小','bǐ dà xiǎo','比一比，应该填大于号，小于号，还是等号？'],
  rem:['余几呢','yú jǐ ne','还余几呢？'],
  order:['从小到大','cóng xiǎo dào dà','从最小的数开始，按顺序点泡泡。'],
  match:['翻出一样的','fān chū yí yàng de','点开两个贝壳。把一样的配成一对吧！'],
  listen:['记顺序','jì shùn xù','看谁先亮，谁后亮。再照着点一遍。'],
  swim:['上下滑，接宝贝','shàng xià huá jiē bǎo bèi','上下滑动手指，带着美人鱼接宝贝吧！']
}
function label(q) {
  if(q.kind==='word')return q.op==='×'?'boxes':q.op==='÷'?'share':q.op==='+'?(q.ans<=20?'gather':'more'):(q.a<=20?'give':'less')
  if(q.kind==='calc' && Math.max(q.a,q.ans)<=20 && ['+','−'].includes(q.op))return q.op==='+'?'plus':'minus'
  if(q.op==='%')return 'rem'
  return vocabulary[q.kind]?q.kind:'calc'
}
function han(n) {
  const digit='零一二三四五六七八九'
  if(n<10)return digit[n]
  if(n<100)return (n>=20?digit[Math.floor(n/10)]:'')+'十'+(n%10?digit[n%10]:'')
  return digit[Math.floor(n/100)]+'百'+(n%100===0?'':n%100<10?'零'+digit[n%10]:n%100<20?'一'+han(n%100):han(n%100))
}
const signs={'+':'add','−':'sub','×':'mul','÷':'div','%':'div'}
function clips(n) {
  if(n<100)return ['n'+n]
  const b=n%100
  return ['n'+(n-b)].concat(!b?[]:b<10?['n0','n'+b]:b<20?['n1','n'+b]:['n'+b])
}
function sentence(q) {
  const name=label(q)
  if(q.kind==='word')return [name]
  if(name==='pair')return q.ans<=20?['guide/pair'+q.ans]:['pair',...clips(q.ans)]
  if(name==='seq')return [...q.seq.slice(0,-1).map(clips).reduce((a,b)=>a.concat(b),[]),'seq']
  const basic=Math.max(q.a,q.b,q.known||0)<=20&&(q.op==='+'||q.op==='−')
  if(q.kind==='missing'&&basic)return ['guide/gap'+(q.op==='+'?'Plus':'Minus')+q.a,...clips(q.known)]
  if(q.kind==='missing')return [...clips(q.a),signs[q.op],'what','equals',...clips(q.known),'missing']
  const first=[...clips(q.a),signs[q.op],...clips(q.b)]
  if(q.kind==='compare'&&basic&&q.other<=20)return first.concat('guide/versus'+q.other)
  if(q.kind==='compare')return first.concat('versus',clips(q.other),'compare')
  if(q.next)return first.concat(signs[q.next.op],clips(q.next.b),'how')
  if(q.op==='%')return first.concat('rem')
  if((q.op==='+'||q.op==='−')&&Math.max(q.a,q.b,q.ans)<=20){
    const id=signs[q.op]+q.a+'_'+q.b
    if((q.op==='+'&&q.a<10&&q.b<10&&q.ans>10)||(q.op==='−'&&q.a>10&&q.ans<10&&q.b<10))return [id]
    return ['number/'+id]
  }
  return first.concat('how')
}
// Equations are quiet. The speaker stays available for an explicit replay.
function autoPrompt(q){
  if(q.kind==='word'||q.kind==='pair')return sentence(q)
  if(q.kind==='seq'||q.kind==='compare')return [q.kind]
  return []
}
function narration(q,hint) {
  if(hint.type==='dots'){
    if(q.kind==='missing')return [q.op==='+'?'missingPlus':'missingMinus']
    const [a,b,n]=hint.vals
    if(hint.op==='+'&&a<10&&b<10&&n>10)return ['coach/plus'+a+'_'+b]
    if(hint.op==='−'&&a>10&&n<10&&b<10)return ['coach/minus'+a+'_'+b]
    return [hint.op==='+'?'countPlus':'countMinus']
  }
  if(q.kind==='seq'&&q.b<=4)return ['guide/'+(q.op==='+'?'up':'down')+q.b]
  if(hint.type==='compare')return ['hints3']
  if(q.kind==='pair')return ['hints4']
  if(hint.type==='steps')return ['hints5']
  if(hint.product)return ['hints6']
  return ['hints7']
}
module.exports={autoPrompt,narration,vocabulary,label,han,clips,sentence,signs}

},
'./web-audio':function(require,module){
'use strict'

// Safari can report a running AudioContext while its output is inaudible.
// Play real music and narration through media elements on iPhone and iPad.
// The short overlapping pickup notes still use the low-latency mixer.
function createWebAudio(assets,env=window){
  const nav=env.navigator
  const apple=/iPhone|iPad|iPod/.test(nav.userAgent)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1)
  const Engine=env.AudioContext||env.webkitAudioContext
  const decoded=new Map()
  let ctx,voice,background,music,blocked=false,priorType
  function session(){
    try{
      if(!apple||!nav.audioSession)return false
      if(priorType===undefined){
        priorType=nav.audioSession.type
        nav.audioSession.type='playback'
      }
      return nav.audioSession.type==='playback'
    }catch(e){/* Older Safari versions select the route from the media element. */}
  }
  function release(){
    try{
      if(priorType!==undefined&&nav.audioSession.type==='playback')nav.audioSession.type=priorType
    }catch(e){}
    priorType=undefined
  }
  async function activate(){
    if(!Engine)throw Error('No Web Audio')
    if(!ctx||ctx.state==='closed'){ctx=new Engine();decoded.clear()}
    if(ctx.state!=='running')await ctx.resume()
  }
  function recover(){
    if(ctx&&ctx.state!=='running')activate().catch(()=>{})
    if(music&&music.paused)Promise.resolve(music.play()).catch(()=>{blocked=true})
  }
  function limit(p,ms){
    let timer
    const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Audio start timeout')),ms)})
    return Promise.race([p,timeout]).finally(()=>clearTimeout(timer))
  }
  async function bytesFor(src){
    const url=assets[src]
    if(!url.startsWith('data:')){
      const response=await env.fetch(url)
      if(!response.ok)throw Error('Missing audio')
      return response.arrayBuffer()
    }
    const raw=env.atob(url.split(',')[1]),bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    return bytes.buffer
  }
  function buffer(src){
    if(!decoded.has(src)){
      if(decoded.size>=24)decoded.delete(decoded.keys().next().value)
      // WebKit versions differ in whether decoding also returns a promise.
      const p=bytesFor(src).then(bytes=>new Promise((ok,fail)=>{
        const decoding=ctx.decodeAudioData(bytes,ok,fail)
        if(decoding)decoding.then(ok,fail)
      }))
      decoded.set(src,p)
      p.catch(()=>{if(decoded.get(src)===p)decoded.delete(src)})
    }
    return decoded.get(src)
  }
  function audio(src){
    const speech=!src.startsWith('assets/'),bg=src==='assets/tide.mp3'
    let media,node,gain,volume=1,token=0
    function stop(){
      token++
      if(media){
        media.onended=media.onerror=null
        media.pause()
        if(media===music)music=null
        media=null
      }
      if(node){
        node.onended=null
        try{node.stop()}catch(e){/* failed before start */}
        node.disconnect();node=null
        gain.disconnect();gain=null
      }
    }
    function setVolume(v){
      volume=v
      if(gain)gain.gain.value=v
      if(media)try{media.volume=v}catch(e){/* device volume only */}
    }
    const track={
      loop:false,onended:null,onerror:null,stop,pause:stop,destroy:stop,
      set volume(v){setVolume(v)},
      async play(){
        stop()
        const playback=session()
        const mine=token
        const done=()=>{
          if(mine!==token)return
          stop()
          if(track.onended)track.onended()
        }
        async function direct(){
          // Reuse the element started by the tap for later segments of a sentence.
          if(speech)media=voice||(voice=new env.Audio())
          else if(bg)media=background||(background=new env.Audio())
          else media=new env.Audio()
          const el=media
          el.playsInline=true
          el.loop=track.loop
          el.src=assets[src]
          setVolume(volume)
          el.onended=done
          await limit(el.play(),assets[src].startsWith('data:')?2200:4800)
          if(mine!==token)return
          if(bg)music=el
          el.onerror=()=>{
            if(mine!==token)return
            stop()
            if(track.onerror)track.onerror()
          }
        }
        async function mixed(){
          await limit(activate(),680)
          if(mine!==token)return
          const buf=await limit(buffer(src),assets[src].startsWith('data:')?800:4000)
          if(mine!==token)return
          if(ctx.state!=='running')throw Error('Audio suspended')
          node=ctx.createBufferSource();gain=ctx.createGain()
          gain.gain.value=volume
          node.buffer=buf;node.loop=track.loop
          node.connect(gain);gain.connect(ctx.destination)
          node.onended=done
          node.start()
        }
        const preferMedia=!Engine||(apple&&(speech||bg||!playback))
        const routes=preferMedia?[direct,mixed]:[mixed,direct]
        for(const run of routes){
          try{
            await run()
            if(mine===token&&(bg||speech))blocked=false
            return
          }catch(error){
            if(mine!==token)return
            if(run===mixed)decoded.delete(src)
            if(media){media.onended=media.onerror=null;media.pause();media=null}
            if(run===routes[1]){
              if(bg||speech)blocked=true
              throw error
            }
          }
        }
      }
    }
    return track
  }
  return {audio,recover,release,get blocked(){return blocked}}
}
module.exports={createWebAudio}

},
'./web-screen':function(require,module){
'use strict'

// Ask inside the same gesture as the first game action, after audio starts.
// Never trap the player in fullscreen after Esc or an explicit exit.
function createScreen(doc,win,help){
  const root=doc.documentElement
  const matches=mode=>win.matchMedia?.('(display-mode: '+mode+')').matches
  const active=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement)
  const installed=()=>!!(win.navigator.standalone||matches('standalone')||(!active()&&matches('fullscreen')))
  const canEnter=()=>!!((root.requestFullscreen&&doc.fullscreenEnabled!==false)||
    (root.webkitRequestFullscreen&&doc.webkitFullscreenEnabled!==false))
  let asked=false,busy=false
  async function toggle(manual=true){
    if(busy||(!manual&&asked))return
    asked=true
    if(!active()&&installed())return
    busy=true
    try{
      if(active()){
        if(manual)await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc)
      }else if(!canEnter()){
        if(manual)help()
      }else if(root.requestFullscreen){
        await root.requestFullscreen({navigationUI:'hide'})
      }else{
        root.webkitRequestFullscreen()
      }
    }catch(e){
      if(manual&&!active())help()
    }finally{busy=false}
  }
  function draw(app){
    if((app.page!=='home'&&app.page!=='settings'&&!app.paused)||(!active()&&installed()))return
    const home=app.page==='home'&&!app.paused
    const x=app.r-(home?101:52)
    const y=home&&app.w<=635&&app.h<=805?21:36
    const exit=active(),cx=x-23
    app.box(x,y,81,33,16.5,'rgba(5,76,135,.90)','#d6ffff',1.6)
    for(const dx of [-1,1])for(const dy of [-1,1]){
      const a=exit?2:8,b=exit?8:2
      app.line(cx+a*dx,y+a*dy,cx+b*dx,y+a*dy,'#fff',2.4)
      app.line(cx+a*dx,y+a*dy,cx+a*dx,y+b*dy,'#fff',2.4)
    }
    app.caption(exit?'退出':'全屏',x+10,y-1,15,53,'#fff',{py:exit?'tuì chū':'quán píng',small:10})
    app.hit('fullscreen',exit?'退出全屏':'全屏',x,y,82,42,()=>toggle())
  }
  return {draw,toggle}
}
module.exports={createScreen}

}},cache={}
function require(id){if(!cache[id]){const m=cache[id]={exports:{}};defs[id](require,m)}return cache[id].exports}
const assets={"assets/again.mp3":"data:audio/mpeg;base64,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","assets/chime0.mp3":"data:audio/mpeg;base64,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/ynLXggK5kb1MaM9UxFpNIxCn0z2zX7TntsMdNGbI+Vc46a/y8M4vq3C7ynL9UmnP2ncjGfDdiUx0J8OZvtlq2babkC0rNDSdC7cKiBUNi5VvlZXa5Xgkg4JnDSRBokt04Z1lMMQNjtco0YLSbTe0jA7CEAYOwqy+0r9tJpVqsMohHh60xatK0zSbBsHSv00HTXO0tZKHeqLTXKodN+u3rr8WKz/83TE8iZjSfwA20ctXcw01H81fzTQ2qNOs00xao1FWShy03f//+u01ClDyUaa/212+LWG64tUOmvWmtVKOJS+SbJkn9RVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE8yQb8dVKRhDFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=","assets/chime1.mp3":"data:audio/mpeg;base64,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","assets/chime2.mp3":"data:audio/mpeg;base64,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8SV5xgyqHyh0OkUW7KSvdj6twWc4s35aRIuMzJlJFoCApUFV1LUmWU0QgrAh845ShID8PVvMC7NT7QMsaNdWUkxBTUUzLjEwMKqqqqqquNhQDyWCgq/tDUoxqXVYylWrAIGETJWgJQOIHUAskAKZQwYkauLcDTWaGaVhteo66bUOhDCoNizVKq+NeG2ta2tda4ua19nFSnr/WinXrnaTWpv7VDr/83TE7yKx+gSgDqSQDprprJmuLr2KHiqNNeqNKx//UXO1NZKNys1xa01taqUPJRZf+Qskl4lSoipI6Wb/+LL/ctWJVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE8SMLWd10G9EFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=","assets/chime3.mp3":"data:audio/mpeg;base64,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9ygCXg1CD2iYaK6upaNHfVuz9lpVV0FWSHaFpC0lxbf/V9W3T6f/27QmbwDQjfWd+hqtUjy7qZdkU+lU3Q0nzLk3df/ods7qWMpT6dXY6JDIf+sNjX4ZbUBBRs1isVXowhvgSoBMJOL1DlaxTxJ2HWk9vf22WXX/8TTttJMdfNHjUdwZC8aATlabDqc6TrD0t5buttOp1/PDkrbWk87DY3Sxc1L/83TE8iVSYglKHpq1UgXNbuuWtZfaLDxq866653Rftg9J2TVh6TVh6XTX/7pbuedl8aSGk3Ig2FLs0qaCHG2lJP8FRBsKLUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE9yVrWdAAG9clVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=","assets/chime4.mp3":"data:audio/mpeg;base64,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","assets/fish.png":"./res/414cf7bc51e35f1c97.png","assets/hero.png":"./res/e76fba42c723cd0ab2.png","assets/horse.png":"./res/dfa81ec1932e31a62a.png","assets/jelly.png":"./res/5fded31383b36431b2.png","assets/lagoon.jpg":"./res/10efbd766f85aec75f.jpg","assets/lagoonWide.jpg":"./res/aab0d696c14ad6c625.jpg","assets/logo.png":"./res/67eaa968d01a8fe4d2.png","assets/note0.mp3":"data:audio/mpeg;base64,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/CktRR0/Xf7jjZIQCF/tRe8vMIwDRGGsagJQBgQAtAEAtGRh7kTENzVVpSaJiPCGzSSJBZsZeoaD0O5Uq8m5MtEAFMEtE0MB2vRm1RZ3dZWX9g4R2qsfmgTNDdWh3ai0I8WpKrhtuKf/83TE7CLB/gyq7sqRmJbQfB9DICbsBlkJcqiAzir50M1+GzthQ70JFD3X9qUNIWslY0cohGOLENA18UQQ5qahdeAtQePR9AvRBU3pmfSMFlLq4A+HO4oxghOgfHryLQuuDCTJrrHP9PDIZFDrSRkACInnfp2YqDqVTozW79i3el8CGAzMaJCSSb7wK/Vf9bdnUrMIDVJGwNMi8qwhsaK35xY+WWJh5RT/83TE/C30LfgA9waVtbX2oJPt3Cr/JlO3vu+/tVLwobMdDmRXn/Pner/tnH9oNS+IOqXb3r8VPbSN8j9jfa8u3d7I1zu/ci6tx3VMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVYHpqn8cMt3J6MzVyGQSkOXSNyMeHDC/lvmVd4ACIBQ6L14d1vWV2zagJr1DeYTDv4hYYoQhhCvCa8QjEwqLIK+ELkJ8ghj/83TE3yBxQggI4EcpV4SFmFSE/4mYQkLDrkFFCvi5RLm0TYo3fBvTfyO/oLwJRP3N1g7IZCyG/8V3wUT4WL/93Tfd1S2opvgMJzF1Kgt6COU9C5kNCNAmQUQU4po0B7lQVZQDvJAPs3z8U6sVayok6pkUmVwxgAGIdCMmVgoYGFBB0dLLZ5lLJYZH/Z/2W//5ssssBggwMFYFDAwoYNGHIqHIz/RVRcz/83TE4R8iqgS00EU9qHO3oUwkIjFRRg0YMGoqKMGjEVFRUVEVFR2/6oZUVFRURUOz/+qItTFEhowSGjFQRGDQoKGiByOz/1RVTKYRGDVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE/yk0OTQAeMs0VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=","assets/note1.mp3":"data:audio/mpeg;base64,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","assets/note2.mp3":"data:audio/mpeg;base64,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","assets/note3.mp3":"data:audio/mpeg;base64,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","assets/octopus.png":"./res/1e757ebe493fcdd552.png","assets/palace.jpg":"./res/057e1d9a665f5c7c12.jpg","assets/palaceWide.jpg":"./res/cadefc4daf03f9600a.jpg","assets/pop.mp3":"data:audio/mpeg;base64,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FmKsf9yrCWaWpKUSyzW+IEotzHMN1UxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE4yEJIdQAHhiVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=","assets/reef.jpg":"./res/bbf2ec2c2df5aede67.jpg","assets/reefWide.jpg":"./res/d0e460bf7fd26eeaff.jpg","assets/right.mp3":"data:audio/mpeg;base64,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rLrdDtwq1FacaMQdDKgq5bK+eZZQyOl9OpunNia70W5u9FEOESltw1ly1JKyL7XOYL3JaC4DYQDWKRJRANMP9x1uzvXe6v475vlu/OSOBGLlYIabVHo0hnIOFwkCAAcHRW/x2Opt90VHyqOIAQyBpjoMBEKeUdOGyLJLb6n0iiJcBgwwW9F1XVUjJjp+peVZm/pVvjbcjGr/83TE/yhD/g3sHwa91LaHHKiVL4K2sPaoy/tYDKrwj2/MgFQElJmuGFar9NVQ19s9qTMbf7McWH/G6VI9qXt96Sqq/5hmpgoqcb41TEFNRTMuMTAwVVVVVVVVH/m5UkhIkCPZ0oy7T0wG7jztmZslaWWAjQrQQ2EMQIAvWpBm7qP3Dksv75fs00zQVLd41ZZaTLPsl/2UFHL8mChQTocsBg0f+y2f9lv/83TE+Scz9gF03QcRL8stL/82s/lkcj/NbL8srkf7KGDA0srAwQIPfxdmrMgsLgmZATeAgmKioqIzTPAoMiMPPiooHkxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE6CECsZACNgaWVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=","assets/shark.png":"./res/14c3ce45a15cf6680d.png","assets/shell.png":"./res/c882c2c459b5c4f012.png","assets/sparkle.mp3":"data:audio/mpeg;base64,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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/83TEZAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/83TEZAAAA0gAAAAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=","assets/star.png":"./res/9f3c3a0f506da6272e.png","assets/tide.mp3":"data:audio/mpeg;base64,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Zzv/+n9f7P//ZKX9n/9SHdqJtGwyfKAwgIUxGAAx1Gk5RKgSF4MEJ7U5wICJh6TrJSYJDCkODEoCzA0EzDptjKUCjFtpD78hzPQASBWbQmfmp/9N0rR1N12lMjXFgSNn1ZAYGhnooQcBtcjEPq81+q3MsoiYaMsVy39tYwEa4jX/82TE8iApylAO32iwsdX6YoQBVNE2Xvf////WNwV9jGvfb+jS39H//XXVIBg//fZF0wqzIWMiARxrP6ijCgQaHoJfpTxmiIsZJEKl4ccBwWYToAYlAoYgkydOiAGCOmY68Ul9PLu8keMw0S++hhmGA0AkreIQBaY0BEwWmxpqAtPO7G4DQkbbVsLhAAbESR//82TE9COJykgO7uDU6JDguWbfe3////TGE//9v//R///0f1//oSAVJJIZUOMycjAz9BszBIP0aTBiBC994g4xoIy0yCzAjcv8tIxiDTNwAMG0s36dgaAWUQ3KKeX1O7fXvZfOthAhJdmYhsLA4zUE16S+npJs31PlgBdBOLrURIDfsdqTfqI8Tsn/f////UL/82TE6B9xzlQ232iw9DViK5rX9em/5P9un5Kpfu///9ICJJJ2EE1OYcekwkYKaH5opg408kxJWJDzY91wFDosZIoCNZmJgUYuk5wobA0Hq+ktBet81hHNYxG1ARgYUMe9sYNDBkMMt2s5WYaNm9RZBCknVUDpFABwDaZ/5RDsN9rf///9AdrnCzPudp/f/2L/82TE7R95zlg23yaym2aOy3Vvj/0dIutOizoqYwDQhM5GfMNz3MjwQMu0vOOWSMOw6MOAKBAABgJmDgNGdY6DwKKrGExTAYyysIDCuGRMPECgwbByzfcFcAQTokB8CgGXfajUiOM61uihodAEjLLTCJAzJgFFYxoAAwEwwTIhBSAwH6KjDFppvu535LWq1Yb/82TE8h9RylgW3yayjAsAcJgApbcp18KDGBuDcj481zszao6GiAAJgmr5/////WNYL7pVECAGpbRVeoRIRVARobMCAThgZSxs3YCeAwwNn7gjAIFeswEJiYTmDi4c8FKBj9yy3hKKfDNu9/c3rMtbB9WJDgZMQBJ/dcykDauoUEe82Boo/8yEDv/b////mYz/82TE9yaZzjQA76C4k993/q+r/kuv//fdf6FiSMSAADNzusywSQVdzO0COGVEwIGgcWWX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","assets/treasures.png":"./res/0a66c6e72cb57c18ac.png","assets/turtle.png":"./res/68aa29f139ad6dfb1d.png","assets/unbox.mp3":"data:audio/mpeg;base64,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","assets/whale.png":"./res/4fb7023a96101220c1.png","assets/win.mp3":"data:audio/mpeg;base64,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","voice/add.mp3":"./res/cdafb988edb3023d2a.mp3","voice/add2_9.mp3":"./res/99d366b6c5791c93d4.mp3","voice/add3_8.mp3":"./res/aeaf55f7b504d4b772.mp3","voice/add3_9.mp3":"./res/12ca70d1290a8c7ed4.mp3","voice/add4_7.mp3":"./res/cfb5b6ad5d6b1dfa0c.mp3","voice/add4_8.mp3":"./res/8600cf68d3a0c44f34.mp3","voice/add4_9.mp3":"./res/92519fd4e8c5338b7f.mp3","voice/add5_6.mp3":"./res/00bb14d5979899db68.mp3","voice/add5_7.mp3":"./res/96968e741ea302833d.mp3","voice/add5_8.mp3":"./res/d452352d7521e90036.mp3","voice/add5_9.mp3":"./res/5e43fa9427355af0cb.mp3","voice/add6_5.mp3":"./res/fdcd2b00102f1b60cf.mp3","voice/add6_6.mp3":"./res/006022fc63e0608d42.mp3","voice/add6_7.mp3":"./res/b5abdfd206d1e2dd66.mp3","voice/add6_8.mp3":"./res/b0dc71df036fb82782.mp3","voice/add6_9.mp3":"./res/592b7acc4a55b6cf63.mp3","voice/add7_4.mp3":"./res/1aa30a588ca4df5278.mp3","voice/add7_5.mp3":"./res/237a37d8b766752bc2.mp3","voice/add7_6.mp3":"./res/b1bf8f2368f5061b3e.mp3","voice/add7_7.mp3":"./res/95b06514432e293b43.mp3","voice/add7_8.mp3":"./res/c2d13f581c4c579d09.mp3","voice/add7_9.mp3":"./res/b6679a05d56c764414.mp3","voice/add8_3.mp3":"./res/ab936d076380a386af.mp3","voice/add8_4.mp3":"./res/f3c14fb211cee666f4.mp3","voice/add8_5.mp3":"./res/079adfc25c3b6c9698.mp3","voice/add8_6.mp3":"./res/7ea739df62561969f8.mp3","voice/add8_7.mp3":"./res/462e2b7b412242219e.mp3","voice/add8_8.mp3":"./res/4e51387773f3bcb97e.mp3","voice/add8_9.mp3":"./res/45fe7ba742a6f761c3.mp3","voice/add9_2.mp3":"./res/5e99d8fed1ef0c3b02.mp3","voice/add9_3.mp3":"./res/3a20160e7f8fb3cfd9.mp3","voice/add9_4.mp3":"./res/7d846c4f1e66e2b45d.mp3","voice/add9_5.mp3":"./res/7aecd63e533757f3af.mp3","voice/add9_6.mp3":"./res/7062b9cab20f5645ab.mp3","voice/add9_7.mp3":"./res/11fa44098f3ceafabe.mp3","voice/add9_8.mp3":"./res/68fceda778804fa5d7.mp3","voice/add9_9.mp3":"./res/e7e2198a9dcdc7d16c.mp3","voice/againGame.mp3":"./res/0247ebe01e3a63a2ee.mp3","voice/askMore.mp3":"./res/1be5630222fee842ef.mp3","voice/begin0.mp3":"data:audio/mpeg;base64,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","voice/begin1.mp3":"./res/f4d9cc272cd2df5ffe.mp3","voice/begin10.mp3":"./res/a02097900b101c7c2f.mp3","voice/begin11.mp3":"./res/55ece3bcf46003d8e7.mp3","voice/begin12.mp3":"./res/d7d6556bdf517438f5.mp3","voice/begin13.mp3":"./res/2e63302bd9b187e674.mp3","voice/begin14.mp3":"./res/8912a1c6320be74901.mp3","voice/begin15.mp3":"./res/218b555a1a6dc45527.mp3","voice/begin16.mp3":"./res/8368b9c0ce99ecc551.mp3","voice/begin17.mp3":"./res/770270135759bb7586.mp3","voice/begin2.mp3":"./res/100e125740cdab7d60.mp3","voice/begin3.mp3":"./res/8c20fd811e7860d69f.mp3","voice/begin4.mp3":"./res/b4d0770e7d6bd6be31.mp3","voice/begin5.mp3":"./res/73181455e9c8c136da.mp3","voice/begin6.mp3":"./res/c3b30e0b282581ca09.mp3","voice/begin7.mp3":"./res/f21ab532dad322400c.mp3","voice/begin8.mp3":"./res/9fce6641914a82c7c7.mp3","voice/begin9.mp3":"./res/90541eb2178305cc57.mp3","voice/boost.mp3":"./res/25c4cd52d302b5ce18.mp3","voice/boxes.mp3":"./res/983b8feb38f9cb4e76.mp3","voice/calc.mp3":"./res/40151b6b8861c98b2b.mp3","voice/cheer.mp3":"./res/c0a80b1dbe4c98c24e.mp3","voice/compare.mp3":"./res/0e35a9a4468c8e69be.mp3","voice/countMinus.mp3":"./res/8d60c479cb666ffa64.mp3","voice/countPlus.mp3":"./res/16f14514fc63aee2c8.mp3","voice/depart.mp3":"./res/5d9c74a67ecb40104f.mp3","voice/discover.mp3":"./res/5d64d3bd3a09e92212.mp3","voice/div.mp3":"./res/5ca0a35a2d6548c36f.mp3","voice/double.mp3":"./res/650be6fe0a29fc0cab.mp3","voice/end0.mp3":"./res/97f4559af23e7c2373.mp3","voice/end1.mp3":"./res/deb01ef2ad279bff37.mp3","voice/end10.mp3":"./res/b5493d23393f9c0b06.mp3","voice/end11.mp3":"./res/6348f701b5515a6045.mp3","voice/end12.mp3":"./res/cc8727b5fd01f64afa.mp3","voice/end13.mp3":"./res/ac44a450af5e92be56.mp3","voice/end14.mp3":"./res/9842cccb7cbf26f175.mp3","voice/end15.mp3":"./res/f371da76eeba77d1a1.mp3","voice/end16.mp3":"./res/4407d85c36fb5259f1.mp3","voice/end17.mp3":"./res/04c98192b6618ce5fb.mp3","voice/end2.mp3":"./res/cdbf1f6bc1a6658d98.mp3","voice/end3.mp3":"./res/f1a25c3d19338f6a67.mp3","voice/end4.mp3":"./res/f254dc8b5565e956ba.mp3","voice/end5.mp3":"./res/268665f3a6896d7900.mp3","voice/end6.mp3":"./res/0cb8ed7e5ced37e6b7.mp3","voice/end7.mp3":"./res/81127ff288eaa8b79b.mp3","voice/end8.mp3":"./res/86e2b6f02bfc32c770.mp3","voice/end9.mp3":"./res/5418556b95aa5435f5.mp3","voice/equals.mp3":"./res/c6649dc8d2fdb705b8.mp3","voice/gather.mp3":"./res/358a88afc779fca951.mp3","voice/gift.mp3":"./res/e2c22837884487b2c3.mp3","voice/give.mp3":"./res/ff60c42facd32f4021.mp3","voice/good0.mp3":"./res/e6fa4de8b28b8cacbb.mp3","voice/good1.mp3":"./res/486b93253efe327087.mp3","voice/good2.mp3":"./res/30a0e7a5bfd42a23b6.mp3","voice/good3.mp3":"./res/1b513fb4d3ac9ebaf5.mp3","voice/good4.mp3":"./res/165c7e31441d713b38.mp3","voice/goodHelp.mp3":"./res/f69c932df392dcc366.mp3","voice/hints1.mp3":"./res/af3853bddbb436fe85.mp3","voice/hints2.mp3":"./res/7857569877b4a603d8.mp3","voice/hints3.mp3":"./res/719e9ee50b0e3507c5.mp3","voice/hints4.mp3":"./res/440f2f778abf197924.mp3","voice/hints5.mp3":"./res/d3ccf4e38725c95a1f.mp3","voice/hints6.mp3":"./res/4ebdd1266f56e7ac67.mp3","voice/hints7.mp3":"./res/e15f683f740e3bae75.mp3","voice/how.mp3":"./res/6ddd343bfb17c17a02.mp3","voice/hunt.mp3":"./res/00da71d31a98964b82.mp3","voice/intro.mp3":"data:audio/mpeg;base64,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","voice/journey.mp3":"data:audio/mpeg;base64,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","voice/less.mp3":"./res/5d9890b6735899568a.mp3","voice/listen.mp3":"./res/3724aee1933da2066e.mp3","voice/match.mp3":"./res/f18b877c8e13358340.mp3","voice/minus.mp3":"./res/e6979e957053c15a29.mp3","voice/missing.mp3":"./res/5f49fb506f0c7943e4.mp3","voice/missingAfter.mp3":"./res/ed53eb435738353050.mp3","voice/missingIntro.mp3":"./res/0f65e315926e4ad5c9.mp3","voice/missingMinus.mp3":"./res/850bab71c382385d9e.mp3","voice/missingPlus.mp3":"./res/ba393cdc275ae07b3c.mp3","voice/more.mp3":"./res/3ba129b36960e034d8.mp3","voice/mul.mp3":"./res/702d9d82708d55de8a.mp3","voice/n0.mp3":"./res/0a79fa49a9e90c8300.mp3","voice/n1.mp3":"./res/c25797453fae972bd9.mp3","voice/n10.mp3":"./res/7d9ddcb7ea1acb7872.mp3","voice/n100.mp3":"./res/34a2087548432b8af4.mp3","voice/n11.mp3":"./res/cb7fdcefdfa1586a45.mp3","voice/n12.mp3":"./res/3ba6dfd4dd3ad6fa3b.mp3","voice/n13.mp3":"./res/d367fcfc0615541e59.mp3","voice/n14.mp3":"./res/d8cc62056ec04ae5be.mp3","voice/n15.mp3":"./res/3601213df3e4eb1eb7.mp3","voice/n16.mp3":"./res/aa2bee0f665735aab4.mp3","voice/n17.mp3":"./res/cabbf6e9fee5bc4009.mp3","voice/n18.mp3":"./res/82e64bf81c21bdbaba.mp3","voice/n19.mp3":"./res/6d4afb30b18a825335.mp3","voice/n2.mp3":"./res/5ac834793fc7bd25e0.mp3","voice/n20.mp3":"./res/00d021eba5e88c08fb.mp3","voice/n200.mp3":"./res/dc2fba1013eec9b49a.mp3","voice/n21.mp3":"./res/f4a99ee4c9583df63a.mp3","voice/n22.mp3":"./res/c62fb52c594e898b7a.mp3","voice/n23.mp3":"./res/01e2090d066cadfe43.mp3","voice/n24.mp3":"./res/8bcf271ef5109c1c00.mp3","voice/n25.mp3":"./res/7f0371ccaa39f10240.mp3","voice/n26.mp3":"./res/2e8d485ee7758eff4b.mp3","voice/n27.mp3":"./res/4075a4644a2d60b572.mp3","voice/n28.mp3":"./res/21d1df3d5001d8b6d8.mp3","voice/n29.mp3":"./res/e2fc4913a542f01330.mp3","voice/n3.mp3":"./res/14c1add8bdb2b8e6bf.mp3","voice/n30.mp3":"./res/9162012067ac6e3443.mp3","voice/n300.mp3":"./res/dde2305a04a86a8786.mp3","voice/n31.mp3":"./res/1aea887761b1a136e4.mp3","voice/n32.mp3":"./res/da28cf5596ba5bec79.mp3","voice/n33.mp3":"./res/aeec07ba1f06f8528d.mp3","voice/n34.mp3":"./res/0401d995ceb4765417.mp3","voice/n35.mp3":"./res/3772c0fe2e2695cb77.mp3","voice/n36.mp3":"./res/865b7cc91f7f8805b6.mp3","voice/n37.mp3":"./res/f6f9f24ea9650f4a68.mp3","voice/n38.mp3":"./res/8a608f643ec01d4c44.mp3","voice/n39.mp3":"./res/813c2dd3608ec00a4d.mp3","voice/n4.mp3":"./res/f2602e34d9f6917fd5.mp3","voice/n40.mp3":"./res/4db817e2aded5ad207.mp3","voice/n400.mp3":"./res/a0fd725bded7aaeed1.mp3","voice/n41.mp3":"./res/b06182244be0d74951.mp3","voice/n42.mp3":"./res/5a6c9d450c99b11e55.mp3","voice/n43.mp3":"./res/7f1d4ecb45d96bba4d.mp3","voice/n44.mp3":"./res/5aa3c2634922f647f6.mp3","voice/n45.mp3":"./res/a5e0284f9ea87d6cc1.mp3","voice/n46.mp3":"./res/57da968e736f8cd8b0.mp3","voice/n47.mp3":"./res/006d203390baab49e0.mp3","voice/n48.mp3":"./res/0636282496dfc40660.mp3","voice/n49.mp3":"./res/d1550b3224f6d32ada.mp3","voice/n5.mp3":"./res/315fca14e295215bb2.mp3","voice/n50.mp3":"./res/d930037ba4ba65dc2b.mp3","voice/n500.mp3":"./res/9b02991f8dd76368aa.mp3","voice/n51.mp3":"./res/6b1221157d7d9b6f97.mp3","voice/n52.mp3":"./res/6bb0fa0fe0ed8d8f36.mp3","voice/n53.mp3":"./res/978bff594e7f8d43e8.mp3","voice/n54.mp3":"./res/5e0b96d83790e28f96.mp3","voice/n55.mp3":"./res/5560ed7b9e7ea69417.mp3","voice/n56.mp3":"./res/dfeb08b7f65c859fce.mp3","voice/n57.mp3":"./res/6a65634ec48b8cd958.mp3","voice/n58.mp3":"./res/79c7f701e4494a8ef1.mp3","voice/n59.mp3":"./res/541af2c33964be9f56.mp3","voice/n6.mp3":"./res/4478ad6a635e6075aa.mp3","voice/n60.mp3":"./res/846e89c73e7e55fbf5.mp3","voice/n600.mp3":"./res/814a094eda5b2141ce.mp3","voice/n61.mp3":"./res/80235294ba70f86c3e.mp3","voice/n62.mp3":"./res/93a37af57d0516547f.mp3","voice/n63.mp3":"./res/e2ceda93652f2192bf.mp3","voice/n64.mp3":"./res/3f382ee3a2c4a45343.mp3","voice/n65.mp3":"./res/5311730d0bf341240f.mp3","voice/n66.mp3":"./res/fcd4b3b866023c1708.mp3","voice/n67.mp3":"./res/cd7086a4e60badf672.mp3","voice/n68.mp3":"./res/ac2ee21eb3d647c998.mp3","voice/n69.mp3":"./res/02d7fb55fdfe7d69d0.mp3","voice/n7.mp3":"./res/2faccc4ac43303a4c3.mp3","voice/n70.mp3":"./res/420e70e7b2d51043e1.mp3","voice/n700.mp3":"./res/dfdeb251824dc59b19.mp3","voice/n71.mp3":"./res/e8e161791f21f5f570.mp3","voice/n72.mp3":"./res/7a27b2316e3640e759.mp3","voice/n73.mp3":"./res/ccb374991ce5c0b2f5.mp3","voice/n74.mp3":"./res/2ec306d742b288d816.mp3","voice/n75.mp3":"./res/7cad4748d9dd608f7a.mp3","voice/n76.mp3":"./res/a4d4f0202f4ebe593d.mp3","voice/n77.mp3":"./res/270aefcb8b679e9c75.mp3","voice/n78.mp3":"./res/50eeb611747b7999f9.mp3","voice/n79.mp3":"./res/856bf1791f148dc656.mp3","voice/n8.mp3":"./res/7fca0fb2304ebe5d97.mp3","voice/n80.mp3":"./res/6cc994e94f2ed65ceb.mp3","voice/n800.mp3":"./res/0fe218b608265b2d7a.mp3","voice/n81.mp3":"./res/9b104ae0ca7d1f4f35.mp3","voice/n82.mp3":"./res/0c359b1ef3e51524a3.mp3","voice/n83.mp3":"./res/33f0771ccf7851492c.mp3","voice/n84.mp3":"./res/3294ed87dbda4844d5.mp3","voice/n85.mp3":"./res/121b01ccaa746e6e62.mp3","voice/n86.mp3":"./res/79e1f61f4a6661912d.mp3","voice/n87.mp3":"./res/7005182f0eb3a7bf4d.mp3","voice/n88.mp3":"./res/0121b494fd3a34b07d.mp3","voice/n89.mp3":"./res/cc949cb1c1831d5464.mp3","voice/n9.mp3":"./res/3a4b83c24f0d771b8e.mp3","voice/n90.mp3":"./res/6cd2d50eb688db7087.mp3","voice/n900.mp3":"./res/9e6b6e788ecf5da8ca.mp3","voice/n91.mp3":"./res/94d8419b2ac44ad01f.mp3","voice/n92.mp3":"./res/382d2009496508c51f.mp3","voice/n93.mp3":"./res/5517cbb3c015e3f88d.mp3","voice/n94.mp3":"./res/66d00ff602b3291bba.mp3","voice/n95.mp3":"./res/0dc7e7b7e0db2eff64.mp3","voice/n96.mp3":"./res/915f72a21af2973c20.mp3","voice/n97.mp3":"./res/0d375720d94b2e1550.mp3","voice/n98.mp3":"./res/4248f08653926d7eed.mp3","voice/n99.mp3":"./res/89b6b2fb8522ba4fe6.mp3","voice/next0.mp3":"./res/1a916da3a1c991270b.mp3","voice/next1.mp3":"./res/eded6504a16b87fa13.mp3","voice/next2.mp3":"./res/ec73b09bac7b31c373.mp3","voice/next3.mp3":"./res/a363af811f898fc3af.mp3","voice/next4.mp3":"./res/0f11f7e1a180cfe13d.mp3","voice/next5.mp3":"./res/9e5840e37815560635.mp3","voice/odd.mp3":"./res/f73d0a1403c691ffe5.mp3","voice/order.mp3":"./res/0982f72e0639a2bf8e.mp3","voice/pair.mp3":"./res/c0ec26f37a6658438a.mp3","voice/parade.mp3":"./res/93bdd8fe638b2ce4dc.mp3","voice/pattern.mp3":"./res/794a8ed84abe15e06a.mp3","voice/plus.mp3":"./res/8306106180b9d0771f.mp3","voice/rem.mp3":"./res/c8a699de167363dc7e.mp3","voice/reverse.mp3":"./res/a904e0e1c0ce809914.mp3","voice/seq.mp3":"./res/e26376836a01d88b08.mp3","voice/share.mp3":"./res/3377f912cacd73b4d1.mp3","voice/shelf.mp3":"./res/83268b37736f82b9d6.mp3","voice/sub.mp3":"./res/8bd2c609a03c16a6e8.mp3","voice/sub11_2.mp3":"./res/db67ec0ee1381b940b.mp3","voice/sub11_3.mp3":"./res/7c93b14ad847323e48.mp3","voice/sub11_4.mp3":"./res/61f187feb751df22c5.mp3","voice/sub11_5.mp3":"./res/169639e2648a1a651d.mp3","voice/sub11_6.mp3":"./res/8a5654f0efb1e613a2.mp3","voice/sub11_7.mp3":"./res/106ef1a5963ee46ca0.mp3","voice/sub11_8.mp3":"./res/24a87f6c620f70190c.mp3","voice/sub11_9.mp3":"./res/7f7d55c39a565633b4.mp3","voice/sub12_3.mp3":"./res/3b8301cc7ac2b38e82.mp3","voice/sub12_4.mp3":"./res/9b10cf9c0821ceb507.mp3","voice/sub12_5.mp3":"./res/6add0f74129eaf929e.mp3","voice/sub12_6.mp3":"./res/1a3fffe09b04df8d1c.mp3","voice/sub12_7.mp3":"./res/d77688e50a718c6b4f.mp3","voice/sub12_8.mp3":"./res/77593abd48b7748eaf.mp3","voice/sub12_9.mp3":"./res/0c00a943d28aa1e4fc.mp3","voice/sub13_4.mp3":"./res/a219681adff4272f17.mp3","voice/sub13_5.mp3":"./res/fce8b07e6855d94401.mp3","voice/sub13_6.mp3":"./res/d49eda63cff32a0d4c.mp3","voice/sub13_7.mp3":"./res/999e4fab5a7b631526.mp3","voice/sub13_8.mp3":"./res/a3d3dbcd7604a5eefb.mp3","voice/sub13_9.mp3":"./res/f2bb2aecd6b5829393.mp3","voice/sub14_5.mp3":"./res/9122d5f7b66757d822.mp3","voice/sub14_6.mp3":"./res/707f49bc02863b5cf7.mp3","voice/sub14_7.mp3":"./res/e7bb62f859f37ab8d1.mp3","voice/sub14_8.mp3":"./res/d4b4183fb9593d77a3.mp3","voice/sub14_9.mp3":"./res/478d14229446fb88ca.mp3","voice/sub15_6.mp3":"./res/6af4b35514044d8002.mp3","voice/sub15_7.mp3":"./res/0a030445da29da1e4e.mp3","voice/sub15_8.mp3":"./res/201b1448cf9459d253.mp3","voice/sub15_9.mp3":"./res/d5fd2d0cf3b1e3d475.mp3","voice/sub16_7.mp3":"./res/77da82311b2196a4dd.mp3","voice/sub16_8.mp3":"./res/8d74037362376f2588.mp3","voice/sub16_9.mp3":"./res/620c5ac1e8bda23b44.mp3","voice/sub17_8.mp3":"./res/f89dfc3f40c5893240.mp3","voice/sub17_9.mp3":"./res/ed5ece900b1ac7edbf.mp3","voice/sub18_9.mp3":"./res/e1af3b457922ff9a27.mp3","voice/swim.mp3":"./res/3b2e14be93899482a9.mp3","voice/swim2d.mp3":"data:audio/mpeg;base64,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","voice/swirl.mp3":"./res/782c71e343d0f8e4a6.mp3","voice/time.mp3":"./res/8801077e3e1c073cec.mp3","voice/try.mp3":"./res/051ca42a471d701c2c.mp3","voice/unlock.mp3":"./res/6bc88951d2937f5d78.mp3","voice/versus.mp3":"./res/70b5474f27c63ed386.mp3","voice/what.mp3":"./res/ac16e29f4429ac580a.mp3","number/add10_1.mp3":"./res/eef019563e14987770.mp3","number/add10_10.mp3":"./res/7b47535c274f617edc.mp3","number/add10_2.mp3":"./res/06943955e815b0949d.mp3","number/add10_3.mp3":"./res/8a240880bb1641440c.mp3","number/add10_4.mp3":"./res/0c672bd147c73201ec.mp3","number/add10_5.mp3":"./res/cbc92de5892ae138bb.mp3","number/add10_6.mp3":"./res/9291761d7f24c52dd3.mp3","number/add10_7.mp3":"./res/d1065239d3a41f19eb.mp3","number/add10_8.mp3":"./res/e74b04a9f965885577.mp3","number/add10_9.mp3":"./res/ee6013c46a21cd3cc3.mp3","number/add11_1.mp3":"./res/23767387ef1b1811e5.mp3","number/add11_2.mp3":"./res/377867124ed8cdbaa3.mp3","number/add11_3.mp3":"./res/0ebbef3e74c4e11aaa.mp3","number/add11_4.mp3":"./res/10381ee4e48e9be902.mp3","number/add11_5.mp3":"./res/9626f78c05319eac79.mp3","number/add11_6.mp3":"./res/b5883872d0034d5a7c.mp3","number/add11_7.mp3":"./res/18ddc50269ed042eb0.mp3","number/add11_8.mp3":"./res/75321cd93352119e60.mp3","number/add11_9.mp3":"./res/431230c1103e996c09.mp3","number/add12_1.mp3":"./res/eb9af2f1e22bde7557.mp3","number/add12_2.mp3":"./res/645ab0b98d9746e5b1.mp3","number/add12_3.mp3":"./res/3315e22a3d7e3978e5.mp3","number/add12_4.mp3":"./res/156a59fdb99d1577cb.mp3","number/add12_5.mp3":"./res/7f1c4ea23065c01ea3.mp3","number/add12_6.mp3":"./res/16f1e46963f8f6b62d.mp3","number/add12_7.mp3":"./res/eed9503c1f2faa054e.mp3","number/add12_8.mp3":"./res/56744d1a13b0844e7e.mp3","number/add13_1.mp3":"./res/a5badc6ac5081dc8ca.mp3","number/add13_2.mp3":"./res/b25e2eeb4daa7c6d4f.mp3","number/add13_3.mp3":"./res/da6b47f0fdba797149.mp3","number/add13_4.mp3":"./res/0cd6c83ebfa84432a5.mp3","number/add13_5.mp3":"./res/d802e3093380b03ce6.mp3","number/add13_6.mp3":"./res/4653be07caa594ccd6.mp3","number/add13_7.mp3":"./res/39941c44908ad64e10.mp3","number/add14_1.mp3":"./res/b47b7320eebdd041e7.mp3","number/add14_2.mp3":"./res/cc768ec21e5f88b43a.mp3","number/add14_3.mp3":"./res/6ef3e4780977921cce.mp3","number/add14_4.mp3":"./res/8e288d2ad634e82877.mp3","number/add14_5.mp3":"./res/98b63a98ae30575041.mp3","number/add14_6.mp3":"./res/ee2fece75491a4cad1.mp3","number/add15_1.mp3":"./res/0de33c7ddfe830d9b3.mp3","number/add15_2.mp3":"./res/fcdaa1b31fbeb1dec8.mp3","number/add15_3.mp3":"./res/3e2046c968d5a4d62f.mp3","number/add15_4.mp3":"./res/42481d52556e0b3a40.mp3","number/add15_5.mp3":"./res/b4f1dafa43658a3e1e.mp3","number/add16_1.mp3":"./res/65afda45f4cf5b6d03.mp3","number/add16_2.mp3":"./res/b4e8341810a777343c.mp3","number/add16_3.mp3":"./res/8c4ce3ca640040ed79.mp3","number/add16_4.mp3":"./res/644e9ebee2f8e4f42d.mp3","number/add17_1.mp3":"./res/d3444cd3270395e581.mp3","number/add17_2.mp3":"./res/c34fbff89c2c199727.mp3","number/add17_3.mp3":"./res/1bf092357ce4fb142c.mp3","number/add18_1.mp3":"./res/1250615b83123575dc.mp3","number/add18_2.mp3":"./res/e2c694b781624d0263.mp3","number/add19_1.mp3":"./res/26f891b5098232a225.mp3","number/add1_1.mp3":"./res/220d4136daf31802fb.mp3","number/add1_10.mp3":"./res/41cb7b3024664ef5d2.mp3","number/add1_11.mp3":"./res/38527e6d4475c4c804.mp3","number/add1_12.mp3":"./res/7e510037d3a0d2e174.mp3","number/add1_13.mp3":"./res/0c7cd31afe5d5ebd2a.mp3","number/add1_14.mp3":"./res/5d5ac0942a48e8b9a9.mp3","number/add1_15.mp3":"./res/c400f8cfdbeef7399c.mp3","number/add1_16.mp3":"./res/292a002165a0d9c4b6.mp3","number/add1_17.mp3":"./res/2aa7c0f1d5da74a631.mp3","number/add1_18.mp3":"./res/c5a7146e3f07b23222.mp3","number/add1_19.mp3":"./res/a10a1b9c360b1a7b26.mp3","number/add1_2.mp3":"./res/7c22e17c7324b91a59.mp3","number/add1_3.mp3":"./res/ff7ffb75e6bb906e9f.mp3","number/add1_4.mp3":"./res/ffe551945740a1d6d6.mp3","number/add1_5.mp3":"./res/e0b55d90a4a1cc37d7.mp3","number/add1_6.mp3":"./res/a06c6767b678243b52.mp3","number/add1_7.mp3":"./res/bcacac8ef9bd6581a3.mp3","number/add1_8.mp3":"./res/426cae2a4bc446df51.mp3","number/add1_9.mp3":"./res/694aaa069c40a95407.mp3","number/add2_1.mp3":"./res/998853348812c4ab7c.mp3","number/add2_10.mp3":"./res/814777c1b54b0bc071.mp3","number/add2_11.mp3":"./res/82f13575850f09a782.mp3","number/add2_12.mp3":"./res/ff345689e72bd1c8d6.mp3","number/add2_13.mp3":"./res/58cb88b574a7cdda9d.mp3","number/add2_14.mp3":"./res/7272b7b351eb05eef0.mp3","number/add2_15.mp3":"./res/cfc1c5f6a864fa50d7.mp3","number/add2_16.mp3":"./res/29e5625de45ee0707d.mp3","number/add2_17.mp3":"./res/584ec45cb9e025776b.mp3","number/add2_18.mp3":"./res/4049d15db584ef7c65.mp3","number/add2_2.mp3":"./res/35446b43ff20a58bf4.mp3","number/add2_3.mp3":"./res/f2d83318c2974fd796.mp3","number/add2_4.mp3":"./res/4ae8faeb07f55355af.mp3","number/add2_5.mp3":"./res/5bd88890bbce560947.mp3","number/add2_6.mp3":"./res/4e29ab7ec1d09008c0.mp3","number/add2_7.mp3":"./res/2e01a4f10750ab976f.mp3","number/add2_8.mp3":"./res/d73e6247c213dd1f68.mp3","number/add3_1.mp3":"./res/5e6c880629079e6a7c.mp3","number/add3_10.mp3":"./res/5847e545464e909c36.mp3","number/add3_11.mp3":"./res/b615766f291ceba5f4.mp3","number/add3_12.mp3":"./res/fc052fca5489b562b6.mp3","number/add3_13.mp3":"./res/fc2f020787c2bfa6fa.mp3","number/add3_14.mp3":"./res/ccc61d1150581a2233.mp3","number/add3_15.mp3":"./res/d7e9edb1ed44567450.mp3","number/add3_16.mp3":"./res/869d996a76900ace52.mp3","number/add3_17.mp3":"./res/42d985fd2c34a00fc5.mp3","number/add3_2.mp3":"./res/99f9016cda82a93a7b.mp3","number/add3_3.mp3":"./res/6d95ed67351e73536a.mp3","number/add3_4.mp3":"./res/492b3821de39c2f9e5.mp3","number/add3_5.mp3":"./res/4bfc14882b8db4e62d.mp3","number/add3_6.mp3":"./res/9c23f2d85969864719.mp3","number/add3_7.mp3":"./res/1ab06c373504f00b82.mp3","number/add4_1.mp3":"./res/7b2e34488825add0c0.mp3","number/add4_10.mp3":"./res/3d3a6edad63c5df9c8.mp3","number/add4_11.mp3":"./res/3ff84c6176b6eed099.mp3","number/add4_12.mp3":"./res/5a4753d8816fab8ce2.mp3","number/add4_13.mp3":"./res/365c515ddc4bf6b978.mp3","number/add4_14.mp3":"./res/cbb8e210ae2f29240d.mp3","number/add4_15.mp3":"./res/07ff4621ab3c2abb77.mp3","number/add4_16.mp3":"./res/46f9cd015e25424fdc.mp3","number/add4_2.mp3":"./res/21639ca1fb72bdf7b7.mp3","number/add4_3.mp3":"./res/7c464e750af542be61.mp3","number/add4_4.mp3":"./res/ff169e56e8288ce35e.mp3","number/add4_5.mp3":"./res/616c7f3a7f6da818bd.mp3","number/add4_6.mp3":"./res/b5fee64aa8192d93dc.mp3","number/add5_1.mp3":"./res/50ca0a91b994705561.mp3","number/add5_10.mp3":"./res/31a00c76239e896233.mp3","number/add5_11.mp3":"./res/fc2cb16f9c18f66b1c.mp3","number/add5_12.mp3":"./res/a83c24edd87f437a78.mp3","number/add5_13.mp3":"./res/b8560c770461000ec4.mp3","number/add5_14.mp3":"./res/44d36ddddfbb62292d.mp3","number/add5_15.mp3":"./res/38a684702f5d22750e.mp3","number/add5_2.mp3":"./res/76b1ffa5bdd9b3f4c7.mp3","number/add5_3.mp3":"./res/df975f674b1601777d.mp3","number/add5_4.mp3":"./res/17b650012ee3f1f417.mp3","number/add5_5.mp3":"./res/04de1364640d2cd877.mp3","number/add6_1.mp3":"./res/47c00fd58dc9277f74.mp3","number/add6_10.mp3":"./res/a81058c62bf34075c8.mp3","number/add6_11.mp3":"./res/eed03fc656034dfa17.mp3","number/add6_12.mp3":"./res/2ce2ea76dbf22211dc.mp3","number/add6_13.mp3":"./res/1ba46dedc189857476.mp3","number/add6_14.mp3":"./res/bbf78874bc84f7d567.mp3","number/add6_2.mp3":"./res/8b7710ef416689692f.mp3","number/add6_3.mp3":"./res/4772faa389b53dfb5c.mp3","number/add6_4.mp3":"./res/e214d591cf28bfdb80.mp3","number/add7_1.mp3":"./res/2fae2e120858455282.mp3","number/add7_10.mp3":"./res/88fabe98b1811e2e3e.mp3","number/add7_11.mp3":"./res/7fdd570c4fe9f6d921.mp3","number/add7_12.mp3":"./res/9869cd3d6d1d6853ce.mp3","number/add7_13.mp3":"./res/34a26d9d3710653bed.mp3","number/add7_2.mp3":"./res/a307d4b6d3637c20bd.mp3","number/add7_3.mp3":"./res/dd6cbe6cb435ab4031.mp3","number/add8_1.mp3":"./res/e2b2e0da1664c445cf.mp3","number/add8_10.mp3":"./res/74886dd8b634c8c04f.mp3","number/add8_11.mp3":"./res/3e53bd2830c8e58214.mp3","number/add8_12.mp3":"./res/18e925ea4f792d08da.mp3","number/add8_2.mp3":"./res/3c712b82a302a16bd9.mp3","number/add9_1.mp3":"./res/22174fd1c47c817f1c.mp3","number/add9_10.mp3":"./res/e4bcd982ec3a10ebc0.mp3","number/add9_11.mp3":"./res/bb68fbee0675c25689.mp3","number/sub10_1.mp3":"./res/39199a15461ee70052.mp3","number/sub10_2.mp3":"./res/1a8a2efefb5f43c7ca.mp3","number/sub10_3.mp3":"./res/81ba5b82e49f804bd4.mp3","number/sub10_4.mp3":"./res/e62a6af6ecba03e023.mp3","number/sub10_5.mp3":"./res/9316161417772e00d2.mp3","number/sub10_6.mp3":"./res/0daed2e6571d0727d2.mp3","number/sub10_7.mp3":"./res/6022b97382b13a76f2.mp3","number/sub10_8.mp3":"./res/b7510dd87b45c27d6d.mp3","number/sub10_9.mp3":"./res/fc279476ed494016fb.mp3","number/sub11_1.mp3":"./res/16d3e9ba7d694a8c86.mp3","number/sub11_10.mp3":"./res/88a2c63d80fe1971ba.mp3","number/sub12_1.mp3":"./res/38e465043f1668f69c.mp3","number/sub12_10.mp3":"./res/f2ec283aee0a8d581f.mp3","number/sub12_11.mp3":"./res/bc39bef12597593cfa.mp3","number/sub12_2.mp3":"./res/c57e9f650b513486c7.mp3","number/sub13_1.mp3":"./res/04ffee3b7cb5977869.mp3","number/sub13_10.mp3":"./res/e2b6b3db741729a60e.mp3","number/sub13_11.mp3":"./res/6ff053bdbd2ecfdd40.mp3","number/sub13_12.mp3":"./res/c817441cee88fb4152.mp3","number/sub13_2.mp3":"./res/0ab78cd8b53fb3c5af.mp3","number/sub13_3.mp3":"./res/012cd35553699378b1.mp3","number/sub14_1.mp3":"./res/e01421a16df3d1edae.mp3","number/sub14_10.mp3":"./res/fb73ec572a41be4ce5.mp3","number/sub14_11.mp3":"./res/7acc8d974436bed182.mp3","number/sub14_12.mp3":"./res/cfb732c82af1e54ef1.mp3","number/sub14_13.mp3":"./res/2a25f56cc1b26e628a.mp3","number/sub14_2.mp3":"./res/ae1fa6aab6e56c5cc2.mp3","number/sub14_3.mp3":"./res/af786bad1bf9fd5207.mp3","number/sub14_4.mp3":"./res/1d49e2ac5192dab58a.mp3","number/sub15_1.mp3":"./res/d10298315266b611ea.mp3","number/sub15_10.mp3":"./res/6dc678f2fbbcb24637.mp3","number/sub15_11.mp3":"./res/aeed814a79455c7b86.mp3","number/sub15_12.mp3":"./res/248d4088bb4cd2860e.mp3","number/sub15_13.mp3":"./res/5bf4eb8ca987ebe454.mp3","number/sub15_14.mp3":"./res/c84e1eab6d8b655fad.mp3","number/sub15_2.mp3":"./res/30b273d9d57404827b.mp3","number/sub15_3.mp3":"./res/9c0ffa05740b7375c2.mp3","number/sub15_4.mp3":"./res/d2271fc3917460b835.mp3","number/sub15_5.mp3":"./res/171aaa89929c509259.mp3","number/sub16_1.mp3":"./res/f1d625510f6c3d70d6.mp3","number/sub16_10.mp3":"./res/43d9861155a3921ce4.mp3","number/sub16_11.mp3":"./res/76b33ce274480eed8f.mp3","number/sub16_12.mp3":"./res/58bcd6737437137f8f.mp3","number/sub16_13.mp3":"./res/d1dd6501f026f3a756.mp3","number/sub16_14.mp3":"./res/bcb9b2fbb22819ffd6.mp3","number/sub16_15.mp3":"./res/f54e2d3a85febe5c24.mp3","number/sub16_2.mp3":"./res/ee946c21a6ab510264.mp3","number/sub16_3.mp3":"./res/1a2919f27185d8b770.mp3","number/sub16_4.mp3":"./res/fb3c82c62a1519f864.mp3","number/sub16_5.mp3":"./res/7e4a738474dd6a4238.mp3","number/sub16_6.mp3":"./res/d079d7d47fc330ed5e.mp3","number/sub17_1.mp3":"./res/e0ea61303a03bf3810.mp3","number/sub17_10.mp3":"./res/89752e22c43ed82224.mp3","number/sub17_11.mp3":"./res/23d9e24590632de03d.mp3","number/sub17_12.mp3":"./res/04adcb15470fe6714f.mp3","number/sub17_13.mp3":"./res/2d7fbb80c91f6038dd.mp3","number/sub17_14.mp3":"./res/1dd14a5b6fc6252cf8.mp3","number/sub17_15.mp3":"./res/19c26c1d6b8818ecd5.mp3","number/sub17_16.mp3":"./res/31cca598a1fdab3d69.mp3","number/sub17_2.mp3":"./res/30e6c4452524e8717b.mp3","number/sub17_3.mp3":"./res/57bcfb0a138e72a69b.mp3","number/sub17_4.mp3":"./res/ece4558dc4ffc49118.mp3","number/sub17_5.mp3":"./res/cc3afe31fcdae4d952.mp3","number/sub17_6.mp3":"./res/afdb048668a1d789b7.mp3","number/sub17_7.mp3":"./res/9991a30318aa338c69.mp3","number/sub18_1.mp3":"./res/d204261ef883a414f7.mp3","number/sub18_10.mp3":"./res/4641146771f8f8ca57.mp3","number/sub18_11.mp3":"./res/6e334a90caf4c42191.mp3","number/sub18_12.mp3":"./res/fbf2be79039523572e.mp3","number/sub18_13.mp3":"./res/f55834b3510df10992.mp3","number/sub18_14.mp3":"./res/0fea50243a313e6895.mp3","number/sub18_15.mp3":"./res/6bf751dbb59b309ab1.mp3","number/sub18_16.mp3":"./res/c580881910b7dbf98f.mp3","number/sub18_17.mp3":"./res/ec2a8c115e75e8a0ad.mp3","number/sub18_2.mp3":"./res/d121dd8fdad41368a9.mp3","number/sub18_3.mp3":"./res/8a5bf35ec01ddd9301.mp3","number/sub18_4.mp3":"./res/3babf2fa73db64e59f.mp3","number/sub18_5.mp3":"./res/2dc211255e4733cd54.mp3","number/sub18_6.mp3":"./res/fda385b2bc0729ac9c.mp3","number/sub18_7.mp3":"./res/8c4076792b9361bfd4.mp3","number/sub18_8.mp3":"./res/5e1cef75c0c279921d.mp3","number/sub19_1.mp3":"./res/63986c352d1b07aeda.mp3","number/sub19_10.mp3":"./res/e2741fb6251c00e119.mp3","number/sub19_11.mp3":"./res/f5e0d2496792187e97.mp3","number/sub19_12.mp3":"./res/3f891eff09047e8ba3.mp3","number/sub19_13.mp3":"./res/b1991b6e6589fa720b.mp3","number/sub19_14.mp3":"./res/28746b81e6aa3b7b7a.mp3","number/sub19_15.mp3":"./res/d396726519f34f6acb.mp3","number/sub19_16.mp3":"./res/23f104d93941d5dc15.mp3","number/sub19_17.mp3":"./res/d187e7520733bdad09.mp3","number/sub19_18.mp3":"./res/3f9ecf9b824456f83f.mp3","number/sub19_2.mp3":"./res/ec73cbfb010a9b94b2.mp3","number/sub19_3.mp3":"./res/91547fb263028268eb.mp3","number/sub19_4.mp3":"./res/1540f567ad924ae30b.mp3","number/sub19_5.mp3":"./res/4687b3c003897766b2.mp3","number/sub19_6.mp3":"./res/a2929547d8db44385e.mp3","number/sub19_7.mp3":"./res/7bb93cbe6636bc1858.mp3","number/sub19_8.mp3":"./res/5d8ed189e68f01d646.mp3","number/sub19_9.mp3":"./res/b682311b8ccde2470f.mp3","number/sub20_1.mp3":"./res/bd438fe3b361ca3db2.mp3","number/sub20_10.mp3":"./res/883086c4fba40231b9.mp3","number/sub20_11.mp3":"./res/ae82c3bd6558b77ba3.mp3","number/sub20_12.mp3":"./res/3fcef737067332a17e.mp3","number/sub20_13.mp3":"./res/7e8e2edf3093d5880f.mp3","number/sub20_14.mp3":"./res/d922d3f8f68906c54d.mp3","number/sub20_15.mp3":"./res/7ce99a7d921fb7ec89.mp3","number/sub20_16.mp3":"./res/a1e3ba25ee102f8090.mp3","number/sub20_17.mp3":"./res/c6f54290e6f4bd8be4.mp3","number/sub20_18.mp3":"./res/021cdef35f6d184327.mp3","number/sub20_19.mp3":"./res/4b2119657cb7f742d2.mp3","number/sub20_2.mp3":"./res/cb0aaffaef1951497e.mp3","number/sub20_3.mp3":"./res/7651d7257da43adfd1.mp3","number/sub20_4.mp3":"./res/eac33224e7753c5db8.mp3","number/sub20_5.mp3":"./res/6736ac0660eddb237e.mp3","number/sub20_6.mp3":"./res/a560018b757a763778.mp3","number/sub20_7.mp3":"./res/e7b592695303bd2f0a.mp3","number/sub20_8.mp3":"./res/3030d445f20a86e5e3.mp3","number/sub20_9.mp3":"./res/365bf8f81b749223f8.mp3","number/sub2_1.mp3":"./res/f9ee6736b0171e0f6a.mp3","number/sub3_1.mp3":"./res/64021db7d86fffdca6.mp3","number/sub3_2.mp3":"./res/d390034025ec42ee1f.mp3","number/sub4_1.mp3":"./res/2ff5e2c2aaad5a2241.mp3","number/sub4_2.mp3":"./res/42998877ef8fe7857a.mp3","number/sub4_3.mp3":"./res/c9cb21c9ecc6781133.mp3","number/sub5_1.mp3":"./res/bd06b0e75edb6d57b5.mp3","number/sub5_2.mp3":"./res/0659ac5247f8be79bd.mp3","number/sub5_3.mp3":"./res/04f5ef2e383880ac84.mp3","number/sub5_4.mp3":"./res/c189d23c89fb5cf92b.mp3","number/sub6_1.mp3":"./res/ceb470d0e398d2b477.mp3","number/sub6_2.mp3":"./res/5549096faf01c232d3.mp3","number/sub6_3.mp3":"./res/3131d18833a36e4a3e.mp3","number/sub6_4.mp3":"./res/17298097d32421239f.mp3","number/sub6_5.mp3":"./res/8ec455660856052075.mp3","number/sub7_1.mp3":"./res/63c321fe847b4615b4.mp3","number/sub7_2.mp3":"./res/ea73805b8b168b4a0d.mp3","number/sub7_3.mp3":"./res/123ae89f1a267a7f80.mp3","number/sub7_4.mp3":"./res/19e9c728f4f69efebf.mp3","number/sub7_5.mp3":"./res/11803cc43fc5cf01d0.mp3","number/sub7_6.mp3":"./res/5a36050f4fa4b3ad38.mp3","number/sub8_1.mp3":"./res/b276bf126b306a6558.mp3","number/sub8_2.mp3":"./res/ba0516e161c93de8f8.mp3","number/sub8_3.mp3":"./res/89437d0f591b875152.mp3","number/sub8_4.mp3":"./res/9bd3a81c2330cf1ac6.mp3","number/sub8_5.mp3":"./res/6f0812bb2033430251.mp3","number/sub8_6.mp3":"./res/2c9cf9300e2c622172.mp3","number/sub8_7.mp3":"./res/1595f0c510b734d14f.mp3","number/sub9_1.mp3":"./res/23d3a47d30d31bc949.mp3","number/sub9_2.mp3":"./res/51364a3259126bab2c.mp3","number/sub9_3.mp3":"./res/b8ae7691845f5146fd.mp3","number/sub9_4.mp3":"./res/39f16e17e830809322.mp3","number/sub9_5.mp3":"./res/11a1ad944456f94a87.mp3","number/sub9_6.mp3":"./res/184ade23730c7b8272.mp3","number/sub9_7.mp3":"./res/ca7011a6427f5ccd30.mp3","number/sub9_8.mp3":"./res/12be55893b270adbd7.mp3","coach/minus11_2.mp3":"./res/f420e53fdaf76eb24c.mp3","coach/minus11_3.mp3":"./res/75052c0f43120189fa.mp3","coach/minus11_4.mp3":"./res/6e6f68e8496f0e382c.mp3","coach/minus11_5.mp3":"./res/5ca78c01ac700c3612.mp3","coach/minus11_6.mp3":"./res/9b0bc2f4e2c58ff064.mp3","coach/minus11_7.mp3":"./res/ac0ed73db88263458a.mp3","coach/minus11_8.mp3":"./res/372bcd850e6e4d994e.mp3","coach/minus11_9.mp3":"./res/5b0ee1af4de9416e5d.mp3","coach/minus12_3.mp3":"./res/411498a88a981ab61f.mp3","coach/minus12_4.mp3":"./res/dba2d3446440f1d8ef.mp3","coach/minus12_5.mp3":"./res/1809dcd5a8a28ca79c.mp3","coach/minus12_6.mp3":"./res/a3ce7d7126b5093831.mp3","coach/minus12_7.mp3":"./res/285f9e19c51dad8e2a.mp3","coach/minus12_8.mp3":"./res/14b09c3c9459336f31.mp3","coach/minus12_9.mp3":"./res/89ff1542596fc7bbc7.mp3","coach/minus13_4.mp3":"./res/efd81859dc1cc30510.mp3","coach/minus13_5.mp3":"./res/9e24e6b0076ad517af.mp3","coach/minus13_6.mp3":"./res/456d1f0e358fe0b158.mp3","coach/minus13_7.mp3":"./res/19abd15eafbda02332.mp3","coach/minus13_8.mp3":"./res/a2bb13fe375aacaa9b.mp3","coach/minus13_9.mp3":"./res/45a5a47d134eacfd10.mp3","coach/minus14_5.mp3":"./res/c0cdbd0715c98a1a08.mp3","coach/minus14_6.mp3":"./res/e9c29ce5644903aebf.mp3","coach/minus14_7.mp3":"./res/72d626180f925fb4d5.mp3","coach/minus14_8.mp3":"./res/b793f356310dab6a2e.mp3","coach/minus14_9.mp3":"./res/b6e784f379be5874ce.mp3","coach/minus15_6.mp3":"./res/f58e17a2193b6724b2.mp3","coach/minus15_7.mp3":"./res/b91cca2b4335ae9a99.mp3","coach/minus15_8.mp3":"./res/0fd19bcd5b31999f37.mp3","coach/minus15_9.mp3":"./res/1ce4051c6675ed206a.mp3","coach/minus16_7.mp3":"./res/f10538e007c0676d6a.mp3","coach/minus16_8.mp3":"./res/866722b4aa0980092d.mp3","coach/minus16_9.mp3":"./res/54857d053738d39810.mp3","coach/minus17_8.mp3":"./res/0f55aca2417f40f451.mp3","coach/minus17_9.mp3":"./res/4b152b38aaea533d45.mp3","coach/minus18_9.mp3":"./res/d8fa0de9da176d4fea.mp3","coach/plus2_9.mp3":"./res/544213dfec2771ed80.mp3","coach/plus3_8.mp3":"./res/4e823b7c59b6df5064.mp3","coach/plus3_9.mp3":"./res/a42ba599cd5431408e.mp3","coach/plus4_7.mp3":"./res/f560829965505ffa88.mp3","coach/plus4_8.mp3":"./res/10cb746f31e947d21a.mp3","coach/plus4_9.mp3":"./res/9197db6c51a67913b4.mp3","coach/plus5_6.mp3":"./res/320197b867ca04da85.mp3","coach/plus5_7.mp3":"./res/fc124ce4cba4a12b93.mp3","coach/plus5_8.mp3":"./res/48f16524b612aca302.mp3","coach/plus5_9.mp3":"./res/339156e83e54ef10f1.mp3","coach/plus6_5.mp3":"./res/a2b6636d05bcbb4078.mp3","coach/plus6_6.mp3":"./res/30aa10c84855857732.mp3","coach/plus6_7.mp3":"./res/96f58e4360f05ea9ba.mp3","coach/plus6_8.mp3":"./res/f46e1413451f2932b6.mp3","coach/plus6_9.mp3":"./res/be7b0cae34924f4ffb.mp3","coach/plus7_4.mp3":"./res/e97ef480aa4f2c6c0f.mp3","coach/plus7_5.mp3":"./res/d702011b48e5eba98d.mp3","coach/plus7_6.mp3":"./res/2366c278889ae140f9.mp3","coach/plus7_7.mp3":"./res/7db55b32ce3aeaaeae.mp3","coach/plus7_8.mp3":"./res/72b12e2ca417a7d0cb.mp3","coach/plus7_9.mp3":"./res/1450ef6c948c297924.mp3","coach/plus8_3.mp3":"./res/ad4f1e6bf433496a12.mp3","coach/plus8_4.mp3":"./res/42b5da3e3cba62bbee.mp3","coach/plus8_5.mp3":"./res/2f8a4f7b233d5fa750.mp3","coach/plus8_6.mp3":"./res/b359eb06fcc88d210e.mp3","coach/plus8_7.mp3":"./res/882fd5768e2dc341f7.mp3","coach/plus8_8.mp3":"./res/48bc7aa3bfbd904d4f.mp3","coach/plus8_9.mp3":"./res/2f8dbb90decb655f48.mp3","coach/plus9_2.mp3":"./res/ffd1aef0942740a370.mp3","coach/plus9_3.mp3":"./res/9a62f2af6122882521.mp3","coach/plus9_4.mp3":"./res/1ab882138a8818d983.mp3","coach/plus9_5.mp3":"./res/cfd9df9fa891757c6c.mp3","coach/plus9_6.mp3":"./res/58ecfdd896ba591412.mp3","coach/plus9_7.mp3":"./res/c57532b6b26ed17a33.mp3","coach/plus9_8.mp3":"./res/016fe40ae874a69926.mp3","coach/plus9_9.mp3":"./res/7f82d84bbfbe03f848.mp3","guide/down1.mp3":"./res/40fa1d54b4a9b4b062.mp3","guide/down2.mp3":"./res/93ef5aa7ffaff2ac0d.mp3","guide/down3.mp3":"./res/ae73198bdd08afd7f2.mp3","guide/down4.mp3":"./res/987dac8b5914113b1e.mp3","guide/gapMinus1.mp3":"./res/371e3c509b73b79ad5.mp3","guide/gapMinus10.mp3":"./res/223d8f815adaa4531d.mp3","guide/gapMinus11.mp3":"./res/f8ea73c03c53079bd1.mp3","guide/gapMinus12.mp3":"./res/5a74492602f2c5d3f6.mp3","guide/gapMinus13.mp3":"./res/f8ca76f178e8e83038.mp3","guide/gapMinus14.mp3":"./res/34415595e143500fe7.mp3","guide/gapMinus15.mp3":"./res/ae71b8952a532f6f9e.mp3","guide/gapMinus16.mp3":"./res/f5a625f3ebc69237f0.mp3","guide/gapMinus17.mp3":"./res/b76f8dd92cc49c20d8.mp3","guide/gapMinus18.mp3":"./res/d3bc7be57d7f0f6416.mp3","guide/gapMinus19.mp3":"./res/cda1a3a499f925021d.mp3","guide/gapMinus2.mp3":"./res/59bebcbe7389cbb052.mp3","guide/gapMinus20.mp3":"./res/cef7ead25758d0ea11.mp3","guide/gapMinus3.mp3":"./res/78a1db13bd75e42179.mp3","guide/gapMinus4.mp3":"./res/f51e5b9b9be842293b.mp3","guide/gapMinus5.mp3":"./res/9736d5a6809c791f84.mp3","guide/gapMinus6.mp3":"./res/2c902770066d1ad63a.mp3","guide/gapMinus7.mp3":"./res/c1928df67f87a99696.mp3","guide/gapMinus8.mp3":"./res/6ea006b3e91180a8dd.mp3","guide/gapMinus9.mp3":"./res/a2727ad5ae2e710b12.mp3","guide/gapPlus1.mp3":"./res/52181d0b6b125a2406.mp3","guide/gapPlus10.mp3":"./res/2a41798b5944ff240d.mp3","guide/gapPlus11.mp3":"./res/e8252d3794b05ab2af.mp3","guide/gapPlus12.mp3":"./res/dccb6c395eba5610cb.mp3","guide/gapPlus13.mp3":"./res/988e0d912c16fe5d44.mp3","guide/gapPlus14.mp3":"./res/40eda60df520802aaa.mp3","guide/gapPlus15.mp3":"./res/eeb4661e3f1c6c4229.mp3","guide/gapPlus16.mp3":"./res/c2f56e073b8a42c886.mp3","guide/gapPlus17.mp3":"./res/2ce024addafa239cf3.mp3","guide/gapPlus18.mp3":"./res/56e872b97b39fa4226.mp3","guide/gapPlus19.mp3":"./res/3d0fd7badf0350a5d1.mp3","guide/gapPlus2.mp3":"./res/75928c2721cc51e49e.mp3","guide/gapPlus20.mp3":"./res/5746c2ead753abd20b.mp3","guide/gapPlus3.mp3":"./res/33646acefa04da19d6.mp3","guide/gapPlus4.mp3":"./res/64733d1ddfe23f2d98.mp3","guide/gapPlus5.mp3":"./res/a57ed07567484cc42f.mp3","guide/gapPlus6.mp3":"./res/13fd7b5b405ff83081.mp3","guide/gapPlus7.mp3":"./res/ffed829821fcf00382.mp3","guide/gapPlus8.mp3":"./res/1abdb5ce31dc59052c.mp3","guide/gapPlus9.mp3":"./res/0961d90c3d4609123c.mp3","guide/pair10.mp3":"./res/8c6daf16e729965e65.mp3","guide/pair11.mp3":"./res/c664daa8afc1c3dd51.mp3","guide/pair12.mp3":"./res/4a85573137a090f145.mp3","guide/pair13.mp3":"./res/9b20d1a6b3cd006a84.mp3","guide/pair14.mp3":"./res/551ef407b5561f881d.mp3","guide/pair15.mp3":"./res/44f758d85ff020fd18.mp3","guide/pair16.mp3":"./res/4c58c9b0ec665faef0.mp3","guide/pair17.mp3":"./res/6bef5fd2729dcd62a6.mp3","guide/pair18.mp3":"./res/8dabb9d50ad88125c4.mp3","guide/pair19.mp3":"./res/9e5822558402c56e07.mp3","guide/pair20.mp3":"./res/348b59ffb723d8d57b.mp3","guide/pair6.mp3":"./res/459cfacc16275bb660.mp3","guide/pair7.mp3":"./res/e5c2cbe717f6bfb5c3.mp3","guide/pair8.mp3":"./res/79cc16552bd667b740.mp3","guide/pair9.mp3":"./res/9955383e491cd5dc92.mp3","guide/up1.mp3":"./res/d21363d6377d2e5a62.mp3","guide/up2.mp3":"./res/a51c58defd5fc95ef8.mp3","guide/up3.mp3":"./res/c5daf91c10f978f0bf.mp3","guide/up4.mp3":"./res/6f58a290e167ba57ca.mp3","guide/versus1.mp3":"./res/a160c103d4a6cfd6ce.mp3","guide/versus10.mp3":"./res/f7f55f41e9fef61195.mp3","guide/versus11.mp3":"./res/779d1201399675a8ca.mp3","guide/versus12.mp3":"./res/059a390583b22f8f0e.mp3","guide/versus13.mp3":"./res/c918688cb5c51d72e7.mp3","guide/versus14.mp3":"./res/42a8716b53193ce2af.mp3","guide/versus15.mp3":"./res/66583326b1a06f48f6.mp3","guide/versus16.mp3":"./res/151537be3ae61f9810.mp3","guide/versus17.mp3":"./res/a1bf2594f3ea77c974.mp3","guide/versus18.mp3":"./res/1aff235370780e9d42.mp3","guide/versus19.mp3":"./res/6e04ca61051213b571.mp3","guide/versus2.mp3":"./res/e1e644c53e5c02e5c5.mp3","guide/versus20.mp3":"./res/ceecf8eb134a3ea5f7.mp3","guide/versus3.mp3":"./res/c008e2c783fe0dfe33.mp3","guide/versus4.mp3":"./res/3d9df32a43eb0effad.mp3","guide/versus5.mp3":"./res/af648c615eb740dd14.mp3","guide/versus6.mp3":"./res/1de278d8256fbfe02d.mp3","guide/versus7.mp3":"./res/4d3623d9b2de15d37a.mp3","guide/versus8.mp3":"./res/ec7f09d34882ea1991.mp3","guide/versus9.mp3":"./res/358b6a00fdb27c46ee.mp3"}
'use strict'
const canvas=document.querySelector('canvas')
const controls=document.querySelector('nav')
const status=document.querySelector('#status')
const sound=require('./web-audio').createWebAudio(assets)
const help=document.querySelector('#screen-help')
const screenView=require('./web-screen').createScreen(document,window,()=>{
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
  const touch=navigator.maxTouchPoints>0
  help.querySelector('h2').textContent=apple||touch?'从主屏幕打开':'浏览器全屏'
  help.querySelector('p').textContent=apple?
    '用 Safari 打开游戏，轻点「分享」，选「添加到主屏幕」。如果看到「作为网页 App 打开」，请打开它。下次点美人鱼图标就能玩。':
    touch?'请在浏览器菜单中选「安装应用」或「添加到主屏幕」，再点美人鱼图标打开。':
    '试试浏览器菜单里的「全屏」。Windows 可以按 F11，Mac 可以按 ⌃ ⌘ F。'
  if(help.showModal){if(!help.open)help.showModal()}else help.setAttribute('open','')
})
help.querySelector('button').onclick=()=>help.close?help.close():help.removeAttribute('open')
// A real tap starts both sound and the fullscreen request. A denied
// request never blocks progression or prompts repeatedly.
function immersive(e){
  if(e.isTrusted&&e.target.id!=='fullscreen')screenView.toggle(false)
}
controls.addEventListener('click',immersive)
canvas.addEventListener('click',immersive)
// On the web the first tap is also permission to start playback. Make this
// action visible, including for a player who previously saved a muted game.
function listenButton(app){
  if(app.page!=='home'||(app.audioUnlocked&&app.data.sound&&!sound.blocked))return
  const b=app.targets.find(t=>t.id==='sound')
  if(!b)return
  const muted=!app.data.sound,label=muted?'开声音':'试听'
  const x=app.l+99,y=app.w>635||app.h>805?36:21
  app.box(x,y,73,33,16.5,'rgba(5,76,135,.9)','#d6ffff',1.6)
  app.caption(label,x,y-1,15,66,'#fff',{py:muted?'kāi shēng yīn':'shì tīng',small:10})
  Object.assign(b,{x:app.l+9,y:2,w:129,h:59,name:label,run(){
    if(!app.data.sound)app.sound()
    else app.music()
    app.say(['intro'])
  }})
}
let signature=''
require('./boot').boot({
  canvas,
  size(){
    const s=getComputedStyle(document.body)
    const vv=window.visualViewport
    const width=Math.round(vv&&vv.width||innerWidth)
    const height=Math.round(vv&&vv.height||innerHeight)
    for(const el of [canvas,controls]){
      el.style.width=width+'px';el.style.height=height+'px'
    }
    return {width,height,dpr:Math.min(2.5,window.devicePixelRatio||1),
      top:parseFloat(s.paddingTop)||0,bottom:parseFloat(s.paddingBottom)||0,
      side:Math.max(parseFloat(s.paddingLeft)||0,parseFloat(s.paddingRight)||0)}
  },
  image:()=>new Image(),url:p=>assets[p],retryImages:true,
  stagedBackgrounds:assets['assets/reef.jpg'].startsWith('./'),
  audio:sound.audio,
  frame:fn=>requestAnimationFrame(fn),cancel:id=>cancelAnimationFrame(id),
  read:key=>JSON.parse(localStorage.getItem(key)||'null'),
  write:(key,v)=>localStorage.setItem(key,JSON.stringify(v)),
  lifecycle(visible,resize){
    const show=on=>{
      visible(on)
      if(!on)sound.release()
    }
    document.addEventListener('visibilitychange',()=>show(!document.hidden))
    window.addEventListener('pagehide',()=>show(false))
    window.addEventListener('pageshow',()=>show(true))
    // Safari changes the visible viewport when its toolbar expands without
    // always sending window.resize. Keep the canvas and hit area together.
    let queued=false
    const syncSize=()=>{
      if(queued)return
      queued=true
      requestAnimationFrame(()=>{queued=false;resize()})
    }
    document.addEventListener('fullscreenchange',syncSize)
    document.addEventListener('webkitfullscreenchange',syncSize)
    window.addEventListener('resize',syncSize)
    window.addEventListener('orientationchange',syncSize)
    if(window.visualViewport)window.visualViewport.addEventListener('resize',syncSize)
    window.addEventListener('pageshow',syncSize)
    if(window.ResizeObserver)new ResizeObserver(syncSize).observe(document.documentElement)
  },
  touch(down,move) {
    canvas.addEventListener('pointerdown',e=>{
      if(e.isPrimary&&e.button===0){canvas.setPointerCapture(e.pointerId);down(e.clientX,e.clientY)}
    })
    canvas.addEventListener('pointermove',e=>{if(e.isPrimary&&e.buttons)move(e.clientX,e.clientY)})
  },
  access(app){
    listenButton(app)
    screenView.draw(app)
    if(!app.data.sound&&!app.reading)sound.release()
    if(!controls.dataset.keys) {
      controls.dataset.keys='1'
      const recover=()=>{
        if(app.hidden||!app.audioUnlocked||!app.data.sound)return
        sound.recover()
        if(!app.paused)app.music()
      }
      for(const type of ['touchend','click','keydown'])document.addEventListener(type,recover,true)
      const key=e=>{
        if(app.swimming&&['arrowup','arrowdown','s','w'].includes(e.key.toLowerCase())){
          e.preventDefault();app.keys[e.key.toLowerCase()]=e.type==='keydown'
        } else if(e.type==='keyup')delete app.keys[e.key.toLowerCase()]
      }
      window.addEventListener('keydown',key);window.addEventListener('keyup',key)
      window.addEventListener('blur',()=>{app.keys={}})
    }
    const r=app.run
    const q=app.page==='game'&&!app.approach&&r.mode==='question'?r.qs[r.i]:null
    const summary=q?[require('./words').vocabulary[require('./words').label(q)][0],require('./lesson').equation(q,r.chosen[0])].join(' '):''
    const key=[app.page,app.s,app.w,app.h,app.t,app.edge,app.paused,summary,app.targets.map(b=>b.id+b.name).join('|')].join('/')
    if(key===signature)return
    signature=key
    // A voice clip can end between finger down and up. Keep an unchanged
    // answer or route button mounted when the speaker icon changes.
    const previous=new Map(Array.from(controls.children,el=>[el.id,el]))
    status.textContent=summary
    for(const b of app.targets){
      const a=previous.get(b.id)||document.createElement('button')
      previous.delete(b.id)
      a.id=b.id
      if(a.textContent!==b.name)a.textContent=b.name
      Object.assign(a.style,{left:(b.x-app.l+app.edge)*app.s+'px',top:(b.y-app.t)*app.s+'px',width:b.w*app.s+'px',height:b.h*app.s+'px'})
      a.onclick=()=>{
        const curr=app.targets.find(i=>i.id===b.id)
        if(!curr)return
        if(curr.id==='fullscreen'){curr.run();return}
        app.act(curr.run)
        this.access(app)
      }
      if(!a.parentNode)controls.append(a)
    }
    previous.forEach(a=>a.remove())
  }
})

})()