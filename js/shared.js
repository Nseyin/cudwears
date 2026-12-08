/* CUDWEARS shared helpers: item types + modification options, touch feel, copy helpers. */
(function (g) {
  var CATS = { clothing: 'Clothing', footwear: 'Footwear', accessories: 'Bags & Home' };
  var KINDS = {
    'Shirt': { cat: 'clothing', mods: ['Long sleeves','Short sleeves','Three-quarter sleeves','Mandarin collar','Classic collar','Add chest pocket','No pocket','Slim fit','Regular fit','Oversized fit','Shorter length','Longer length','Contrast buttons','Contrast cuffs and collar','Add embroidery','Add initials / monogram'] },
    'Dress': { cat: 'clothing', mods: ['Add sleeves','Sleeveless','Off-shoulder','Above-knee length','Midi length','Maxi length','Add slit','Add pockets','Open back','Fitted bodice','Add belt / sash','Zip back','Add lining','Add beads / embroidery'] },
    'Pant': { cat: 'clothing', mods: ['Straight leg','Slim leg','Wide leg','Cuffed hem','Shorter length','Longer length','Elastic waist','Zip and button','Add side pockets','Add back pockets','Add belt loops','Add lining','Drawstring waist'] },
    'Skirt': { cat: 'clothing', mods: ['Mini length','Midi length','Maxi length','Add slit','Pleated','A-line','Pencil fit','High waist','Elastic waist','Zip closure','Add pockets','Add lining','Add ruffle / frill'] },
    'Shoe': { cat: 'footwear', mods: ['Block heel','Flat sole','Higher heel','Lower heel','Wider fit','Cushioned insole','Ankle strap','Add buckle','Open toe','Closed toe','Leather finish','Suede finish','Different sole colour','Add initials'] },
    'Runners': { cat: 'footwear', mods: ['Extra cushioned sole','Wider fit','Higher ankle','Low cut','Different lace colour','Different sole colour','Breathable mesh','Waterproof finish','Orthopaedic insole','Add initials'] },
    'Sandals & Slippers': { cat: 'footwear', mods: ['Flat sole','Wedge','Block heel','Ankle strap','Wider fit','Cushioned insole','Add buckle','Open toe','Leather finish','Add initials'] },
    'Bag': { cat: 'accessories', mods: ['Add inner zip pocket','Add initials / monogram','Longer strap','Shorter strap','Adjustable strap','Bigger size','Smaller size','Gold hardware','Silver hardware','Different lining colour','Magnetic closure','Zip closure','Add tassel / charm'] },
    'Pillow': { cat: 'accessories', mods: ['Bigger size','Smaller size','Add piping','Zip closure','Envelope closure','Add embroidery / monogram','Add tassels','Insert included','Washable cover','Velvet finish','Contrast back'] },
    'Tablecloth': { cat: 'accessories', mods: ['Round','Rectangle','Square','Custom size','Add lace trim','Add embroidery','Add tassels','Scalloped edge','Waterproof coating','Matching napkins','Matching table runner','Longer drop'] }
  };
  g.CW = { CATS: CATS, KINDS: KINDS };

  /* ---- touch feel: haptic tick (Android vibrates; iPhone Safari uses its switch-toggle tick), toast, reliable copy ---- */
  var hx;
  function haptic(ms) {
    try { if (navigator.vibrate) { navigator.vibrate(ms || 8); return; } } catch (e) {}
    try { if (!hx) { var i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.id = 'cw-hx'; hx = document.createElement('label'); hx.htmlFor = 'cw-hx'; hx.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none'; hx.appendChild(i); document.body.appendChild(hx); } hx.click(); } catch (e) {}
  }
  function toast(m) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800); }
  function manualCopy(txt) {
    var b = document.createElement('div'); b.className = 'copybox'; var l = document.createElement('div'); l.textContent = 'Press and hold the text below, then tap Copy:'; var i = document.createElement('input'); i.readOnly = true; i.value = txt;
    var c = document.createElement('button'); c.className = 'btn brass'; c.textContent = 'Done'; c.onclick = function () { b.remove(); }; b.appendChild(l); b.appendChild(i); b.appendChild(c); (document.querySelector('.sheet.on') || document.body).appendChild(b); i.focus(); i.select(); try { i.setSelectionRange(0, txt.length); } catch (e) {}
  }
  function legacyCopy(txt) {
    var host = document.querySelector('.sheet.on .panel') || document.body, a = document.createElement('textarea'); a.value = txt; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
    host.appendChild(a); a.focus({ preventScroll: true }); a.select(); try { a.setSelectionRange(0, txt.length); } catch (e) {} var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok;
  }
  function copy(txt, msg) {
    txt = String(txt); var done = function () { toast(msg || 'Copied'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, function () { legacyCopy(txt) ? done() : manualCopy(txt); });
    else legacyCopy(txt) ? done() : manualCopy(txt);
  }
  if (typeof document !== 'undefined') document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('button,.chip,.card,.pc,.rc,.sw,a.btn,.heart,.tile,.feat,summary')) haptic(); }, true);
  g.CW.haptic = haptic; g.CW.toast = toast; g.CW.copy = copy;
  if (typeof module !== 'undefined') module.exports = g.CW;
})(typeof window !== 'undefined' ? window : globalThis);
