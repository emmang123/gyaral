
(() => {
'use strict';

const GAME_W = 720;
const GAME_H = 1280;
const STORAGE_KEY = 'minami-gal-make-look-v1';

const P = {
  hot: 0xff4fa5,
  pink: 0xff8ac8,
  pale: 0xffd8ec,
  lavender: 0xc99af7,
  mint: 0xa6f2e4,
  black: 0x24101e,
  white: 0xffffff,
  silver: 0xded7e8,
  yellow: 0xffe16b
};

const DEFAULT_LOOK = () => ({
  hair: 0,
  makeup: 0,
  top: 0,
  bottom: 0,
  dress: -1,
  shoes: 0,
  bg: 0,
  pose: 0,
  acc: [0, 2]
});

const CATS = [
  { key:'hair', label:'HAIR', items:[
    {label:'롱블론드', value:0, thumb:'hair_4'},
    {label:'핑크브릿지', value:1, thumb:'hair_5'},
    {label:'트윈테일', value:2, thumb:'hair_6'},
    {label:'웨이브', value:3, thumb:'hair_7'}
  ]},
  { key:'makeup', label:'MAKEUP', items:[
    {label:'핑크글리터', value:0, thumb:'makeup_0'},
    {label:'찐한속눈썹', value:1, thumb:'makeup_1'},
    {label:'누디립', value:2, thumb:'makeup_2'},
    {label:'하트치크', value:3, thumb:'makeup_3'}
  ]},
  { key:'top', label:'TOP', items:[
    {label:'레오파드', value:0, thumb:'topdress_0'},
    {label:'민트티', value:1, thumb:'topdress_1'},
    {label:'블랙프릴', value:2, thumb:'topdress_2'},
    {label:'퍼후디', value:3, thumb:'topdress_3'}
  ]},
  { key:'bottom', label:'BOTTOM', items:[
    {label:'블랙미니', value:0, thumb:'bottomshoe_0'},
    {label:'핑크프릴', value:1, thumb:'bottomshoe_1'},
    {label:'데님쇼츠', value:2, thumb:'bottomshoe_2'},
    {label:'체커스커트', value:3, thumb:'bottomshoe_3'}
  ]},
  { key:'dress', label:'DRESS', items:[
    {label:'핑크파티', value:0, thumb:'topdress_4'},
    {label:'블랙갸루', value:1, thumb:'topdress_5'},
    {label:'화이트프릴', value:2, thumb:'topdress_6'}
  ]},
  { key:'shoes', label:'SHOES', items:[
    {label:'롱부츠', value:0, thumb:'bottomshoe_4'},
    {label:'플랫폼', value:1, thumb:'bottomshoe_5'},
    {label:'리본힐', value:2, thumb:'bottomshoe_6'},
    {label:'스니커즈', value:3, thumb:'bottomshoe_7'}
  ]},
  { key:'acc', label:'ACC', multi:true, items:[
    {label:'고양이귀', value:0, thumb:'acc_0'},
    {label:'핑크팔찌', value:1, thumb:'acc_1'},
    {label:'실버초커', value:2, thumb:'acc_2'},
    {label:'리본핀', value:3, thumb:'acc_3'},
    {label:'마이크', value:4, thumb:'acc_4'},
    {label:'하트선글라스', value:5, thumb:'makeup_5'}
  ]},
  { key:'bg', label:'BG', items:[
    {label:'하트스테이지', value:0, thumb:'bg_0'},
    {label:'갸루방', value:1, thumb:'bg_1'},
    {label:'프리쿠라', value:2, thumb:'bg_2'},
    {label:'밤거리네온', value:3, thumb:'bg_3'},
    {label:'민트체크', value:4, thumb:'bg_4'}
  ]},
  { key:'pose', label:'POSE', items:[
    {label:'손번쩍', value:0, thumb:'pose_0'},
    {label:'얼굴가리기', value:1, thumb:'pose_1'},
    {label:'브이브이', value:2, thumb:'pose_2'},
    {label:'무대포즈', value:3, thumb:'pose_3'}
  ]}
];

function catByKey(key) { return CATS.find(c => c.key === key); }
function cloneLook(look) { return JSON.parse(JSON.stringify(look)); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function scoreLook(look) {
  let s = 58;
  s += look.acc.length * 5;
  if (look.hair === 1 || look.hair === 2) s += 8;
  if (look.makeup === 0 || look.makeup === 3) s += 6;
  if (look.top === 0 && look.bottom === 0 && look.acc.includes(0)) s += 11;
  if (look.dress === 0 || look.dress === 1) s += 9;
  if (look.bg === 2 || look.bg === 3) s += 6;
  if (look.shoes === 1) s += 5;
  return clamp(s, 50, 99);
}

function messageFor(look) {
  if (look.bg === 3 && (look.dress === 1 || look.top === 2)) return '밤거리 네온 갸루. 지나가면 시선 다 뺏김.';
  if (look.top === 0 && look.acc.includes(0)) return '고양이귀에 레오파드? 컨셉 너무 확실함.';
  if (look.dress === 0) return '핑크력 과다. 근데 그게 맛임.';
  if (look.bg === 2) return '프리쿠라 찍으러 바로 가야 됨.';
  if (look.makeup === 3) return '하트 치크 들어가니까 바로 갸루력 상승.';
  if (look.acc.length >= 4) return '액세서리 욕심 미쳤다. 근데 귀여움.';
  return ['오늘 완전 시부야 퀸인데?', '이 조합 좀 위험하게 귀엽다.', '민트랑 핑크 조합 꽤 잘 먹힘.', '살짝 날티나는데 정돈돼서 좋음.'][look.pose % 4];
}

function playTap(scene, freq = 740) {
  try {
    const ctx = scene.sound && scene.sound.context;
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.38, now + 0.045);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.13);
  } catch(e) {}
}

function startBgm(scene) {
  try {
    if (scene.sound.context && scene.sound.context.state === 'suspended') scene.sound.context.resume();
    if (!window.__minamiBgm) {
      window.__minamiBgm = scene.sound.add('bgm', { loop: true, volume: 0.19 });
    }
    if (!window.__minamiBgm.isPlaying) window.__minamiBgm.play();
  } catch(e) {}
}

function createHeartTexture(scene) {
  if (scene.textures.exists('heartParticle')) return;
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, 1);
  g.beginPath();
  g.moveTo(16, 29);
  g.bezierCurveTo(0, 18, 3, 2, 15, 2);
  g.bezierCurveTo(22, 2, 27, 8, 29, 14);
  g.bezierCurveTo(32, 8, 37, 2, 44, 2);
  g.bezierCurveTo(56, 2, 59, 18, 44, 29);
  g.lineTo(29, 43);
  g.closePath();
  g.fillPath();
  g.generateTexture('heartParticle', 58, 48);
  g.destroy();
}

