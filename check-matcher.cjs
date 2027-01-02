// Run from the site root with Node 22 or later. Uses the shipped data and functions.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const read=name=>readFileSync(name+'.html','utf8')
const auto=read('automatic'), index=read('wardrobe-index')
const section=(s,x,y)=>{
  const start=s.indexOf(x),end=s.indexOf(y,start+1)
  assert(start>=0&&end>start,x)
  return s.slice(start,end)
}
for(const s of [auto,index]) new Function(section(s,'<script>','</script>').slice(8))
const clock=s=>section(s,'const windowClock','function windowNotice')
const {db,eligiblePool,engine,appearanceFor,measureSubject,prepare,sameSlots,omitBag,skips,pairing}=new Function(
  section(auto,'const VALID_COSTS','function parseHex')+clock(auto)+
  section(auto,'const coreSlots','const $=id=>')+
  'return {db,eligiblePool,engine,appearanceFor,measureSubject,prepare,sameSlots,omitBag,skips,pairing}')()
const {rows,selectRows,accessAt}=new Function(section(index,'const index=','// Both pages')+clock(index)+
  section(index,'const {rows','const by=id=>')+'return {rows,selectRows,accessAt}')()
const pictures=s=>new Set(JSON.parse(s.split('id="catalog-photos">')[1].split('</script>')[0]).map(x=>x[0]))
const a=pictures(auto),b=pictures(index)
const byID=new Map(db.items.map(i=>[i.id,i]))
assert.equal(byID.size,db.items.length)
assert.equal(rows.length,db.records)
assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
for(const r of rows){
  assert(r.id&&r.name&&r.cat&&r.cost&&r.available&&r.citation?.length,r.id)
  if(!r.choice)continue
  const i=byID.get(r.choice)
  assert(i&&i.visualVerified&&i.colors.length&&i.source&&i.how&&i.checked,r.id)
  assert(a.has(i.id)&&b.has(i.id),i.id)
  assert.equal(i.cost,r.cost,i.id)
  assert.equal(i.price,r.price,i.id)
  assert.equal(i.priceNote,r.priceNote,i.id)
  assert.equal(i.availability,r.available,i.id)
  assert.deepEqual(i.timing,r.timing,i.id)
  assert.equal(!!i.pastFree,!!r.pastFree,i.id)
  assert(Math.abs(i.colors.reduce((n,c)=>n+c.weight,0)-1)<.001,i.id)
  assert(i.colors.every(c=>c.weight>=0&&c.rgb.length===3&&c.rgb.every(k=>k>=0&&k<=255)),i.id)
}
for(const d of ['2026-12-28T19:59','2026-12-28T20:00','2026-12-29T09:59','2026-12-29T10:00','2027-01-04T19:59','2027-01-04T20:00','2027-03-03T00:01']){
  const now=new Date(d)
  for(const free of [false,true])for(const obtain of [false,true]){
    const pool=eligiblePool(db.items,{freeOnly:free,obtainableOnly:obtain},now)
    const selected=selectRows({state:'usable',free,obtain},now)
    assert.deepEqual(selected.map(r=>r.choice).sort(),pool.map(i=>i.id).sort(),d)
    if(obtain)assert(pool.every(i=>i.availability==='available'))
    if(free)assert(pool.every(i=>i.cost==='free'||(!obtain&&i.pastFree)))
    if(!free&&!obtain)assert.equal(pool.length,byID.size-(d<'2026-12-29T10:00'?2:0))
  }
  const tops=selectRows({state:'usable',free:true,obtain:true},now).filter(r=>/New Year/.test(r.name))
  assert.equal(tops.length,d>='2026-12-29T10:00'&&d<'2027-01-04T20:00'?2:0,d)
}
const palette=[{rgb:[175,190,50],weight:.67},{rgb:[90,70,50],weight:.25},{rgb:[255,240,195],weight:.08}]
for(const freeOnly of [false,true])for(const obtainableOnly of [false,true]){
  const pool=eligiblePool(db.items,{freeOnly,obtainableOnly},new Date('2026-12-28T17:00'))
  const m=engine(pool,palette)
  assert.equal(m.options.length,3)
  for(const [j,pieces] of m.options.entries()){
    const occupied=new Set()
    for(const item of pieces){
      assert(pool.some(x=>x.id===item.id))
      for(const k of [item.category,...(item.covers||[])]){
        assert(!occupied.has(k),k)
        occupied.add(k)
      }
      assert(m.alternatives(pieces,item).every(i=>sameSlots(i,item)))
    }
    assert.deepEqual(appearanceFor(m,j,db.appearance).map(x=>x.category),['hair_colors','eye_colors'])
  }
}
for(const top of db.items.filter(i=>i.type)){
  const pool=[top,...['bottoms','footwear','bags','hats','gloves'].map(k=>db.items.find(i=>i.category===k&&!i.covers))]
  const parts=engine(pool,palette).options[0]
  assert(parts.every(i=>!top.blocked.includes(i.category)&&i.category!=='bottoms'))
  if(omitBag(top))assert(!parts.some(i=>i.category==='bags'))
}
const mono=rgb=>[{rgb,weight:1}]
const p=engine([],mono([179,181,49])).targets
const cost=colors=>prepare({colors},p).mismatch
assert(cost(mono([158,159,43]))<cost([{rgb:[179,181,49],weight:.8},{rgb:[0,203,218],weight:.2}]))
const warm=engine([],mono([176,141,102])).targets
assert(prepare({colors:mono([179,148,106])},warm).mismatch<prepare({colors:mono([4,4,4])},warm).mismatch)
const stress=engine(db.items,[{rgb:[255,242,208],weight:.95},{rgb:[10,10,10],weight:.05}])
assert(stress.options[0].find(x=>x.category==='tops').dark<.4)
assert(stress.options[0].filter(x=>x.category==='bottoms').every(x=>x.dark<.5))
const pixels=Buffer.from([...Array(990).fill([120,150,55,255]).flat(),...Array(10).fill([242,200,22,255]).flat()])
const accents=measureSubject({data:pixels})
assert.equal(accents.length,1)
assert.equal(accents.accents,undefined)
assert.equal(db.items.filter(i=>i.cost==='coins'&&!i.price&&!i.priceNote).length,0)
assert.equal(selectRows({state:'usable',obtain:true},new Date('2026-12-29T12:00')).filter(r=>['Tangrowth Sweater','Stunfisk Cardigan','Holiday Headband'].includes(r.name)).length,2)
assert.equal(accessAt(rows.find(x=>x.name==='Holiday Headband'),new Date('2026-12-29T12:00')),'unavailable')
assert.equal(selectRows({state:'prizes',free:true},new Date()).length,0)
assert(selectRows({state:'prizes'},new Date()).length>0)
// A missing main color belongs in hair when possible. A second, smaller
// accent can then go in the eyes. A tiny logo does not fill a large gap.
const blue=[42,114,188],red=[190,74,49],white=[254,254,252]
const model=engine([],[{rgb:white,weight:.67},{rgb:blue,weight:.23},{rgb:red,weight:.10}])
const top=colors=>prepare({category:'tops',colors},model.targets)
const base=top(mono(white))
model.options=[[base]]
const picksFor=parts=>appearanceFor(model,0,db.appearance,parts).map(i=>i.colors[0].rgb)
assert.deepEqual(picksFor([base]),[blue,red])
assert.deepEqual(picksFor([top([{rgb:white,weight:.99},{rgb:blue,weight:.01}])]),[blue,red])
assert.deepEqual(picksFor([base,prepare({category:'bottoms',colors:mono(blue)},model.targets)])[0],red)
assert.deepEqual(picksFor([base]),[blue,red])
assert(auto.includes('appearanceFor(model,look,db.appearance,selected())'))
const at=new Date('2026-12-28T17:00')
const historical=selectRows({state:'comparison'},at)
assert(historical.length>0&&historical.every(r=>!r.choice&&byID.has(r.related)&&b.has(r.related)))
const priceCheck=selectRows({state:'priceCheck'},at)
assert.deepEqual(new Set(priceCheck.map(x=>x.choice)),new Set(db.items.filter(i=>i.cost==='coins'&&!i.price).map(i=>i.id)))
console.log(historical.length,'modern comparisons,',new Set(priceCheck.map(x=>x.choice)).size,'prices to check. Appearance tests passed.')
console.log('Passed',rows.length,'rows,',byID.size,'choices, 28 filter comparisons, equipment and color tests.')

