// Local demo data and shopping state. No backend or real payments.
const categories = ['Accessories','Women','Women','Men','Men','Men','Men','Beauty'];
items.forEach((item,i)=>item.category=categories[i]);
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback;}catch{return fallback;}}
let bag=read('shopBag',{}), wishlist=read('shopWishlist',[]), orders=read('shopOrders',[]);
let view='shop', category='All', sort='default', maxPrice=20000, coupon=false;
const $=id=>document.getElementById(id);
const money=n=>'₹'+n.toLocaleString('en-IN');
const product=id=>items.find(p=>p.id===id);
function save(){localStorage.setItem('shopBag',JSON.stringify(bag));localStorage.setItem('shopWishlist',JSON.stringify(wishlist));localStorage.setItem('shopOrders',JSON.stringify(orders));counts();}
function counts(){$('bagCount').textContent=Object.values(bag).reduce((a,b)=>a+b,0);$('wishCount').textContent=wishlist.length;}
function notify(message){$('toast').textContent=message;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('toast').textContent='',2200);}
function add(id){bag[id]=(bag[id]||0)+1;save();notify('Added to bag');if(view==='bag')render();}
function quantity(id,delta){bag[id]=(bag[id]||0)+delta;if(bag[id]<=0)delete bag[id];save();render();}
function remove(id){delete bag[id];save();render();}
function wish(id){wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];save();render();}
function show(next){view=next;render();}
function choose(c){category=c;$('search').value='';show('shop');}
$('nav').innerHTML=['All','Men','Women','Beauty','Accessories'].map(c=>`<button onclick="choose('${c}')">${c}</button>`).join('');
$('search').addEventListener('input',()=>show('shop'));
function card(p){return `<article class="product"><img src="${p.image}" alt="${p.item_name}"><div class="info"><small>${p.rating.stars} ★ (${p.rating.count})</small><h3>${p.company}</h3><p>${p.item_name}</p><strong>${money(p.current_price)}</strong> <del>${money(p.original_price)}</del> <small class="discount">${p.discount_percentage}% OFF</small><div class="actions"><button class="primary" onclick="add('${p.id}')">Add to Bag</button><button aria-label="Toggle wishlist" onclick="wish('${p.id}')">${wishlist.includes(p.id)?'♥':'♡'}</button></div></div></article>`;}
function render(){const content=$('content');document.querySelector('.hero').hidden=view!=='shop';counts();
if(view==='shop'||view==='wishlist'){
let list=items.filter(p=>view==='wishlist'?wishlist.includes(p.id):(category==='All'||p.category===category)&&`${p.company} ${p.item_name}`.toLowerCase().includes($('search').value.toLowerCase())&&p.current_price<=maxPrice);
if(sort==='low')list.sort((a,b)=>a.current_price-b.current_price);if(sort==='high')list.sort((a,b)=>b.current_price-a.current_price);if(sort==='rating')list.sort((a,b)=>b.rating.stars-a.rating.stars);if(sort==='discount')list.sort((a,b)=>b.discount_percentage-a.discount_percentage);
content.innerHTML=`<div class="toolbar"><h2>${view==='wishlist'?'My Wishlist':category+' products'} (${list.length})</h2>${view==='shop'?`<label>Max price <select onchange="maxPrice=Number(this.value);render()">${[500,1000,2000,5000,20000].map(n=>`<option value="${n}" ${maxPrice===n?'selected':''}>${money(n)}</option>`).join('')}</select></label><label>Sort <select onchange="sort=this.value;render()">${Object.entries({default:'Recommended',low:'Price: Low to high',high:'Price: High to low',rating:'Top rated',discount:'Best discount'}).map(([k,v])=>`<option value="${k}" ${sort===k?'selected':''}>${v}</option>`).join('')}</select></label>`:''}</div><div class="grid">${list.map(card).join('')||'<p>No products found.</p>'}</div>`;return;}
if(view==='bag'){let entries=Object.entries(bag).filter(([id])=>product(id));let mrp=0,subtotal=0;entries.forEach(([id,q])=>{mrp+=product(id).original_price*q;subtotal+=product(id).current_price*q;});let fee=subtotal?99:0,discount=coupon?Math.round(subtotal*.1):0,total=subtotal-discount+fee;
content.innerHTML=`<h2>Shopping Bag</h2><div class="cart"><div>${entries.map(([id,q])=>{let p=product(id);return `<article class="line"><img src="${p.image}" alt="${p.item_name}"><div><h3>${p.company}</h3><p>${p.item_name}</p><strong>${money(p.current_price*q)}</strong><div class="actions"><button onclick="quantity('${id}',-1)">−</button><span>${q}</span><button onclick="quantity('${id}',1)">+</button><button onclick="remove('${id}')">Remove</button></div></div></article>`;}).join('')||'<p>Your bag is empty.</p>'}</div><aside><h3>Price details</h3><p>MRP <b>${money(mrp)}</b></p><p>Product discount <b>−${money(mrp-subtotal)}</b></p><p>Coupon discount <b>−${money(discount)}</b></p><p>Convenience fee <b>${money(fee)}</b></p><hr><p>Total <b>${money(total)}</b></p><input id="coupon" placeholder="Try STYLE10" aria-label="Coupon code"><button onclick="applyCoupon()">Apply</button><button class="primary" ${entries.length?'':'disabled'} onclick="checkout(${total})">Place demo order</button></aside></div>`;return;}
content.innerHTML='<h2>My Profile / Demo Orders</h2><p>Local guest profile. No account or login required.</p>'+ (orders.map(o=>`<article class="line"><div><h3>Order #${o.id}</h3><p>${o.count} items • ${money(o.total)}</p><p>Demo order confirmed</p></div></article>`).join('')||'<p>No orders yet.</p>');}
function applyCoupon(){coupon=$('coupon').value.trim().toUpperCase()==='STYLE10';notify(coupon?'10% coupon applied':'Invalid coupon');render();}
function checkout(total){if(!Object.keys(bag).length)return;if(!confirm('Place a simulated order? No payment will be collected.'))return;orders.unshift({id:Date.now(),count:Object.values(bag).reduce((a,b)=>a+b,0),total});bag={};coupon=false;save();show('profile');notify('Demo order placed successfully');}
if(location.hash==='#bag')view='bag';render();