function createBubbleButton(scene, parent, x, y, w, h, label, options, onClick) {
  const opt = Object.assign({ fill: P.pink, fill2: P.lavender, text:'#fff', font:22, border:P.white }, options || {});
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x31142d, 0.30); g.fillRoundedRect(-w/2 + 4, -h/2 + 5, w, h, 18);
  g.lineStyle(4, P.silver, 0.95); g.fillStyle(opt.fill, 0.96); g.fillRoundedRect(-w/2, -h/2, w, h, 18); g.strokeRoundedRect(-w/2, -h/2, w, h, 18);
  g.lineStyle(2, P.white, 0.95); g.strokeRoundedRect(-w/2+5, -h/2+5, w-10, h-10, 14);
  g.fillStyle(P.white, 0.25);
  for (let i=0;i<6;i++) g.fillCircle(-w/2+24+i*37, -h/2+12+(i%2)*8, 2.2);
  const t = scene.add.text(0, 0, label, {
    fontFamily:'"M PLUS Rounded 1c", Arial, sans-serif', fontSize: opt.font, fontStyle:'900',
    color: opt.text, align:'center', stroke:'#2d1025', strokeThickness: 5
  }).setOrigin(0.5);
  c.add([g,t]);
  c.setSize(w+20, h+22);
  c.setInteractive(new Phaser.Geom.Rectangle(-(w+20)/2, -(h+22)/2, w+20, h+22), Phaser.Geom.Rectangle.Contains);
  c.on('pointerdown', () => { c.setScale(0.96); playTap(scene); });
  c.on('pointerout', () => c.setScale(1));
  c.on('pointerup', () => { c.setScale(1); startBgm(scene); if (onClick) onClick(); });
  if (parent) parent.add(c);
  return c;
}

function makeSparkleLayer(scene, depth = 100) {
  createHeartTexture(scene);
  const group = scene.add.container(0,0).setDepth(depth);
  for (let i=0; i<34; i++) {
    const isHeart = i % 3 !== 0;
    const obj = isHeart
      ? scene.add.image(Phaser.Math.Between(10,710), Phaser.Math.Between(20,1200), 'heartParticle').setTint([0xff8ac8,0xffffff,0xffd3ee,0xc99af7][i%4]).setAlpha(0.18 + (i%5)*0.035)
      : scene.add.text(Phaser.Math.Between(10,710), Phaser.Math.Between(20,1200), ['✦','✧','♡','★'][i%4], {fontSize: Phaser.Math.Between(18,38), color:'#ffffff'}).setAlpha(0.22);
    obj.setScale(0.18 + (i%6)*0.045);
    group.add(obj);
    scene.tweens.add({ targets: obj, y: obj.y - Phaser.Math.Between(35,120), x: obj.x + Phaser.Math.Between(-16,16), alpha: {from: obj.alpha, to: obj.alpha*0.45}, duration: Phaser.Math.Between(2600,5200), yoyo:true, repeat:-1, ease:'Sine.inOut' });
  }
  return group;
}

function drawLeopard(g, x, y, w, h) {
  const colors = [0x4a1b2f, 0x8a284d, 0x1b0b17];
  for (let i=0; i<28; i++) {
    const px = x - w/2 + 18 + ((i * 47) % (w-32));
    const py = y - h/2 + 14 + ((i * 31) % (h-24));
    g.fillStyle(colors[i%3], 0.72);
    g.fillEllipse(px, py, 14 + (i%3)*4, 8 + (i%2)*5);
    g.fillStyle(0xffb0d0, 0.55);
    if (i%4===0) g.fillEllipse(px+4, py-1, 5, 3);
  }
}

function drawChecked(g, x, y, cols, rows, cell) {
  for (let r=0; r<rows; r++) for (let c=0; c<cols; c++) {
    g.fillStyle(((r+c)%2===0) ? 0xffffff : 0x111111, 1);
    g.fillRect(x + c*cell, y + r*cell, cell, cell);
  }
}

