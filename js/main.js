/* =================================================================
   STORAGE — plain localStorage, synchronous, one shared namespace
   so the catalogue and the tickets read/write the same data.
================================================================= */
const NS = 'ccm_';
function getVal(key){ try{ return localStorage.getItem(NS+key); }catch(e){ return null; } }
function setVal(key, value){ try{ localStorage.setItem(NS+key, value); }catch(e){ console.warn('storage error', e); } }

function fileToResizedDataURL(file, maxW){
  maxW = maxW || 900;
  return new Promise((resolve, reject)=>{
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if(w > maxW){ h = Math.round(h * maxW / w); w = maxW; }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* ---------- icons ---------- */
const ICONS = {
  breaker:`<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M10 8h4M10 12h4M12 15v3"/>`,
  socket:`<rect x="5" y="7" width="14" height="12" rx="2"/><circle cx="9.5" cy="13" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13" r="1.1" fill="currentColor" stroke="none"/><path d="M9 7V5M15 7V5"/>`,
  spot:`<path d="M12 3a5 5 0 0 1 5 5c0 2.2-1.2 3.3-2 4.3-.6.8-1 1.4-1 2.2H10c0-.8-.4-1.4-1-2.2C8.2 11.3 7 10.2 7 8a5 5 0 0 1 5-5Z"/><path d="M10 17h4M11 20h2"/>`,
  bulb:`<circle cx="12" cy="9" r="6"/><path d="M9.5 20.5h5M10 17.5h4"/>`,
  street:`<path d="M4 20 12 4l8 16H4Z"/><path d="M12 11v4"/>`,
  mixer:`<path d="M6 12h5c2 0 3 1 3 3v1"/><circle cx="6" cy="12" r="2.2"/><path d="M14 16h4"/><circle cx="14" cy="19" r="1.3" fill="currentColor" stroke="none"/>`,
  shower:`<path d="M12 3v3M8 8h8M9 8c0 4-2 5-2 8a5 5 0 0 0 10 0c0-3-2-4-2-8"/>`,
  sensor:`<path d="M4 10h6l3-3M13 7l6-1-1 6-3-2"/><path d="M10 10v6l-2 3"/>`,
  tap:`<path d="M4 12h9M11 9v6"/><circle cx="17" cy="12" r="3"/>`,
  pipe:`<path d="M5 8h6M8 8v9M6 21h4"/>`,
  heater:`<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>`,
  generic:`<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>`
};
function iconSvg(name){ return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">${ICONS[name]||ICONS.generic}</svg>`; }
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* =================================================================
   REFERENCE CATALOG — seed data (real supplier products + generic parts)
================================================================= */
const plumbProducts = [
  {id:"p1", name_fr:"Mitigeur évier Confort", name_ar:"خلاط مطبخ Confort", icon:"mixer",
   img:"https://cheliastore.dz/wp-content/uploads/2021/12/Mitigeur-Cuisine-Confort.png", link:"https://energical.com/en/product/mitigeur-lavabo-confort/"},
  {id:"p2", name_fr:"Mitigeur lavabo Razy", name_ar:"خلاط مغسلة Razy", icon:"mixer", link:"https://energical.com/en/product/mitigeur-lavabo-razy/"},
  {id:"p3", name_fr:"Mitigeur lavabo Amen", name_ar:"خلاط مغسلة Amen", icon:"mixer", link:"https://energical.com/en/product/mitigeur-amen-lavabo/"},
  {id:"p4", name_fr:"Mitigeur bidet mural", name_ar:"خلاط بيديه حائطي", icon:"tap", link:"https://energical.com/en/product/mitigeur-bidet-mural/"},
  {id:"p5", name_fr:"Mitigeur lavabo Tulip", name_ar:"خلاط مغسلة Tulip", icon:"mixer", link:"https://energical.com/en/product/mitigeur-lavabo-tulip/"},
  {id:"p6", name_fr:"Mitigeur lavabo Série 07", name_ar:"خلاط مغسلة سلسلة 07", icon:"mixer", link:"https://energical.com/en/product/mitigeur-lavabo-serie-07/"},
  {id:"p7", name_fr:"Mitigeur Disa", name_ar:"خلاط Disa", icon:"mixer", link:"https://energical.com/en/product/mitigeur-disa/"},
  {id:"p8", name_fr:"Mitigeur à capteur automatique", name_ar:"خلاط بحساس أوتوماتيكي", icon:"sensor", link:"https://energical.com/en/product/nouveau-robinet-a-capteur-automatique/"},
  {id:"p9", name_fr:"Mitigeur bain-douche Tulip", name_ar:"خلاط حمام-دوش Tulip", icon:"shower", link:"https://energical.com/en/product/mitigeur-bain-douche-tulip/"},
  {id:"p10", name_fr:"Mitigeur douche Série 07", name_ar:"خلاط دوش سلسلة 07", icon:"shower", link:"https://energical.com/en/product/mitigeur-douche-serie-07/"},
  {id:"p11", name_fr:"Robinet double raccord (G3/4)", name_ar:"حنفية بوصلة مزدوجة", icon:"pipe", link:"https://energical.com/en/product/robinet-double-raccord-g3-4/"},
];
const cheliaProducts = [
  {id:"c1", name_fr:"Disjoncteur bipolaire ECB3.BP.32", name_ar:"قاطع تيار ثنائي القطب", icon:"breaker", link:"https://cheliastore.dz/product/disjoncteur-bipolaire-ecb3-bp-32-energical/"},
  {id:"c2", name_fr:"Interrupteur différentiel", name_ar:"قاطع تفاضلي", icon:"breaker", link:"https://cheliastore.dz/product/interrupteur-differentiel-energical/"},
  {id:"c3", name_fr:"Mitigeur douche Ibis", name_ar:"خلاط دوش Ibis", icon:"shower", link:"https://cheliastore.dz/product/mitigeur-douche-ibis-energical/"},
  {id:"c4", name_fr:"Mitigeur évier à ressort Oxalis", name_ar:"خلاط مطبخ بذراع نابضي", icon:"mixer", link:"https://cheliastore.dz/produit/mitigeur-evier-a-ressort-oxalis-energical/"},
  {id:"c5", name_fr:"Robinet eau DN32-F-F", name_ar:"حنفية مياه DN32", icon:"tap", link:"https://cheliastore.dz/produit/robinet-eau-dn32-f-f-energical/"},
  {id:"c6", name_fr:"Distributeur 3 voies 16×3/4", name_ar:"موزّع 3 مخارج", icon:"pipe", link:"https://cheliastore.dz/product/distributeur-3-vois-16-3-4-energical/"},
];
const elecProducts = [
  {id:"e1", name_fr:"Disjoncteur unipolaire 16A", name_ar:"قاطع تيار أحادي القطب 16A", icon:"breaker",
   img:"https://cheliastore.dz/wp-content/uploads/2021/12/DISJONCTEUR-UNIPOLAIRE-ECB3.UN_.16.jpg", link:"https://energical.com/en/product/disjoncteur-unipolaire-ecb3-un-16/"},
  {id:"e2", name_fr:"Disjoncteur unipolaire 10A", name_ar:"قاطع تيار أحادي القطب 10A", icon:"breaker", link:"https://energical.com/en/product/disjoncteur-unipolaire-ecb3-un-10/"},
  {id:"e3", name_fr:"Disjoncteur unipolaire 20A", name_ar:"قاطع تيار أحادي القطب 20A", icon:"breaker", link:"https://energical.com/en/product/disjoncteur-unipolaire-ecb3-un-20/"},
  {id:"e4", name_fr:"Disjoncteur DPN 1P+N 10A", name_ar:"قاطع تيار DPN 10A", icon:"breaker", link:"https://energical.com/en/product/disjoncteur-ecb5-dpn-1pn-10/"},
  {id:"e5", name_fr:"Lampe LED sphérique 7–20W", name_ar:"مصباح ليد كروي", icon:"bulb", link:"https://energical.com/en/product/lampe-led-spherique-lumiere-blanche/"},
  {id:"e6", name_fr:"Prise avec terre DIAA", name_ar:"مقبس كهربائي مؤرض DIAA", icon:"socket", link:"https://energical.com/en/product/prise-avec-terre-diaa-acrylique/"},
  {id:"e7", name_fr:"Prise avec terre NOOR", name_ar:"مقبس كهربائي مؤرض NOOR", icon:"socket", link:"https://energical.com/en/product/prise-avec-terre-noor/"},
  {id:"e8", name_fr:"Spot 3D LED", name_ar:"سبوت ليد ثلاثي الأبعاد", icon:"spot", link:"https://energical.com/en/product/spot-3d-led/"},
  {id:"e9", name_fr:"Spot LED orientable", name_ar:"سبوت ليد قابل للتوجيه", icon:"spot", link:"https://energical.com/en/product/spot-led-orientable-lumiere-blanche/"},
  {id:"e10", name_fr:"Lampe LED éclairage public 50W", name_ar:"مصباح ليد للإنارة العمومية", icon:"street", link:"https://energical.com/en/product/lampe-led-eclairage-public-lumiere-blanche/"},
];
const genericProducts = [
  {id:"g1", name_fr:"Tuyau PVC 20", name_ar:"أنبوب PVC 20", icon:"pipe"},
  {id:"g2", name_fr:"Tuyau PVC 32", name_ar:"أنبوب PVC 32", icon:"pipe"},
  {id:"g3", name_fr:"Tuyau PVC 40", name_ar:"أنبوب PVC 40", icon:"pipe"},
  {id:"g4", name_fr:"Tuyau PPR 20", name_ar:"أنبوب PPR 20", icon:"pipe"},
  {id:"g5", name_fr:"Tuyau PPR 25", name_ar:"أنبوب PPR 25", icon:"pipe"},
  {id:"g6", name_fr:"Tuyau cuivre", name_ar:"أنبوب نحاس", icon:"pipe"},
  {id:"g7", name_fr:"Coude 90°", name_ar:"كوع 90°", icon:"pipe"},
  {id:"g8", name_fr:"Coude 45°", name_ar:"كوع 45°", icon:"pipe"},
  {id:"g9", name_fr:"Té", name_ar:"وصلة تفريع (تي)", icon:"pipe"},
  {id:"g10", name_fr:"Réduction", name_ar:"مصغّر", icon:"pipe"},
  {id:"g11", name_fr:"Manchon", name_ar:"كم توصيل", icon:"pipe"},
  {id:"g12", name_fr:"Union", name_ar:"وصلة اتحاد", icon:"pipe"},
  {id:"g13", name_fr:"Bouchon PVC", name_ar:"سدادة PVC", icon:"pipe"},
  {id:"g14", name_fr:"Joint torique", name_ar:"حلقة مطاطية", icon:"generic"},
  {id:"g15", name_fr:"Joint plat", name_ar:"حلقة مسطحة", icon:"generic"},
  {id:"g16", name_fr:"Téflon (ruban)", name_ar:"تيفلون", icon:"generic"},
  {id:"g17", name_fr:"Colle PVC", name_ar:"صمغ PVC", icon:"generic"},
  {id:"g18", name_fr:"Silicone", name_ar:"سيليكون", icon:"generic"},
  {id:"g19", name_fr:"Siphon lavabo", name_ar:"سيفون مغسلة", icon:"pipe"},
  {id:"g20", name_fr:"Siphon évier", name_ar:"سيفون حوض", icon:"pipe"},
  {id:"g21", name_fr:"Bonde", name_ar:"بالوعة", icon:"pipe"},
  {id:"g22", name_fr:"Clapet anti-retour", name_ar:"صمام عدم الرجوع", icon:"pipe"},
  {id:"g23", name_fr:"Chasse d'eau", name_ar:"صندوق الطرد", icon:"generic"},
  {id:"g24", name_fr:"Flotteur WC", name_ar:"عوامة المرحاض", icon:"generic"},
  {id:"g25", name_fr:"Cuvette WC", name_ar:"كرسي المرحاض", icon:"generic"},
  {id:"g26", name_fr:"Lavabo", name_ar:"مغسلة", icon:"generic"},
  {id:"g27", name_fr:"Évier", name_ar:"حوض المطبخ", icon:"generic"},
  {id:"g28", name_fr:"Résistance chauffe-eau", name_ar:"مقاومة سخان الماء", icon:"heater"},
  {id:"g29", name_fr:"Thermostat chauffe-eau", name_ar:"ترموستات السخان", icon:"heater"},
  {id:"g30", name_fr:"Groupe de sécurité", name_ar:"مجموعة الأمان", icon:"heater"},
  {id:"g31", name_fr:"Anode chauffe-eau", name_ar:"أنود السخان", icon:"heater"},
  {id:"g32", name_fr:"Collier de serrage", name_ar:"مشبك تثبيت", icon:"generic"},
  {id:"g33", name_fr:"Support tuyau", name_ar:"حامل الأنبوب", icon:"pipe"},
  {id:"g34", name_fr:"Vis + cheville", name_ar:"برغي وخابور", icon:"generic"},
  {id:"g35", name_fr:"Flexible douche", name_ar:"فليكسبل الدوش", icon:"shower"},
  {id:"g36", name_fr:"Flexible WC", name_ar:"فليكسبل المرحاض", icon:"generic"},
  {id:"g37", name_fr:"Vanne d'arrêt", name_ar:"صمام إيقاف", icon:"tap"},
  {id:"g38", name_fr:"Compteur d'eau", name_ar:"عداد الماء", icon:"generic"},
  {id:"g39", name_fr:"Pompe de relevage", name_ar:"مضخة رفع", icon:"generic"},
  {id:"g40", name_fr:"Robinet mélangeur", name_ar:"حنفية خلاطة", icon:"mixer"},
  {id:"g41", name_fr:"Robinet d'arrêt", name_ar:"حنفية إيقاف", icon:"tap"},
  {id:"g42", name_fr:"Robinet de puisage", name_ar:"حنفية استخراج", icon:"tap"},
];

const GRID_OF = { plumb:'grid-plumb', chelia:'grid-chelia', elec:'grid-elec', generic:'grid-generic' };
const CLS_OF  = { plumb:'', chelia:'', elec:'', generic:'' };

/* =================================================================
   CATALOGUE — render, edit price/image, add custom products
================================================================= */
function imgRowHtml(id){
  return `
    <div class="imgurl-row" id="imgrow-${id}">
      <input type="text" id="imginput-${id}" placeholder="Lien (URL)">
      <button onclick="applyImg('${id}')">OK</button>
      <label class="filebtn">📷<input type="file" accept="image/*" capture="environment" style="display:none" onchange="applyImgFile('${id}', this)"></label>
    </div>`;
}

function renderRefCard(p, gridId){
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <div class="imgwrap" id="imgwrap-${p.id}">
      ${p.img ? `<img src="${p.img}" alt="">` : iconSvg(p.icon)}
      <button class="imgbtn" onclick="toggleImgRow('${p.id}')">🖼️</button>
    </div>
    ${imgRowHtml(p.id)}
    <div class="body">
      <div class="name-fr">${escapeHtml(p.name_fr)}</div>
      <div class="name-ar ar">${escapeHtml(p.name_ar||'')}</div>
      <div class="price-row">
        <input type="text" inputmode="numeric" id="price-${p.id}" placeholder="Prix">
        <span class="unit">DA</span>
      </div>
      <div class="savedtag" id="saved-${p.id}">✓ enregistré</div>
      ${p.link ? `<a class="ref-link" href="${p.link}" target="_blank">fiche →</a>` : ``}
    </div>`;
  document.getElementById(gridId).appendChild(card);
}

function renderAddCard(gridId){
  const card = document.createElement('div');
  card.className = 'card addcard';
  card.innerHTML = `
    <div class="addcard-inner" onclick="addCustomProduct('${gridId}')">
      <div class="plus">+</div>
      <div>Ajouter<span class="ar">إضافة</span></div>
    </div>`;
  document.getElementById(gridId).appendChild(card);
}

function customCardMarkup(id){
  return `
    <div class="imgwrap" id="imgwrap-${id}">
      ${iconSvg('generic')}
      <button class="imgbtn" onclick="toggleImgRow('${id}')">🖼️</button>
    </div>
    ${imgRowHtml(id)}
    <div class="body">
      <input type="text" class="edit-name" id="name-${id}" placeholder="Nom / اسم">
      <input type="text" class="edit-brand" id="brand-${id}" placeholder="Marque">
      <div class="price-row">
        <input type="text" inputmode="numeric" id="price-${id}" placeholder="Prix">
        <span class="unit">DA</span>
      </div>
      <div class="savedtag" id="saved-${id}">✓ enregistré</div>
      <button class="rmbtn" onclick="removeCustomProduct('${id}')">supprimer ✕</button>
    </div>`;
}

function bindCustomInputs(id){
  document.getElementById('name-'+id).addEventListener('change', e => { setVal('cname:'+id, e.target.value); flashSaved(id); });
  document.getElementById('brand-'+id).addEventListener('change', e => { setVal('cbrand:'+id, e.target.value); flashSaved(id); });
  document.getElementById('price-'+id).addEventListener('change', e => { setVal('price:'+id, e.target.value); flashSaved(id); });
}

function addCustomProduct(gridId, presetName){
  const id = 'custom-' + Date.now() + '-' + Math.floor(Math.random()*1000);
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = customCardMarkup(id);
  const grid = document.getElementById(gridId);
  const addCard = grid.querySelector('.addcard');
  grid.insertBefore(card, addCard);
  bindCustomInputs(id);
  if(presetName){
    document.getElementById('name-'+id).value = presetName;
    setVal('cname:'+id, presetName);
  } else {
    document.getElementById('name-'+id).focus();
  }

  let list = [];
  const raw = getVal('custom:list');
  try{ list = raw ? JSON.parse(raw) : []; }catch(e){ list = []; }
  list.push({id, gridId});
  setVal('custom:list', JSON.stringify(list));
  return id;
}

function removeCustomProduct(id){
  if(!confirm('Supprimer ce produit ?')) return;
  const raw = getVal('custom:list');
  let list = [];
  try{ list = raw ? JSON.parse(raw) : []; }catch(e){ list = []; }
  list = list.filter(x => x.id !== id);
  setVal('custom:list', JSON.stringify(list));
  const nameInput = document.getElementById('name-'+id);
  const card = nameInput ? nameInput.closest('.card') : null;
  if(card) card.remove();
}

function restoreCustomProduct(entry){
  const { id, gridId } = entry;
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = customCardMarkup(id);
  const grid = document.getElementById(gridId);
  if(!grid) return;
  const addCard = grid.querySelector('.addcard');
  if(addCard) grid.insertBefore(card, addCard); else grid.appendChild(card);
  bindCustomInputs(id);

  const nm = getVal('cname:'+id); if(nm) document.getElementById('name-'+id).value = nm;
  const br = getVal('cbrand:'+id); if(br) document.getElementById('brand-'+id).value = br;
  const pr = getVal('price:'+id); if(pr) document.getElementById('price-'+id).value = pr;
  const im = getVal('img:'+id);
  if(im){
    const wrap = document.getElementById('imgwrap-'+id);
    const btn = wrap.querySelector('.imgbtn');
    wrap.innerHTML = `<img src="${im}" alt="">`;
    wrap.appendChild(btn);
  }
}

function toggleImgRow(id){ document.getElementById('imgrow-'+id).classList.toggle('open'); }

function applyImg(id){
  const val = document.getElementById('imginput-'+id).value.trim();
  if(!val) return;
  setCardImage(id, val);
}
async function applyImgFile(id, inputEl){
  const file = inputEl.files[0];
  if(!file) return;
  try{
    const dataUrl = await fileToResizedDataURL(file);
    setCardImage(id, dataUrl);
  }catch(e){ alert("Impossible de lire cette photo."); }
}
function setCardImage(id, src){
  const wrap = document.getElementById('imgwrap-'+id);
  const btn = wrap.querySelector('.imgbtn');
  wrap.innerHTML = `<img src="${src}" alt="">`;
  wrap.appendChild(btn);
  setVal('img:'+id, src);
  document.getElementById('imgrow-'+id).classList.remove('open');
  flashSaved(id);
  refreshItemThumbs(id);
}

function initPriceInput(id){
  const input = document.getElementById('price-'+id);
  const saved = getVal('price:'+id);
  if(saved) input.value = saved;
  input.addEventListener('change', () => {
    setVal('price:'+id, input.value.trim());
    flashSaved(id);
    refreshItemPrices(id);
  });
}
function initImg(id){
  const saved = getVal('img:'+id);
  if(saved){
    const wrap = document.getElementById('imgwrap-'+id);
    const btn = wrap.querySelector('.imgbtn');
    wrap.innerHTML = `<img src="${saved}" alt="">`;
    wrap.appendChild(btn);
  }
}
function flashSaved(id){
  const tag = document.getElementById('saved-'+id);
  if(!tag) return;
  tag.classList.add('show');
  setTimeout(()=>tag.classList.remove('show'), 1400);
}

function buildCatalogue(){
  plumbProducts.forEach(p => renderRefCard(p, 'grid-plumb'));
  renderAddCard('grid-plumb');
  cheliaProducts.forEach(p => renderRefCard(p, 'grid-chelia'));
  renderAddCard('grid-chelia');
  elecProducts.forEach(p => renderRefCard(p, 'grid-elec'));
  renderAddCard('grid-elec');
  genericProducts.forEach(p => renderRefCard(p, 'grid-generic'));
  renderAddCard('grid-generic');
  renderAddCard('grid-custom');

  const all = [...plumbProducts, ...cheliaProducts, ...elecProducts, ...genericProducts];
  all.forEach(p => { initPriceInput(p.id); initImg(p.id); });

  const raw = getVal('custom:list');
  if(raw){
    try{ JSON.parse(raw).forEach(restoreCustomProduct); }catch(e){}
  }
}

/* =================================================================
   SHARED SEARCH INDEX (reference items + custom items, with live price/img/uses)
================================================================= */
function getAllCustomEntries(){
  const raw = getVal('custom:list');
  try{ return raw ? JSON.parse(raw) : []; }catch(e){ return []; }
}
function buildSearchIndex(){
  const items = [];
  [...plumbProducts, ...cheliaProducts, ...elecProducts, ...genericProducts].forEach(p=>{
    items.push({
      id:p.id, name_fr:p.name_fr, name_ar:p.name_ar||'', icon:p.icon,
      img: getVal('img:'+p.id) || p.img || null,
      price: getVal('price:'+p.id) || null,
      uses: parseInt(getVal('uses:'+p.id)||'0',10)
    });
  });
  getAllCustomEntries().forEach(entry=>{
    const nm = getVal('cname:'+entry.id);
    if(!nm) return; // skip unnamed drafts
    items.push({
      id:entry.id, name_fr:nm, name_ar:'', icon:'generic',
      img: getVal('img:'+entry.id) || null,
      price: getVal('price:'+entry.id) || null,
      uses: parseInt(getVal('uses:'+entry.id)||'0',10)
    });
  });
  return items;
}
function bumpUses(id){
  const n = parseInt(getVal('uses:'+id)||'0',10) + 1;
  setVal('uses:'+id, String(n));
}

/* =================================================================
   TICKET STATE
================================================================= */
let current = { id:null, no:null, owner:'', addr:'', date: todayStr(), items:[] };
let detailId = null;

function todayStr(){ return new Date().toISOString().slice(0,10); }
function fmtDate(iso){ const [y,m,d] = iso.split('-'); return `${d}/${m}/${y}`; }
function loadTickets(){ const raw = getVal('tickets'); return raw ? JSON.parse(raw) : []; }
function saveTicketsArr(t){ setVal('tickets', JSON.stringify(t)); }
function nextTicketNo(){ let max=0; loadTickets().forEach(x=>{ if(x.no>max) max=x.no; }); return max+1; }

function newTicket(reset){
  current = { id:null, no: nextTicketNo(), owner:'', addr:'', date: todayStr(), items:[] };
  document.getElementById('ownerName').value = '';
  document.getElementById('ownerAddr').value = '';
  document.getElementById('searchBox').value = '';
  renderTicketHead();
  renderItems();
  if(reset) showView('ticket');
}
function renderTicketHead(){
  document.getElementById('ticketNo').textContent = 'N° ' + String(current.no).padStart(4,'0');
  document.getElementById('ticketDateLabel').textContent = fmtDate(current.date);
}

/* ---------- search / autocomplete ---------- */
const searchBox = document.getElementById('searchBox');
const dropdown = document.getElementById('dropdown');
let hiIndex = -1;

searchBox.addEventListener('input', renderDropdown);
searchBox.addEventListener('focus', renderDropdown);
searchBox.addEventListener('keydown', (e)=>{
  const opts = dropdown.querySelectorAll('.opt');
  if(e.key === 'ArrowDown'){ e.preventDefault(); hiIndex = Math.min(hiIndex+1, opts.length-1); highlight(opts); }
  else if(e.key === 'ArrowUp'){ e.preventDefault(); hiIndex = Math.max(hiIndex-1, 0); highlight(opts); }
  else if(e.key === 'Enter'){
    e.preventDefault();
    if(hiIndex>=0 && opts[hiIndex]) opts[hiIndex].click();
    else{ const val = searchBox.value.trim(); if(val) addItemByName(val); }
  }
});
document.addEventListener('click', (e)=>{ if(!e.target.closest('.search-wrap')) dropdown.classList.remove('show'); });
function highlight(opts){ opts.forEach(o=>o.classList.remove('hi')); if(opts[hiIndex]) opts[hiIndex].classList.add('hi'); }

function renderDropdown(){
  const q = searchBox.value.trim().toLowerCase();
  hiIndex = -1;
  const idx = buildSearchIndex();
  let matches;
  if(q.length === 0){ matches = [...idx].sort((a,b)=>b.uses-a.uses).slice(0,8); }
  else{ matches = idx.filter(c=>c.name_fr.toLowerCase().includes(q) || (c.name_ar||'').includes(q)).sort((a,b)=>b.uses-a.uses).slice(0,8); }

  dropdown.innerHTML = '';
  matches.forEach(m=>{
    const div = document.createElement('div');
    div.className = 'opt';
    div.innerHTML = `
      <div class="thumb">${m.img ? `<img src="${m.img}">` : iconSvg(m.icon)}</div>
      <div class="optname"><div class="fr">${escapeHtml(m.name_fr)}</div>${m.name_ar?`<div class="ar">${escapeHtml(m.name_ar)}</div>`:''}</div>
      ${m.price ? `<div class="optprice">${escapeHtml(m.price)} DA</div>` : ''}
    `;
    div.onclick = ()=>{ addItemById(m.id, m.name_fr); searchBox.value=''; dropdown.classList.remove('show'); searchBox.focus(); };
    dropdown.appendChild(div);
  });
  const exact = idx.some(c=>c.name_fr.toLowerCase() === q);
  if(q.length > 0 && !exact){
    const div = document.createElement('div');
    div.className = 'opt addnew';
    div.textContent = `+ Ajouter "${searchBox.value.trim()}" au catalogue`;
    div.onclick = ()=>{ addItemByName(searchBox.value.trim()); searchBox.value=''; dropdown.classList.remove('show'); searchBox.focus(); };
    dropdown.appendChild(div);
  }
  dropdown.classList.toggle('show', matches.length>0 || (q.length>0 && !exact));
}

/* ---------- items in current ticket ---------- */
function addItemById(id, name){
  bumpUses(id);
  const existing = current.items.find(i=>i.id===id);
  if(existing){ existing.qty++; }
  else{ current.items.push({id, name, qty:1, done:false}); }
  renderItems();
}
function addItemByName(name){
  name = name.trim();
  if(!name) return;
  // create a fresh catalog entry ("Autres marques") so it can get a price/photo later
  const id = addCustomProduct('grid-custom', name);
  addItemById(id, name);
}
function changeQty(idx, delta){ current.items[idx].qty = Math.max(1, current.items[idx].qty + delta); renderItems(); }
function toggleDone(idx){ current.items[idx].done = !current.items[idx].done; renderItems(); }
function removeItem(idx){ current.items.splice(idx,1); renderItems(); }

function itemPriceInfo(it){
  const price = getVal('price:'+it.id);
  const img = getVal('img:'+it.id);
  return { price: price ? parseFloat(price) : null, img };
}

function renderItems(){
  const wrap = document.getElementById('itemsList');
  if(current.items.length === 0){
    wrap.innerHTML = `<div class="empty-hint">Aucune pièce ajoutée. Tapez un nom ci-dessus.<br><span class="ar">لم تتم إضافة أي قطعة بعد</span></div>`;
    updateTotal();
    return;
  }
  wrap.innerHTML = '';
  current.items.forEach((it, idx)=>{
    const info = itemPriceInfo(it);
    const row = document.createElement('div');
    row.className = 'item-row' + (it.done ? ' done' : '');
    row.innerHTML = `
      <div class="chk" onclick="toggleDone(${idx})">${it.done ? '✓' : ''}</div>
      <div class="thumb">${info.img ? `<img src="${info.img}">` : iconSvg('generic')}</div>
      <div class="name">${escapeHtml(it.name)}<span class="price ${info.price===null?'none':''}">${info.price!==null ? (info.price*it.qty)+' DA' : 'prix ?'}</span></div>
      <div class="qty">
        <button onclick="changeQty(${idx},-1)">−</button>
        <span>${it.qty}</span>
        <button onclick="changeQty(${idx},1)">+</button>
      </div>
      <button class="del" onclick="removeItem(${idx})">✕</button>
    `;
    wrap.appendChild(row);
  });
  updateTotal();
}

function updateTotal(){
  let total = 0, unknown = 0;
  current.items.forEach(it=>{
    const info = itemPriceInfo(it);
    if(info.price !== null) total += info.price * it.qty; else unknown++;
  });
  document.getElementById('totalVal').textContent = total.toLocaleString('fr-FR') + ' DA';
  document.getElementById('totalNote').textContent = unknown > 0 ? `+ ${unknown} pièce(s) sans prix connu` : '';
}

function refreshItemPrices(id){ if(current.items.some(i=>i.id===id)) renderItems(); }
function refreshItemThumbs(id){ if(current.items.some(i=>i.id===id)) renderItems(); }

/* ---------- save ---------- */
function saveTicket(){
  current.owner = document.getElementById('ownerName').value.trim();
  current.addr = document.getElementById('ownerAddr').value.trim();
  if(!current.owner){ toast("Entrez le nom du propriétaire d'abord"); document.getElementById('ownerName').focus(); return; }
  if(current.items.length === 0){ toast('Ajoutez au moins une pièce'); return; }
  let tickets = loadTickets();
  if(current.id){
    const i = tickets.findIndex(t=>t.id===current.id);
    if(i>=0) tickets[i] = current; else tickets.push(current);
  } else {
    current.id = 't_' + Date.now();
    tickets.push(current);
  }
  saveTicketsArr(tickets);
  toast('Ticket enregistré ✓');
}

/* ---------- export ---------- */
function ticketTotal(t){
  let total = 0, unknown = 0;
  t.items.forEach(it=>{
    const p = getVal('price:'+it.id);
    if(p) total += parseFloat(p) * it.qty; else unknown++;
  });
  return { total, unknown };
}
function ticketText(t){
  const lines = [];
  lines.push(`CARNET CHANTIER — Ticket N° ${String(t.no).padStart(4,'0')}`);
  lines.push(`Date: ${fmtDate(t.date)}`);
  lines.push(`Propriétaire: ${t.owner}`);
  if(t.addr) lines.push(`Adresse: ${t.addr}`);
  lines.push('');
  lines.push('Matériel nécessaire:');
  lines.push('-------------------------------');
  t.items.forEach(it=>{
    const p = getVal('price:'+it.id);
    const priceStr = p ? ` — ${(parseFloat(p)*it.qty).toLocaleString('fr-FR')} DA` : ' — prix ?';
    lines.push(`[${it.done ? 'x' : ' '}] ${it.name}  x${it.qty}${priceStr}`);
  });
  lines.push('-------------------------------');
  const { total, unknown } = ticketTotal(t);
  lines.push(`TOTAL ESTIMÉ: ${total.toLocaleString('fr-FR')} DA${unknown>0 ? ` (+ ${unknown} pièce(s) sans prix)` : ''}`);
  return lines.join('\n');
}
function getExportTicket(fromDetail){
  if(fromDetail){ return loadTickets().find(t=>t.id===detailId); }
  current.owner = document.getElementById('ownerName').value.trim();
  current.addr = document.getElementById('ownerAddr').value.trim();
  return current;
}
function downloadTicket(fromDetail){
  const t = getExportTicket(fromDetail);
  if(!t || !t.owner){ toast("Entrez le nom du propriétaire d'abord"); return; }
  const text = ticketText(t);
  const blob = new Blob([text], {type:'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `ticket_${String(t.no).padStart(4,'0')}_${t.owner.replace(/\s+/g,'_')}.txt`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('Fichier téléchargé');
}
function emailTicket(fromDetail){
  const t = getExportTicket(fromDetail);
  if(!t || !t.owner){ toast("Entrez le nom du propriétaire d'abord"); return; }
  const subject = encodeURIComponent(`Ticket ${String(t.no).padStart(4,'0')} — ${t.owner}`);
  const body = encodeURIComponent(ticketText(t));
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
}

/* ---------- history ---------- */
function renderHistory(){
  const list = document.getElementById('histList');
  const tickets = loadTickets().slice().sort((a,b)=> b.no - a.no);
  if(tickets.length === 0){
    list.innerHTML = `<div class="empty-hint">Aucun ticket enregistré pour l'instant.<br><span class="ar">لا يوجد سجل بعد</span></div>`;
    return;
  }
  list.innerHTML = '';
  tickets.forEach(t=>{
    const div = document.createElement('div');
    div.className = 'hist-card';
    const doneCount = t.items.filter(i=>i.done).length;
    const { total } = ticketTotal(t);
    div.innerHTML = `
      <div class="row1"><span class="owner">${escapeHtml(t.owner)}</span><span class="date mono">${fmtDate(t.date)}</span></div>
      <div class="row2">
        <span>${t.addr ? escapeHtml(t.addr) + ' · ' : ''}<span class="count">${doneCount}/${t.items.length} coché</span></span>
        <span class="tot">${total.toLocaleString('fr-FR')} DA</span>
      </div>`;
    div.onclick = ()=> openDetail(t.id);
    list.appendChild(div);
  });
}
function openDetail(id){
  detailId = id;
  const t = loadTickets().find(x=>x.id===id);
  if(!t) return;
  const { total, unknown } = ticketTotal(t);
  const itemsHtml = t.items.map(it=>{
    const p = getVal('price:'+it.id);
    const img = getVal('img:'+it.id);
    return `
    <div class="item-row${it.done?' done':''}">
      <div class="chk">${it.done?'✓':''}</div>
      <div class="thumb">${img ? `<img src="${img}">` : iconSvg('generic')}</div>
      <div class="name">${escapeHtml(it.name)}<span class="price ${p?'':'none'}">${p ? (parseFloat(p)*it.qty).toLocaleString('fr-FR')+' DA' : 'prix ?'}</span></div>
      <div class="qty"><span>x${it.qty}</span></div>
    </div>`;
  }).join('');
  document.getElementById('detailTicket').innerHTML = `
    <div class="ticket-head"><span class="ticket-no">N° ${String(t.no).padStart(4,'0')}</span><div class="ticket-date">${fmtDate(t.date)}</div></div>
    <div class="field"><label>Propriétaire</label><div style="font-size:16px;font-weight:600">${escapeHtml(t.owner)}</div></div>
    ${t.addr ? `<div class="field"><label>Adresse</label><div>${escapeHtml(t.addr)}</div></div>` : ''}
    <div class="items" style="margin-top:14px">${itemsHtml}</div>
    <div class="total-bar"><span class="lbl">Total estimé</span><span class="val">${total.toLocaleString('fr-FR')} DA</span></div>
    ${unknown>0 ? `<div class="total-note">+ ${unknown} pièce(s) sans prix connu</div>` : ''}
  `;
  showView('detail');
}
function deleteCurrentDetail(){
  if(!confirm('Supprimer ce ticket ?')) return;
  saveTicketsArr(loadTickets().filter(t=>t.id!==detailId));
  toast('Ticket supprimé');
  showView('hist');
}

/* ---------- view switching ---------- */
function showView(v){
  document.getElementById('viewTicket').style.display = v==='ticket' ? '' : 'none';
  document.getElementById('viewCat').style.display = v==='cat' ? '' : 'none';
  document.getElementById('viewHist').style.display = v==='hist' ? '' : 'none';
  document.getElementById('viewDetail').style.display = v==='detail' ? '' : 'none';
  document.getElementById('tabTicket').classList.toggle('active', v==='ticket');
  document.getElementById('tabCat').classList.toggle('active', v==='cat');
  document.getElementById('tabHist').classList.toggle('active', v==='hist');
  if(v==='hist') renderHistory();
  if(v==='ticket') renderItems();
}

/* ---------- toast ---------- */
let toastTimer;
function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> el.classList.remove('show'), 2400);
}

/* ---------- boot ---------- */
buildCatalogue();
newTicket(false);