// Verify every linked variant, including rows grouped into a single outfit choice.
for(const r of rows.filter(r=>r.choice)){
  const item=byID.get(r.choice)
  assert.equal(r.acquisition,item.how,r.id)
  for(const url of [item.source,item.conditions].filter(Boolean))assert(r.citation.includes(url),r.id)
  const hex=rgb=>'#'+Buffer.from(rgb).toString('hex').toUpperCase()
  assert.deepEqual(r.palette,item.colors.map(c=>[hex(c.rgb),c.weight]),r.id)
}
const reviewed=selectRows({state:'changed'},at)
assert(reviewed.length&&reviewed.every(r=>r.checked===db.date||r.pairingChecked===db.date))
const helmet=rows.find(r=>r.name==='Arizona Helmet')
assert.equal(helmet.cost,'real_money')
assert(!selectRows({free:true},at).includes(helmet))
assert.equal(rows.find(r=>r.name==='GO Wild Area 2024 Tee').release,'2024-11-15')
const willow=r=>r.name.startsWith('Professor Willow–Style')
assert.equal(selectRows({free:true,state:'usable'},at).filter(willow).length,5)
assert(!selectRows({obtain:true},at).some(willow))
assert.equal(selectRows({q:'gold gym leader medal',state:'priceCheck'},at).length,6)
console.log('Verified',reviewed.length,'updated records and',rows.filter(r=>r.choice).length,'linked rows.')