class BootScene extends Phaser.Scene {
  constructor(){ super('Boot'); }
  preload(){
    const bar = this.add.graphics();
    this.add.text(GAME_W/2, GAME_H/2-40, 'LOADING GAL MAKE...', {fontFamily:'Arial', fontSize:24, color:'#fff', stroke:'#9d2b75', strokeThickness:5}).setOrigin(0.5);
    this.load.on('progress', p => { bar.clear(); bar.fillStyle(0xff8ac8,1); bar.fillRoundedRect(160, GAME_H/2+10, 400*p, 18, 9); bar.lineStyle(3,0xffffff,1); bar.strokeRoundedRect(160, GAME_H/2+10, 400,18,9); });

    this.load.image('logo', 'assets/ui/logo.png');
    for (let i=0;i<4;i++) this.load.image('pose'+i, `assets/poses/pose${i}.png`);
    for (let i=0;i<5;i++) this.load.image('bg'+i, `assets/backgrounds/bg${i}.jpg`);
    for (let i=0;i<8;i++) this.load.image('accFull'+i, `assets/acc_${i}.png`);
    this.load.image('heartSunglasses', 'assets/makeup_5.png');
    CATS.forEach(cat => cat.items.forEach((item, i) => this.load.image(`thumb_${cat.key}_${i}`, `assets/thumbs/${item.thumb}.png`)));
    this.load.audio('bgm', ['assets/audio/bgm.mp3']);
  }
  create(){
    createHeartTexture(this);
    this.scene.start('Title');
  }
}

class TitleScene extends Phaser.Scene {
  constructor(){ super('Title'); }
  create(){
    this.input.setTopOnly(true);
    this.add.image(GAME_W/2, GAME_H/2, 'bg0').setDisplaySize(GAME_W, GAME_H);
    this.add.rectangle(GAME_W/2, GAME_H/2, GAME_W, GAME_H, 0xffb2d7, 0.18);
    makeSparkleLayer(this, 5);

    const logo = this.add.image(GAME_W/2, 210, 'logo').setDepth(10);
    logo.setDisplayWidth(640);
    this.tweens.add({targets:logo, y:226, duration:1400, yoyo:true, repeat:-1, ease:'Sine.inOut'});

    this.add.text(GAME_W/2, 385, '2000s GAL × PURIKURA × STAGE MAKE', {
      fontFamily:'"M PLUS Rounded 1c", Arial, sans-serif', fontSize:22, fontStyle:'900', color:'#ffffff',
      stroke:'#7e1e61', strokeThickness:6, align:'center'
    }).setOrigin(0.5).setDepth(20);

    createBubbleButton(this, null, GAME_W/2, 610, 390, 82, 'START', {fill:0xff5ab4, font:34}, () => {
      this.flashHearts(() => this.scene.start('Dress', { random:false }));
    }).setDepth(30);

    createBubbleButton(this, null, GAME_W/2, 725, 390, 76, 'RANDOM GAL', {fill:0xc99af7, font:30}, () => {
      this.flashHearts(() => this.scene.start('Dress', { random:true }));
    }).setDepth(30);

    this.add.text(GAME_W/2, 980, '터치영역 크게 잡아둠 · 모바일/PC 클릭 둘 다 OK', {
      fontFamily:'"M PLUS Rounded 1c", Arial, sans-serif', fontSize:20, color:'#fff7fb',
      stroke:'#8a2a62', strokeThickness:5, align:'center'
    }).setOrigin(0.5).setDepth(30);
  }
  flashHearts(done){
    playTap(this, 880); startBgm(this);
    const hearts=[];
    for(let i=0;i<24;i++){
      const h=this.add.image(GAME_W/2, 670, 'heartParticle').setTint([0xff5ab4,0xffffff,0xc99af7][i%3]).setDepth(100).setScale(0.35+Math.random()*0.25);
      hearts.push(h);
      this.tweens.add({targets:h, x:GAME_W/2 + Phaser.Math.Between(-260,260), y:670 + Phaser.Math.Between(-260,170), alpha:0, angle:Phaser.Math.Between(-60,60), duration:550, ease:'Cubic.out'});
    }
    this.time.delayedCall(260, done);
  }
}

class DressScene extends Phaser.Scene {
  constructor(){ super('Dress'); }
  init(data){
    this.startRandom = !!(data && data.random);
    this.startLook = data && data.look ? cloneLook(data.look) : null;
  }
  create(){
    this.input.setTopOnly(true);
    this.currentCat = 'top';
    this.look = this.startLook ? Object.assign(DEFAULT_LOOK(), this.startLook) : DEFAULT_LOOK();
    if (!Array.isArray(this.look.acc)) this.look.acc = [];
    if (this.startRandom) this.randomizeLook(false);

    this.bgImg = this.add.image(GAME_W/2, GAME_H/2, 'bg'+this.look.bg).setDisplaySize(GAME_W, GAME_H).setDepth(0);
    this.add.rectangle(GAME_W/2, GAME_H/2, GAME_W, GAME_H, 0xffa6d5, 0.08).setDepth(1);
    this.sparkles = makeSparkleLayer(this, 40);

    this.watermark = this.add.text(28, 105, 'MINAMI\nGAL MAKE', {
      fontFamily:'"Cherry Bomb One", "M PLUS Rounded 1c", Arial, sans-serif', fontSize:30, color:'#ff79bd',
      stroke:'#ffffff', strokeThickness:7, align:'left'
    }).setDepth(70).setAlpha(0.92);

    this.avatarY = 540;
    this.avatarH = 770;
    this.hairGfx = this.add.graphics().setDepth(190);
    this.avatarBase = this.add.image(GAME_W/2, this.avatarY, 'pose0').setDepth(200);
    this.avatarBase.setDisplayHeight(this.avatarH);
    this.outfitGfx = this.add.graphics().setDepth(220);
    this.shoeGfx = this.add.graphics().setDepth(221);
    this.makeupGfx = this.add.graphics().setDepth(235);
    this.accLayer = this.add.container(0,0).setDepth(245);
    this.foreSparkle = this.add.container(0,0).setDepth(270);

    this.uiRoot = this.add.container(0,0).setDepth(900);
    this.buildUi();
    this.drawAvatar();
    this.renderTabs();
    this.renderItems();
    this.updateStatus();
    startBgm(this);
  }

