/* One café, two pages: the drinks and the cart live here so both pages agree. */
(()=>{
const D=[
 {k:'matcha',n:'Matcha',p:5.99,d:'Stone-ground matcha folded into cold milk and ice, with whipped cream and a ribbon of matcha syrup on top.'},
 {k:'caramel',n:'Caramel',p:6.29,d:'Burnt-sugar caramel shaken with ice over a layer of cold milk, under a tall swirl of plain whipped cream.'},
 {k:'berry',n:'Berry',p:6.49,d:'Crushed strawberries stirred through cold milk and ice, with whipped cream and a sharp strawberry syrup.'},
 {k:'mocha',n:'Mocha',p:5.49,d:'Dark chocolate and a double shot over cold milk and ice, with whipped cream and warm chocolate sauce.'}],
 base='/designs/gele/',usd=v=>'$'+v.toFixed(2),name=d=>d.n+' Fusion',heard=[];
let bag={};try{bag=JSON.parse(localStorage.getItem('gele-cart'))||{}}catch{}
for(const k in bag)if(!(bag[k]>0&&bag[k]<100&&(D.some(d=>d.k===k)||/^card\d+$/.test(k))))delete bag[k];
const item=k=>{const d=D.find(d=>d.k===k);return d?{name:name(d),p:d.p,img:base+k+'.webp'}:{name:'Gift card',p:+k.slice(4),img:base+'logo-matcha.svg'}};
const count=()=>Object.values(bag).reduce((a,b)=>a+b,0),drinks=()=>D.reduce((a,d)=>a+(bag[d.k]||0),0);
const css=document.createElement('style');css.textContent=`dialog.g{margin:auto;border:0;border-radius:18px;padding:26px;width:min(460px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;background:#fff;color:#14201a;box-shadow:0 40px 90px #0006;font-size:17px;line-height:1.4}dialog.g::backdrop{background:#120c0880}
.g h2{font-size:28px;line-height:1.1;font-weight:700;margin:0 0 14px}.g ul{list-style:none;margin:0 0 16px;padding:0}.g li{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #0002}.g li img{width:44px;height:60px;object-fit:contain;flex:none}.g li>span:nth-of-type(1){flex:1;min-width:0}.g li b{font-weight:600}
.g button{font:inherit;cursor:pointer;border:0;color:inherit;background:none}.g .q{display:flex;align-items:center;gap:2px}.g .q button{width:44px;height:44px;border-radius:50%;background:#e5efe8;font-size:20px;font-weight:600}.g .q i{font-style:normal;font-weight:600;min-width:1.7em;text-align:center}
.g .go{min-height:44px;padding:0 16px;border-radius:8px;background:#e5efe8;font-weight:600}.g .go:hover,.g .q button:hover{background:#d2e4d8}.g .x{display:block;width:100%;min-height:50px;border-radius:9px;background:#00733f;color:#fff;font-weight:600;margin-top:16px}.g .x:hover{background:#005c32}.g p{margin:0 0 10px}.g .tot{display:flex;justify-content:space-between;font-size:20px;font-weight:700;border-top:2px solid;padding-top:12px}.g .fine{font-size:15px;color:#47524b;margin-top:14px}.g a{color:#00733f;text-decoration:underline;text-underline-offset:.2em}
.g .st{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:6px 0 16px}.g .st i{aspect-ratio:1;border-radius:50%;border:2px dashed #00733f66;display:grid;place-items:center}.g .st i.on{border:0;background:#00733f}.g .st img{width:66%}.g .am{display:flex;gap:10px}.g .am .go{flex:1;min-height:56px;font-size:19px}.g :focus-visible{outline:3px solid #00733f;outline-offset:2px}`;document.head.append(css);
const make=(id,title)=>{const d=document.createElement('dialog');d.className='g';d.id='g-'+id;d.setAttribute('aria-label',title);d.innerHTML=`<h2>${title}</h2><div class="b"></div><button class="x">Close</button>`;d.querySelector('.x').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});document.body.append(d);return d};
const note='<p class="fine">Gele isn’t a real café. The name, the logo, the drinks and these pages are a design concept by Lambert, so nothing is charged. <a href="/work#designs">Back to Lambert</a></p>';
const dl={menu:make('menu','Menu'),cart:make('cart','Your cart'),rewards:make('rewards','Rewards'),cards:make('cards','Gift cards'),about:make('about','About us')};
const body=k=>dl[k].querySelector('.b');
body('about').innerHTML='<p>Gele is named after the headtie. The woman on the cup wears hers folded out of tea leaves.</p>'+note;
body('cards').innerHTML='<p>Pick an amount and it goes in the cart.</p><div class="am"></div>';[10,25,50].forEach(v=>{const b=document.createElement('button');b.className='go';b.textContent='$'+v;b.onclick=()=>{G.add('card'+v);dl.cards.close();G.open('cart')};body('cards').querySelector('.am').append(b)});
{const u=document.createElement('ul');D.forEach(d=>{const li=document.createElement('li');li.innerHTML=`<img src="${base+d.k}.webp" alt="" loading="lazy"><span><b>${name(d)}</b><br>${usd(d.p)}</span><button class="go" aria-label="See ${name(d)}">See it</button>`;li.querySelector('button').onclick=()=>{dl.menu.close();G.see(d.k)};u.append(li)});body('menu').append(u)}
function draw(){const c=body('cart'),u=document.createElement('ul'),ks=Object.keys(bag);c.innerHTML='';if(!ks.length)u.innerHTML='<li><span>Nothing yet. Add a drink and it shows up here.</span></li>';
 ks.forEach(k=>{const t=item(k),li=document.createElement('li');li.innerHTML=`<img src="${t.img}" alt=""><span><b>${t.name}</b><br>${usd(t.p*bag[k])}</span><span class="q"><button aria-label="One less ${t.name}">−</button><i>${bag[k]}</i><button aria-label="One more ${t.name}">+</button></span>`;const[a,b]=li.querySelectorAll('button');a.onclick=()=>G.add(k,-1);b.onclick=()=>G.add(k);u.append(li)});
 c.append(u);c.insertAdjacentHTML('beforeend',`<p class="tot"><span>Total</span><span>${usd(ks.reduce((a,k)=>a+item(k).p*bag[k],0))}</span></p>`+note);
 const n=Math.min(10,drinks());body('rewards').innerHTML=`<p>Ten cups, then one on us. ${n?`Your cart puts ${n} on the card.`:'Add a drink and it stamps the card.'}</p><div class="st">${Array.from({length:10},(_,i)=>`<i class="${i<n?'on':''}">${i<n?`<img src="${base}logo-stamp.svg" alt="">`:''}</i>`).join('')}</div>`;
 heard.forEach(f=>f(count()))}
const G=window.Gele={D,usd,name,count,open:k=>{dl[k].showModal()},see:k=>{location.href='/designs/gele-fusion/index.html#'+k},on:f=>{heard.push(f);f(count())},add:(k,n=1)=>{bag[k]=Math.min(99,(bag[k]||0)+n);if(bag[k]<1)delete bag[k];try{localStorage.setItem('gele-cart',JSON.stringify(bag))}catch{}draw()}};
draw();document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)G.open(b.dataset.open)});
})();