const priceHistory=selectRows({state:'priceHistory'},at)
assert(priceHistory.length>=35)
for(const r of priceHistory){
  assert(priceCheck.includes(r)&&r.citation.includes(r.priceSource),r.id)
  assert.equal(byID.get(r.choice).priceSource,r.priceSource)
  assert(r.priceNote.includes('Check Style'),r.id)
}
assert.equal(selectRows({q:'Fashion Week 2021',state:'priceHistory'},at).length,2)
assert.equal(selectRows({q:'Future Specs 160 PokéCoins',state:'usable'},at)[0].price,160)
assert(!priceCheck.some(r=>r.name==='Future Specs'))
assert.equal(selectRows({state:'priceHistory',free:true},at).length,0)
assert(historical.length>=41)
for(const r of historical)assert.equal(r.cat,byID.get(r.related).category,r.id)
assert(!rows.some(r=>r.status==='historical_identity'&&r.choice))
console.log(priceHistory.length,'historical price records. All price and comparison checks passed.')

// Catalog descriptions must mirror the live exclusions for every selectable cut.
const paired=selectRows({state:'pairing'},at)
assert.deepEqual(new Set(paired.map(r=>r.choice)),new Set(db.items.filter(i=>pairing(i).length).map(i=>i.id)))
for(const r of rows.filter(r=>r.choice))assert.deepEqual(r.omit||[],pairing(byID.get(r.choice)),r.id)
for(const i of db.items){
  if(i.type==='full_onesie')assert(skips(i,'bags')&&skips(i,'bottoms')&&skips(i,'gloves'),i.id)
  if(i.type==='top_bottom_combination'){
    assert(!skips(i,'hats')&&!skips(i,'footwear'),i.id)
    if(!/^(Crown Tundra Uniform|Clemont-Style Outfit)/.test(i.name))assert(skips(i,'bags'),i.id)
  }
  if(i.name.endsWith('Onesie'))assert(skips(i,'hats')&&skips(i,'bags'),i.id)
  if(['Zorua Onesie','Zeraora Onesie','Bewear Onesie'].includes(i.name))assert(skips(i,'footwear'),i.id)
  if(['Gengar Onesie','Pikachu Onesie','Snorlax Onesie'].includes(i.name))assert(!skips(i,'footwear'),i.id)
}
const blueLogo=prepare({colors:[{rgb:blue,weight:.01},{rgb:[253,120,0],weight:.99}]},engine([],mono(blue)).targets)
assert.equal(blueLogo.coverage[0],.01)
assert(blueLogo.mismatch>30)
// Shiny Groudon reference palette. Check the known shoes and front straps.
const reference=[[205,212,25,230343],[18,16,15,152703],[113,102,92,149168],[171,177,24,129796],[233,232,240,82146],[194,189,197,80902],[217,237,81,78839],[94,99,28,51609],[220,233,136,28656],[31,17,57,15838]].map(([r,g,b,w])=>({rgb:[r,g,b],weight:w/1e6}))
const groudon=engine(db.items,reference)
const first=groudon.options[0]
const cells=JSON.parse(section(auto,'id="wardrobe-positions">','</script>').split('>')[1]).locations
for(const cell of ['1512','2122'])assert(first.some(i=>cells[cell].choices.includes(i.id)),cell)
const goggles=db.items.find(i=>i.name==='Guzma-Style Glasses')
const cap=db.items.find(i=>i.name==='Ball Cap')
assert(sameSlots(goggles,cap)&&skips(goggles,'glasses')&&!skips(cap,'glasses'))
for(const option of groudon.options){
  for(const current of option){
    for(const other of groudon.alternatives(option,current)){
      for(const kept of option.filter(i=>i!==current)){
        assert(!skips(other,kept.category)&&!skips(kept,other.category),other.id)
      }
    }
  }
}
console.log('Pairing rules, color coverage, reference shoes, bag and swaps passed.')