  buildUi(){
    const panel = this.add.graphics();
    panel.fillStyle(0xffd7ec, 0.88); panel.fillRoundedRect(8, 875, 704, 397, 28);
    panel.lineStyle(4, 0xffffff, 0.95); panel.strokeRoundedRect(8, 875, 704, 397, 28);
    panel.lineStyle(2, 0xff75bd, 0.75); panel.strokeRoundedRect(18, 885, 684, 377, 22);
    this.uiRoot.add(panel);

    const topPanel = this.add.graphics();
    topPanel.fillStyle(0xffd7ec, 0.72); topPanel.fillRoundedRect(14, 16, 692, 116, 24);
    topPanel.lineStyle(3, 0xffffff, 0.95); topPanel.strokeRoundedRect(14, 16, 692, 116, 24);
    this.uiRoot.add(topPanel);

    this.scoreText = this.add.text(38, 30, '', {fontFamily:'"Cherry Bomb One", "M PLUS Rounded 1c", Arial', fontSize:34, color:'#ff4fa5', stroke:'#ffffff', strokeThickness:8}).setOrigin(0,0);
    this.msgText = this.add.text(38, 82, '', {fontFamily:'"M PLUS Rounded 1c", Arial', fontSize:20, fontStyle:'900', color:'#331525', stroke:'#ffffff', strokeThickness:4}).setOrigin(0,0);
    this.uiRoot.add([this.scoreText, this.msgText]);

    const quick = [
      ['RANDOM', () => this.randomizeLook(true)],
      ['RESET', () => this.resetLook()],
      ['SAVE', () => this.saveLook()],
      ['LOAD', () => this.loadLook()],
      ['SNAP', () => this.snapLook()]
    ];
    const xs = [76, 218, 360, 502, 644];
    quick.forEach((q,i)=> createBubbleButton(this, this.uiRoot, xs[i], 908, 126, 42, q[0], {font:17, fill:i===4?0xc99af7:0xff74b9}, q[1]));

    this.tabRoot = this.add.container(0,0); this.uiRoot.add(this.tabRoot);
    this.itemsRoot = this.add.container(0,0); this.uiRoot.add(this.itemsRoot);
  }

  anchors(){
    const b = this.avatarBase.getBounds();
    const rels = [
      {head:.285, neck:.405, bust:.475, waist:.575, hip:.655, foot:.955, x:0, faceX:0},
      {head:.205, neck:.340, bust:.410, waist:.555, hip:.635, foot:.955, x:0, faceX:0},
      {head:.215, neck:.355, bust:.430, waist:.565, hip:.645, foot:.960, x:0, faceX:0},
      {head:.220, neck:.350, bust:.420, waist:.555, hip:.640, foot:.955, x:0, faceX:0}
    ];
    const r = rels[this.look.pose] || rels[0];
    return {
      x: GAME_W/2 + r.x,
      faceX: GAME_W/2 + r.faceX,
      top: b.top, bottom: b.bottom,
      w: b.width, h: b.height,
      headY: b.top + b.height*r.head,
      neckY: b.top + b.height*r.neck,
      bustY: b.top + b.height*r.bust,
      waistY: b.top + b.height*r.waist,
      hipY: b.top + b.height*r.hip,
      footY: b.top + b.height*r.foot
    };
  }

  drawAvatar(){
    this.bgImg.setTexture('bg'+this.look.bg).setDisplaySize(GAME_W, GAME_H);
    this.avatarBase.setTexture('pose'+this.look.pose).setPosition(GAME_W/2, this.avatarY).setDisplayHeight(this.avatarH);
    this.avatarBase.clearTint();
    this.hairGfx.clear(); this.outfitGfx.clear(); this.shoeGfx.clear(); this.makeupGfx.clear();
    this.accLayer.removeAll(true); this.foreSparkle.removeAll(true);
    const a = this.anchors();
    this.drawHair(a);
    if (this.look.dress >= 0) this.drawDress(a, this.look.dress); else { this.drawTop(a, this.look.top); this.drawBottom(a, this.look.bottom); }
    this.drawShoes(a, this.look.shoes);
    this.drawMakeup(a, this.look.makeup);
    this.drawAccessories(a);
    this.addTinySparkles(a);
    this.updateStatus();
  }

  drawHair(a){
    const g = this.hairGfx;
    const x=a.faceX, y=a.headY;
    if (this.look.hair === 1) {
      g.lineStyle(7, 0xff7dbb, 0.65);
      for (let i=0;i<5;i++) {
        const dx = [-54,-32,20,42,60][i];
        g.beginPath(); g.moveTo(x+dx, y-45); g.bezierCurveTo(x+dx-10, y+75, x+dx+18, y+185, x+dx-5, y+290); g.strokePath();
      }
    } else if (this.look.hair === 2) {
      g.lineStyle(5, 0xc77e3a, 0.60); g.fillStyle(0xffd99f, 0.38);
      g.fillEllipse(x-105, y+70, 74, 240); g.strokeEllipse(x-105, y+70, 74, 240);
      g.fillEllipse(x+105, y+70, 74, 240); g.strokeEllipse(x+105, y+70, 74, 240);
      g.fillStyle(0xfff0c5, 0.55); g.fillEllipse(x-105, y-40, 44, 52); g.fillEllipse(x+105, y-40, 44, 52);
    } else if (this.look.hair === 3) {
      g.lineStyle(6, 0xffdca8, 0.55);
      for (let i=0;i<8;i++) {
        const side = i<4 ? -1 : 1;
        const dx = side*(46 + (i%4)*17);
        g.beginPath(); g.moveTo(x+dx, y-25); g.bezierCurveTo(x+dx+side*35, y+80, x+dx-side*30, y+180, x+dx+side*10, y+295); g.strokePath();
      }
    }
  }

  drawTop(a, type){
    const g = this.outfitGfx, x=a.x, bust=a.bustY, waist=a.waistY;
    const topW = 180, waistW = 116;
    const pts = [{x:x-topW/2,y:bust-50},{x:x+topW/2,y:bust-48},{x:x+waistW/2,y:waist+8},{x:x-waistW/2,y:waist+8}];
    g.lineStyle(4, 0x3b1028, 0.78);
    if (type===0) {
      g.fillStyle(0xff74ad, .96); g.fillPoints(pts,true); g.strokePoints(pts,true);
      drawLeopard(g,x,bust+18,topW,122);
      g.lineStyle(3,0x111111,.75); g.beginPath(); g.moveTo(x-topW/2+15,bust-54); g.lineTo(x+topW/2-12,bust-52); g.strokePath();
      g.fillStyle(0xffffff,.55); g.fillCircle(x+38,bust-18,4);
    } else if (type===1) {
      g.fillStyle(0xa6f2e4,.97); g.fillRoundedRect(x-106,bust-62,212,128,28); g.strokeRoundedRect(x-106,bust-62,212,128,28);
      g.fillStyle(0xffffff,.72); g.fillCircle(x-36,bust-3,3); g.fillCircle(x-18,bust-3,3); g.fillCircle(x,bust-3,3); g.fillCircle(x+18,bust-3,3); g.fillCircle(x+36,bust-3,3);
      g.fillStyle(0xff6eb7,1); g.fillCircle(x,bust+20,8);
    } else if (type===2) {
      g.fillStyle(0x171018,.98); g.fillRoundedRect(x-90,bust-55,180,134,22); g.strokeRoundedRect(x-90,bust-55,180,134,22);
      g.fillStyle(0x050305,1); for(let i=0;i<8;i++) g.fillCircle(x-80+i*23, bust-55, 10);
      g.lineStyle(3,0x7b6c7a,.8); g.strokeLineShape(new Phaser.Geom.Line(x, bust-46, x, bust+70));
      g.fillStyle(0xff9bc9,1); g.fillCircle(x,bust-18,10);
    } else {
      g.fillStyle(0xfffbfb,.97); g.fillRoundedRect(x-130,bust-85,260,160,38); g.strokeRoundedRect(x-130,bust-85,260,160,38);
      g.fillStyle(0xf4e7e9,.92); g.fillRoundedRect(x-150,bust-60,56,155,28); g.fillRoundedRect(x+94,bust-60,56,155,28);
      g.fillStyle(0xffffff,.65); for(let i=0;i<12;i++) g.fillCircle(x-115+i*20, bust-76+(i%2)*8, 4);
      g.lineStyle(5,0xd7cbd3,.8); g.strokeRoundedRect(x-102,bust-70,204,82,34);
    }
  }

  drawDress(a, type){
    const g = this.outfitGfx, x=a.x, bust=a.bustY, waist=a.waistY, hip=a.hipY;
    g.lineStyle(4, 0x3b1028, 0.78);
    if (type===0) {
      g.fillStyle(0xff78bb,.96); g.fillRoundedRect(x-82,bust-52,164,116,28); g.strokeRoundedRect(x-82,bust-52,164,116,28);
      g.fillStyle(0xff99cf,.92); g.fillTriangle(x-142, waist+26, x+142, waist+26, x, hip+175); g.strokeTriangle(x-142, waist+26, x+142, waist+26, x, hip+175);
      g.fillStyle(0xffc0df,.95); g.fillRect(x-125, waist+55,250,22); g.fillRect(x-110, waist+102,220,20);
      g.fillStyle(0xffffff,.7); for(let i=0;i<18;i++) g.fillCircle(x-120+i*14, waist+72+(i%2)*9, 2);
      g.fillStyle(0xff4fa5,1); g.fillCircle(x, waist+35,14);
    } else if (type===1) {
      const pts = [{x:x-88,y:bust-56},{x:x+88,y:bust-52},{x:x+72,y:hip+140},{x:x-62,y:hip+140},{x:x-78,y:waist+28}];
      g.fillStyle(0x100b12,.98); g.fillPoints(pts,true); g.strokePoints(pts,true);
      g.lineStyle(3,0x5b4a58,1); g.strokeLineShape(new Phaser.Geom.Line(x-58, waist+12, x+56, waist+116));
      g.fillStyle(0xff8ac8,1); g.fillCircle(x+48,bust-25,12); g.fillCircle(x+62,hip+120,9);
    } else {
      g.fillStyle(0xfff9fb,.98); g.fillRoundedRect(x-84,bust-52,168,126,28); g.strokeRoundedRect(x-84,bust-52,168,126,28);
      for (let i=0;i<3;i++) {
        g.fillStyle(i%2?0xffeef7:0xffffff,.96);
        const yy = waist+28+i*48;
        g.fillTriangle(x-130+i*10, yy, x+130-i*10, yy, x, yy+74);
        g.strokeTriangle(x-130+i*10, yy, x+130-i*10, yy, x, yy+74);
      }
      g.fillStyle(0xffc4df,.85); g.fillCircle(x, waist+30,12);
    }
  }