// Style checks use synthetic palettes. Optional accessories should earn
// their place and a second top alone should not define all three looks.
const stylePalettes=[
  [[55,145,95,60],[98,192,124,14],[32,37,38,10],[218,116,108,9],[227,191,82,7]],
  [[76,48,111,45],[164,110,193,24],[248,215,72,25],[253,246,177,6]],
  [[229,235,240,55],[185,197,209,28],[41,61,138,10],[152,196,147,7]],
  [[246,150,212,30],[255,202,239,16],[244,243,249,21],[131,130,155,25],[88,72,106,8]]
]
let bare=0,distinct=0
for(const swatches of stylePalettes){
  const m=engine(db.items,swatches.map(([r,g,b,w])=>({rgb:[r,g,b],weight:w/100})))
  const looks=m.options
  assert.equal(looks.length,3)
  assert.equal(new Set(looks.map(p=>p[0].family)).size,3)
  assert(looks.every(p=>m.styleScore(p)>=m.styleScore(looks[0])))
  const lowers=looks.map(p=>p.filter(i=>['bottoms','footwear'].includes(i.category)).map(i=>i.family).join('|'))
  if(new Set(lowers).size===3)distinct++
  if(!looks[0].some(i=>i.category==='hats'))bare++
  for(const parts of looks)for(const item of parts){
    assert(!parts.some(i=>i!==item&&skips(i,item.category)))
    if(item.category==='hats')assert(m.rate(parts.filter(i=>i!==item))-m.rate(parts)>0)
  }
}
assert(bare>=3&&distinct>=3)
assert.equal(appearanceFor(groudon,0,db.appearance).length,2)
console.log('Alternative outfits and optional headwear checks passed.')