  drawBottom(a, type){
    const g = this.outfitGfx, x=a.x, hip=a.hipY;
    g.lineStyle(4, 0x3b1028, 0.80);
    if (type===0) {
      g.fillStyle(0x111016,.97); g.fillPoints([{x:x-98,y:hip-18},{x:x+96,y:hip-18},{x:x+76,y:hip+72},{x:x-86,y:hip+72}],true); g.strokePoints([{x:x-98,y:hip-18},{x:x+96,y:hip-18},{x:x+76,y:hip+72},{x:x-86,y:hip+72}],true);
      g.lineStyle(3,0xcfd0d8,1); g.beginPath(); g.moveTo(x+40,hip-8); g.bezierCurveTo(x+66,hip+12,x+60,hip+35,x+84,hip+48); g.strokePath();
    } else if (type===1) {
      for(let i=0;i<3;i++){
        g.fillStyle([0xff89c8,0xffa8d7,0xffc1e3][i],.97);
        const yy=hip-24+i*30;
        g.fillTriangle(x-120+i*12, yy, x+120-i*12, yy, x, yy+65); g.strokeTriangle(x-120+i*12, yy, x+120-i*12, yy, x, yy+65);
      }
      g.fillStyle(0xff4fa5,1); g.fillCircle(x+78,hip-10,13);
    } else if (type===2) {
      g.fillStyle(0x4f8fc6,.98); g.fillRoundedRect(x-91,hip-24,182,88,15); g.strokeRoundedRect(x-91,hip-24,182,88,15);
      g.lineStyle(3,0xaed5f0,1); g.strokeLineShape(new Phaser.Geom.Line(x,hip-20,x,hip+58));
      g.fillStyle(0xffffff,.65); g.fillRect(x-77,hip+50,54,8); g.fillRect(x+25,hip+52,54,7);
    } else {
      g.fillStyle(0xffffff,1); g.fillRoundedRect(x-96,hip-25,192,88,8); g.strokeRoundedRect(x-96,hip-25,192,88,8);
      drawChecked(g, x-92, hip-22, 8, 4, 23);
      g.lineStyle(4,0x111111,.8); g.strokeRoundedRect(x-96,hip-25,192,88,8);
    }
  }

  drawShoes(a, type){
    const g = this.shoeGfx, x=a.x, foot=a.footY;
    const y = foot - 10;
    g.lineStyle(3, 0x3b1028, .78);
    const lx=x-60, rx=x+60;
    if (type===0) {
      g.fillStyle(0x07070a,.95);
      g.fillRoundedRect(lx-22,y-155,44,150,15); g.strokeRoundedRect(lx-22,y-155,44,150,15);
      g.fillRoundedRect(rx-22,y-155,44,150,15); g.strokeRoundedRect(rx-22,y-155,44,150,15);
      g.fillEllipse(lx-4,y,64,22); g.fillEllipse(rx+4,y,64,22);
    } else if (type===1) {
      g.fillStyle(0xff7ebe,.96);
      [lx,rx].forEach(px=>{ g.fillRoundedRect(px-31,y-32,62,36,12); g.strokeRoundedRect(px-31,y-32,62,36,12); g.fillRoundedRect(px-35,y,72,22,7); });
    } else if (type===2) {
      g.fillStyle(0xff9dcc,.98);
      [lx,rx].forEach(px=>{ g.fillEllipse(px,y-20,58,20); g.strokeEllipse(px,y-20,58,20); g.fillRect(px+12,y-15,7,48); g.fillCircle(px-16,y-42,14); g.fillCircle(px+13,y-42,14); });
    } else {
      g.fillStyle(0xffffff,.98);
      [lx,rx].forEach(px=>{ g.fillRoundedRect(px-36,y-28,76,34,12); g.strokeRoundedRect(px-36,y-28,76,34,12); g.fillStyle(0xff9dcc,.98); g.fillRect(px-26,y-12,56,8); g.fillStyle(0xffffff,.98); });
    }
  }

  drawMakeup(a, type){
    const g = this.makeupGfx, x=a.faceX, y=a.headY;
    if (type===0) {
      g.lineStyle(3,0xff5ab4,.85); g.strokeEllipse(x-38,y+4,50,15); g.strokeEllipse(x+38,y+4,50,15);
      g.fillStyle(0xffffff,.95); for(let i=0;i<12;i++) g.fillCircle(x-58+i*10, y-14+(i%3)*5, 2.1);
    } else if (type===1) {
      g.lineStyle(5,0x080407,.90); g.strokeLineShape(new Phaser.Geom.Line(x-66,y+3,x-14,y-7)); g.strokeLineShape(new Phaser.Geom.Line(x+14,y-7,x+66,y+3));
      g.strokeLineShape(new Phaser.Geom.Line(x-70,y+2,x-86,y-7)); g.strokeLineShape(new Phaser.Geom.Line(x+70,y+2,x+86,y-7));
    } else if (type===2) {
      g.fillStyle(0xffb0cb,.55); g.fillEllipse(x,y+54,42,15);
      g.lineStyle(3,0xffe6ee,.75); g.strokeEllipse(x,y+38,50,68);
    } else {
      g.fillStyle(0xff75bd,.86); this.drawTinyHeart(g,x-52,y+40,10); this.drawTinyHeart(g,x+52,y+40,10);
      g.fillStyle(0xffd7ec,.5); g.fillEllipse(x-50,y+43,76,30); g.fillEllipse(x+50,y+43,76,30);
    }
  }

  drawTinyHeart(g,x,y,s){
    g.fillCircle(x-s*0.35,y-s*0.20,s*0.42); g.fillCircle(x+s*0.35,y-s*0.20,s*0.42); g.fillTriangle(x-s*.82,y-s*.08,x+s*.82,y-s*.08,x,y+s*.95);
  }

  drawAccessories(a){
    const add = (key, x, y, opts={}) => {
      const sp = this.add.image(x,y,key).setDepth(0);
      if (opts.w) sp.setDisplayWidth(opts.w);
      if (opts.h) sp.setDisplayHeight(opts.h);
      if (opts.angle) sp.setAngle(opts.angle);
      if (opts.alpha) sp.setAlpha(opts.alpha);
      this.accLayer.add(sp);
      return sp;
    };
    if (this.look.acc.includes(4)) add('accFull4', a.x+24, a.bustY+175, {h:520, alpha:.98});
    if (this.look.acc.includes(0)) add('accFull0', a.faceX, a.headY-83, {w:130});
    if (this.look.acc.includes(3)) add('accFull3', a.faceX-72, a.headY-66, {w:96, angle:-12});
    if (this.look.acc.includes(2)) add('accFull2', a.x, a.neckY+8, {w:104});
    if (this.look.acc.includes(1)) add('accFull1', a.x+104, a.waistY-40, {w:82, angle:10});
    if (this.look.acc.includes(5)) add('heartSunglasses', a.faceX, a.headY+5, {w:122});
  }

  addTinySparkles(a){
    for(let i=0;i<8;i++){
      const s = this.add.text(a.x + Phaser.Math.Between(-170,170), a.headY + Phaser.Math.Between(-120,260), ['✦','♡','✧'][i%3], {fontSize: Phaser.Math.Between(16,30), color: i%2?'#ffffff':'#ff8ac8'}).setAlpha(.72);
      this.foreSparkle.add(s);
      this.tweens.add({targets:s, alpha:.16, y:s.y-22, duration:900+120*i, yoyo:true, repeat:-1, ease:'Sine.inOut'});
    }
  }

  renderTabs(){
    this.tabRoot.removeAll(true);
    const startX = 42, y = 958, w = 70, h = 46, gap = 5;
    CATS.forEach((cat,i)=>{
      const selected = this.currentCat === cat.key;
      const c = this.add.container(startX+i*(w+gap), y);
      const g = this.add.graphics();
      g.fillStyle(selected ? 0xff59ad : (i%2?0xc99af7:0xa6f2e4), 0.97);
      g.lineStyle(selected ? 4 : 3, selected ? 0xffffff : 0x2b1726, 0.95);
      g.fillRoundedRect(0,0,w,h,13); g.strokeRoundedRect(0,0,w,h,13);
      if (selected) { g.lineStyle(2,0xffe16b,1); g.strokeRoundedRect(5,5,w-10,h-10,10); }
      const t = this.add.text(w/2,h/2,cat.label,{fontFamily:'"M PLUS Rounded 1c", Arial',fontSize:11,fontStyle:'900',color:'#fff',stroke:'#210f1e',strokeThickness:4,align:'center'}).setOrigin(.5);
      c.add([g,t]); c.setSize(w+10,h+10); c.setInteractive(new Phaser.Geom.Rectangle(-5,-5,w+10,h+10), Phaser.Geom.Rectangle.Contains);
      c.on('pointerdown',()=>{ c.setScale(.96); playTap(this,680); });
      c.on('pointerout',()=>c.setScale(1));
      c.on('pointerup',()=>{ c.setScale(1); this.currentCat=cat.key; this.renderTabs(); this.renderItems(); });
      this.tabRoot.add(c);
    });
  }

  isSelected(cat, item){
    const k = cat.key;
    if (k === 'acc') return this.look.acc.includes(item.value);
    if (k === 'dress') return this.look.dress === item.value;
    return this.look[k] === item.value;
  }

  renderItems(){
    this.itemsRoot.removeAll(true);
    const cat = catByKey(this.currentCat);
    const positions = [];
    const cardW=158, cardH=86, gapX=18;
    for(let r=0;r<2;r++) for(let c=0;c<4;c++) positions.push({x:30+c*(cardW+gapX), y:1018+r*100});
    cat.items.forEach((item,i)=>{
      const pos = positions[i]; if (!pos) return;
      const selected = this.isSelected(cat,item);
      const c = this.add.container(pos.x, pos.y);
      const g = this.add.graphics();
      g.fillStyle(selected ? 0xff93cc : 0xfff2fb, .98); g.fillRoundedRect(0,0,cardW,cardH,18);
      g.lineStyle(selected ? 5 : 3, selected ? 0xff4fa5 : 0xffffff, 1); g.strokeRoundedRect(0,0,cardW,cardH,18);
      if (selected) { g.lineStyle(2,0xffe16b,1); g.strokeRoundedRect(7,7,cardW-14,cardH-14,14); }
      const img = this.add.image(45, 38, `thumb_${cat.key}_${i}`);
      img.setDisplaySize(cat.key==='bg'?42:62, cat.key==='bg'?72:62);
      const t = this.add.text(98, 32, item.label, {fontFamily:'"M PLUS Rounded 1c", Arial',fontSize:16,fontStyle:'900',color:'#301225',stroke:'#ffffff',strokeThickness:4,align:'center',wordWrap:{width:64}}).setOrigin(.5);
      c.add([g,img,t]);
      c.setSize(cardW+18,cardH+18);
      c.setInteractive(new Phaser.Geom.Rectangle(-9,-9,cardW+18,cardH+18), Phaser.Geom.Rectangle.Contains);
      c.on('pointerdown',()=>{ c.setScale(.965); playTap(this, 720+i*18); });
      c.on('pointerout',()=>c.setScale(1));
      c.on('pointerup',()=>{ c.setScale(1); this.applyItem(cat,item); });
      this.itemsRoot.add(c);
    });
  }

  applyItem(cat,item){
    startBgm(this);
    if(cat.key==='acc'){
      const idx = this.look.acc.indexOf(item.value);
      if (idx >= 0) this.look.acc.splice(idx,1); else this.look.acc.push(item.value);
    } else if(cat.key==='top'){
      this.look.top = item.value; this.look.dress = -1;
    } else if(cat.key==='dress'){
      this.look.dress = item.value;
    } else {
      this.look[cat.key] = item.value;
    }
    this.drawAvatar();
    this.renderItems();
  }