const contrast=engine(db.items,[
  [24,24,24,39],[253,247,235,31],[72,71,68,11],[240,226,186,6],
  [242,208,85,5],[114,114,111,4],[211,191,133,4]
].map(([r,g,b,w])=>({rgb:[r,g,b],weight:w/100})))
const winner=contrast.options[0]
assert(contrast.styleScore(winner)<contrast.rate(winner),'Coordinated dark top with visible trim')
assert(contrast.options.every(p=>contrast.styleScore(p)>=contrast.styleScore(winner)))
const light=engine(db.items,[{rgb:[248,244,228],weight:.87},{rgb:[242,208,85],weight:.13}])
assert(light.options.every(p=>light.styleScore(p)>=light.rate(p)),'No dark trim bonus on a light subject')
for(const page of [auto,index,read('index')]){
  assert(page.includes('href="matcher.css"')||page.includes('href="matcher.css?v=outfit-fit2"'))
  assert.equal((page.match(/aria-current="page"/g)||[]).length,1)
  new Function(section(page,'<script id="tts-background-randomizer">','</script>').split('>').slice(1).join('>'))
}
console.log('Contrast, shared theme and navigation checks passed.')

// Holding the Pokémon palette and clothing inventory fixed isolates the
// effect of visible hair on hat selection.
const example=engine(db.items,db.example)
const withoutHair=engine(db.items,db.example,[])
assert(withoutHair.options[0].some(i=>i.category==='hats'))
assert(!example.options[0].some(i=>i.category==='hats'))
const greenHair=appearanceFor(example,0,db.appearance)[0].colors[0].rgb
assert(greenHair[1]>greenHair[0]&&greenHair[1]>greenHair[2])
// Keep the full, swapped outfit separate from what gets worn and saved.
const selection=new Function('looks',`
  let look=0
  ${section(auto,'let omitted=[]','function accessoryControls')}
  omitted=looks.map(()=>new Set())
  return {selected,omitted,choose:k=>look=k}
`)
const copies=example.options.map(p=>p.slice())
const state=selection(copies)
const bag=copies[0].find(i=>i.category==='bags')
assert(bag)
const replacement=example.alternatives(copies[0],bag)[0]
copies[0][copies[0].indexOf(bag)]=replacement
state.omitted[0].add('bags')
assert(!state.selected().some(i=>i.category==='bags'))
state.choose(1)
assert.deepEqual(state.selected(),copies[1])
state.choose(0)
state.omitted[0].clear()
assert(state.selected().includes(replacement))
console.log('Visible hair and independent accessory selection passed.')

const {headToToe,outfitView,garmentBounds}=new Function('el','photos','fullName','strip',
  section(auto,'function garmentBounds','function registerCatalogPhotos')+
  section(auto,'function headToToe','function tile(')+
  'return {headToToe,outfitView,garmentBounds}')(
  (tag,txt,classes)=>({classes,children:[],classList:new Set(),setAttribute(){},append(child){this.children.push(child)}}),
  {attach(slot,id,label,mode){assert.equal(mode,'worn');slot.id=id}},i=>i.id,()=>null)
const sample=['tops','bottoms','footwear','bags','hats','gloves'].map(category=>({category,id:category}))
assert.deepEqual(outfitView(sample).children.map(slot=>slot.id),['hats','tops','bags','gloves','bottoms','footwear'])
assert.equal(sample[0].category,'tops')
for(const m of [groudon,contrast,example])for(const pieces of m.options){
  assert.deepEqual(outfitView(pieces).children.map(slot=>slot.id),headToToe(pieces).map(i=>i.id))
}
assert.equal(outfitView([db.items.find(i=>i.type==='full_onesie')]).children.length,1)
const paper=new Uint8ClampedArray(100).fill(255)
for(const p of [6,7,8,11,13,16,17,18])paper[4*p]=0
assert.deepEqual(garmentBounds({width:5,height:5,data:paper},true),[1,1,3,3])
assert.equal(paper[51],255)
assert.equal(paper[3],0)
assert.equal(garmentBounds({width:5,height:5,data:new Uint8ClampedArray(100)},false),null)
console.log('Head-to-toe order, single-piece outfits and preview bounds passed.')

assert(outfitView([{category:'bottoms',name:'Wave Skirt'}]).children[0].classList.has('worn-short'))
assert(!outfitView([{category:'bottoms',name:'Skinny Jeans'}]).children[0].classList.has('worn-short'))