  updateStatus(){
    if (!this.scoreText || !this.msgText) return;
    this.scoreText.setText('GAL POWER ' + scoreLook(this.look) + '%');
    this.msgText.setText(messageFor(this.look));
  }

  randomizeLook(redraw=true){
    const pick = c => c.items[Math.floor(Math.random()*c.items.length)].value;
    this.look.hair = pick(catByKey('hair'));
    this.look.makeup = pick(catByKey('makeup'));
    if (Math.random() < .40) { this.look.dress = pick(catByKey('dress')); }
    else { this.look.dress = -1; this.look.top = pick(catByKey('top')); this.look.bottom = pick(catByKey('bottom')); }
    this.look.shoes = pick(catByKey('shoes'));
    this.look.bg = pick(catByKey('bg'));
    this.look.pose = pick(catByKey('pose'));
    const values = catByKey('acc').items.map(i=>i.value).sort(()=>Math.random()-.5);
    this.look.acc = values.filter(()=>Math.random()<.52).slice(0, Phaser.Math.Between(2,5));
    if (!this.look.acc.includes(0) && Math.random()<.35) this.look.acc.push(0);
    if (redraw) { playTap(this,920); this.drawAvatar(); this.renderItems(); this.renderTabs(); }
  }

  resetLook(){ this.look = DEFAULT_LOOK(); playTap(this,560); this.drawAvatar(); this.renderItems(); }

  saveLook(){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.look)); this.toast('LOOK 저장됨'); playTap(this,880); }
    catch(e){ this.toast('저장 실패'); }
  }

  loadLook(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { this.toast('저장된 LOOK 없음'); return; }
      const data = JSON.parse(raw);
      this.look = Object.assign(DEFAULT_LOOK(), data);
      if (!Array.isArray(this.look.acc)) this.look.acc = [];
      this.drawAvatar(); this.renderItems(); this.renderTabs(); this.toast('LOOK 불러옴'); playTap(this,620);
    } catch(e){ this.toast('불러오기 실패'); }
  }

  toast(msg){
    const t = this.add.text(GAME_W/2, 830, msg, {fontFamily:'"M PLUS Rounded 1c", Arial',fontSize:28,fontStyle:'900',color:'#fff',stroke:'#8f2168',strokeThickness:7}).setOrigin(.5).setDepth(1200);
    this.tweens.add({targets:t,y:790,alpha:0,duration:950,ease:'Cubic.out',onComplete:()=>t.destroy()});
  }

  snapLook(){
    playTap(this,1040); startBgm(this);
    this.uiRoot.setVisible(false);
    this.time.delayedCall(80, () => {
      this.game.renderer.snapshot((image) => {
        const dataUrl = image.src;
        const a = document.createElement('a');
        a.href = dataUrl; a.download = 'minami_gal_make.png';
        document.body.appendChild(a); a.click(); a.remove();
        this.uiRoot.setVisible(true);
        this.scene.start('Result', { shot:dataUrl, look:cloneLook(this.look) });
      }, 'image/png', 1);
    });
  }
}

class ResultScene extends Phaser.Scene {
  constructor(){ super('Result'); }
  init(data){ this.shot = data && data.shot; this.look = data && data.look ? data.look : DEFAULT_LOOK(); }
  create(){
    this.input.setTopOnly(true);
    this.add.rectangle(GAME_W/2,GAME_H/2,GAME_W,GAME_H,0x230d23,1);
    makeSparkleLayer(this, 2);
    this.add.text(GAME_W/2, 70, 'SNAP RESULT', {fontFamily:'"Cherry Bomb One", "M PLUS Rounded 1c", Arial',fontSize:58,color:'#ff79bd',stroke:'#ffffff',strokeThickness:9}).setOrigin(.5).setDepth(20);
    const frame = this.add.graphics().setDepth(10);
    frame.fillStyle(0xffd7ec,.96); frame.fillRoundedRect(56,145,608,850,30); frame.lineStyle(5,0xffffff,1); frame.strokeRoundedRect(56,145,608,850,30);
    if (this.shot) {
      const img = new Image();
      img.onload = () => {
        const key = 'resultShot_' + Date.now();
        this.textures.addImage(key, img);
        this.add.image(GAME_W/2, 570, key).setDisplaySize(478, 850).setDepth(15);
      };
      img.src = this.shot;
    }
    this.add.text(GAME_W/2, 1032, '저장 완료. 갤러리 컷 느낌으로 한 번 더 확인.', {fontFamily:'"M PLUS Rounded 1c", Arial',fontSize:22,fontStyle:'900',color:'#fff',stroke:'#8a2a62',strokeThickness:5}).setOrigin(.5);
    createBubbleButton(this, null, 200, 1132, 260, 72, 'BACK', {fill:0xc99af7,font:28}, () => this.scene.start('Dress', { random:false, look:this.look })).setDepth(30);
    createBubbleButton(this, null, 520, 1132, 260, 72, 'RANDOM', {fill:0xff74b9,font:28}, () => this.scene.start('Dress', { random:true })).setDepth(30);
  }
}

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_W,
  height: GAME_H,
  backgroundColor: '#ffd8ec',
  roundPixels: false,
  render: { antialias: true, transparent: false, powerPreference: 'high-performance' },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: GAME_W, height: GAME_H },
  input: { activePointers: 4 },
  audio: { disableWebAudio: false },
  scene: [BootScene, TitleScene, DressScene, ResultScene]
};

window.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('touchmove', e => e.preventDefault(), { passive:false });
window.addEventListener('gesturestart', e => e.preventDefault());

const game = new Phaser.Game(config);
window.__minamiGame = game;
})();
