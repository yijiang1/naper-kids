/* The small looping drawings for the milestone "How to help" tips, one per tip.
   tools.js loads this file the first time someone opens a How to help (the page
   names it in a <script type="text/x-lazy"> tag the browser doesn't run), so
   pages that never open one don't download it. Each drawing is plain SVG built
   by the helpers below and moved by CSS (guide.css, .ms-anim): .mv/.lp/.sh move
   between --f and --t, .fa/.fb swap two states, .fl floats, .t1/.t2 take turns.
   They only move while their How to help is open, and stand still for reduced
   motion (.rm-hide/.rm-show pick the still frame). A group that moves with a
   transform must not sit inside a group with a transform attribute.
   MS_ANIM[age][domain][i] lines up with MS_HELP in tools.js. */
(function(){
var MS_ANIM = {};
/* Small looping drawings for the How to help tips (2-month tips so far).
   Plain SVG drawn by the helpers below and moved by CSS (guide.css, .ms-anim):
   .mv/.lp/.sh move between --f and --t, .fa/.fb swap two states, .fl floats,
   .t1/.t2 take turns. They only draw while their How to help is open, and
   stand still for reduced motion (.rm-hide/.rm-show pick the still frame). */
var MA = { wall: '#F6F0E6', floor: '#EADFCB', line: '#DDD0B8', ink: '#2B2320', lip: '#9A4A3C', blush: '#F2A39A',
  baby: '#F8D9C2', babyS: '#EDBFA0', babyH: '#9B7658', adA: '#E7B48F', adAS: '#D29B74', adB: '#A8724D', adBS: '#8E5D3C',
  hairA: '#3A2A20', hairB: '#1E1916', green: '#46765A', greenS: '#3A634B', teal: '#2F7E98', tealS: '#276B81',
  jeans: '#46546A', onesie: '#CFE3EF', onesieS: '#B3CFE0', yellow: '#F3DC9E', yellowS: '#E2C57F', mat: '#D9E8DC', matS: '#C3D9C8',
  pink: '#B4467A', gold: '#E2A60B', goldS: '#C38B08', red: '#D95D4A', white: '#fff' };
function maVars(o){ var s = ''; for (var k in o) s += (k.charAt(0) === '-' ? k : 'transform-origin') + ':' + o[k] + ';'; return ' style="' + s + '"'; }
function maG(cls, vars, inner){ return '<g class="' + cls + '"' + (vars ? maVars(vars) : '') + '>' + inner + '</g>'; }
function maAt(x, y, s, inner){ return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + inner + '</g>'; }
function maRoom(o){
  o = o || {};
  var y = o.floor || 116, s = '<rect width="240" height="150" rx="12" fill="' + MA.wall + '"/>';
  if (o.win != null) s += '<g transform="translate(' + o.win + ' 16)"><rect x="-4" y="-3" width="60" height="5" rx="2" fill="#C9B79C"/><rect width="52" height="44" rx="2" fill="#DDEBF3" stroke="#fff" stroke-width="3"/>' +
    '<path d="M26 0V44M0 22H52" stroke="#fff" stroke-width="2"/><path d="M-3 2Q4 22 -1 50H9Q12 24 8 2Z" fill="#E9C9B4"/><path d="M55 2Q48 22 53 50H43Q40 24 44 2Z" fill="#E9C9B4"/></g>';
  if (o.plant != null) s += '<g transform="translate(' + o.plant + ' ' + (y - 30) + ')"><path d="M8 18C-2 10 0 2 6 6C4 -4 12 -2 11 6C16 -2 22 2 16 10C22 8 22 16 13 18Z" fill="#6E9C78"/><path d="M2 18H22L19 32H5Z" fill="#C98F6B"/></g>';
  s += '<path d="M0 ' + y + 'H240V138Q240 150 228 150H12Q0 150 0 138Z" fill="' + MA.floor + '"/><path d="M0 ' + y + 'H240" stroke="' + MA.line + '" stroke-width="1.5"/>';
  return s;
}
// A baby's head, facing you, in a 40 x 40 box (centre 20, 21).
function maBabyHead(o){
  o = o || {};
  var BK = o.sk || MA.baby, BS = o.skS || MA.babyS, BH = o.hc || MA.babyH, ink = MA.ink, s = '<ellipse cx="5.6" cy="22" rx="3.2" ry="4.2" fill="' + BS + '"/><ellipse cx="34.4" cy="22" rx="3.2" ry="4.2" fill="' + BS + '"/>' +
    '<circle cx="20" cy="21" r="15" fill="' + BK + '"/><path d="M8 26Q20 40 32 26Q27 34 20 34.5Q13 34 8 26Z" fill="' + BS + '" opacity=".55"/>' +
    '<path d="M13 8.5q2.5-4.5 6-1.5M18.5 7q3-5.5 6.5-.5M24 8q2.5-3 4.5.5" fill="none" stroke="' + BH + '" stroke-width="1" stroke-linecap="round"/>' +
    '<circle cx="10.5" cy="26.5" r="2.8" fill="' + MA.blush + '" opacity=".45"/><circle cx="29.5" cy="26.5" r="2.8" fill="' + MA.blush + '" opacity=".45"/>' +
    '<path d="M18.8 25.2q1.2 1.1 2.4 0" fill="none" stroke="' + BS + '" stroke-width=".9" stroke-linecap="round"/>';
  if (o.eyes !== 'cry') s += '<path d="M11.5 16.4q3-1.7 6 0M22.5 16.4q3-1.7 6 0" fill="none" stroke="#D2A584" stroke-width=".7" stroke-linecap="round"/>';
  s += maBabyEyes(o.eyes || 'open', o.look, o.eyeCls) + maBabyMouth(o.mouth || 'smile', o.mouthCls);
  if (o.eyes === 'cry') s += '<path d="M10.5 25q-1 2.4.4 3.2q1.4-.8.4-3.2" fill="#9ED0EA"/>';
  return s;
}
function maBabyEyes(kind, look, cls){
  var ink = MA.ink, s, l = look || [0, 0];
  if (kind === 'open') s = [14.5, 25.5].map(function(x){ return '<ellipse cx="' + x + '" cy="21" rx="2.8" ry="3.1" fill="#fff"/><circle cx="' + (x + l[0]) + '" cy="' + (21.3 + l[1]) + '" r="2.1" fill="' + ink + '"/><circle cx="' + (x + l[0] + .8) + '" cy="' + (20.4 + l[1]) + '" r=".75" fill="#fff"/>'; }).join('');
  else if (kind === 'happy') s = '<path d="M12 22q2.5-3 5 0M23 22q2.5-3 5 0" fill="none" stroke="' + ink + '" stroke-width="1.1" stroke-linecap="round"/>';
  else if (kind === 'shut') s = '<path d="M12 21.5q2.5 2 5 0M23 21.5q2.5 2 5 0" fill="none" stroke="' + ink + '" stroke-width="1" stroke-linecap="round"/>';
  else s = '<path d="M12.5 19.3l4 1.9-4 1.9M27.5 19.3l-4 1.9 4 1.9" fill="none" stroke="' + ink + '" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>';
  return cls ? '<g class="' + cls + '">' + s + '</g>' : s;
}
function maBabyMouth(kind, cls){
  var s, c = cls ? ' class="' + cls + '"' : '';
  if (kind === 'smile') s = '<path' + c + ' d="M16.5 28.6q3.5 3.2 7 0" fill="none" stroke="' + MA.lip + '" stroke-width="1.2" stroke-linecap="round"/>';
  else if (kind === 'grin') s = '<path' + c + ' d="M15.8 28q4.2 6.4 8.4 0z" fill="' + MA.lip + '"/>';
  else if (kind === 'o') s = '<ellipse' + c + ' cx="20" cy="30" rx="1.9" ry="2.3" fill="' + MA.lip + '"/>';
  else s = '<path' + c + ' d="M15 31.5q5-6.5 10 0q-5 3.2-10 0z" fill="' + MA.lip + '"/>';
  return s;
}
// A baby's head seen from the side, facing right, in a 40 x 40 box.
function maBabyProfile(o){
  o = o || {};
  var BK = o.sk || MA.baby, BS = o.skS || MA.babyS;
  return '<circle cx="18" cy="20" r="14" fill="' + BK + '"/><circle cx="27.5" cy="25" r="7" fill="' + BK + '"/><circle cx="32.6" cy="21.6" r="2" fill="' + BK + '"/>' +
    '<path d="M8 10q4-6 11-6M12 7q3-4 9-3" fill="none" stroke="' + MA.babyH + '" stroke-width="1" stroke-linecap="round"/>' +
    '<ellipse cx="15" cy="21" rx="3" ry="3.8" fill="' + BS + '"/><circle cx="26" cy="26" r="2.6" fill="' + MA.blush + '" opacity=".45"/>' +
    (o.eyes === 'happy' ? '<path d="M26.5 18.5q2 -2.4 4 0" fill="none" stroke="' + MA.ink + '" stroke-width="1.1" stroke-linecap="round"/>' :
      '<ellipse cx="29.2" cy="18.6" rx="1.4" ry="2" fill="' + MA.ink + '"/><circle cx="29.7" cy="17.9" r=".5" fill="#fff"/>') +
    (o.mouth === 'o' ? '<ellipse' + (o.mouthCls ? ' class="' + o.mouthCls + '"' : '') + ' cx="32" cy="28" rx="1.2" ry="1.8" fill="' + MA.lip + '"/>' :
      '<path d="M30 27.6q1.8 1.4 3-.3" fill="none" stroke="' + MA.lip + '" stroke-width="1.1" stroke-linecap="round"/>');
}
// A grown-up's head, facing you, in a 50 x 60 box (face centre 25, 26).
function maAdultHead(o){
  o = o || {};
  var sk = o.skin || MA.adA, sh = o.shade || MA.adAS, hr = o.hair || MA.hairA, l = o.look || [0, 0], s = '';
  if (o.style === 'long') s += '<path d="M7 28C5 10 15 3 25 3C36 3 45 10 43 28L45 48Q34 52 25 50Q15 52 5 48Z" fill="' + hr + '"/>';
  s += '<path d="M19.5 40h11v15h-11z" fill="' + sh + '"/><ellipse cx="9.2" cy="28" rx="3.2" ry="4.6" fill="' + sh + '"/><ellipse cx="40.8" cy="28" rx="3.2" ry="4.6" fill="' + sh + '"/>' +
    '<path d="M25 6C37 6 41 15 41 26C41 38 34 46 25 46C16 46 9 38 9 26C9 15 13 6 25 6Z" fill="' + sk + '"/>' +
    '<path d="M12 33Q16 45 25 46Q34 45 38 33Q35 42 25 43Q15 42 12 33Z" fill="' + sh + '" opacity=".5"/>';
  if (o.style === 'long') s += '<path d="M9 26C8 11 16 5 26 5C35 5 42 12 41 26C38 15 32 11 24 11C20 16 14 18 10 19Z" fill="' + hr + '"/>';
  else if (o.style === 'curly') s += '<g fill="' + hr + '"><circle cx="12" cy="17" r="5"/><circle cx="17" cy="10" r="6"/><circle cx="25" cy="7.5" r="6.5"/><circle cx="33" cy="10" r="6"/><circle cx="38" cy="17" r="5"/><circle cx="10" cy="23" r="3.4"/><circle cx="40" cy="23" r="3.4"/></g>';
  else s += '<path d="M9 25C8 12 15 4 26 4C36 4 43 11 41 25C39 17 35 13 29 12.5C24 15.5 17 15.5 12 16.5C10 19 9.5 22 9 25Z" fill="' + hr + '"/>';
  s += '<path d="M14.5 20.5q4-2.6 8 0M27.5 20.5q4-2.6 8 0" fill="none" stroke="' + hr + '" stroke-width="1.4" stroke-linecap="round"/>';
  var eyes = o.eyes === 'smile' ? '<path d="M15.8 26.5q3-3.4 6 0M28.2 26.5q3-3.4 6 0" fill="none" stroke="' + MA.ink + '" stroke-width="1.3" stroke-linecap="round"/>' :
    [18.8, 31.2].map(function(x){ return '<ellipse cx="' + x + '" cy="25.5" rx="3.1" ry="2.4" fill="#fff"/><circle cx="' + (x + l[0]) + '" cy="' + (25.6 + l[1]) + '" r="1.75" fill="' + MA.ink + '"/><circle cx="' + (x + l[0] + .6) + '" cy="' + (25 + l[1]) + '" r=".55" fill="#fff"/>'; }).join('');
  s += o.eyeCls ? '<g class="' + o.eyeCls + '">' + eyes + '</g>' : eyes;
  s += '<path d="M25.2 26.5q-2.2 5.8-.3 7.3q1.4.4 2.5-.4" fill="none" stroke="' + sh + '" stroke-width="1.1" stroke-linecap="round"/>' +
    '<circle cx="14.5" cy="33" r="3" fill="' + MA.blush + '" opacity=".25"/><circle cx="35.5" cy="33" r="3" fill="' + MA.blush + '" opacity=".25"/>';
  var mc = o.mouthCls ? ' class="' + o.mouthCls + '"' : '';
  if (o.mouth === 'talk') s += '<path' + mc + ' d="M20.5 36.2q4.5-1.2 9 0q-.6 5-4.5 5t-4.5-5z" fill="' + MA.lip + '"/>';
  else if (o.mouth === 'grin') s += '<g' + mc + '><path d="M19 35.5q6-1.2 12 0q-1.5 7-6 7t-6-7z" fill="' + MA.lip + '"/><path d="M19.6 35.6q5.4-1 10.8 0l-.4 1.6q-5-.8-10 0z" fill="#fff"/></g>';
  else if (o.mouth === 'o') s += '<ellipse' + mc + ' cx="25" cy="38" rx="2.6" ry="3" fill="' + MA.lip + '"/>';
  else s += '<path' + mc + ' d="M20 36.4q5 4.4 10 0" fill="none" stroke="' + MA.lip + '" stroke-width="1.5" stroke-linecap="round"/>';
  return s;
}
// Shoulders and chest under a head drawn with maAdultHead (same 50 x 60 box, reaching y 100).
function maTorso(shirt, shade){
  return '<path d="M-6 100Q-8 62 12 55Q18 52 25 53Q32 52 38 55Q58 62 56 100Z" fill="' + shirt + '"/><path d="M18.5 53.5Q25 61 31.5 53.5" fill="none" stroke="' + shade + '" stroke-width="2"/>' +
    '<path d="M4 72Q6 86 5 100M46 72Q44 86 45 100" fill="none" stroke="' + shade + '" stroke-width="1.4" opacity=".6"/>';
}
// A small hand: palm and thumb at 0,0 pointing right, then turned and scaled.
function maHand(x, y, ang, s, skin, shade){
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ') scale(' + s + ')"><path d="M-6-4.5Q2-6.5 7-3.6Q9.5-1.4 7 1.4Q2 4.6-6 4.6Z" fill="' + skin + '"/>' +
    '<path d="M1.5-3.4q5-3.6 6.2-.4" fill="none" stroke="' + shade + '" stroke-width="1"/><path d="M2 .2h5.2M1.8 2.6h4.4" stroke="' + shade + '" stroke-width=".7" stroke-linecap="round"/></g>';
}
function maNote(x, y, delay, size){ return '<text class="fl"' + maVars({ '--dl': (delay || 0) + 's' }) + ' x="' + x + '" y="' + y + '" font-size="' + (size || 15) + '" fill="' + MA.pink + '" font-family="system-ui,sans-serif">&#9835;</text>'; }
function maBubble(x, y, text, cls, tail){
  var w = text.length * 7 + 16;
  x = Math.max(w / 2 + 6, Math.min(234 - w / 2, x)); // keep the whole bubble inside the picture
  return '<g class="' + cls + '"' + maVars({ o: (x + tail * w * .3) + 'px ' + (y + 11) + 'px' }) + '><path d="M' + (x - w / 2 + 10) + ' ' + (y - 10) + 'h' + (w - 20) + 'a10 10 0 0 1 0 20h' + (-(w / 2 - 10) + tail * w * .2 + 5) + 'l' + (tail * 5) + ' 7l' + (-tail * 1) + ' -7h' + (-(w / 2 + tail * w * .2 - 6)) + 'a10 10 0 0 1 0-20z" fill="#fff" stroke="#CDBFA8"/>' +
    '<text x="' + x + '" y="' + (y + 4.2) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + MA.greenS + '" font-family="system-ui,sans-serif">' + text + '</text></g>';
}
// A baby lying on their back on the floor, side view, head to the left at x, y.
function maBabyOnBack(x, y, o){
  o = o || {};
  var on = o.onesie || MA.onesie, os = o.onesieS || MA.onesieS, s = '';
  var legs = '<path d="M' + (x + 44) + ' ' + (y + 6) + 'q10-2 13-14" fill="none" stroke="' + on + '" stroke-width="10" stroke-linecap="round"/><path d="M' + (x + 57) + ' ' + (y - 8) + 'q4-6 8-10" fill="none" stroke="' + MA.baby + '" stroke-width="6.5" stroke-linecap="round"/>';
  var legs2 = '<path d="M' + (x + 42) + ' ' + (y + 9) + 'q12 2 18-8" fill="none" stroke="' + os + '" stroke-width="10" stroke-linecap="round"/><path d="M' + (x + 60) + ' ' + (y + 1) + 'q5-4 10-3" fill="none" stroke="' + MA.babyS + '" stroke-width="6.5" stroke-linecap="round"/>';
  s += o.kick ? maG('mv', { o: (x + 44) + 'px ' + (y + 8) + 'px', '--t': 'rotate(-22deg)', '--d': '.75s', '--dl': '-.75s' }, legs2) : legs2;
  s += '<ellipse cx="' + (x + 30) + '" cy="' + (y + 4) + '" rx="22" ry="11.5" fill="' + on + '"/><path d="M' + (x + 14) + ' ' + (y + 13) + 'Q' + (x + 30) + ' ' + (y + 18) + ' ' + (x + 48) + ' ' + (y + 11) + '" fill="none" stroke="' + os + '" stroke-width="3"/>' +
    '<circle cx="' + (x + 33) + '" cy="' + (y - 4) + '" r="1" fill="' + os + '"/><circle cx="' + (x + 33) + '" cy="' + (y + 1) + '" r="1" fill="' + os + '"/>';
  s += o.kick ? maG('mv', { o: (x + 44) + 'px ' + (y + 6) + 'px', '--t': 'rotate(-22deg)', '--d': '.75s' }, legs) : legs;
  var arm = '<path d="M' + (x + 22) + ' ' + (y - 3) + 'q2-12 9-17" fill="none" stroke="' + on + '" stroke-width="7" stroke-linecap="round"/><circle cx="' + (x + 32) + '" cy="' + (y - 21) + '" r="3.8" fill="' + MA.baby + '"/>';
  s += o.wave ? maG('mv', { o: (x + 22) + 'px ' + (y - 2) + 'px', '--f': 'rotate(-14deg)', '--t': 'rotate(16deg)', '--d': o.wave + 's' }, arm) : arm;
  s += '<g transform="translate(' + (x - 16) + ' ' + (y - 24) + ') rotate(' + (o.tilt || -82) + ' 20 21)">' + maBabyProfile({ eyes: o.eyes, mouth: o.mouth, mouthCls: o.mouthCls }) + '</g>';
  return s;
}
// A baby on their tummy, propped on forearms, facing left; the head lifts with .lp when lift is set.
function maBabyTummy(x, y, o){
  o = o || {};
  var head = '<g transform="translate(' + (x - 34) + ' ' + (y - 30) + ') scale(.95)">' + maBabyHead({ eyes: o.eyes || 'open', look: o.look || [-.8, -.2], mouth: o.mouth || 'smile' }) + '</g>';
  var s = '<path d="M' + (x + 30) + ' ' + (y + 4) + 'q14 2 22-4" fill="none" stroke="' + MA.onesieS + '" stroke-width="9" stroke-linecap="round"/><ellipse cx="' + (x + 56) + '" cy="' + (y - 1) + '" rx="5" ry="3.4" fill="' + MA.baby + '"/>' +
    '<ellipse cx="' + (x + 14) + '" cy="' + (y - 2) + '" rx="27" ry="11" fill="' + MA.onesie + '"/><path d="M' + (x - 8) + ' ' + (y + 6) + 'Q' + (x + 14) + ' ' + (y + 12) + ' ' + (x + 38) + ' ' + (y + 5) + '" fill="none" stroke="' + MA.onesieS + '" stroke-width="3"/>' +
    '<path d="M' + (x - 2) + ' ' + (y - 6) + 'q-6 8-16 10" fill="none" stroke="' + MA.onesie + '" stroke-width="7.5" stroke-linecap="round"/><ellipse cx="' + (x - 20) + '" cy="' + (y + 4.5) + '" rx="4.5" ry="3" fill="' + MA.baby + '"/>';
  s += o.lift ? maG('lp', { o: (x - 4) + 'px ' + (y - 2) + 'px', '--f': 'rotate(-24deg) translateY(7px)', '--t': 'none', '--d': '3.6s' }, head) : head;
  return s;
}
// A baby sitting back in a bouncer seat, facing you, head centre near x, y.
function maBouncer(x, y, o){
  o = o || {};
  var s = '<path d="M' + (x - 26) + ' ' + (y + 52) + 'Q' + x + ' ' + (y + 60) + ' ' + (x + 26) + ' ' + (y + 52) + '" fill="none" stroke="#9AA3AD" stroke-width="3"/>' +
    '<path d="M' + (x - 24) + ' ' + (y + 46) + 'Q' + (x - 30) + ' ' + (y - 4) + ' ' + x + ' ' + (y - 18) + 'Q' + (x + 30) + ' ' + (y - 4) + ' ' + (x + 24) + ' ' + (y + 46) + 'Z" fill="#E4D2E4"/>' +
    '<path d="M' + (x - 20) + ' ' + (y + 44) + 'Q' + (x - 24) + ' ' + (y + 2) + ' ' + x + ' ' + (y - 11) + 'Q' + (x + 24) + ' ' + (y + 2) + ' ' + (x + 20) + ' ' + (y + 44) + 'Z" fill="#F1E5F1"/>' +
    '<path d="M' + (x - 15) + ' ' + (y + 44) + 'Q' + (x - 17) + ' ' + (y + 16) + ' ' + x + ' ' + (y + 13) + 'Q' + (x + 17) + ' ' + (y + 16) + ' ' + (x + 15) + ' ' + (y + 44) + 'Z" fill="' + MA.yellow + '"/>' +
    '<path d="M' + (x - 9) + ' ' + (y + 44) + 'q-3 6 0 10M' + (x + 9) + ' ' + (y + 44) + 'q3 6 0 10" fill="none" stroke="' + MA.yellow + '" stroke-width="7" stroke-linecap="round"/>' +
    '<circle cx="' + (x - 9) + '" cy="' + (y + 56) + '" r="3.6" fill="' + MA.baby + '"/><circle cx="' + (x + 9) + '" cy="' + (y + 56) + '" r="3.6" fill="' + MA.baby + '"/>' +
    '<path d="M' + (x - 13) + ' ' + (y + 30) + 'h26" stroke="#B9A6C9" stroke-width="2.5"/>';
  var armL = '<path d="M' + (x - 12) + ' ' + (y + 20) + 'q-9 4-9 13" fill="none" stroke="' + MA.yellow + '" stroke-width="6" stroke-linecap="round"/><circle cx="' + (x - 21) + '" cy="' + (y + 34) + '" r="3.4" fill="' + MA.baby + '"/>';
  var armR = '<path d="M' + (x + 12) + ' ' + (y + 20) + 'q9 4 9 13" fill="none" stroke="' + MA.yellow + '" stroke-width="6" stroke-linecap="round"/><circle cx="' + (x + 21) + '" cy="' + (y + 34) + '" r="3.4" fill="' + MA.baby + '"/>';
  if (o.arms) { armL = maG(o.arms, { o: (x - 12) + 'px ' + (y + 20) + 'px', '--t': o.armLt || 'rotate(70deg)', '--d': o.armD || '4s' }, armL); armR = maG(o.arms, { o: (x + 12) + 'px ' + (y + 20) + 'px', '--t': o.armRt || 'rotate(-70deg)', '--d': o.armD || '4s' }, armR); }
  s += armL + armR;
  var head = '<g transform="translate(' + (x - 18) + ' ' + (y - 19) + ') scale(.9)">' + (o.head || maBabyHead(o)) + '</g>';
  s += o.headCls ? maG(o.headCls, o.headVars, head) : head;
  return s;
}

/* ---- People and things for the older ages. Every figure is drawn in its own
   small box and placed with maAt; arms and legs that move are drawn at the top
   level, so their pivots (in viewBox units) stay true. */
var MK = { // children's skin, shade and hair
  a: ['#F8D9C2', '#EDBFA0', '#9B7658'], b: ['#E8B892', '#D39C74', '#3A2A20'], c: ['#B57D55', '#9A6443', '#1E1916'], d: ['#F3CFA9', '#E0B389', '#C9873E'] };
function maN(v){ return Math.round(v * 10) / 10; }
// A limb from (px, py): angle 0 points down, side 1 swings out to the left, -1 to the right.
// a = { c: class, f: from angle, t: to angle, d, dl } adds a looping swing.
function maLimb(px, py, ang, len, w, col, end, a, side, bend){
  side = side || 1; bend = bend || 0;
  var inner = '<g transform="translate(' + maN(px) + ' ' + maN(py) + ') rotate(' + maN(side * ang) + ')"><path d="M0 0Q' + maN(side * bend) + ' ' + maN(len / 2) + ' 0 ' + maN(len) + '" fill="none" stroke="' + col + '" stroke-width="' + maN(w) + '" stroke-linecap="round"/>' + (end || '') + '</g>';
  if (!a) return inner;
  // f and t are angles like ang; the drawing already stands at ang, so the CSS turns by the difference.
  var v = { o: maN(px) + 'px ' + maN(py) + 'px', '--f': 'rotate(' + maN(side * ((a.f != null ? a.f : ang) - ang)) + 'deg)', '--t': 'rotate(' + maN(side * ((a.t != null ? a.t : ang) - ang)) + 'deg)', '--d': a.d || '1s' };
  if (a.dl) v['--dl'] = a.dl;
  return maG(a.c || 'mv', v, inner);
}
// Extra hair for a child's head (drawn over maBabyHead, same 40 x 40 box).
function maHair(hs, c){
  if (hs === 'short') return '<path d="M5 19C4 7 12 2 20 2C29 2 37 7 35 19C33 13 28 10 23 10.5C19 12.5 12 12 6.5 15Z" fill="' + c + '"/>';
  if (hs === 'bob') return '<path d="M4.5 30C1 9 11 1.5 20 1.5C30 1.5 39 8 35.5 30L33 31C33 22 32 16 30 12C24 13 15 12.5 10 12C8 16 7 23 7 31Z" fill="' + c + '"/>';
  if (hs === 'pig') return '<circle cx="3.5" cy="13" r="5" fill="' + c + '"/><circle cx="36.5" cy="13" r="5" fill="' + c + '"/><path d="M5 19C4 7 12 2 20 2C29 2 37 7 35 19C33 13 27 11 20 11C13 11 8 13 5 19Z" fill="' + c + '"/><circle cx="6.5" cy="10" r="1.6" fill="' + MA.pink + '"/><circle cx="33.5" cy="10" r="1.6" fill="' + MA.pink + '"/>';
  if (hs === 'curly') return '<g fill="' + c + '"><circle cx="8" cy="14" r="5"/><circle cx="13" cy="7.5" r="5.5"/><circle cx="20" cy="5" r="6"/><circle cx="27" cy="7.5" r="5.5"/><circle cx="32" cy="14" r="5"/></g>';
  if (hs === 'puff') return '<g fill="' + c + '"><circle cx="20" cy="0" r="7"/><path d="M5 19C4 8 12 3 20 3C28 3 36 8 35 19C32 13 26 11 20 11C14 11 8 13 5 19Z"/></g>';
  return '';
}
// A child's head: o.k picks the skin (MK key), o.hs the hair style.
function maKidHead(o){
  o = o || {};
  var k = MK[o.k || 'a'], h = Object.create(o);
  h.sk = k[0]; h.skS = k[1]; h.hc = k[2];
  return maBabyHead(h) + maHair(o.hs, k[2]);
}
// A standing child, facing you, feet at y. s = size (1 is a two-year-old about 86 px tall).
// o: k, hs, shirt, pants, shoe, look, eyes, mouth, mouthCls, armL/armR (angles), aL/aR (swings),
//    propL/propR (drawn at the hand), walk (seconds per step), head/headCls/headVars, skirt.
function maKid(x, y, o){
  o = o || {};
  var s = o.s || 1, k = MK[o.k || 'a'], sh = o.shirt || MA.teal, shS = o.shirtS || 'rgba(0,0,0,.12)', pa = o.pants || MA.jeans, sho = o.shoe || '#5B4636';
  var X = function(lx){ return x + (lx - 20) * s; }, Y = function(ly){ return y + (ly - 96) * s; };
  var out = '';
  var leg = function(lx, dir){
    var g = '<g transform="translate(' + maN(X(lx)) + ' ' + maN(Y(60)) + ') scale(' + s + ')"><path d="M0 0V28" stroke="' + pa + '" stroke-width="8.5" stroke-linecap="round"/><ellipse cx="' + (dir * 1.5) + '" cy="32" rx="5.6" ry="3.2" fill="' + sho + '"/></g>';
    return o.walk ? maG('mv', { o: maN(X(lx)) + 'px ' + maN(Y(60)) + 'px', '--f': 'rotate(' + (12 * dir) + 'deg)', '--t': 'rotate(' + (-12 * dir) + 'deg)', '--d': o.walk + 's' }, g) : g;
  };
  out += leg(15.5, -1) + leg(24.5, 1);
  var body = '<path d="M9.5 40Q20 34.5 30.5 40L32.5 64Q20 67.5 7.5 64Z" fill="' + sh + '"/><path d="M15 37.5Q20 41.5 25 37.5" fill="none" stroke="' + shS + '" stroke-width="1.6"/>';
  if (o.skirt) body += '<path d="M8 58L32 58L36 72Q20 76 4 72Z" fill="' + o.skirt + '"/>';
  if (o.cape) body = '<path d="M9 40Q2 66 4 84Q20 88 36 84Q38 66 31 40Z" fill="' + o.cape + '"/>' + body;
  out += '<g transform="translate(' + maN(X(0)) + ' ' + maN(Y(0)) + ') scale(' + s + ')">' + body + '</g>';
  var aL = o.armL != null ? o.armL : 14, aR = o.armR != null ? o.armR : 14;
  var hand = function(p, a){ return (p ? '<g transform="translate(0 ' + maN(19 * s) + ') rotate(' + maN(-a) + ')">' + p + '</g>' : '') + '<circle cy="' + maN(19 * s) + '" r="' + maN(3.6 * s) + '" fill="' + k[0] + '"/>'; };
  var arms = maLimb(X(10), Y(42), aL, 18 * s, 6.5 * s, sh, hand(o.propL, aL), o.aL, 1, 1.5 * s);
  arms += maLimb(X(30), Y(42), aR, 18 * s, 6.5 * s, sh, hand(o.propR, -aR), o.aR, -1, -1.5 * s);
  var head = '<g transform="translate(' + maN(X(0)) + ' ' + maN(Y(-1)) + ') scale(' + s + ')">' + (o.head || maKidHead(o)) + (o.hat || '') + '</g>';
  head = o.headCls ? maG(o.headCls, o.headVars || { o: maN(X(20)) + 'px ' + maN(Y(36)) + 'px', '--f': 'rotate(-8deg)', '--t': 'rotate(8deg)', '--d': '2s' }, head) : head;
  if (o.part === 'body') return out + head; // arms drawn later, over a table
  if (o.part === 'arms') return arms;
  return o.front ? out + head + arms : out + arms + head;
}
// A baby or toddler sitting on the floor facing you; y is the floor. Same options as maKid.
function maSitter(x, y, o){
  o = o || {};
  var s = o.s || 1, k = MK[o.k || 'a'], on = o.shirt || MA.onesie, onS = o.shirtS || MA.onesieS, pa = o.pants || on;
  var X = function(lx){ return x + (lx - 20) * s; }, Y = function(ly){ return y + (ly - 70) * s; };
  var body = '<g transform="translate(' + maN(X(0)) + ' ' + maN(Y(0)) + ') scale(' + s + ')">' +
    '<path d="M13 58Q4 60 -1 66M27 58Q36 60 41 66" fill="none" stroke="' + pa + '" stroke-width="9.5" stroke-linecap="round"/><ellipse cx="-3" cy="66.5" rx="4.6" ry="3.6" fill="' + (o.sock || k[0]) + '"/><ellipse cx="43" cy="66.5" rx="4.6" ry="3.6" fill="' + (o.sock || k[0]) + '"/>' +
    '<path d="M7 64Q4 42 20 35Q36 42 33 64Q20 69 7 64Z" fill="' + on + '"/><path d="M15 37Q20 41 25 37" fill="none" stroke="' + onS + '" stroke-width="1.6"/></g>';
  var aL = o.armL != null ? o.armL : 22, aR = o.armR != null ? o.armR : 22;
  var hand = function(p, a){ return (p ? '<g transform="translate(0 ' + maN(15.5 * s) + ') rotate(' + maN(-a) + ')">' + p + '</g>' : '') + '<circle cy="' + maN(15.5 * s) + '" r="' + maN(3.5 * s) + '" fill="' + k[0] + '"/>'; };
  var arms = maLimb(X(11), Y(42), aL, 14.5 * s, 6 * s, on, hand(o.propL, aL), o.aL, 1, 1.5 * s);
  arms += maLimb(X(29), Y(42), aR, 14.5 * s, 6 * s, on, hand(o.propR, -aR), o.aR, -1, -1.5 * s);
  var head = '<g transform="translate(' + maN(X(0)) + ' ' + maN(Y(-1)) + ') scale(' + s + ')">' + (o.head || maKidHead(o)) + (o.hat || '') + '</g>';
  head = o.headCls ? maG(o.headCls, o.headVars || { o: maN(X(20)) + 'px ' + maN(Y(36)) + 'px', '--f': 'rotate(-8deg)', '--t': 'rotate(8deg)', '--d': '2s' }, head) : head;
  return o.front ? body + head + arms : body + arms + head;
}
// A baby crawling, seen from the side, facing right; y is the floor. o.crawl = seconds per step.
function maCrawler(x, y, o){
  o = o || {};
  var s = o.s || 1, k = MK[o.k || 'a'], on = o.shirt || MA.onesie, onS = o.shirtS || MA.onesieS, d = (o.crawl || .8) + 's';
  var X = function(lx){ return x + lx * s; }, Y = function(ly){ return y + (ly - 44) * s; };
  var limb = function(px, py, len, w, col, end, f, t, dl){ return maLimb(X(px), Y(py), 0, len * s, w * s, col, end, o.crawl ? { f: f, t: t, d: d, dl: dl } : null, 1); };
  var foot = '<ellipse cx="' + maN(-5 * s) + '" cy="' + maN(16 * s) + '" rx="' + maN(5 * s) + '" ry="' + maN(3 * s) + '" fill="' + k[0] + '"/>';
  var hand = '<ellipse cx="' + maN(2 * s) + '" cy="' + maN(15 * s) + '" rx="' + maN(4 * s) + '" ry="' + maN(2.8 * s) + '" fill="' + k[0] + '"/>';
  var out = limb(16, 28, 14, 9, onS, foot, -10, 14, '0s') + limb(44, 28, 14, 6.5, onS, hand, 14, -14, '0s');
  out += '<g transform="translate(' + maN(X(0)) + ' ' + maN(Y(0)) + ') scale(' + s + ')"><ellipse cx="30" cy="24" rx="21" ry="11.5" fill="' + on + '"/><path d="M12 30Q30 38 48 30" fill="none" stroke="' + onS + '" stroke-width="2.5"/></g>';
  out += limb(20, 28, 14, 9, on, foot, 14, -10, '0s') + limb(46, 28, 14, 6.5, on, hand, -14, 14, '0s');
  var head = '<g transform="translate(' + maN(X(40)) + ' ' + maN(Y(-4)) + ') scale(' + maN(.95 * s) + ')">' + maBabyProfile({ sk: k[0], skS: k[1], eyes: o.eyes, mouth: o.mouth }) + maHairSide(o.hs, k[2]) + '</g>';
  out += head;
  return out;
}
function maHairSide(hs, c){
  if (hs === 'short' || hs === 'curly') return '<path d="M4 20C2 8 12 3 20 5C27 6 30 9 31 13C24 10 14 12 9 21Z" fill="' + c + '"/>';
  if (hs === 'bob' || hs === 'pig') return '<path d="M3 26C0 8 12 3 21 5C28 6 31 10 31 14C24 11 15 13 11 19L9 30Z" fill="' + c + '"/>';
  return '';
}
// A grown-up standing, facing you, feet at y. o: skin 'A'|'B'|'C', hair, style, shirt, shirtS, pants, s (default .7), armL/armR, aL/aR, propL/propR, walk, face (maAdultHead options), headCls, headVars.
var MP = { A: [MA.adA, MA.adAS], B: [MA.adB, MA.adBS], C: ['#F1C7A6', '#DDA987'], D: ['#8A5A3C', '#714630'] };
function maAdult(x, y, o){
  o = o || {};
  var s = o.s || .7, sk = MP[o.skin || 'A'], sh = o.shirt || MA.green, shS = o.shirtS || MA.greenS, pa = o.pants || MA.jeans;
  var X = function(lx){ return x + (lx - 25) * s; }, Y = function(ly){ return y + (ly - 156) * s; };
  var out = '';
  if (!o.sit) {
    var leg = function(lx, dir){
      var g = '<g transform="translate(' + maN(X(lx)) + ' ' + maN(Y(96)) + ') scale(' + s + ')"><path d="M0 0V54" stroke="' + pa + '" stroke-width="15" stroke-linecap="round"/><ellipse cx="' + (dir * 3) + '" cy="58" rx="10" ry="4.4" fill="' + (o.shoe || '#4A382B') + '"/></g>';
      return o.walk ? maG('mv', { o: maN(X(lx)) + 'px ' + maN(Y(96)) + 'px', '--f': 'rotate(' + (10 * dir) + 'deg)', '--t': 'rotate(' + (-10 * dir) + 'deg)', '--d': o.walk + 's' }, g) : g;
    };
    out += leg(16, -1) + leg(34, 1);
  } else {
    out += '<g transform="translate(' + maN(X(0)) + ' ' + maN(Y(0)) + ') scale(' + s + ')"><path d="M-14 146Q-16 122 4 118H46Q66 122 64 146Q60 156 25 156Q-10 156 -14 146Z" fill="' + pa + '"/><ellipse cx="-12" cy="150" rx="9" ry="5" fill="' + (o.shoe || '#4A382B') + '"/><ellipse cx="62" cy="150" rx="9" ry="5" fill="' + (o.shoe || '#4A382B') + '"/></g>';
  }
  var f = o.face || {}; f = Object.create(f); f.skin = sk[0]; f.shade = sk[1]; if (o.hair) f.hair = o.hair; if (o.style) f.style = o.style;
  var head = o.head || maAdultHead(f);
  out += '<g transform="translate(' + maN(X(0)) + ' ' + maN(Y(o.sit ? 20 : 0)) + ') scale(' + s + ')">' + maTorso(sh, shS) + (o.headCls ? '' : head) + (o.hat || '') + '</g>';
  if (o.headCls) out += maG(o.headCls, o.headVars, '<g transform="translate(' + maN(X(0)) + ' ' + maN(Y(o.sit ? 20 : 0)) + ') scale(' + s + ')">' + head + '</g>');
  var dy = o.sit ? 20 : 0;
  var aL = o.armL != null ? o.armL : 10, aR = o.armR != null ? o.armR : 10;
  var hand = function(p, a){ return (p ? '<g transform="translate(0 ' + maN(40 * s) + ') rotate(' + maN(-a) + ')">' + p + '</g>' : '') + '<circle cy="' + maN(40 * s) + '" r="' + maN(6.5 * s * (o.mitt || 1)) + '" fill="' + sk[0] + '"/>' + (o.handTop ? '<g transform="translate(0 ' + maN(40 * s) + ') rotate(' + maN(-a) + ')">' + o.handTop + '</g>' : ''); };
  out += maLimb(X(4), Y(66 + dy), aL, 38 * s, 12 * s, sh, hand(o.propL, aL), o.aL, 1, 2 * s);
  out += maLimb(X(46), Y(66 + dy), aR, 38 * s, 12 * s, sh, hand(o.propR, -aR), o.aR, -1, -2 * s);
  return out;
}
// Where a grown-up's or child's shoulder is, for props and for pivots in scenes.
function maShoulder(x, y, s, side, sit){ return [x + (side > 0 ? -21 : 21) * s, y + (66 + (sit ? 20 : 0) - 156) * s]; }

/* ---- Places */
function maPark(o){
  o = o || {};
  var y = o.ground || 112, s = '<rect width="240" height="150" rx="12" fill="#DCEFF6"/>';
  if (o.sun !== false) s += '<circle cx="' + (o.sun || 206) + '" cy="26" r="13" fill="#F6D776"/>';
  s += '<path d="M30 34q6-8 14-3q8-6 14 2q8 0 6 6H28q-4-4 2-5Z" fill="#fff" opacity=".9"/>';
  if (o.tree != null) s += '<g transform="translate(' + o.tree + ' ' + (y - 70) + ')"><rect x="-4" y="34" width="9" height="38" rx="3" fill="#8D6748"/><circle cx="0" cy="22" r="20" fill="#7FAF82"/><circle cx="-14" cy="34" r="13" fill="#6E9C78"/><circle cx="14" cy="34" r="13" fill="#6E9C78"/></g>';
  if (o.bush != null) s += '<g transform="translate(' + o.bush + ' ' + (y - 8) + ')"><circle r="10" fill="#6E9C78"/><circle cx="12" cy="2" r="9" fill="#7FAF82"/><circle cx="-11" cy="3" r="8" fill="#7FAF82"/></g>';
  s += '<path d="M0 ' + y + 'Q120 ' + (y - 8) + ' 240 ' + y + 'V138Q240 150 228 150H12Q0 150 0 138Z" fill="#A9CF8E"/><path d="M14 ' + (y + 14) + 'l3-5 3 5M60 ' + (y + 24) + 'l3-5 3 5M190 ' + (y + 18) + 'l3-5 3 5" fill="none" stroke="#86B46E" stroke-width="1.5"/>';
  return s;
}
function maKitchen(o){
  o = o || {};
  var c = o.counter || 84, f = o.floor || 118, s = '<rect width="240" height="150" rx="12" fill="#F3EDE2"/>';
  for (var i = 0; i < 4; i++) s += '<rect x="' + (14 + i * 34) + '" y="10" width="30" height="34" rx="3" fill="#E5D6BD" stroke="#D3C0A1"/><circle cx="' + (40 + i * 34) + '" cy="27" r="1.6" fill="#B79E79"/>';
  s += '<rect x="0" y="' + c + '" width="240" height="' + (f - c) + '" fill="#E1CFB3"/><rect x="0" y="' + (c - 5) + '" width="240" height="7" fill="#BFA886"/>';
  for (var j = 0; j < 6; j++) s += '<rect x="' + (6 + j * 40) + '" y="' + (c + 6) + '" width="34" height="' + (f - c - 12) + '" rx="2" fill="none" stroke="#CDB894"/>';
  s += '<path d="M0 ' + f + 'H240V138Q240 150 228 150H12Q0 150 0 138Z" fill="' + MA.floor + '"/><path d="M0 ' + f + 'H240" stroke="' + MA.line + '" stroke-width="1.5"/>';
  return s;
}
function maShelfWall(o){
  o = o || {};
  var s = '<rect width="240" height="150" rx="12" fill="#F1E9DC"/>', cols = ['#B4467A', '#2F7E98', '#E2A60B', '#46765A', '#D95D4A', '#8F6BB0'];
  [18, 58].forEach(function(y, r){
    s += '<rect x="8" y="' + (y + 30) + '" width="224" height="5" fill="#B99A73"/>';
    for (var i = 0, x = 14; x < 222; i++) { var w = 6 + (i * 7 + r * 3) % 6, h = 20 + (i * 5 + r) % 9; s += '<rect x="' + x + '" y="' + (y + 30 - h) + '" width="' + w + '" height="' + h + '" rx="1" fill="' + cols[(i + r * 2) % 6] + '" opacity=".8"/>'; x += w + 2; }
  });
  s += '<path d="M0 ' + (o.floor || 112) + 'H240V138Q240 150 228 150H12Q0 150 0 138Z" fill="' + MA.floor + '"/>';
  return s;
}

/* ---- Things */
function maBall(x, y, r, c){ c = c || MA.red; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/><path d="M' + (x - r) + ' ' + y + 'Q' + x + ' ' + (y - r * .6) + ' ' + (x + r) + ' ' + y + '" fill="none" stroke="#fff" stroke-width="' + maN(r * .22) + '"/><circle cx="' + maN(x - r * .4) + '" cy="' + maN(y - r * .45) + '" r="' + maN(r * .2) + '" fill="#fff" opacity=".6"/>'; }
function maBlock(x, y, z, c, t){ return '<rect x="' + (x - z / 2) + '" y="' + (y - z) + '" width="' + z + '" height="' + z + '" rx="2" fill="' + c + '"/><rect x="' + (x - z / 2 + 2) + '" y="' + (y - z + 2) + '" width="' + (z - 4) + '" height="' + (z - 4) + '" rx="1.5" fill="none" stroke="#fff" stroke-opacity=".5"/>' + (t ? '<text x="' + x + '" y="' + maN(y - z * .28) + '" text-anchor="middle" font-size="' + maN(z * .62) + '" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">' + t + '</text>' : ''); }
// An open book seen from the front, centre x, bottom y, width w. pic: what's on the pages.
function maBook(x, y, w, pic, c){
  var h = w * .6, s = '<path d="M' + (x - w / 2 - 3) + ' ' + (y + 2) + 'L' + (x - w / 2) + ' ' + (y - h) + 'H' + (x + w / 2) + 'L' + (x + w / 2 + 3) + ' ' + (y + 2) + 'Z" fill="' + (c || MA.teal) + '"/>' +
    '<path d="M' + x + ' ' + (y - 2) + 'Q' + (x - w / 4) + ' ' + (y - 6) + ' ' + (x - w / 2 + 1) + ' ' + (y - 2) + 'V' + (y - h + 3) + 'Q' + (x - w / 4) + ' ' + (y - h - 1) + ' ' + x + ' ' + (y - h + 3) + 'Z" fill="#fff"/>' +
    '<path d="M' + x + ' ' + (y - 2) + 'Q' + (x + w / 4) + ' ' + (y - 6) + ' ' + (x + w / 2 - 1) + ' ' + (y - 2) + 'V' + (y - h + 3) + 'Q' + (x + w / 4) + ' ' + (y - h - 1) + ' ' + x + ' ' + (y - h + 3) + 'Z" fill="#FBF8F2"/>';
  return s + (pic ? maPic(pic, x - w / 4, y - h / 2 - 1, w / 40) + maPic(pic === 'bear' ? 'tree' : pic === 'duck' ? 'sun' : pic === 'cat' ? 'tree' : 'dots', x + w / 4, y - h / 2 - 1, w / 40) : '');
}
// Little pictures for books, cards and screens, centre x, y, size scale k (1 is about 12 px).
function maPic(p, x, y, k){
  var g = '<g transform="translate(' + maN(x) + ' ' + maN(y) + ') scale(' + maN(k) + ')">';
  if (p === 'bear') g += '<circle cx="-5" cy="-6" r="3" fill="#A26B45"/><circle cx="5" cy="-6" r="3" fill="#A26B45"/><circle r="6.5" fill="#B57D55"/><ellipse cy="2.5" rx="3" ry="2.2" fill="#E8C7A6"/><circle cx="-2.4" cy="-1.5" r=".9" fill="#2B2320"/><circle cx="2.4" cy="-1.5" r=".9" fill="#2B2320"/>';
  else if (p === 'duck') g += '<ellipse cx="1" cy="2" rx="7" ry="4.5" fill="#F2C94C"/><circle cx="-3" cy="-4" r="3.6" fill="#F2C94C"/><path d="M-6.5-4l-3 1 3 1z" fill="#E08A3C"/><circle cx="-3.4" cy="-5" r=".7" fill="#2B2320"/>';
  else if (p === 'cat') g += '<path d="M-6-3l1-6 4 3h2l4-3 1 6z" fill="#E59A4F"/><circle cy="0" r="6" fill="#E59A4F"/><circle cx="-2.2" cy="-.6" r=".9" fill="#2B2320"/><circle cx="2.2" cy="-.6" r=".9" fill="#2B2320"/><path d="M-1 2h2l-1 1z" fill="#B4467A"/>';
  else if (p === 'dog') g += '<ellipse cx="-6" cy="-1" rx="2.6" ry="5" fill="#8D6748"/><ellipse cx="6" cy="-1" rx="2.6" ry="5" fill="#8D6748"/><circle r="6" fill="#C9A27C"/><ellipse cy="2.6" rx="2.6" ry="1.8" fill="#2B2320"/><circle cx="-2.3" cy="-1.5" r=".9" fill="#2B2320"/><circle cx="2.3" cy="-1.5" r=".9" fill="#2B2320"/>';
  else if (p === 'sun') g += '<circle r="5" fill="#F2B632"/><path d="M0-9v2.5M0 9v-2.5M-9 0h2.5M9 0h-2.5M-6.4-6.4l1.8 1.8M6.4 6.4l-1.8-1.8M-6.4 6.4l1.8-1.8M6.4-6.4l-1.8 1.8" stroke="#F2B632" stroke-width="1.6" stroke-linecap="round"/>';
  else if (p === 'tree') g += '<rect x="-1.2" y="1" width="2.4" height="7" fill="#8D6748"/><circle cy="-2" r="6" fill="#6E9C78"/>';
  else if (p === 'car') g += '<path d="M-8 2v-3l3-4h8l3 4h2v3z" fill="#D95D4A"/><circle cx="-4" cy="3" r="2.2" fill="#2B2320"/><circle cx="5" cy="3" r="2.2" fill="#2B2320"/><path d="M-4-4h3v3h-5zM0-4h3l2 3h-5z" fill="#DDEBF3"/>';
  else if (p === 'house') g += '<path d="M-7-1L0-8 7-1z" fill="#D95D4A"/><rect x="-6" y="-1" width="12" height="9" fill="#F3DC9E"/><rect x="-1.5" y="3" width="3" height="5" fill="#8D6748"/>';
  else if (p === 'star') g += '<path d="M0-7l2 4.6 5 .4-3.8 3.3 1.2 4.9L0 2.6l-4.4 2.6 1.2-4.9L-7-3l5-.4z" fill="#F2B632"/>';
  else if (p === 'apple') g += '<circle r="5.5" fill="#D95D4A"/><path d="M0-5q1-3 3-3" stroke="#6E4A2E" stroke-width="1.2" fill="none"/><path d="M1-6q3-2 4 0q-2 1.5-4 0z" fill="#6E9C78"/>';
  else if (p === 'family') g += '<circle cx="-5" cy="-3" r="3" fill="#E7B48F"/><path d="M-9 6q4-8 8 0z" fill="#46765A"/><circle cx="4" cy="-3" r="3" fill="#A8724D"/><path d="M0 6q4-8 8 0z" fill="#2F7E98"/><circle cx="0" cy="1" r="2" fill="#F8D9C2"/>';
  else g += '<circle cx="-4" cy="-2" r="2.5" fill="#E2A60B"/><circle cx="3" cy="-3" r="2" fill="#B4467A"/><circle cx="1" cy="3" r="2.6" fill="#2F7E98"/>';
  return g + '</g>';
}
function maCup(x, y, c, h){ h = h || 12; return '<path d="M' + (x - 6) + ' ' + (y - h) + 'H' + (x + 6) + 'L' + (x + 4.6) + ' ' + y + 'H' + (x - 4.6) + 'Z" fill="' + (c || '#7FB7D0') + '"/><path d="M' + (x - 6) + ' ' + (y - h) + 'H' + (x + 6) + '" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>'; }
function maBowl(x, y, c, food){ return (food ? '<ellipse cx="' + x + '" cy="' + (y - 8) + '" rx="10" ry="3.4" fill="' + food + '"/>' : '') + '<path d="M' + (x - 12) + ' ' + (y - 8) + 'Q' + x + ' ' + (y + 8) + ' ' + (x + 12) + ' ' + (y - 8) + 'Z" fill="' + (c || '#F1E5F1') + '"/>'; }
function maSpoon(len, c){ return '<path d="M0 0V' + (-len) + '" stroke="' + (c || '#8E9AA6') + '" stroke-width="2.2" stroke-linecap="round"/><ellipse cy="' + (-len - 3) + '" rx="3" ry="4" fill="' + (c || '#8E9AA6') + '"/>'; }
function maTable(x, y, w, h, c){ h = h || 30; return '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="7" rx="2" fill="' + (c || '#C9A27C') + '"/><path d="M' + (x - w / 2 + 6) + ' ' + (y - h + 6) + 'V' + y + 'M' + (x + w / 2 - 6) + ' ' + (y - h + 6) + 'V' + y + '" stroke="' + (c || '#B48D66') + '" stroke-width="5"/>'; }
function maHighChair(x, y){ return '<path d="M' + (x - 24) + ' ' + y + 'L' + (x - 16) + ' ' + (y - 58) + 'M' + (x + 24) + ' ' + y + 'L' + (x + 16) + ' ' + (y - 58) + '" stroke="#D3B48D" stroke-width="5" stroke-linecap="round"/><rect x="' + (x - 24) + '" y="' + (y - 98) + '" width="48" height="46" rx="10" fill="#E9D8BC"/>'; }
function maTray(x, y){ return '<rect x="' + (x - 34) + '" y="' + (y - 60) + '" width="68" height="9" rx="4" fill="#F3EDE2" stroke="#D3C0A1"/>'; }
function maCouch(x, y, w, c){ c = c || '#C27A63'; return '<rect x="' + (x - w / 2) + '" y="' + (y - 62) + '" width="' + w + '" height="40" rx="12" fill="' + c + '"/><rect x="' + (x - w / 2 - 8) + '" y="' + (y - 40) + '" width="16" height="36" rx="7" fill="' + c + '" stroke="rgba(0,0,0,.08)"/><rect x="' + (x + w / 2 - 8) + '" y="' + (y - 40) + '" width="16" height="36" rx="7" fill="' + c + '" stroke="rgba(0,0,0,.08)"/><rect x="' + (x - w / 2 + 6) + '" y="' + (y - 30) + '" width="' + (w - 12) + '" height="24" rx="6" fill="' + c + '" stroke="rgba(0,0,0,.1)"/>'; }
function maTeddy(x, y, k, c){ k = k || 1; c = c || '#B57D55'; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cy="-9" rx="9" ry="10" fill="' + c + '"/><ellipse cy="-7" rx="5" ry="6" fill="#E8C7A6"/><circle cx="-8" cy="-1" r="4" fill="' + c + '"/><circle cx="8" cy="-1" r="4" fill="' + c + '"/><circle cx="-6" cy="-31" r="4" fill="' + c + '"/><circle cx="6" cy="-31" r="4" fill="' + c + '"/><circle cy="-25" r="9" fill="' + c + '"/><ellipse cy="-22" rx="3.6" ry="2.8" fill="#E8C7A6"/><circle cy="-23" r="1.2" fill="#2B2320"/><circle cx="-3.4" cy="-27" r="1" fill="#2B2320"/><circle cx="3.4" cy="-27" r="1" fill="#2B2320"/></g>'; }
function maDog(x, y, k, tail){
  k = k || 1;
  var t = '<path d="M' + maN(x + 20 * k) + ' ' + maN(y - 20 * k) + 'q8-4 9-14" fill="none" stroke="#C9A27C" stroke-width="' + maN(4 * k) + '" stroke-linecap="round"/>';
  return (tail ? maG('mv', { o: maN(x + 20 * k) + 'px ' + maN(y - 20 * k) + 'px', '--f': 'rotate(-20deg)', '--t': 'rotate(22deg)', '--d': '.35s' }, t) : t) +
    '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M-14 0V-14M-6 0V-14M8 0V-14M16 0V-14" stroke="#B48D66" stroke-width="5" stroke-linecap="round"/><ellipse cx="2" cy="-18" rx="20" ry="9" fill="#C9A27C"/>' +
    '<circle cx="-20" cy="-30" r="9" fill="#C9A27C"/><ellipse cx="-27" cy="-26" rx="5" ry="3.6" fill="#E3C8A6"/><circle cx="-31" cy="-27" r="1.8" fill="#2B2320"/><circle cx="-21" cy="-33" r="1.3" fill="#2B2320"/><path d="M-15-37q6 2 5 12q-5-1-6-6z" fill="#8D6748"/></g>';
}
function maBox(x, y, w, h){ return '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="#D2A774"/><path d="M' + (x - w / 2) + ' ' + (y - h) + 'l-8-10h' + (w * .45) + 'l8 10M' + (x + w / 2) + ' ' + (y - h) + 'l8-10h' + (-w * .45) + 'l-8 10" fill="#C2955F"/><path d="M' + (x - w / 2 + 4) + ' ' + (y - h + 8) + 'h' + (w - 8) + '" stroke="#B98A55" stroke-width="1.5"/>'; }
function maBin(x, y, w, h, c){ return '<path d="M' + (x - w / 2) + ' ' + (y - h) + 'H' + (x + w / 2) + 'L' + (x + w / 2 - 4) + ' ' + y + 'H' + (x - w / 2 + 4) + 'Z" fill="' + (c || '#7FB7D0') + '"/><path d="M' + (x - w / 2) + ' ' + (y - h) + 'H' + (x + w / 2) + '" stroke="rgba(0,0,0,.15)" stroke-width="3"/>'; }
function maSparkle(x, y, cls, vars, c){ return maG(cls || 'fl', vars || null, '<path d="M' + x + ' ' + (y - 6) + 'l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="' + (c || MA.gold) + '"/>'); }
function maHeart(x, y, cls, vars, k){ return '<text' + (cls ? ' class="' + cls + '"' : '') + (vars ? maVars(vars) : '') + ' x="' + x + '" y="' + y + '" font-size="' + (k || 15) + '" fill="' + MA.pink + '" font-family="system-ui,sans-serif">&#9829;</text>'; }
// A speech bubble made of short lines, for "talking in sentences" without words.
function maTalk(x, y, w, cls, vars){ return maG(cls || '', vars || null, '<rect x="' + (x - w / 2) + '" y="' + (y - 12) + '" width="' + w + '" height="24" rx="11" fill="#fff" stroke="#CDBFA8"/><path d="M' + (x - w / 2 + 9) + ' ' + (y - 3) + 'h' + (w * .5) + 'M' + (x - w / 2 + 9) + ' ' + (y + 4) + 'h' + (w * .72) + '" stroke="#B9A88F" stroke-width="2.4" stroke-linecap="round"/>'); }
function maDoor(x, y){ return '<rect x="' + x + '" y="' + (y - 92) + '" width="44" height="92" rx="2" fill="#B98A5E"/><rect x="' + (x + 5) + '" y="' + (y - 86) + '" width="34" height="38" rx="2" fill="#A97B52"/><rect x="' + (x + 5) + '" y="' + (y - 42) + '" width="34" height="36" rx="2" fill="#A97B52"/><circle cx="' + (x + 36) + '" cy="' + (y - 46) + '" r="2.6" fill="#E2C57F"/>'; }
// A grown-up standing at x (feet at y) with a baby sitting on their right arm. o.adult and o.baby pass options on.
function maHold(x, y, o){
  o = o || {};
  var a = Object.create(o.adult || {}), b = Object.create(o.baby || {});
  a.s = a.s || .7; a.armL = a.armL != null ? a.armL : -48; a.armR = a.armR != null ? a.armR : 20;
  b.s = b.s || .66; b.armL = b.armL != null ? b.armL : -10; b.armR = b.armR != null ? b.armR : 30;
  var sh = a.shirt || MA.green, sk = MP[a.skin || 'A'];
  return maAdult(x, y, a) + maSitter(x + 28, y - 30, b) +
    '<path d="M' + (x - 22) + ' ' + (y - 44) + 'Q' + (x - 2) + ' ' + (y - 24) + ' ' + (x + 38) + ' ' + (y - 34) + '" fill="none" stroke="' + sh + '" stroke-width="8" stroke-linecap="round"/>' + maHand(x + 38, y - 36, -30, 1.1, sk[0], sk[1]);
}
// A high chair at x (legs on the floor at y) with a baby in it and the tray in front. o.baby passes options on.
function maChair(x, y, o){
  o = o || {};
  var b = Object.create(o.baby || {}); b.s = b.s || .72;
  return maHighChair(x, y) + maSitter(x, y - 50, b) + maTray(x, y) + (o.onTray || '');
}
// A baby-safe mirror on a stand; inner is drawn inside the glass.
function maMirror(x, y, w, h, inner){
  return '<rect x="' + (x - w / 2 - 4) + '" y="' + (y - h - 4) + '" width="' + (w + 8) + '" height="' + (h + 8) + '" rx="' + (w / 2 + 4) + '" fill="#E2A60B"/><rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" rx="' + (w / 2) + '" fill="#E4EFF4"/>' + (inner || '') +
    '<path d="M' + (x - w / 4) + ' ' + (y - h + 10) + 'l-6 12M' + (x - w / 4 + 6) + ' ' + (y - h + 12) + 'l-4 8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
}
// Things not to give, in a red ring with a slash.
function maNo(x, y, r, inner){ return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/>' + inner + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + MA.red + '" stroke-width="2.6"/><path d="M' + maN(x - r * .7) + ' ' + maN(y - r * .7) + 'L' + maN(x + r * .7) + ' ' + maN(y + r * .7) + '" stroke="' + MA.red + '" stroke-width="2.6"/>'; }
// A small slide: ladder at x, platform at y - 58, chute down to the right; y is the ground.
function maSlide(x, y){
  return '<path d="M' + x + ' ' + y + 'L' + (x + 8) + ' ' + (y - 62) + 'M' + (x + 18) + ' ' + y + 'L' + (x + 24) + ' ' + (y - 62) + '" stroke="#D95D4A" stroke-width="3.5" stroke-linecap="round"/>' +
    '<path d="M' + (x + 3) + ' ' + (y - 14) + 'h16M' + (x + 4.5) + ' ' + (y - 28) + 'h15M' + (x + 6) + ' ' + (y - 42) + 'h14M' + (x + 7) + ' ' + (y - 56) + 'h14" stroke="#B84C3C" stroke-width="2.5"/>' +
    '<path d="M' + (x + 22) + ' ' + (y - 62) + 'h10Q' + (x + 52) + ' ' + (y - 60) + ' ' + (x + 64) + ' ' + (y - 14) + 'Q' + (x + 70) + ' ' + (y - 4) + ' ' + (x + 82) + ' ' + (y - 4) + 'v6Q' + (x + 62) + ' ' + (y + 2) + ' ' + (x + 56) + ' ' + (y - 12) + 'Q' + (x + 46) + ' ' + (y - 52) + ' ' + (x + 24) + ' ' + (y - 54) + 'z" fill="' + MA.gold + '"/>';
}
// A swing frame with its top bar at y - top; inner (the seat and rider) hangs from (x, y - top) and swings when cls is given.
function maSwing(x, y, top, inner, cls, vars){
  var t = y - top, frame = '<path d="M' + (x - 44) + ' ' + y + 'L' + (x - 30) + ' ' + t + 'L' + (x - 16) + ' ' + y + 'M' + (x + 16) + ' ' + y + 'L' + (x + 30) + ' ' + t + 'L' + (x + 44) + ' ' + y + '" fill="none" stroke="#2F7E98" stroke-width="4" stroke-linecap="round"/><path d="M' + (x - 34) + ' ' + t + 'H' + (x + 34) + '" stroke="#276B81" stroke-width="5" stroke-linecap="round"/>';
  return frame + (cls ? maG(cls, vars, inner) : inner);
}
// Steps going up to the right from x, n steps of size w x h; y is the floor.
function maStairs(x, y, n, w, h, c){
  var d = 'M' + x + ' ' + y;
  for (var i = 0; i < n; i++) d += 'V' + (y - (i + 1) * h) + 'H' + (x + (i + 1) * w);
  return '<path d="' + d + 'V' + y + 'Z" fill="' + (c || '#D8C3A3') + '"/><path d="' + d.replace(/^M[^V]+/, 'M' + x + ' ' + y) + '" fill="none" stroke="#C2A984" stroke-width="2"/>';
}

MS_ANIM['2m'] = {
  social: [
    // Rock and soothe: the crying face settles as you rock and sing.
    maRoom({ win: 168, floor: 122 }) + '<path d="M58 150V64Q58 48 74 48H166Q182 48 182 64V150Z" fill="#C7B293"/><path d="M50 150V100Q50 92 60 92H72V150ZM168 150V92H180Q190 92 190 100V150Z" fill="#B49D7C"/>' +
      maG('mv', { o: '120px 150px', '--f': 'rotate(-4deg)', '--t': 'rotate(4deg)', '--d': '2.4s' },
        maAt(95, 24, 1, maTorso(MA.green, MA.greenS) + maAdultHead({ style: 'long', look: [-1.2, 1.3], mouth: 'talk', mouthCls: 'tk' })) +
        '<path d="M80 98Q78 86 96 84H150Q168 86 162 104Q156 118 136 116H96Q80 114 80 98Z" fill="' + MA.yellow + '"/><path d="M100 88Q124 96 150 88M104 108Q126 114 150 106" fill="none" stroke="' + MA.yellowS + '" stroke-width="2"/>' +
        '<g transform="translate(74 71) rotate(-14 20 21) scale(.92)">' + maG('fa rm-hide', { '--d': '8s' }, maBabyHead({ eyes: 'cry', mouth: 'cry' })) + maG('fb rm-show', { '--d': '8s' }, maBabyHead({ eyes: 'shut', mouth: 'smile' })) + '</g>' +
        '<path d="M70 108Q88 126 130 120Q152 116 160 106" fill="none" stroke="' + MA.adA + '" stroke-width="9" stroke-linecap="round"/>' +
        maG('lp', { '--t': 'translateY(-3px)', '--d': '1.2s' }, maHand(146, 92, -18, 1.2, MA.adA, MA.adAS))) +
      maNote(188, 76, 0) + maNote(200, 90, -1.4, 12),
    // Face to face: you talk while changing, and the baby's eyes settle on yours.
    maRoom({ plant: 18, floor: 120 }) + '<rect x="30" y="104" width="150" height="46" rx="4" fill="#D7C2A2"/><rect x="34" y="96" width="142" height="12" rx="6" fill="' + MA.mat + '"/><path d="M40 102h130" stroke="' + MA.matS + '" stroke-width="1.5" stroke-dasharray="3 5"/>' +
      maBabyOnBack(50, 84, { wave: 1.6, mouth: 'o', mouthCls: 'tk1', tilt: -58 }) +
      '<g transform="translate(150 8) rotate(-16 25 100)">' + maTorso(MA.teal, MA.tealS) + maAdultHead({ skin: MA.adB, shade: MA.adBS, hair: MA.hairB, style: 'curly', look: [-1.8, 1.4], mouth: 'talk', mouthCls: 'tk' }) + '</g>' +
      '<path d="M150 74Q130 84 112 88" fill="none" stroke="' + MA.teal + '" stroke-width="9" stroke-linecap="round"/>' + maHand(106, 89, 172, 1.2, MA.adB, MA.adBS),
    // You walk up: the baby lights up, kicks and lifts their arms.
    maRoom({ win: 20, floor: 118 }) + '<ellipse cx="64" cy="134" rx="46" ry="9" fill="' + MA.mat + '"/>' +
      maBouncer(64, 66, { arms: 'lp', armD: '4.4s', head: maG('fa rm-hide', { '--d': '4.4s' }, maBabyHead({ eyes: 'open', look: [1, 0], mouth: 'o' })) + maG('fb rm-show', { '--d': '4.4s' }, maBabyHead({ eyes: 'happy', mouth: 'grin' })) }) +
      '<text class="fb rm-show"' + maVars({ '--d': '4.4s' }) + ' x="90" y="50" font-size="16" fill="' + MA.pink + '">&#9829;</text>' +
      maG('lp', { '--f': 'translateX(80px)', '--t': 'none', '--d': '4.4s' },
        maG('mv', { o: '172px 112px', '--f': 'rotate(12deg)', '--t': 'rotate(-12deg)', '--d': '.5s' }, '<path d="M172 112V146" stroke="' + MA.jeans + '" stroke-width="11" stroke-linecap="round"/><ellipse cx="168" cy="147" rx="7.5" ry="3.2" fill="#5B4636"/>') +
        maG('mv', { o: '184px 112px', '--f': 'rotate(-12deg)', '--t': 'rotate(12deg)', '--d': '.5s' }, '<path d="M184 112V146" stroke="#3D4A5E" stroke-width="11" stroke-linecap="round"/><ellipse cx="180" cy="147" rx="7.5" ry="3.2" fill="#4A382B"/>') +
        maAt(153, 20, .95, maTorso(MA.teal, MA.tealS) + maAdultHead({ look: [-1.6, .6], mouth: 'grin', eyes: 'smile' })) +
        '<path d="M157 76Q146 92 142 104" fill="none" stroke="' + MA.teal + '" stroke-width="9" stroke-linecap="round"/>' + maHand(140, 108, 120, 1.1, MA.adA, MA.adAS)),
    // Smile and wait: your smile comes first, the baby's answers it. The phone stays face down.
    maRoom({ floor: 124 }) + '<rect x="0" y="118" width="240" height="32" rx="0" fill="#D9C4A4"/><path d="M0 118H240" stroke="#C7AF8C" stroke-width="2"/>' +
      
      maAt(26, 18, 1.35, maTorso(MA.green, MA.greenS) + maG('fa rm-hide', { '--d': '4.4s' }, maAdultHead({ style: 'long', look: [1.4, .4], mouth: 'smile' })) + maG('fb rm-show', { '--d': '4.4s', '--dl': '.6s' }, maAdultHead({ style: 'long', eyes: 'smile', mouth: 'grin' }))) +
      '<rect x="104" y="128" width="32" height="8" rx="2.5" fill="#3D4148" transform="rotate(-5 120 132)"/><rect x="106" y="129" width="28" height="2" rx="1" fill="#5A6069" transform="rotate(-5 120 132)"/>' +
      maBouncer(164, 54, { head: maG('fa rm-hide', { '--d': '4.4s', '--dl': '-.9s' }, maBabyHead({ eyes: 'open', look: [-1.1, 0], mouth: 'smile' })) + maG('fb rm-show', { '--d': '4.4s', '--dl': '-.9s' }, maBabyHead({ eyes: 'happy', mouth: 'grin' })) }) +
      '<text class="fb rm-show"' + maVars({ '--d': '4.4s', '--dl': '-.9s' }) + ' x="190" y="36" font-size="16" fill="' + MA.pink + '">&#9829;</text>'
  ],
  language: [
    // Coo, pause, reply: the baby coos, you answer, and you both wait for the next turn.
    maRoom({ win: 92, floor: 120 }) + maBouncer(60, 60, { head: maBabyHead({ eyes: 'open', look: [1.2, -.3], mouth: 'o', mouthCls: 'tk1' }) }) +
      maAt(150, 30, 1.25, maTorso(MA.teal, MA.tealS) + maAdultHead({ skin: MA.adB, shade: MA.adBS, hair: MA.hairB, style: 'curly', look: [-1.6, .5], mouth: 'talk', mouthCls: 'tk2' })) +
      maBubble(72, 28, 'ooo', 't1', -1) + maBubble(168, 18, 'aah?', 't2', 1),
    // A rattle off to one side: the baby turns to find the sound.
    maRoom({ floor: 100 }) + '<rect x="24" y="64" width="160" height="82" rx="10" fill="' + MA.mat + '"/><path d="M34 74h140M34 136h140" stroke="' + MA.matS + '" stroke-width="2" stroke-dasharray="4 6"/>' +
      '<path d="M90 122q-14 4-18 16M120 122q14 4 18 16" fill="none" stroke="' + MA.onesie + '" stroke-width="8" stroke-linecap="round"/><circle cx="71" cy="140" r="4.5" fill="' + MA.baby + '"/><circle cx="139" cy="140" r="4.5" fill="' + MA.baby + '"/>' +
      '<rect x="84" y="96" width="42" height="40" rx="16" fill="' + MA.onesie + '"/><path d="M84 104q-10 4-14 14M126 104q10 4 14 14" fill="none" stroke="' + MA.onesie + '" stroke-width="7" stroke-linecap="round"/><circle cx="69" cy="120" r="3.8" fill="' + MA.baby + '"/><circle cx="141" cy="120" r="3.8" fill="' + MA.baby + '"/>' +
      maG('lp', { o: '105px 98px', '--t': 'rotate(16deg)', '--d': '3.4s' }, '<g transform="translate(83 58) scale(1.1)">' + maBabyHead({ eyes: 'open', look: [1.2, -.2], mouth: 'o' }) + '</g>') +
      '<path d="M226 150Q206 128 196 104" fill="none" stroke="' + MA.teal + '" stroke-width="12" stroke-linecap="round"/>' +
      maG('sh', { o: '192px 100px', '--t': 'rotate(14deg)', '--f': 'rotate(-12deg)', '--d': '3.4s' },
        '<path d="M192 100L174 74" stroke="' + MA.red + '" stroke-width="5" stroke-linecap="round"/><circle cx="168" cy="65" r="11" fill="' + MA.gold + '"/><circle cx="168" cy="65" r="11" fill="none" stroke="' + MA.goldS + '" stroke-width="2"/>' +
        '<circle cx="164" cy="62" r="2.2" fill="#fff" opacity=".8"/><circle cx="171" cy="68" r="1.8" fill="' + MA.red + '"/><circle cx="166" cy="70" r="1.6" fill="' + MA.teal + '"/><circle cx="173" cy="61" r="1.4" fill="' + MA.pink + '"/>' +
        maHand(194, 102, -125, 1.4, MA.adA, MA.adAS)) +
      maG('sh', { o: '160px 50px', '--t': 'scale(1.15)', '--f': 'scale(.9)', '--d': '3.4s' }, '<path d="M150 46q-6-8-2-16M142 50q-11-12-4-26" fill="none" stroke="' + MA.goldS + '" stroke-width="2.4" stroke-linecap="round"/>')
  ],
  cognitive: [
    // Move and talk: you walk across the room talking, and the baby's eyes and head follow.
    maRoom({ win: 160, floor: 112 }) +
      maG('mv', { '--f': 'translateX(-70px)', '--t': 'translateX(60px)', '--d': '5s' },
        maG('mv', { o: '110px 108px', '--f': 'rotate(14deg)', '--t': 'rotate(-14deg)', '--d': '.5s' }, '<path d="M110 108L110 146" stroke="' + MA.jeans + '" stroke-width="9" stroke-linecap="round"/><ellipse cx="106" cy="147" rx="7" ry="3.2" fill="#5B4636"/>') +
        maG('mv', { o: '120px 108px', '--f': 'rotate(-14deg)', '--t': 'rotate(14deg)', '--d': '.5s' }, '<path d="M120 108L120 146" stroke="#3D4A5E" stroke-width="9" stroke-linecap="round"/><ellipse cx="116" cy="147" rx="7" ry="3.2" fill="#4A382B"/>') +
        maAt(92, 16, .82, maTorso(MA.green, MA.greenS) + maAdultHead({ style: 'long', look: [0, 1.4], mouth: 'talk', mouthCls: 'tk' })) +
        '<path d="M97 66Q92 86 96 100M133 66Q138 86 134 100" fill="none" stroke="' + MA.green + '" stroke-width="7" stroke-linecap="round"/>' + maHand(97, 103, 95, .9, MA.adA, MA.adAS) + maHand(133, 103, 85, .9, MA.adA, MA.adAS)) +
      maBouncer(118, 90, { headCls: 'mv', headVars: { o: '118px 110px', '--f': 'rotate(-10deg)', '--t': 'rotate(10deg)', '--d': '5s' }, head: maBabyHead({ eyes: 'open', look: [0, -.9], mouth: 'smile' }) }),
    // Something bright at eye level during tummy time.
    maRoom({ win: 160, floor: 100 }) + '<path d="M10 120Q120 104 230 120V146H10Z" fill="' + MA.mat + '"/><path d="M24 134h196" stroke="' + MA.matS + '" stroke-width="2" stroke-dasharray="3 6"/>' +
      maBabyTummy(130, 122, { look: [-1.3, 0], mouth: 'o' }) +
      maG('mv', { o: '58px 126px', '--f': 'rotate(-5deg)', '--t': 'rotate(5deg)', '--d': '1.6s' },
        '<path d="M36 126L44 84H72L80 126Z" fill="#fff" stroke="#C9C1B4"/><path d="M58 84V126" stroke="#C9C1B4"/>' +
        '<circle cx="48" cy="104" r="8.5" fill="' + MA.ink + '"/><circle cx="48" cy="104" r="5.5" fill="#fff"/><circle cx="48" cy="104" r="2.6" fill="' + MA.ink + '"/>' +
        '<path d="M62 92h11M62 99h12M62 106h13M62 113h14M62 120h15" stroke="' + MA.ink + '" stroke-width="3.2"/><circle cx="48" cy="104" r="1" fill="' + MA.red + '"/>')
  ],
  movement: [
    // Tummy time with you lying close: the head lifts, rests, and lifts again.
    maRoom({ win: 24, floor: 96 }) + '<path d="M0 116Q120 102 240 116V146H0Z" fill="' + MA.mat + '"/>' +
      maBabyTummy(70, 124, { lift: 1 }) +
      '<path d="M176 126Q178 104 204 102H240V138Q240 140 238 140H182Q176 138 176 126Z" fill="' + MA.green + '"/><path d="M196 104Q206 112 222 108" fill="none" stroke="' + MA.greenS + '" stroke-width="1.6"/>' +
      maAt(150, 62, .85, maAdultHead({ style: 'long', look: [-1.8, .8], mouth: 'grin' })) +
      '<path d="M158 118Q168 108 186 112" fill="none" stroke="' + MA.green + '" stroke-width="9" stroke-linecap="round"/>' + maHand(160, 106, -150, 1.15, MA.adA, MA.adAS) + maHand(182, 104, -40, 1.15, MA.adA, MA.adAS),
    // Gentle exercise: legs kick and arms wave under a play gym while you sing.
    maRoom({ win: 168, floor: 104 }) + '<path d="M0 126Q120 112 240 126V150H0Z" fill="' + MA.mat + '"/>' +
      '<path d="M44 132Q60 44 120 40Q180 44 196 132" fill="none" stroke="#D9A77C" stroke-width="5"/>' +
      [[90, 52, '#E2A60B', 0], [120, 44, '#2F7E98', -.6], [150, 52, '#B4467A', -1.2]].map(function(t){
        return maG('mv', { o: t[0] + 'px ' + (t[1] - 10) + 'px', '--f': 'rotate(-10deg)', '--t': 'rotate(10deg)', '--d': '1.8s', '--dl': t[3] + 's' }, '<path d="M' + t[0] + ' ' + (t[1] - 10) + 'V' + (t[1] + 10) + '" stroke="#B9A88F" stroke-width="1.4"/><circle cx="' + t[0] + '" cy="' + (t[1] + 15) + '" r="6" fill="' + t[2] + '"/>');
      }).join('') +
      maBabyOnBack(84, 112, { kick: 1, wave: 1.1, eyes: 'happy', mouth: 'smile' }) + maNote(178, 70, 0) + maNote(192, 84, -1.4, 12),
    // Hands find the mouth: a close-up as the fist comes up for a suck.
    maRoom({ floor: 160 }) + '<path d="M0 118Q120 98 240 118V138Q240 150 228 150H12Q0 150 0 138Z" fill="' + MA.yellow + '"/><path d="M20 128Q120 112 220 128" fill="none" stroke="' + MA.yellowS + '" stroke-width="2"/>' +
      '<path d="M66 150Q70 104 120 100Q170 104 174 150Z" fill="' + MA.onesie + '"/><path d="M106 102Q120 112 134 102" fill="none" stroke="' + MA.onesieS + '" stroke-width="2.5"/>' +
      '<g transform="translate(86 32) scale(1.7)">' + maBabyHead({ eyes: 'shut', mouth: 'o' }) + '</g>' +
      '<path d="M148 112Q166 118 170 136" fill="none" stroke="' + MA.onesie + '" stroke-width="12" stroke-linecap="round"/>' +
      maG('fa rm-hide', { '--d': '3s' }, '<g transform="translate(171 140)"><circle r="8" fill="' + MA.baby + '"/><path d="M-5-3q3-3 7 0M-6 1q4-2.6 8 0M-5 5q3-2 6 0" fill="none" stroke="' + MA.babyS + '" stroke-width="1.2" stroke-linecap="round"/></g>') +
      maG('fb rm-show', { '--d': '3s' }, '<g transform="translate(172 140)"><circle r="7.5" fill="' + MA.baby + '"/>' + [[-40, 11], [-15, 12.5], [10, 12.5], [35, 11], [100, 9]].map(function(f){ var a = f[0] * Math.PI / 180, x = Math.sin(a) * f[1], y = -Math.cos(a) * f[1]; return '<path d="M0 0L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="' + MA.baby + '" stroke-width="3.6" stroke-linecap="round"/>'; }).join('') + '</g>') +
      maG('lp', { o: '78px 138px', '--t': 'translate(40px,-50px) rotate(-18deg)', '--d': '4.4s' }, '<path d="M66 200Q70 160 77 142" fill="none" stroke="' + MA.onesie + '" stroke-width="16" stroke-linecap="round"/><path d="M71 146q6 3 12 1" fill="none" stroke="' + MA.onesieS + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<g transform="translate(78 136)"><circle r="8.5" fill="' + MA.baby + '"/><path d="M-5-3q3-3 7 0M-6 1q4-2.6 8 0M-5 5q3-2 6 0" fill="none" stroke="' + MA.babyS + '" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="6" cy="-4" rx="3" ry="2.2" fill="' + MA.baby + '" stroke="' + MA.babyS + '" stroke-width=".8"/></g>')
  ]
};

MS_ANIM['4m'] = {
  social: [
    // Answer right away: the baby coos from the bouncer, and you turn from the sink to smile and answer.
    maRoom({ win: 150, floor: 118 }) + '<ellipse cx="62" cy="134" rx="40" ry="8" fill="' + MA.mat + '"/>' +
      maBouncer(62, 66, { mouth: 'o', mouthCls: 'tk1', look: [1.4, -.4] }) + maBubble(86, 34, 'ah-goo!', 't1', -1) +
      maAdult(178, 146, { s: .66, shirt: MA.teal, shirtS: MA.tealS, armL: -12, armR: 14,
        head: maG('fa rm-hide', { '--d': '4.4s' }, maAdultHead({ look: [1.6, .8] })) + maG('fb rm-show', { '--d': '4.4s' }, maAdultHead({ look: [-1.8, .6], eyes: 'smile', mouth: 'grin', mouthCls: 'tk2' })) }) +
      '<rect x="134" y="104" width="106" height="46" fill="#D9C4A4"/><rect x="130" y="98" width="110" height="8" rx="2" fill="#BFA886"/><path d="M150 98V90q0-5 6-5h8" fill="none" stroke="#9AA3AD" stroke-width="3"/><rect x="190" y="88" width="30" height="10" rx="2" fill="#E8E0D2"/>' +
      maBubble(150, 40, 'Hi, you!', 't2', -1),
    // Peek-a-boo: hands over your eyes, then open with a grin, and the baby chuckles.
    maRoom({ plant: 206, floor: 120 }) + '<ellipse cx="60" cy="136" rx="40" ry="8" fill="' + MA.mat + '"/>' +
      maBouncer(60, 68, { head: maG('fa rm-hide', { '--d': '4.4s' }, maBabyHead({ look: [1.2, 0], mouth: 'o' })) + maG('fb rm-show', { '--d': '4.4s' }, maBabyHead({ eyes: 'happy', mouth: 'grin' })) }) +
      maAdult(158, 150, { sit: 1, s: .66, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, mitt: 1.9,
        face: { eyes: 'smile', mouth: 'grin' }, armL: 200, armR: 200, aL: { c: 'lp', f: 200, t: 136, d: '4.4s' }, aR: { c: 'lp', f: 200, t: 136, d: '4.4s' } }) +
      maBubble(150, 22, 'Boo!', 't2', -1) + '<text class="t2" x="92" y="58" font-size="12" font-weight="700" fill="' + MA.pink + '" font-family="system-ui,sans-serif">hee!</text>',
    // Notice what they like: you hold the baby up to the window, where the birds make them light up.
    maRoom({ win: 152, floor: 124 }) + '<g transform="translate(152 16)"><path d="M10 14q4-4 8 0q4-4 8 0" fill="none" stroke="#4E5B6A" stroke-width="1.6"/><path d="M30 26q3-3 6 0q3-3 6 0" fill="none" stroke="#4E5B6A" stroke-width="1.6"/></g>' +
      maG('mv', { o: '86px 150px', '--f': 'rotate(-2.5deg)', '--t': 'rotate(2.5deg)', '--d': '2.6s' },
        maAdult(86, 150, { s: .7, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [1.6, -.6], mouth: 'talk', mouthCls: 'tk' }, armL: -48, armR: 20 }) +
        maSitter(114, 120, { s: .68, armL: -10, armR: 30, head: maG('fa rm-hide', { '--d': '5s' }, maBabyHead({ look: [1.6, -1] })) + maG('fb rm-show', { '--d': '5s' }, maBabyHead({ eyes: 'happy', mouth: 'grin' })) }) +
        '<path d="M64 106Q84 126 124 116" fill="none" stroke="' + MA.green + '" stroke-width="8" stroke-linecap="round"/>' + maHand(124, 114, -30, 1.1, MA.adA, MA.adAS)) +
      maHeart(140, 60, 'fl', { '--dl': '.4s' }) + maHeart(150, 74, 'fl', { '--dl': '1.6s' }, 12)
  ],
  language: [
    // Talk, read and sing: a book on the couch, your voice and a song every day.
    maRoom({ win: 22, floor: 122 }) + maCouch(130, 140, 150) +
      maAdult(142, 148, { sit: 1, s: .62, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1, 1.6], mouth: 'talk', mouthCls: 'tk' }, armL: -30, armR: -26 }) +
      maSitter(118, 126, { s: .62, armL: -20, armR: -34 }) +
      maBook(128, 120, 38, 'duck', MA.red) + maNote(78, 66, 0) + maNote(92, 50, 1.4, 12),
    // Copy their sound: "ooh" from the baby, "ooh!" back from you, and around again.
    maRoom({ plant: 14, floor: 120 }) + '<ellipse cx="78" cy="136" rx="40" ry="8" fill="' + MA.mat + '"/>' +
      maBouncer(78, 68, { mouth: 'o', mouthCls: 'tk1', look: [1.3, -.3] }) +
      maAdult(178, 152, { sit: 1, s: .64, skin: 'B', hair: MA.hairB, shirt: MA.pink, shirtS: '#963A65', face: { look: [-1.8, .8], mouth: 'o', mouthCls: 'tk2' }, armL: 26, armR: 18 }) +
      maBubble(104, 34, 'ooh', 't1', -1) + maBubble(170, 30, 'ooh!', 't2', -1),
    // Call their name from one side, then the other, and the baby turns to find you.
    maRoom({ floor: 122 }) + '<ellipse cx="120" cy="138" rx="44" ry="8" fill="' + MA.mat + '"/>' +
      maBouncer(120, 70, { head: maG('fa rm-hide', { '--d': '5s' }, maBabyHead({ look: [-1.6, 0] })) + maG('fb rm-show', { '--d': '5s' }, maBabyHead({ look: [1.6, 0], mouth: 'grin' })) }) +
      maG('fa rm-hide', { '--d': '5s' }, maAt(8, 40, .8, maTorso(MA.green, MA.greenS) + maAdultHead({ style: 'long', look: [1.8, .6], mouth: 'talk' })) + maBubble(54, 30, 'Sam!', '', -1)) +
      maG('fb rm-show', { '--d': '5s' }, maAt(192, 40, .8, maTorso(MA.teal, MA.tealS) + maAdultHead({ style: 'long', look: [-1.8, .6], mouth: 'talk' })) + maBubble(186, 30, 'Sam!', '', 1))
  ],
  cognitive: [
    // Hunger signs: hands to mouth and a turn of the head, then the bottle comes.
    maRoom({ win: 150, floor: 120 }) + '<ellipse cx="92" cy="136" rx="40" ry="8" fill="' + MA.mat + '"/>' +
      maBouncer(92, 68, { arms: 'lp', armD: '5s', armLt: 'rotate(-150deg)', armRt: 'none', head: maG('fa rm-hide', { '--d': '5s' }, maBabyHead({ look: [1, -.2], mouth: 'o' })) + maG('fb rm-show', { '--d': '5s' }, maBabyHead({ eyes: 'shut', mouth: 'smile' })) }) +
      maG('fb rm-show', { '--d': '5s' }, '<g transform="translate(112 74) rotate(-60)"><rect x="-5" y="-26" width="10" height="24" rx="4" fill="#F4F1EA" stroke="#CFC6B6"/><path d="M-5-14h10" stroke="#E8DFC9" stroke-width="7"/><path d="M-4-2h8l-2 6h-4z" fill="#B9DCEB"/></g>' +
        '<path d="M214 90Q170 92 134 92" fill="none" stroke="' + MA.teal + '" stroke-width="9" stroke-linecap="round"/>' + maHand(130, 92, 180, 1.2, MA.adA, MA.adAS)) +
      '<g transform="translate(176 40)"><rect x="-18" y="-14" width="36" height="22" rx="6" fill="#fff" stroke="#CDBFA8"/><circle cx="-8" cy="-3" r="4" fill="' + MA.baby + '"/><path d="M0 0h10M0-6h10" stroke="#B9A88F" stroke-width="2" stroke-linecap="round"/></g>',
    // Floor time on a play mat: the baby finds their own hand and stares at it.
    maRoom({ plant: 204, floor: 106 }) + '<rect x="26" y="110" width="180" height="30" rx="10" fill="' + MA.mat + '"/><path d="M34 125h164" stroke="' + MA.matS + '" stroke-width="2" stroke-dasharray="4 6"/>' +
      '<path d="M48 124Q116 10 184 124" fill="none" stroke="#C8A9D9" stroke-width="5" stroke-linecap="round"/>' +
      maG('mv', { o: '96px 46px', '--f': 'rotate(-10deg)', '--t': 'rotate(10deg)', '--d': '1.8s' }, '<path d="M96 46V64" stroke="#B9A6C9" stroke-width="1.5"/><path d="M96 64l6 5-6 5-6-5z" fill="' + MA.gold + '"/>') +
      maG('mv', { o: '136px 46px', '--f': 'rotate(8deg)', '--t': 'rotate(-8deg)', '--d': '2.2s' }, '<path d="M136 46V60" stroke="#B9A6C9" stroke-width="1.5"/><circle cx="136" cy="65" r="5.5" fill="' + MA.red + '"/>') +
      maBabyOnBack(84, 112, { wave: 2.2, kick: 1, eyes: 'open' })
  ],
  movement: [
    // Feet on your lap: hold under the arms and let them bounce.
    maRoom({ win: 160, floor: 122 }) + maCouch(110, 148, 150, '#7FA4B8') +
      maAdult(110, 150, { sit: 1, s: .66, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [0, -1.4], eyes: 'smile', mouth: 'grin' }, armL: -38, armR: -38, aL: { f: -38, t: -30, d: '.6s' }, aR: { f: -38, t: -30, d: '.6s' } }) +
      maG('mv', { '--t': 'translateY(-6px)', '--d': '.6s' }, maKid(110, 140, { s: .56, shirt: MA.onesie, shirtS: MA.onesieS, pants: MA.onesie, shoe: MA.babyS, armL: 60, armR: 60, mouth: 'grin', eyes: 'happy' })),
    // Light toys to hold: a rattle in a small hand, shaken and heard.
    maRoom({ plant: 16, floor: 108 }) + '<rect x="40" y="114" width="170" height="26" rx="10" fill="' + MA.mat + '"/>' +
      maBabyOnBack(98, 116, { kick: 1, eyes: 'open', mouth: 'o' }) +
      maG('sh', { o: '130px 95px', '--f': 'rotate(-18deg)', '--t': 'rotate(18deg)', '--d': '1.2s' }, '<path d="M130 95L136 77" stroke="#E2A60B" stroke-width="3.5" stroke-linecap="round"/><circle cx="138" cy="72" r="7" fill="' + MA.red + '"/><circle cx="136" cy="70" r="2" fill="#fff" opacity=".6"/>') +
      '<path class="fb rm-show" d="M150 64q4 4 0 8M156 60q6 8 0 16" fill="none" stroke="' + MA.gold + '" stroke-width="1.6" stroke-linecap="round" style="--d:1.2s"/>' +
      '<g transform="translate(176 128)"><rect x="-14" y="-10" width="28" height="18" rx="3" fill="#E79A8C"/><path d="M0-10V8" stroke="#C77F73" stroke-width="2"/>' + maPic('star', -7, -1, .6) + maPic('dots', 7, -1, .6) + '</g>',
    // Toys on a blanket: reach and kick at what's near.
    maRoom({ win: 160, floor: 104 }) + '<path d="M18 118L222 112L230 140L10 146Z" fill="#E9C9DB"/><path d="M30 122L214 117M26 134L222 128" stroke="#D9B0C8" stroke-width="2" stroke-dasharray="6 5"/>' +
      maBabyOnBack(70, 122, { kick: 1, wave: 1.4, eyes: 'open', mouth: 'grin' }) +
      maG('sh', { '--f': 'translateX(-3px)', '--t': 'translateX(3px)', '--d': '1.5s', '--dl': '.4s' }, maBall(150, 112, 9, MA.teal)) +
      maTeddy(110, 112, .6, '#C9A27C'),
    // Mouthing safe toys: the teether goes in; sharp, hot and tiny things stay up high.
    maRoom({ floor: 112 }) + '<rect x="128" y="34" width="100" height="5" rx="2" fill="#B99A73"/>' +
      '<path d="M140 34v-12h12v12z" fill="#F1E9DC" stroke="#CDBFA8"/><path d="M144 20q-2-4 1-7M149 20q-2-4 1-7" fill="none" stroke="#B9A88F" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M166 33l14-10M166 23l14 10" stroke="#8E9AA6" stroke-width="2.4" stroke-linecap="round"/><circle cx="165" cy="23" r="2.6" fill="none" stroke="#D95D4A" stroke-width="1.6"/><circle cx="165" cy="33" r="2.6" fill="none" stroke="#D95D4A" stroke-width="1.6"/>' +
      '<circle cx="196" cy="31" r="2.4" fill="#E2A60B"/><circle cx="202" cy="31" r="2.4" fill="#2F7E98"/><circle cx="208" cy="31" r="2.4" fill="#B4467A"/><circle cx="214" cy="31" r="2.4" fill="#46765A"/>' +
      '<rect x="20" y="118" width="190" height="24" rx="10" fill="' + MA.mat + '"/>' + maBabyTummy(70, 116, { look: [-.6, .2] }) +
      maG('lp', { '--f': 'translate(-14px,10px)', '--t': 'none', '--d': '3s' }, '<circle cx="42" cy="108" r="7" fill="none" stroke="#7FB7D0" stroke-width="4"/><circle cx="46" cy="104" r="1.6" fill="#F3DC9E"/>'),
    // Floor play together: you roll a ball to the baby on their tummy. The stroller waits.
    maRoom({ win: 160, floor: 112 }) + '<g opacity=".7"><path d="M186 104Q186 74 214 70V100" fill="#9AA3AD"/><path d="M186 102H224" stroke="#7D8792" stroke-width="3"/><path d="M188 98l-8-34" stroke="#7D8792" stroke-width="2.4"/><circle cx="192" cy="110" r="5" fill="none" stroke="#5C6570" stroke-width="2.4"/><circle cx="220" cy="110" r="5" fill="none" stroke="#5C6570" stroke-width="2.4"/></g>' +
      '<rect x="10" y="120" width="170" height="22" rx="10" fill="' + MA.mat + '"/>' +
      maAdult(44, 146, { sit: 1, s: .6, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.red, shirtS: '#B84C3C', face: { look: [1.8, .8], mouth: 'grin' }, armL: 14, armR: 52 }) +
      maBabyTummy(130, 126, { lift: 1, look: [-1, -.4] }) +
      maG('mv', { '--f': 'translateX(-26px)', '--t': 'none', '--d': '2.4s' }, maBall(86, 128, 8, MA.gold))
  ]
};

MS_ANIM['6m'] = {
  social: [
    // Point and name: "There's Grandma!" as she waves from the door.
    maRoom({ floor: 122 }) + maDoor(178, 122) +
      maHold(72, 150, { adult: { style: 'long', armR: 118, face: { look: [1.8, -.4], mouth: 'talk', mouthCls: 'tk1' } }, baby: { look: [1.6, -.6], mouth: 'grin' } }) +
      maAdult(200, 148, { s: .62, skin: 'C', hair: '#CFC9C2', style: 'curly', shirt: MA.pink, shirtS: '#963A65', face: { eyes: 'smile', mouth: 'grin' }, armR: 150, aR: { f: 138, t: 166, d: '.5s' } }) +
      maBubble(84, 30, 'There\'s Grandma!', 't1', 1),
    // A baby-safe mirror: they pat the baby in the glass, and you say who it is.
    maRoom({ win: 20, floor: 120 }) + '<rect x="90" y="122" width="130" height="20" rx="8" fill="' + MA.mat + '"/>' +
      maMirror(176, 120, 52, 74, '<g transform="translate(158 66) scale(.92)">' + maBabyHead({ look: [-1.4, 0], mouth: 'grin' }) + '</g><path d="M162 120q-4-18 14-22q18 4 14 22z" fill="' + MA.onesie + '" opacity=".9"/>') +
      '<path d="M162 120l-8 10M190 120l8 10" stroke="#C38B08" stroke-width="4" stroke-linecap="round"/>' +
      maSitter(122, 132, { s: .74, look: [1.6, 0], mouth: 'grin', armR: 70, aR: { c: 'lp', f: 40, t: 84, d: '1.6s' } }) +
      maAdult(50, 150, { sit: 1, s: .6, shirt: MA.teal, shirtS: MA.tealS, face: { look: [1.8, .6], mouth: 'talk', mouthCls: 'tk1' }, armL: 14, armR: 30 }) +
      maBubble(56, 30, 'That\'s you!', 't1', 1),
    // Read their mood: when they're happy, keep playing; when they fuss, stop and cuddle.
    maRoom({ plant: 206, floor: 120 }) + '<rect x="16" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maG('fa rm-hide', { '--d': '7s' }, maSitter(76, 134, { s: .74, eyes: 'happy', mouth: 'grin', armL: 120, armR: 120, aL: { f: 100, t: 130, d: '.5s' }, aR: { f: 100, t: 130, d: '.5s' } }) +
        maAdult(156, 150, { sit: 1, s: .62, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, face: { eyes: 'smile', mouth: 'grin' }, armL: 60, aL: { c: 'sh', f: 50, t: 70, d: '1.2s' },
          propL: '<path d="M0 0V-12" stroke="' + MA.gold + '" stroke-width="3"/><circle cy="-16" r="5.5" fill="' + MA.red + '"/>' }) + maNote(100, 60, 0)) +
      maG('fb rm-show', { '--d': '7s' }, maAdult(116, 150, { sit: 1, s: .66, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-.6, 1.6], mouth: 'smile' }, armL: -44, armR: -44 }) +
        maSitter(118, 142, { s: .66, eyes: 'cry', mouth: 'cry', armL: 40, armR: 40 }) +
        '<path d="M96 116Q118 132 140 116" fill="none" stroke="' + MA.yellow + '" stroke-width="8" stroke-linecap="round"/>' + maHeart(150, 60, 'fl', { '--d': '2.4s' }))
  ],
  language: [
    // Back and forth from the high chair: "da!" and "da!" again.
    maKitchen() + maChair(70, 146, { baby: { look: [1.6, -.4], mouth: 'o', mouthCls: 'tk1', armL: 30, armR: 40 } }) +
      maAdult(178, 152, { sit: 1, s: .64, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .4], mouth: 'o', mouthCls: 'tk2' }, armL: 20, armR: 16 }) +
      maBubble(96, 30, 'da!', 't1', -1) + maBubble(172, 26, 'da da!', 't2', -1),
    // Clap and make funny noises, and see what they try back.
    maRoom({ win: 160, floor: 120 }) + '<rect x="16" y="124" width="210" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(74, 134, { s: .76, eyes: 'happy', mouth: 'grin', armL: -20, armR: -20, aL: { f: 0, t: -40, d: '.5s', dl: '.2s' }, aR: { f: 0, t: -40, d: '.5s', dl: '.2s' } }) +
      maAdult(166, 150, { sit: 1, s: .64, skin: 'B', hair: MA.hairB, shirt: MA.red, shirtS: '#B84C3C', face: { look: [-1.8, .4], mouth: 'o' }, armL: -30, armR: -30, aL: { f: -12, t: -32, d: '.5s' }, aR: { f: -12, t: -32, d: '.5s' } }) +
      '<text class="fl" x="150" y="62" font-size="12" font-weight="700" fill="' + MA.pink + '" font-family="system-ui,sans-serif">clap!</text>' + maSparkle(104, 82, 'fl', { '--dl': '.8s' }),
    // Pictures and talk: you name the duck, and they babble back.
    maRoom({ plant: 16, floor: 120 }) + '<rect x="30" y="124" width="190" height="18" rx="8" fill="#E9C9DB"/>' +
      maAdult(130, 152, { sit: 1, s: .7, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-.4, 1.8], mouth: 'talk', mouthCls: 'tk1' }, armL: -26, armR: -40 }) +
      maSitter(126, 140, { s: .66, look: [0, 1.4], mouth: 'o', mouthCls: 'tk2', armL: -20, armR: -30 }) + maBook(126, 138, 46, 'duck', MA.red) +
      maBubble(70, 34, 'A duck!', 't1', 1) + maBubble(182, 60, 'ba!', 't2', -1)
  ],
  cognitive: [
    // Safe things to mouth; small things stay out of reach.
    maRoom({ win: 160, floor: 120 }) + '<rect x="20" y="124" width="170" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(92, 136, { s: .78, front: 1, look: [0, -.4], mouth: 'o', armR: 30, aR: { c: 'lp', f: 30, t: 212, d: '3.5s' }, propR: maBlock(0, 6, 12, MA.teal) }) +
      maBin(46, 136, 34, 20, '#E9C9DB') + '<circle cx="38" cy="114" r="6" fill="' + MA.gold + '"/><rect x="46" y="106" width="12" height="12" rx="2" fill="' + MA.red + '"/>' +
      maNo(176, 70, 20, '<circle cx="168" cy="72" r="2.4" fill="#C38B08"/><circle cx="176" cy="66" r="2.6" fill="#8E9AA6"/><circle cx="184" cy="73" r="2.2" fill="' + MA.pink + '"/><rect x="172" y="74" width="5" height="5" rx="1" fill="' + MA.teal + '"/>'),
    // They drop the toy, you hand it back, and the game starts again.
    maKitchen() +
      maChair(80, 142, { baby: { look: [1.2, 1.6], mouth: 'o', armR: 50 } }) +
      maG('lp', { '--t': 'translateY(52px)', '--d': '5s' }, maBall(108, 76, 6.5, MA.red)) +
      maG('fb rm-show', { '--d': '5s' }, '<path d="M240 134Q180 128 132 132" fill="none" stroke="' + MA.green + '" stroke-width="9" stroke-linecap="round"/>' + maHand(124, 132, 180, 1.2, MA.adA, MA.adAS)) +
      maG('fb rm-show', { '--d': '5s' }, '<g transform="translate(62 42) scale(.62)">' + maBabyHead({ eyes: 'happy', mouth: 'grin' }) + '</g>'),
    // Full signs: mouth closed, head turned away. The spoon goes back to the bowl.
    maKitchen() + maChair(80, 146, { baby: { head: maG('fa rm-hide', { '--d': '5s' }, maBabyHead({ look: [1.6, 0], mouth: 'o' })) + maG('fb rm-show', { '--d': '5s' }, '<g transform="rotate(-14 20 30)">' + maBabyHead({ look: [-1.8, -.4], mouth: 'smile' }) + '</g>'), armL: 20, armR: 60 } }) +
      maBowl(176, 92, '#F1E5F1', '#E8C37A') +
      maG('lp', { '--t': 'translate(56px,6px)', '--d': '5s', '--dl': '1.4s' }, '<g transform="translate(114 74) rotate(-80)">' + maSpoon(14) + '<ellipse cy="-17" rx="2.4" ry="2.6" fill="#E8C37A"/></g>' +
        '<path d="M240 90Q180 84 140 76" fill="none" stroke="' + MA.teal + '" stroke-width="8" stroke-linecap="round"/>' + maHand(134, 75, 190, 1.1, MA.adA, MA.adAS))
  ],
  movement: [
    // A toy just out of reach: they roll from back to tummy to get it.
    maRoom({ win: 160, floor: 108 }) + '<rect x="10" y="114" width="200" height="26" rx="10" fill="' + MA.mat + '"/>' + maBall(28, 116, 8, MA.teal) +
      maG('fa rm-hide', { '--d': '5s' }, maBabyOnBack(66, 120, { kick: 1, wave: 1, look: 'open' })) +
      maG('fb rm-show', { '--d': '5s' }, maBabyTummy(76, 122, { look: [-1.4, .2], mouth: 'grin' })),
    // Every day on the mat: pushing up to see the rings.
    maRoom({ plant: 206, floor: 108 }) + '<rect x="10" y="114" width="190" height="26" rx="10" fill="' + MA.mat + '"/><path d="M18 127h176" stroke="' + MA.matS + '" stroke-width="2" stroke-dasharray="4 6"/>' +
      '<g transform="translate(40 120)"><rect x="-2" y="-30" width="4" height="30" fill="#C9A27C"/><ellipse cy="-2" rx="13" ry="4" fill="' + MA.red + '"/><ellipse cy="-8" rx="11" ry="4" fill="' + MA.gold + '"/><ellipse cy="-14" rx="9" ry="4" fill="' + MA.green + '"/><ellipse cy="-20" rx="7" ry="3.6" fill="' + MA.teal + '"/></g>' +
      maBabyTummy(110, 122, { lift: 1, look: [-1.4, -.6], mouth: 'grin' }),
    // Sitting with help: your hands steady them while they look at the toys.
    maRoom({ win: 20, floor: 118 }) + '<rect x="40" y="126" width="170" height="16" rx="8" fill="' + MA.mat + '"/>' +
      maAdult(128, 150, { sit: 1, s: .72, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.green, shirtS: MA.greenS, face: { look: [0, 1.8], eyes: 'smile', mouth: 'smile' }, armL: -12, armR: -12 }) +
      maG('mv', { o: '128px 140px', '--f': 'rotate(-5deg)', '--t': 'rotate(5deg)', '--d': '1.6s' }, maSitter(128, 140, { s: .72, look: [0, 1.4], mouth: 'o', armL: 40, armR: 40 })) +
      maHand(108, 126, -60, 1.2, MA.adB, MA.adBS) + maHand(148, 126, 240, 1.2, MA.adB, MA.adBS) +
      maBlock(70, 140, 12, MA.gold, 'A') + maBlock(186, 140, 12, MA.teal, 'B') + maTeddy(206, 140, .5)
  ]
};

MS_ANIM['9m'] = {
  social: [
    // Someone new: the baby tucks in close, then peeks at the waving neighbor.
    maPark({ tree: 30, sun: 210 }) +
      maHold(82, 148, { adult: { skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.teal, shirtS: MA.tealS, armR: 12, face: { look: [1.8, .2], eyes: 'smile', mouth: 'smile' } },
        baby: { k: 'b', hs: 'short', head: maG('fa rm-hide', { '--d': '5s' }, maKidHead({ k: 'b', look: [-1.8, .6], mouth: 'smile' })) + maG('fb rm-show', { '--d': '5s' }, maKidHead({ k: 'b', look: [1.8, -.2], mouth: 'o' })) } }) +
      maAdult(196, 146, { s: .64, skin: 'C', hair: '#B9875A', style: 'long', shirt: MA.gold, shirtS: MA.goldS, face: { mouth: 'grin' }, armR: 150, aR: { f: 140, t: 165, d: '.6s' } }),
    // Name the feeling: "You're sad." Then stay close until it passes.
    maRoom({ plant: 16, floor: 120 }) + '<rect x="40" y="124" width="180" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(96, 136, { s: .76, k: 'c', head: maG('fa rm-hide', { '--d': '6s' }, maKidHead({ k: 'c', eyes: 'cry', mouth: 'cry' })) + maG('fb rm-show', { '--d': '6s' }, maKidHead({ k: 'c', eyes: 'open', look: [1.4, -.6], mouth: 'smile' })), armL: 30, armR: 40 }) +
      maAdult(150, 150, { sit: 1, s: .66, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk1' }, armL: 64, armR: 14 }) +
      maBubble(150, 28, 'You\'re sad.', 't1', -1) + maBubble(150, 28, 'I\'m here.', 't2', -1),
    // Their name, then a cheer when they turn to you.
    maRoom({ win: 20, floor: 118 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' + maBlock(46, 136, 14, MA.teal) + maBlock(62, 136, 14, MA.gold) +
      maSitter(96, 136, { s: .76, hs: 'pig', k: 'a', head: maG('fa rm-hide', { '--d': '4.4s' }, maKidHead({ hs: 'pig', look: [-1.8, .6], mouth: 'smile' })) + maG('fb rm-show', { '--d': '4.4s' }, maKidHead({ hs: 'pig', look: [1.8, -.2], eyes: 'open', mouth: 'grin' })), armL: 30, armR: 30 }) +
      maAdult(178, 150, { sit: 1, s: .64, skin: 'B', hair: MA.hairB, shirt: MA.pink, shirtS: '#963A65', face: { look: [-1.8, .4], mouth: 'talk', mouthCls: 'tk' }, armL: 200, armR: 200, aL: { c: 'lp', f: 30, t: 150, d: '4.4s', dl: '2.2s' }, aR: { c: 'lp', f: 30, t: 150, d: '4.4s', dl: '2.2s' } }) +
      maBubble(170, 26, 'Ari!', 't1', -1) + maBubble(170, 26, 'Yay!', 't2', -1) + maSparkle(130, 70, 'fl', { '--dl': '2.6s' }),
    // A real goodbye at the door, and a hello when you're back.
    maRoom({ floor: 122 }) + maDoor(16, 122) +
      maG('fa rm-hide', { '--d': '7s' }, maAdult(70, 148, { s: .66, shirt: '#8C6C9E', shirtS: '#76598A', style: 'long', face: { eyes: 'smile', mouth: 'talk', mouthCls: 'tk' }, armL: 14, armR: 150, aR: { f: 140, t: 166, d: '.6s' },
        propL: '<rect x="-8" y="0" width="16" height="13" rx="3" fill="#7A5A3E"/><path d="M-4 0q4-6 8 0" fill="none" stroke="#7A5A3E" stroke-width="2"/>' }) + maBubble(96, 28, 'Bye! Back soon!', '', 1)) +
      maG('fb rm-show', { '--d': '7s' }, maAdult(92, 148, { s: .66, shirt: '#8C6C9E', shirtS: '#76598A', style: 'long', face: { eyes: 'smile', mouth: 'grin' }, armL: 120, armR: 120 }) + maBubble(96, 28, 'I\'m back!', '', 1)) +
      maHold(168, 150, { adult: { s: .68, skin: 'C', hair: '#CFC9C2', shirt: '#7F8FA6', shirtS: '#6A7A91', face: { eyes: 'smile', mouth: 'smile' } }, baby: { look: [-1.8, -.4], mouth: 'grin', armL: 150, aL: { f: 140, t: 168, d: '.6s' } } }),
    // Cloth on the head, and off it comes with a grin.
    maRoom({ plant: 206, floor: 120 }) + '<rect x="30" y="124" width="170" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maG('fa rm-hide', { '--d': '5s' }, maSitter(124, 136, { s: .78, k: 'b', mouth: 'o', armL: 150, armR: 150 }) + '<path d="M104 82Q124 52 144 82L150 104Q124 98 98 104Z" fill="#E79A8C"/><path d="M104 82Q124 52 144 82" fill="none" stroke="#C77F73" stroke-width="2"/>') +
      maG('fb rm-show', { '--d': '5s' }, maSitter(124, 136, { s: .78, k: 'b', eyes: 'happy', mouth: 'grin', armL: 30, armR: 120, propR: '<path d="M-2 0Q8 -4 14 10L10 26Q2 16 -6 18Z" fill="#E79A8C"/>' })) +
      maAdult(46, 150, { sit: 1, s: .6, shirt: MA.teal, shirtS: MA.tealS, face: { look: [1.8, .2], mouth: 'talk', mouthCls: 'tk' }, armL: 14, armR: 30 }) +
      maBubble(56, 28, 'Where\'s baby?', 't1', 1) + maBubble(56, 28, 'There!', 't2', 1)
  ],
  language: [
    // "Bababa" becomes "book": you turn their sound into the word.
    maRoom({ win: 160, floor: 120 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="#E9C9DB"/>' +
      maSitter(74, 136, { s: .78, k: 'c', hs: 'curly', look: [1.8, -.2], mouth: 'o', mouthCls: 'tk1', armL: 20, armR: 40 }) +
      maAdult(164, 150, { sit: 1, s: .64, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .4], mouth: 'talk', mouthCls: 'tk2' }, armL: 70, armR: 14,
        propL: '<rect x="-12" y="-6" width="24" height="18" rx="2" fill="' + MA.teal + '"/>' + maPic('bear', 0, 3, .8) }) +
      maBubble(84, 34, 'ba-ba-ba!', 't1', -1) + maBubble(170, 26, 'Book!', 't2', -1),
    // Wave bye-bye together at the door.
    maRoom({ floor: 122 }) + maDoor(176, 122) +
      maAdult(160, 148, { s: .66, skin: 'B', hair: MA.hairB, style: 'curly', shirt: '#6F8C6A', shirtS: '#5B7656', face: { eyes: 'smile', mouth: 'talk', mouthCls: 'tk' }, armL: 150, aL: { f: 140, t: 166, d: '.6s' } }) +
      maChair(70, 146, { baby: { look: [1.8, -.4], mouth: 'grin', front: 1, armR: 150, aR: { f: 140, t: 166, d: '.6s', dl: '.3s' } } }) +
      maBubble(140, 26, 'Bye-bye!', 't1', -1)
  ],
  cognitive: [
    // Hide the bear under the blanket while they watch, then find it together.
    maRoom({ plant: 16, floor: 120 }) + '<rect x="30" y="124" width="190" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(82, 136, { s: .78, look: [1.8, .8], mouth: 'o', armR: 40, aR: { c: 'lp', f: 30, t: 70, d: '5s' } }) +
      maG('fa rm-hide', { '--d': '5s' }, '<path d="M108 138Q112 104 132 104Q152 104 158 138Z" fill="#8FB8C9"/><path d="M116 126q16-8 34 0" fill="none" stroke="#7AA4B6" stroke-width="2"/>') +
      maG('fb rm-show', { '--d': '5s' }, maTeddy(136, 138, .9) + '<path d="M150 138Q162 112 178 120L184 138Z" fill="#8FB8C9"/>' + maSparkle(118, 94, 'fl')),
    // Blocks out of the box, back in again, and turns: mine, yours.
    maRoom({ win: 160, floor: 120 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(70, 136, { s: .76, k: 'b', hs: 'short', look: [1.6, .6], mouth: 'grin', armR: 60, aR: { c: 'lp', f: 30, t: 72, d: '4.4s' } }) + maBin(120, 136, 32, 22, '#E9C9DB') +
      maG('t1', null, maBlock(120, 118, 11, MA.gold) + maBlock(132, 118, 11, MA.teal)) + maG('t2', null, maBlock(104, 138, 11, MA.gold) + maBlock(144, 140, 11, MA.teal) + maBlock(112, 128, 9, MA.red)) +
      maAdult(186, 150, { sit: 1, s: .6, shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.8, .6], mouth: 'smile' }, armL: 60, propL: maBlock(0, 4, 10, MA.red) })
  ],
  movement: [
    // A home made safe to explore: gate on the stairs, covers on the outlets.
    maRoom({ floor: 114 }) + '<path d="M160 114V96H182V78H204V60H226V42H240V114Z" fill="#D8C3A3"/><path d="M160 96H182V78H204V60H226V42" fill="none" stroke="#C2A984" stroke-width="2"/>' +
      '<g stroke="#fff" stroke-width="3"><path d="M150 114V70H172V114"/><path d="M155 72V114M160 72V114M165 72V114"/></g><rect x="148" y="66" width="26" height="5" rx="2" fill="#fff"/>' +
      '<rect x="44" y="76" width="16" height="22" rx="3" fill="#fff" stroke="#CDBFA8"/><rect x="47" y="80" width="10" height="14" rx="2" fill="#CFE3EF"/>' +
      maG('mv', { '--t': 'translateX(46px)', '--d': '3s' }, maCrawler(20, 128, { crawl: .75, hs: 'short' })),
    // The dropping game: down it goes, and back it comes for another try.
    maRoom({ plant: 206, floor: 120 }) + '<rect x="20" y="124" width="190" height="18" rx="8" fill="' + MA.mat + '"/>' + maBin(124, 140, 28, 18, '#7FB7D0') +
      maSitter(90, 136, { s: .78, k: 'c', hs: 'puff', look: [1.4, 1.2], mouth: 'o', armR: 120 }) +
      maG('lp', { '--t': 'translateY(38px)', '--d': '4s' }, maBlock(118, 92, 11, MA.red)) +
      maG('fb rm-show', { '--d': '4s' }, '<path d="M240 118Q190 116 150 124" fill="none" stroke="' + MA.green + '" stroke-width="9" stroke-linecap="round"/>' + maHand(144, 125, 190, 1.2, MA.adA, MA.adAS)),
    // Finger foods: soft pieces to pick up; no whole grapes or nuts yet.
    maKitchen() + maChair(84, 146, { baby: { k: 'b', hs: 'short', look: [.4, 1.2], mouth: 'o', front: 1, armR: 30, aR: { c: 'lp', f: 30, t: 208, d: '3.5s' }, propR: '<rect x="-2.5" y="-2.5" width="5" height="5" rx="1" fill="#F3DC9E"/>' },
      onTray: '<rect x="60" y="80" width="5" height="5" rx="1" fill="#F3DC9E"/><rect x="68" y="82" width="5" height="4" rx="1" fill="#F3DC9E"/><rect x="100" y="81" width="5" height="5" rx="1" fill="#E8C37A"/><circle cx="108" cy="83" r="2.6" fill="#7FAF82"/>' }) +
      maNo(186, 50, 22, '<circle cx="178" cy="52" r="5" fill="#7D4C8A"/><circle cx="186" cy="46" r="5" fill="#8E5A9C"/><ellipse cx="193" cy="56" rx="3.6" ry="2.6" fill="#B98A55"/><ellipse cx="185" cy="58" rx="3.6" ry="2.6" fill="#C2955F"/>'),
    // A toy a little out of reach: off they crawl, and you cheer.
    maRoom({ win: 20, floor: 114 }) + '<rect x="10" y="122" width="220" height="20" rx="8" fill="' + MA.mat + '"/>' + maBall(150, 128, 8, MA.gold) +
      maG('lp', { '--t': 'translateX(40px)', '--d': '4.4s' }, maCrawler(34, 132, { crawl: .7, k: 'd', hs: 'bob' })) +
      maAdult(198, 150, { sit: 1, s: .62, skin: 'B', hair: MA.hairB, style: 'long', shirt: MA.red, shirtS: '#B84C3C', face: { look: [-1.8, .6], mouth: 'grin' }, armL: 150, armR: 150 }) +
      maBubble(194, 24, 'Yay!', 't2', -1)
  ]
};

// A small bathroom sink with a step stool, for hand-washing scenes.
function maSink(x, y){
  return '<rect x="' + (x - 40) + '" y="' + (y - 50) + '" width="80" height="50" fill="#E6DCCB"/><rect x="' + (x - 46) + '" y="' + (y - 56) + '" width="92" height="9" rx="3" fill="#F7F3EC" stroke="#D9CDB8"/>' +
    '<path d="M' + (x - 24) + ' ' + (y - 56) + 'Q' + x + ' ' + (y - 46) + ' ' + (x + 24) + ' ' + (y - 56) + '" fill="#DCE7EC"/><path d="M' + (x + 8) + ' ' + (y - 56) + 'V' + (y - 68) + 'H' + (x - 4) + '" fill="none" stroke="#9AA3AD" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="' + (x - 30) + '" y="' + (y - 120) + '" width="60" height="46" rx="6" fill="#DDEBF3" stroke="#C9B79C" stroke-width="3"/>';
}
MS_ANIM['12m'] = {
  social: [
    // A clapping song: you clap, they clap, and a hug at the end.
    maRoom({ win: 160, floor: 118 }) + '<rect x="16" y="124" width="200" height="18" rx="8" fill="#E9C9DB"/>' +
      maKid(84, 138, { s: .74, k: 'b', hs: 'short', shirt: MA.yellow, shirtS: MA.yellowS, eyes: 'happy', mouth: 'grin', armL: -28, armR: -28, aL: { f: 10, t: -34, d: '.5s' }, aR: { f: 10, t: -34, d: '.5s' }, front: 1 }) +
      maAdult(160, 150, { sit: 1, s: .64, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { eyes: 'smile', mouth: 'talk', mouthCls: 'tk' }, armL: -30, armR: -30, aL: { f: -10, t: -32, d: '.5s' }, aR: { f: -10, t: -32, d: '.5s' } }) +
      maNote(120, 56, 0) + maNote(134, 44, 1.4, 12)
  ],
  language: [
    // Say what you're doing: "We're washing your hands."
    maRoom({ floor: 124 }) + maSink(104, 124) + '<rect x="78" y="112" width="40" height="14" rx="3" fill="#7FB7D0"/>' +
      maKid(98, 116, { s: .64, k: 'c', hs: 'curly', shirt: MA.red, shirtS: '#B84C3C', look: [0, 1.4], mouth: 'smile', armL: -30, armR: -30, front: 1, aL: { f: -24, t: -36, d: '.4s' }, aR: { f: -36, t: -24, d: '.4s' } }) +
      '<path class="fl" d="M100 66q-2 4 0 6q2-2 0-6z" fill="#9ED0EA"/><path class="fl" style="--dl:1s" d="M108 68q-2 4 0 6q2-2 0-6z" fill="#9ED0EA"/>' +
      maAdult(178, 150, { s: .68, skin: 'B', hair: MA.hairB, style: 'long', shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk' }, armL: 30 }) +
      maBubble(176, 26, 'Washing hands!', '', -1),
    // Build on their word: "ta!" becomes "Yes, a truck!"
    maRoom({ plant: 16, floor: 120 }) + '<rect x="30" y="124" width="190" height="18" rx="8" fill="' + MA.mat + '"/>' +
      '<g transform="translate(130 130)"><rect x="-20" y="-16" width="26" height="14" rx="2" fill="' + MA.gold + '"/><path d="M6 -14h10l6 8v4H6z" fill="' + MA.red + '"/><path d="M9-12h6l4 5H9z" fill="#DDEBF3"/><circle cx="-12" cy="0" r="4.5" fill="#3D4148"/><circle cx="12" cy="0" r="4.5" fill="#3D4148"/></g>' +
      maKid(80, 138, { s: .76, k: 'd', hs: 'bob', shirt: MA.green, shirtS: MA.greenS, look: [1.6, .6], mouth: 'o', mouthCls: 'tk1', armR: 74 }) +
      maAdult(190, 150, { sit: 1, s: .62, shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk2' } }) +
      maBubble(74, 34, 'ta!', 't1', 1) + maBubble(176, 26, 'Yes, a truck!', 't2', -1),
    // Save "no" for danger, then move them to something they can play with.
    maKitchen() + '<rect x="150" y="84" width="60" height="34" fill="#C9CED3"/><rect x="156" y="90" width="48" height="24" rx="3" fill="#3D4148"/><path d="M164 96h32" stroke="' + MA.red + '" stroke-width="2.5" opacity=".8"/>' +
      maAdult(40, 150, { sit: 1, s: .6, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.green, shirtS: MA.greenS, armR: 40, face: { look: [1.8, 0], mouth: 'talk', mouthCls: 'tk' } }) +
      maG('fa rm-hide', { '--d': '7s' }, maKid(128, 140, { s: .74, k: 'a', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, look: [1.8, 0], mouth: 'o', armR: 80 }) + maBubble(64, 30, 'No. Hot!', '', 1)) +
      maG('fb rm-show', { '--d': '7s' }, maSitter(96, 140, { s: .74, hs: 'short', shirt: MA.teal, shirtS: MA.tealS, eyes: 'happy', mouth: 'grin', armR: 40, aR: { f: 20, t: 60, d: '.4s' }, propR: maSpoon(10, '#C9A27C') }) +
        '<path d="M112 140h28l-3 -14h-22z" fill="#9AA3AD"/><path d="M110 126h32" stroke="#7D8792" stroke-width="3" stroke-linecap="round"/>' + maNote(132, 100, 0) + maBubble(64, 30, 'Pots are fun!', '', 1))
  ],
  cognitive: [
    // Pots, pans and blocks: busy hands, happy noise.
    maKitchen() + maSitter(90, 140, { s: .8, k: 'b', hs: 'curly', eyes: 'happy', mouth: 'grin', armR: 50, aR: { f: 30, t: 70, d: '.4s' }, propR: maSpoon(12, '#C9A27C') }) +
      '<path d="M112 140h30l-3 -16h-24z" fill="#9AA3AD"/><path d="M110 124h34" stroke="#7D8792" stroke-width="3" stroke-linecap="round"/><path d="M144 128h10" stroke="#3D4148" stroke-width="4" stroke-linecap="round"/>' +
      maBlock(40, 140, 13, MA.red) + maBlock(54, 140, 13, MA.teal) + maBlock(47, 127, 13, MA.gold) +
      '<text class="fl" x="120" y="104" font-size="11" font-weight="700" fill="' + MA.pink + '" font-family="system-ui,sans-serif">bang!</text>',
    // A flap book: lift the flap, and there's the dog.
    maRoom({ win: 160, floor: 120 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="#E9C9DB"/>' +
      maSitter(76, 140, { s: .8, k: 'd', hs: 'pig', look: [1.6, 1.4], mouth: 'o', armR: 60 }) +
      maBook(132, 140, 56, null, MA.teal) + maPic('house', 118, 122, 1.2) + maPic('dog', 146, 124, 1.2) +
      maG('fa rm-hide', { '--d': '5s' }, '<rect x="134" y="108" width="24" height="28" rx="2" fill="' + MA.gold + '"/><text x="146" y="127" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">?</text>') +
      maG('fb rm-show', { '--d': '5s' }, '<path d="M134 108l-14-8v28l14 8z" fill="' + MA.gold + '"/>' + maSparkle(160, 102, 'fl'))
  ],
  movement: [
    // Sturdy furniture to pull up on.
    maRoom({ plant: 206, floor: 122 }) + maCouch(148, 146, 110, '#7FA4B8') + maTeddy(150, 112, .6) +
      maG('fa rm-hide', { '--d': '6s' }, maSitter(58, 144, { s: .76, k: 'c', hs: 'short', look: [1.6, -1], mouth: 'o', armL: 30, armR: 70 })) +
      maG('fb rm-show', { '--d': '6s' }, maKid(58, 146, { s: .78, k: 'c', hs: 'short', look: [1.6, -.4], mouth: 'grin', armL: 20, armR: 72 })),
    // Pushing a box to walk, step by step. No baby walker needed.
    maRoom({ win: 20, floor: 120 }) +
      maG('mv', { '--f': 'translateX(-20px)', '--t': 'translateX(30px)', '--d': '4s' }, maKid(104, 140, { s: .78, k: 'a', hs: 'bob', shirt: MA.pink, shirtS: '#963A65', walk: .5, look: [1.6, .4], mouth: 'grin', armL: -70, armR: 70 }) + maBox(132, 140, 26, 26)),
    // Sips from an open cup at meals: water or milk.
    maKitchen() + maChair(78, 146, { baby: { k: 'b', hs: 'short', look: [0, -.6], mouth: 'o', front: 1, armR: 30, aR: { c: 'lp', f: 30, t: 200, d: '3.6s' }, propR: maCup(0, 7, '#7FB7D0', 11) } }) +
      '<path d="M170 80v-20q0-6 6-6h10q6 0 6 6v20z" fill="#DDEBF3" stroke="#AFC6D3"/><path d="M171 70h20v10h-20z" fill="#BFE0F0"/><rect x="196" y="56" width="14" height="24" rx="2" fill="#fff" stroke="#CDBFA8"/><path d="M196 56l7-8 7 8" fill="#F1E9DC" stroke="#CDBFA8"/>',
    // Soft pieces they can pick up; skip popcorn and hard candy.
    maKitchen() + maChair(84, 146, { baby: { k: 'd', hs: 'pig', look: [.4, 1.2], mouth: 'grin', front: 1, armL: 40, armR: 30, aR: { c: 'lp', f: 30, t: 206, d: '3.5s' }, propR: '<circle r="2.6" fill="#7FAF82"/>' },
      onTray: '<ellipse cx="66" cy="82" rx="12" ry="3" fill="#fff"/><circle cx="62" cy="80" r="2.4" fill="#7FAF82"/><circle cx="67" cy="79" r="2.4" fill="#7FAF82"/><path d="M70 81q3-3 6 0" stroke="#E8C37A" stroke-width="2.4" fill="none"/>' }) +
      maNo(184, 50, 22, '<path d="M174 52q2-5 6-2q4-3 6 2q4 2 0 6q-4 2-6-1q-4 3-6-1q-3-2 0-4z" fill="#F7EFD9" stroke="#E2D2A8"/><circle cx="192" cy="48" r="4" fill="' + MA.red + '"/><circle cx="191" cy="58" r="3.4" fill="#E2A60B"/>')
  ]
};

MS_ANIM['15m'] = {
  social: [
    // "Wheels on the Bus": you roll your hands, and they copy.
    maRoom({ win: 160, floor: 118 }) + '<rect x="16" y="124" width="200" height="18" rx="8" fill="#E9C9DB"/>' +
      '<g transform="translate(120 40)"><rect x="-16" y="-9" width="32" height="16" rx="3" fill="' + MA.gold + '"/><rect x="-12" y="-6" width="7" height="6" fill="#DDEBF3"/><rect x="-3" y="-6" width="7" height="6" fill="#DDEBF3"/><rect x="6" y="-6" width="7" height="6" fill="#DDEBF3"/><circle cx="-9" cy="8" r="3.4" fill="#3D4148"/><circle cx="9" cy="8" r="3.4" fill="#3D4148"/></g>' +
      maKid(70, 138, { s: .78, k: 'c', hs: 'curly', shirt: MA.teal, shirtS: MA.tealS, look: [1.6, -.2], mouth: 'grin', front: 1, armL: -40, armR: -40, aL: { f: -20, t: -60, d: '.6s' }, aR: { f: -60, t: -20, d: '.6s' } }) +
      maAdult(170, 150, { sit: 1, s: .64, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .4], mouth: 'talk', mouthCls: 'tk' }, armL: -40, armR: -40, aL: { f: -20, t: -56, d: '.6s' }, aR: { f: -56, t: -20, d: '.6s' } }) +
      maNote(124, 72, 0) + maNote(140, 62, 1.4, 12),
    // They show you something, and you name it and talk about it.
    maPark({ tree: 200, bush: 30 }) +
      maKid(84, 138, { s: .8, k: 'a', hs: 'bob', shirt: MA.red, shirtS: '#B84C3C', look: [1.6, -.4], mouth: 'grin', armR: 120, aR: { f: 100, t: 128, d: '1.4s' }, propR: '<path d="M0-2q6-10 14-8q-2 10-12 10z" fill="#E2A60B"/><path d="M0-2l10-6" stroke="#C38B08" stroke-width="1"/>' }) +
      maAdult(160, 146, { s: .66, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk' }, armL: 30 }) +
      maBubble(160, 26, 'A yellow leaf!', '', -1),
    // Sing, dance and clap together.
    maRoom({ win: 20, floor: 118 }) +
      maG('mv', { o: '100px 140px', '--f': 'rotate(-6deg)', '--t': 'rotate(6deg)', '--d': '.7s' }, maKid(100, 140, { s: .8, k: 'b', hs: 'puff', shirt: MA.yellow, shirtS: MA.yellowS, eyes: 'happy', mouth: 'grin', armL: 150, armR: 150, aL: { f: 130, t: 165, d: '.35s' }, aR: { f: 165, t: 130, d: '.35s' } })) +
      maG('mv', { o: '172px 148px', '--f': 'rotate(4deg)', '--t': 'rotate(-4deg)', '--d': '.7s' }, maAdult(172, 148, { s: .66, shirt: MA.pink, shirtS: '#963A65', style: 'long', face: { eyes: 'smile', mouth: 'grin' }, armL: 150, armR: 150 })) +
      maNote(128, 60, 0) + maNote(56, 70, 1.2, 12) + maNote(142, 46, 2, 13),
    // A teddy that "talks": a hello, then a cuddle.
    maRoom({ plant: 206, floor: 120 }) + '<rect x="20" y="124" width="190" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maAdult(160, 150, { sit: 1, s: .64, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .4], mouth: 'smile' }, armL: 70 }) +
      maG('fa rm-hide', { '--d': '6s' }, maKid(70, 138, { s: .78, k: 'd', hs: 'pig', shirt: MA.green, shirtS: MA.greenS, look: [1.6, 0], mouth: 'o' }) +
        maG('mv', { o: '124px 112px', '--f': 'rotate(-8deg)', '--t': 'rotate(8deg)', '--d': '.5s' }, maTeddy(124, 112, .8)) + maBubble(100, 40, 'Hi! Hug?', '', 1)) +
      maG('fb rm-show', { '--d': '6s' }, maKid(84, 138, { s: .78, k: 'd', hs: 'pig', shirt: MA.green, shirtS: MA.greenS, eyes: 'happy', mouth: 'grin', front: 1, armL: -50, armR: -50 }) + maTeddy(84, 126, .62) + maHeart(104, 70, 'fl')),
    // Show them how: a gentle hand on the dog, and praise.
    maPark({ tree: 28 }) + maDog(150, 134, 1.1, 1) +
      maKid(98, 140, { s: .8, k: 'b', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', look: [1.6, .8], mouth: 'smile', armR: 66, aR: { f: 58, t: 72, d: '1s' } }) +
      maAdult(56, 146, { s: .66, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [1.8, .8], mouth: 'talk', mouthCls: 'tk' }, armR: 40 }) +
      maBubble(64, 26, 'Gentle. Good job!', '', 1)
  ],
  language: [
    // "ba!" becomes "Ball, yes, that's a ball."
    maPark({ bush: 210 }) +
      maKid(74, 138, { s: .8, k: 'c', hs: 'short', shirt: MA.gold, shirtS: MA.goldS, look: [1.6, -.4], mouth: 'o', mouthCls: 'tk1', front: 1, armL: -40, armR: -40 }) + maBall(74, 106, 9, MA.red) +
      maAdult(168, 146, { s: .66, skin: 'C', hair: '#B9875A', shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk2' } }) +
      maBubble(70, 40, 'ba!', 't1', 1) + maBubble(166, 26, 'Ball! Yes, a ball.', 't2', -1),
    // A homemade picture book of family and pets, named together.
    maRoom({ win: 160, floor: 120 }) + maCouch(120, 148, 150, '#C27A63') +
      maAdult(150, 150, { sit: 1, s: .62, skin: 'B', hair: MA.hairB, style: 'long', shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.4, 1.6], mouth: 'talk', mouthCls: 'tk' }, armL: -40 }) +
      maSitter(100, 138, { s: .74, k: 'b', hs: 'short', look: [.8, 1.4], mouth: 'o', armR: 60 }) +
      '<g transform="translate(126 120)"><rect x="-26" y="-20" width="52" height="30" rx="3" fill="#8D6748"/><rect x="-23" y="-17" width="22" height="24" fill="#fff"/><rect x="1" y="-17" width="22" height="24" fill="#fff"/></g>' +
      maG('fa rm-hide', { '--d': '5s' }, maPic('family', 114, 115, 1.1) + maPic('dog', 138, 115, 1.1)) + maG('fb rm-show', { '--d': '5s' }, maPic('bear', 114, 115, 1.1) + maPic('house', 138, 115, 1.1)) +
      maBubble(110, 40, 'Grandpa!', 't1', 1),
    // A small job: "Bring your shoes," with a point.
    maRoom({ floor: 122 }) + maDoor(10, 122) +
      maAdult(180, 148, { s: .66, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk' }, armL: 100 }) +
      maG('lp', { '--f': 'translateX(-60px)', '--t': 'none', '--d': '5s' }, maKid(126, 140, { s: .78, k: 'a', hs: 'bob', shirt: MA.teal, shirtS: MA.tealS, walk: .5, look: [1.6, 0], mouth: 'grin', front: 1, armL: -40, armR: -40 }) +
        '<path d="M118 118q0-6 6-6h6v10h-12z" fill="' + MA.red + '"/><path d="M128 120q0-6 6-6h6v10h-12z" fill="' + MA.red + '"/>') +
      maBubble(176, 26, 'Shoes, please!', 't1', -1),
    // Point, name it, wait, and cheer any try.
    maKitchen() + maTable(150, 146, 70, 34) + maCup(134, 112, '#7FB7D0') +
      maKid(84, 146, { s: .8, k: 'd', hs: 'pig', shirt: MA.pink, shirtS: '#963A65', look: [1.6, -.4], mouth: 'o', mouthCls: 'tk2', armR: 104 }) +
      maAdult(196, 152, { sit: 1, s: .62, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .4], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(186, 26, 'Cup!', 't1', -1) + maBubble(80, 40, 'cuh!', 't2', 1) + maSparkle(112, 70, 'fl', { '--dl': '2.6s' })
  ],
  cognitive: [
    // Show how a hat is used, then hand it over to copy.
    maRoom({ win: 20, floor: 120 }) +
      maAdult(160, 148, { s: .66, skin: 'B', hair: MA.hairB, shirt: MA.green, shirtS: MA.greenS, face: { eyes: 'smile', mouth: 'grin' },
        hat: '<path d="M8 12Q25 -10 42 12Z" fill="' + MA.red + '"/><rect x="4" y="10" width="42" height="5" rx="2" fill="#B84C3C"/>' }) +
      maG('fa rm-hide', { '--d': '6s' }, maKid(80, 138, { s: .8, k: 'c', hs: 'short', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.6, -.6], mouth: 'o', armR: 40, propR: '<path d="M-10 4Q0 -10 10 4Z" fill="' + MA.teal + '"/><rect x="-12" y="3" width="24" height="3" rx="1.5" fill="' + MA.tealS + '"/>' })) +
      maG('fb rm-show', { '--d': '6s' }, maKid(80, 138, { s: .8, k: 'c', hs: 'short', shirt: MA.yellow, shirtS: MA.yellowS, eyes: 'happy', mouth: 'grin', hat: '<path d="M7 12Q20 -8 33 12Z" fill="' + MA.teal + '"/><rect x="4" y="10" width="32" height="4" rx="2" fill="' + MA.tealS + '"/>' })),
    // Build a tower, then let them knock it down.
    maRoom({ plant: 206, floor: 120 }) + '<rect x="20" y="124" width="190" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maKid(70, 138, { s: .8, k: 'a', hs: 'curly', shirt: MA.green, shirtS: MA.greenS, look: [1.6, -.4], head: maG('fa rm-hide', { '--d': '5s' }, maKidHead({ hs: 'curly', look: [1.6, -.6], mouth: 'o' })) + maG('fb rm-show', { '--d': '5s' }, maKidHead({ hs: 'curly', eyes: 'happy', mouth: 'grin' })), armR: 60, aR: { c: 'lp', f: 30, t: 84, d: '5s' } }) +
      maG('fa rm-hide', { '--d': '5s' }, maBlock(120, 140, 16, MA.red) + maBlock(120, 124, 16, MA.gold) + maBlock(120, 108, 16, MA.teal) + maBlock(120, 92, 16, MA.pink)) +
      maG('fb rm-show', { '--d': '5s' }, maBlock(116, 140, 16, MA.red) + '<g transform="rotate(20 140 136)">' + maBlock(140, 140, 16, MA.gold) + '</g>' + '<g transform="rotate(-30 164 136)">' + maBlock(164, 140, 16, MA.teal) + '</g>' + maBlock(186, 140, 16, MA.pink) +
        '<path d="M150 100l6-8M166 104l8-4M138 98l-2-8" stroke="' + MA.gold + '" stroke-width="2" stroke-linecap="round"/>')
  ],
  movement: [
    // A safe room to move in: medicines locked up high, latches on the low doors.
    maKitchen() + '<rect x="176" y="14" width="40" height="28" rx="2" fill="#E5D6BD" stroke="#D3C0A1"/><rect x="190" y="24" width="12" height="8" rx="1.5" fill="' + MA.gold + '"/><path d="M193 24v-3q3-4 6 0v3" fill="none" stroke="' + MA.goldS + '" stroke-width="1.6"/>' +
      '<rect x="168" y="94" width="10" height="16" rx="2" fill="' + MA.gold + '"/><rect x="128" y="94" width="10" height="16" rx="2" fill="' + MA.gold + '"/>' +
      maG('mv', { '--f': 'translateX(-30px)', '--t': 'translateX(20px)', '--d': '4s' }, maKid(70, 142, { s: .8, k: 'b', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', walk: .5, look: [1.6, 0], mouth: 'grin', armL: 30, armR: 30 })),
    // Spoon and open cup, and yes, it's messy.
    maKitchen() + maChair(90, 146, { baby: { k: 'c', hs: 'curly', look: [0, -.6], mouth: 'o', front: 1, armL: 40, armR: 30, aR: { c: 'lp', f: 30, t: 206, d: '3.5s' }, propR: maSpoon(10) },
      onTray: maBowl(70, 88, '#F1E5F1', '#E8C37A') + maCup(110, 86, '#7FB7D0', 10) + '<circle cx="80" cy="84" r="2" fill="#E8C37A"/><circle cx="98" cy="82" r="1.6" fill="#E8C37A"/>' }) +
      '<circle cx="84" cy="64" r="1.8" fill="#E8C37A"/><circle cx="100" cy="60" r="1.6" fill="#E8C37A"/><ellipse cx="70" cy="140" rx="8" ry="2.4" fill="#E8C37A" opacity=".8"/>'
  ]
};

MS_ANIM['18m'] = {
  social: [
    // You stay close; they wander off, look back to check, and go on exploring.
    maPark({ tree: 210, bush: 120 }) + '<rect x="14" y="98" width="56" height="6" rx="2" fill="#B98A5E"/><path d="M20 104v14M64 104v14" stroke="#8D6748" stroke-width="4"/><rect x="14" y="84" width="56" height="5" rx="2" fill="#B98A5E"/>' +
      maAdult(42, 128, { sit: 1, s: .6, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [1.8, 0], eyes: 'smile', mouth: 'smile' }, armL: 20, armR: 60, aR: { c: 'lp', f: 20, t: 150, d: '6s', dl: '0s' } }) +
      maG('lp', { '--f': 'translateX(-24px)', '--t': 'translateX(36px)', '--d': '6s' }, maKid(118, 142, { s: .78, k: 'c', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', walk: .5,
        head: maG('fa rm-hide', { '--d': '6s' }, maKidHead({ k: 'c', hs: 'short', look: [1.6, .4], mouth: 'smile' })) + maG('fb rm-show', { '--d': '6s' }, maKidHead({ k: 'c', hs: 'short', look: [-1.8, -.2], mouth: 'grin' })) })) +
      '<g transform="translate(196 128)"><path d="M0 0V-10" stroke="#46765A" stroke-width="1.6"/><circle cx="0" cy="-13" r="3" fill="' + MA.gold + '"/><circle cx="-3" cy="-13" r="2" fill="' + MA.pink + '"/><circle cx="3" cy="-13" r="2" fill="' + MA.pink + '"/></g>',
    // They point; you talk about it and ask "What is that?"
    maPark({ sun: false, tree: 20 }) + maG('mv', { '--f': 'translateX(-10px)', '--t': 'translateX(10px)', '--d': '3s' }, '<path d="M150 34q6-6 12 0q6-6 12 0" fill="none" stroke="#4E5B6A" stroke-width="2.2" stroke-linecap="round"/>') +
      maKid(110, 140, { s: .8, k: 'a', hs: 'pig', shirt: MA.green, shirtS: MA.greenS, look: [1.4, -1.6], mouth: 'o', mouthCls: 'tk2', armR: 150 }) +
      maAdult(56, 146, { s: .66, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [1.8, -.6], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(70, 26, 'What is that?', 't1', 1) + maBubble(150, 66, 'bird!', 't2', -1),
    // Same steps every day: eat, wash, sleep, so they know what comes next.
    maRoom({ floor: 126 }) +
      '<g transform="translate(46 44)"><circle r="20" fill="#fff" stroke="#E5D6BD" stroke-width="2"/>' + maBowl(0, 6, '#F1E5F1', '#E8C37A') + '</g>' +
      '<g transform="translate(120 44)"><circle r="20" fill="#fff" stroke="#E5D6BD" stroke-width="2"/><path d="M-12 0h24v4q0 8-12 8t-12-8z" fill="#9ED0EA"/><circle cx="-4" cy="-4" r="3" fill="#fff" stroke="#9ED0EA"/><circle cx="4" cy="-7" r="2" fill="#fff" stroke="#9ED0EA"/></g>' +
      '<g transform="translate(194 44)"><circle r="20" fill="#fff" stroke="#E5D6BD" stroke-width="2"/><rect x="-13" y="-2" width="26" height="9" rx="2" fill="#8FB8C9"/><rect x="-13" y="-6" width="8" height="5" rx="2" fill="#fff"/><path d="M-13 7v4M13 7v4" stroke="#8D6748" stroke-width="2"/><text x="6" y="-6" font-size="8" fill="#4E5B6A" font-family="system-ui,sans-serif">z</text></g>' +
      '<path d="M70 44h24M144 44h24" stroke="#CDBFA8" stroke-width="2.5" stroke-linecap="round"/><path d="M90 40l5 4-5 4M164 40l5 4-5 4" fill="none" stroke="#CDBFA8" stroke-width="2.5" stroke-linecap="round"/>' +
      maG('mv', { '--f': 'none', '--t': 'translateX(148px)', '--d': '5s' }, maKid(46, 140, { s: .7, k: 'd', hs: 'bob', shirt: MA.pink, shirtS: '#963A65', walk: .5, eyes: 'happy', mouth: 'grin' }) +
        '<path d="M46 72v-4" stroke="' + MA.gold + '" stroke-width="2"/><path d="M42 66l4 6 4-6" fill="none" stroke="' + MA.gold + '" stroke-width="2"/>'),
    // Read together and say what's in the pictures in a few words.
    maRoom({ win: 20, floor: 120 }) + maCouch(130, 148, 150, '#7FA4B8') +
      maAdult(150, 150, { sit: 1, s: .62, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-.8, 1.6], mouth: 'talk', mouthCls: 'tk' }, armL: -30, armR: -20 }) +
      maSitter(104, 138, { s: .74, k: 'b', hs: 'short', look: [1, 1.2], mouth: 'smile', armR: 66 }) + maBook(128, 136, 44, 'cat', MA.pink) +
      maBubble(150, 30, 'The cat is sleeping.', '', -1),
    // "Red shirt or blue shirt?" They choose, and help with the sleeves.
    maRoom({ plant: 206, floor: 120 }) +
      maAdult(144, 150, { sit: 1, s: .66, skin: 'B', hair: MA.hairB, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk1' }, armL: 120, armR: 120,
        propL: '<path d="M-10 0h20l4 6-4 2v14h-16V8l-4-2z" fill="' + MA.red + '"/>', propR: '<path d="M-10 0h20l4 6-4 2v14h-16V8l-4-2z" fill="' + MA.teal + '"/>' }) +
      maG('fa rm-hide', { '--d': '6s' }, maKid(70, 140, { s: .8, k: 'a', hs: 'curly', shirt: '#F1E9DC', shirtS: '#D9CDB8', look: [1.6, -.6], mouth: 'o', mouthCls: 'tk2', armR: 120 })) +
      maG('fb rm-show', { '--d': '6s' }, maKid(70, 140, { s: .8, k: 'a', hs: 'curly', shirt: MA.teal, shirtS: MA.tealS, eyes: 'happy', mouth: 'grin', armL: 150, armR: 150 })) +
      maBubble(150, 24, 'Red or blue?', 't1', -1) + maBubble(64, 52, 'blue!', 't2', 1)
  ],
  language: [
    // Down at their level: "Yes, that's a dog. Dogs say woof woof."
    maPark({ tree: 214 }) + maDog(176, 138, 1, 1) +
      maKid(110, 140, { s: .8, k: 'c', hs: 'curly', shirt: MA.gold, shirtS: MA.goldS, look: [1.6, .4], mouth: 'grin', armR: 90 }) +
      maAdult(56, 150, { sit: 1, s: .64, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [1.8, .4], mouth: 'talk', mouthCls: 'tk' } }) +
      maBubble(80, 30, 'A dog! Woof woof!', '', 1),
    // A small job: "Put your socks in the basket."
    maRoom({ floor: 122 }) + maBin(150, 140, 34, 24, '#D3B48D') + '<path d="M135 120h30" stroke="#B98A5E" stroke-width="2"/>' +
      maKid(116, 140, { s: .8, k: 'b', hs: 'short', shirt: MA.green, shirtS: MA.greenS, look: [1.6, .8], mouth: 'smile', armR: 70, aR: { c: 'lp', f: 30, t: 76, d: '4s' }, propR: '<path d="M-3-2h6v8h4v4h-10z" fill="' + MA.pink + '"/>' }) +
      maAdult(46, 146, { s: .66, shirt: MA.yellow, shirtS: MA.yellowS, style: 'long', face: { look: [1.8, .6], mouth: 'talk', mouthCls: 'tk1' }, armR: 70 }) +
      maBubble(70, 26, 'Socks in the basket!', 't1', 1) + maBubble(70, 26, 'You did it!', 't2', 1)
  ],
  cognitive: [
    // A chore they can do: toys into the basket, and a thank-you.
    maRoom({ win: 20, floor: 120 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' + maBin(150, 140, 36, 24, '#7FB7D0') +
      maBlock(96, 140, 11, MA.red) + maBall(80, 134, 6, MA.gold) +
      maKid(124, 140, { s: .8, k: 'd', hs: 'pig', shirt: MA.teal, shirtS: MA.tealS, look: [1.2, 1.2], mouth: 'smile', armR: 50, aR: { c: 'lp', f: 20, t: 70, d: '4.4s' }, propR: maTeddy(0, 12, .34) }) +
      maAdult(196, 150, { sit: 1, s: .6, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.red, shirtS: '#B84C3C', face: { look: [-1.8, .6], eyes: 'smile', mouth: 'talk', mouthCls: 'tk2' } }) +
      maBubble(184, 24, 'Thank you!', 't2', -1),
    // Roll a ball back and forth.
    maRoom({ plant: 206, floor: 116 }) + '<rect x="10" y="126" width="220" height="16" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(54, 140, { s: .8, k: 'a', hs: 'bob', look: [1.6, .6], mouth: 'grin', armR: 50 }) +
      maAdult(186, 152, { sit: 1, s: .64, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, .8], mouth: 'grin' }, armL: 50 }) +
      maG('mv', { '--f': 'none', '--t': 'translateX(86px)', '--d': '2.2s' }, maBall(76, 132, 8, MA.red))
  ],
  movement: [
    // A pull toy to tow along.
    maPark({ bush: 214 }) +
      maG('mv', { '--f': 'translateX(-30px)', '--t': 'translateX(40px)', '--d': '4s' }, maKid(116, 140, { s: .8, k: 'c', hs: 'short', shirt: MA.yellow, shirtS: MA.yellowS, walk: .5, look: [-1.4, .4], mouth: 'grin', armL: 50 }) +
        '<path d="M98 122Q80 128 70 132" fill="none" stroke="#8D6748" stroke-width="1.4"/>' + maPic('duck', 62, 130, 1.4) + '<circle cx="58" cy="138" r="3" fill="#3D4148"/><circle cx="68" cy="138" r="3" fill="#3D4148"/>'),
    // Chunky crayons and paper: scribble together.
    maRoom({ win: 160, floor: 120 }) +
      maKid(84, 146, { s: .7, k: 'b', hs: 'curly', shirt: MA.red, shirtS: '#B84C3C', look: [.6, 1.6], mouth: 'grin', part: 'body' }) +
      maAdult(170, 152, { sit: 1, s: .6, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.6, 1], mouth: 'smile' } }) +
      maTable(120, 148, 170, 36) + '<path d="M64 110h70l-8 10h-70z" fill="#fff"/>' +
      maG('fb rm-show', { '--d': '4s' }, '<path d="M70 116q8-6 12 0t12 0t10-2" fill="none" stroke="' + MA.teal + '" stroke-width="2"/><path d="M90 112q6 6 14 0" fill="none" stroke="' + MA.red + '" stroke-width="2"/>') +
      maKid(84, 146, { s: .7, part: 'arms', k: 'b', shirt: MA.red, armR: 24, aR: { c: 'sh', f: 10, t: 40, d: '1.4s' }, propR: '<rect x="-2" y="-2" width="4" height="10" rx="1" fill="' + MA.teal + '"/>' }) +
      maLimb(160, 112, -40, 14, 7, MA.teal, '<circle cy="14" r="4" fill="' + MA.adA + '"/>', null, 1) + '<rect x="146" y="114" width="12" height="4" rx="1" fill="' + MA.red + '"/>',
    // A cup with no lid. A spill is part of learning.
    maKitchen() + maChair(90, 146, { baby: { k: 'a', hs: 'short', look: [0, -.6], mouth: 'o', front: 1, armR: 30, aR: { c: 'lp', f: 30, t: 200, d: '4s' }, propR: maCup(0, 7, '#F3DC9E', 11) },
      onTray: '<ellipse cx="108" cy="86" rx="9" ry="2" fill="#BFE0F0"/>' }) +
      '<path class="fl" style="--dl:1.6s" d="M104 80q-2 4 0 6q2-2 0-6z" fill="#9ED0EA"/>' + '<rect x="160" y="70" width="34" height="14" rx="3" fill="#E79A8C"/><path d="M164 77h26" stroke="#C77F73" stroke-dasharray="3 3"/>',
    // Eat together; they feed themselves.
    maKitchen() +
      maKid(78, 146, { s: .66, k: 'd', hs: 'bob', shirt: MA.green, shirtS: MA.greenS, look: [0, 1], mouth: 'o', part: 'body' }) +
      maAdult(170, 156, { sit: 1, s: .62, skin: 'B', hair: MA.hairB, style: 'long', shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .6], mouth: 'smile' } }) +
      maTable(120, 148, 170, 40) + maBowl(82, 112, '#fff', '#7FAF82') + maBowl(152, 112, '#fff', '#E8C37A') + maCup(112, 110, '#7FB7D0', 9) +
      maKid(78, 146, { s: .66, part: 'arms', k: 'd', shirt: MA.green, armR: 30, aR: { c: 'lp', f: 30, t: 200, d: '3.4s' }, propR: '<circle r="2.6" fill="#E8C37A"/>' }) +
      '',
    // Spoon practice: some goes in, some goes everywhere.
    maKitchen() + maChair(110, 146, { baby: { k: 'c', hs: 'curly', look: [0, -.6], mouth: 'o', front: 1, armL: 50, armR: 30, aR: { c: 'lp', f: 30, t: 200, d: '3.4s' }, propR: maSpoon(10) },
      onTray: maBowl(90, 88, '#F1E5F1', '#D99A9A') + '<circle cx="128" cy="84" r="2" fill="#D99A9A"/><circle cx="134" cy="85" r="1.6" fill="#D99A9A"/>' }) +
      '<circle cx="104" cy="60" r="1.8" fill="#D99A9A"/><circle class="fl" cx="116" cy="62" r="1.8" fill="#D99A9A"/><ellipse cx="146" cy="142" rx="8" ry="2" fill="#D99A9A" opacity=".8"/>',
    // Outside, where it's safe to climb and run.
    maPark({ tree: 210 }) + maSlide(28, 124) +
      maG('mv', { '--f': 'none', '--t': 'translateX(70px)', '--d': '2.6s' }, maKid(118, 140, { s: .78, k: 'b', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', walk: .3, eyes: 'happy', mouth: 'grin', armL: 40, armR: 40, aL: { f: 20, t: 60, d: '.3s' }, aR: { f: 60, t: 20, d: '.3s' } }))
  ]
};

MS_ANIM['24m'] = {
  social: [
    // A friend is sad; you suggest something kind, and the teddy goes over.
    maRoom({ win: 160, floor: 120 }) + '<rect x="16" y="124" width="210" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(186, 140, { s: .76, k: 'c', hs: 'puff', eyes: 'cry', mouth: 'cry', armL: 30, armR: 30 }) +
      maAdult(40, 150, { sit: 1, s: .6, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [1.8, .4], mouth: 'talk', mouthCls: 'tk1' }, armR: 100 }) +
      maG('lp', { '--t': 'translateX(56px)', '--d': '5s' }, maKid(100, 140, { s: .8, k: 'a', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, walk: .5, look: [1.6, .2], mouth: 'smile', armR: 60, propR: maTeddy(0, 12, .4) })) +
      maBubble(56, 26, 'Teddy might help.', 't1', 1) + maHeart(176, 70, 'fl', { '--dl': '2.6s' }),
    // Out on the bus, talking about what goes by.
    '<rect width="240" height="150" rx="12" fill="#E8E2D6"/>' +
      '<rect x="14" y="16" width="212" height="70" rx="8" fill="#DCEFF6"/>' +
      maG('mv', { '--f': 'none', '--t': 'translateX(-120px)', '--d': '6s' }, '<path d="M14 86V70Q60 62 120 70T240 66T360 70V86Z" fill="#A9CF8E"/>' +
        '<g transform="translate(70 70)"><rect x="-3" y="-4" width="6" height="16" fill="#8D6748"/><circle cy="-12" r="12" fill="#7FAF82"/></g><g transform="translate(176 72)"><rect x="-10" y="-26" width="22" height="26" fill="#F3DC9E"/><path d="M-13-26L1-38 15-26z" fill="' + MA.red + '"/></g><g transform="translate(270 70)"><rect x="-3" y="-4" width="6" height="16" fill="#8D6748"/><circle cy="-12" r="12" fill="#6E9C78"/></g>') +
      '<path d="M0 0H240V16H0ZM0 86H240V150H0ZM0 0H14V150H0ZM226 0H240V150H226Z" fill="#E8E2D6"/><path d="M14 86H226" stroke="#C9BFAE" stroke-width="3"/><rect x="118" y="12" width="6" height="78" fill="#D3C8B6"/>' +
      maAdult(150, 166, { sit: 1, s: .7, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.6, -.6], mouth: 'talk', mouthCls: 'tk' }, armL: 110 }) +
      maKid(84, 156, { s: .84, k: 'd', hs: 'bob', shirt: MA.red, shirtS: '#B84C3C', look: [-1, -1.4], mouth: 'o' }) +
      '<rect x="30" y="118" width="180" height="32" rx="8" fill="#2F7E98"/><rect x="30" y="118" width="180" height="8" rx="4" fill="#276B81"/>' +
      maBubble(170, 30, 'A red house!', 't1', -1)
  ],
  language: [
    // "Where's the bear?" They point, and you cheer.
    maRoom({ plant: 16, floor: 120 }) + '<rect x="40" y="124" width="180" height="18" rx="8" fill="#E9C9DB"/>' + maBook(150, 140, 60, 'bear', MA.teal) +
      maKid(98, 140, { s: .82, k: 'b', hs: 'puff', shirt: MA.green, shirtS: MA.greenS, look: [1.6, 1.2], mouth: 'smile', armR: 60, aR: { c: 'lp', f: 30, t: 72, d: '4.4s' } }) +
      maAdult(200, 150, { sit: 1, s: .6, shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk' } }) +
      maBubble(150, 26, 'Where\'s the bear?', 't1', -1) + maBubble(170, 26, 'Yes! The bear!', 't2', -1),
    // Say it back, a little longer: "more nana" becomes "You want more banana."
    maKitchen() + maChair(70, 146, { baby: { k: 'c', hs: 'short', look: [1.6, -.4], mouth: 'o', mouthCls: 'tk1', armL: 30, armR: 100 }, onTray: maBowl(60, 88, '#fff') }) +
      maAdult(180, 148, { s: .66, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk2' }, armL: 60,
        propL: '<path d="M-10 0q10 8 20 -6q-10 12-20 6z" fill="#F2D35C"/>' }) +
      maBubble(70, 26, 'more nana!', 't1', 1) + maBubble(160, 26, 'You want more banana.', 't2', -1),
    // A body-parts song with a pause: they touch their nose.
    maRoom({ win: 160, floor: 118 }) +
      maKid(74, 140, { s: .82, k: 'a', hs: 'pig', shirt: MA.pink, shirtS: '#963A65', look: [0, -.4], eyes: 'happy', mouth: 'grin', front: 1, armR: 30, aR: { c: 'lp', f: 30, t: 200, d: '4.4s' } }) +
      maAdult(168, 148, { s: .66, skin: 'B', hair: MA.hairB, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.6, 0], mouth: 'talk', mouthCls: 'tk1' }, armL: 196 }) +
      maBubble(160, 26, 'Touch your...', 't1', -1) + maBubble(80, 40, 'nose!', 't2', 1) + maNote(120, 56, 0),
    // Gestures in your own talk: a nod for yes, a blown kiss.
    maRoom({ plant: 206, floor: 120 }) +
      maKid(78, 140, { s: .82, k: 'c', hs: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, mouth: 'smile', headCls: 'mv', headVars: { o: '78px 96px', '--f': 'rotate(0deg) translateY(-2px)', '--t': 'translateY(2px)', '--d': '.5s' } }) +
      maAdult(166, 148, { s: .66, shirt: MA.red, shirtS: '#B84C3C', style: 'long', face: { look: [-1.6, .4], eyes: 'smile', mouth: 'o' }, armL: 200, aL: { c: 'lp', f: 200, t: 110, d: '3s' } }) +
      maHeart(120, 70, 'fl', { '--d': '3s', '--dl': '1s' }) + maBubble(166, 26, 'Yes!', 't1', -1)
  ],
  cognitive: [
    // A shape puzzle: name each piece as it goes in.
    maRoom({ win: 20, floor: 120 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' +
      '<rect x="102" y="116" width="82" height="22" rx="3" fill="#C9A27C"/><circle cx="118" cy="127" r="7" fill="#A27D58"/><rect x="134" y="120" width="14" height="14" fill="#A27D58"/><path d="M164 134l8-14 8 14z" fill="#A27D58"/>' +
      '<rect x="135" y="121" width="12" height="12" fill="' + MA.teal + '"/><path d="M166 133l6-11 6 11z" fill="' + MA.gold + '"/>' +
      maKid(70, 140, { s: .82, k: 'b', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', look: [1.6, 1.4], mouth: 'smile', armR: 60 }) +
      maG('lp', { '--f': 'translate(-30px,-22px)', '--t': 'none', '--d': '4.4s' }, '<circle cx="118" cy="127" r="6.4" fill="' + MA.red + '"/>') +
      maAdult(206, 150, { sit: 1, s: .58, skin: 'C', hair: '#B9875A', shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk2' } }) + maBubble(176, 26, 'Circle!', 't2', -1),
    // Push the button, and up pops the friend.
    maRoom({ plant: 16, floor: 120 }) + '<rect x="30" y="124" width="190" height="18" rx="8" fill="#E9C9DB"/>' +
      maG('lp', { '--f': 'translateY(18px)', '--t': 'none', '--d': '3s' }, maPic('dog', 150, 104, 1.6)) +
      '<rect x="124" y="112" width="54" height="28" rx="4" fill="' + MA.teal + '"/><rect x="138" y="110" width="26" height="4" fill="' + MA.tealS + '"/>' +
      '<circle cx="134" cy="130" r="4.4" fill="' + MA.red + '"/><circle cx="168" cy="130" r="4.4" fill="' + MA.gold + '"/>' +
      maSitter(96, 140, { s: .8, k: 'd', hs: 'bob', look: [1.6, .6], eyes: 'open', mouth: 'grin', front: 1, armR: 70, aR: { c: 'lp', f: 50, t: 74, d: '3s' } }) +
      maSparkle(176, 90, 'fl', { '--dl': '1.2s' }),
    // Sand, a cup and a funnel.
    maPark({ tree: 210 }) + '<path d="M20 146V120H180V146Z" fill="#C9A27C"/><path d="M26 140Q100 120 174 140V126H26Z" fill="#EAD7A8"/>' +
      maSitter(80, 140, { s: .8, k: 'a', hs: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.6, .8], mouth: 'o', armR: 110, aR: { c: 'mv', f: 100, t: 130, d: '1.6s' }, propR: maCup(0, 6, MA.red, 10) }) +
      '<path d="M114 100h20l-7 12v8h-6v-8z" fill="' + MA.gold + '"/><path class="fl" d="M123 122v6" stroke="#D9BE84" stroke-width="3" stroke-linecap="round"/><path class="fl" style="--dl:.7s" d="M124 124v6" stroke="#D9BE84" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M114 140q10-10 20 0z" fill="#D9BE84"/>'
  ],
  movement: [
    // A ball to throw, roll and kick.
    maPark({ tree: 24 }) +
      maKid(84, 140, { s: .82, k: 'c', hs: 'short', shirt: MA.green, shirtS: MA.greenS, eyes: 'open', look: [1.6, -.6], mouth: 'grin', armR: 150, aR: { c: 'lp', f: 170, t: 70, d: '3s' } }) +
      maG('lp', { '--f': 'none', '--t': 'translate(100px,40px)', '--d': '3s' }, maBall(104, 70, 8, MA.red)) +
      maAdult(206, 146, { s: .62, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.8, 0], mouth: 'grin' }, armL: 60, armR: 30 }),
    // "Ready, set..." a pause, then "Go!" and a push.
    maPark({ bush: 200 }) +
      maSwing(110, 140, 104, '<path d="M98 36V104M122 36V104" stroke="#8E9AA6" stroke-width="1.6"/><rect x="94" y="104" width="32" height="6" rx="2" fill="' + MA.red + '"/>' +
        maKid(110, 126, { s: .72, k: 'b', hs: 'puff', shirt: MA.yellow, shirtS: MA.yellowS, eyes: 'happy', mouth: 'grin', armL: 170, armR: 170 }), 'lp', { o: '110px 36px', '--f': 'rotate(-6deg)', '--t': 'rotate(18deg)', '--d': '4.4s', '--dl': '2.2s' }) +
      maAdult(50, 148, { s: .66, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [1.8, 0], mouth: 'talk', mouthCls: 'tk' }, armR: 74 }) +
      maBubble(56, 26, 'Ready, set...', 't1', 1) + maBubble(56, 26, 'Go!', 't2', 1),
    // Steps, holding hands.
    maRoom({ floor: 126 }) + maStairs(110, 140, 4, 26, 16) +
      maG('lp', { '--f': 'none', '--t': 'translate(26px,-16px)', '--d': '3s' }, maKid(104, 140, { s: .78, k: 'd', hs: 'pig', shirt: MA.pink, shirtS: '#963A65', look: [1.4, -.6], mouth: 'smile', armL: 40 })) +
      maAdult(60, 146, { s: .66, skin: 'B', hair: MA.hairB, shirt: MA.teal, shirtS: MA.tealS, face: { look: [1.6, .8], mouth: 'smile' }, armR: 60, aR: { c: 'lp', f: 60, t: 80, d: '3s' } }),
    // Praise the spoon work. You pick the foods; they pick how much.
    maKitchen() + maChair(70, 146, { baby: { k: 'a', hs: 'short', look: [0, -.6], mouth: 'o', front: 1, armR: 30, aR: { c: 'lp', f: 30, t: 200, d: '3.4s' }, propR: maSpoon(10) },
      onTray: '<ellipse cx="54" cy="84" rx="12" ry="3.4" fill="#fff"/><circle cx="50" cy="82" r="2.4" fill="#7FAF82"/><circle cx="56" cy="82" r="2.4" fill="' + MA.red + '"/><path d="M58 83h6" stroke="#E8C37A" stroke-width="3"/>' }) +
      maAdult(178, 148, { s: .66, skin: 'C', hair: '#B9875A', style: 'long', shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, .6], eyes: 'smile', mouth: 'talk', mouthCls: 'tk' } }) +
      maBubble(170, 26, 'Great spoon work!', '', -1)
  ]
};

MS_ANIM['30m'] = {
  social: [
    // A play date at the park: two children and a ball.
    maPark({ tree: 214 }) + '<rect x="160" y="96" width="60" height="6" rx="2" fill="#B98A5E"/><path d="M166 102v14M214 102v14" stroke="#8D6748" stroke-width="4"/>' +
      maAdult(178, 126, { sit: 1, s: .5, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.6, .4], mouth: 'talk', mouthCls: 'tk' } }) +
      maAdult(206, 126, { sit: 1, s: .5, skin: 'B', hair: MA.hairB, shirt: MA.gold, shirtS: MA.goldS, face: { look: [-1.6, .4], mouth: 'smile' } }) +
      maKid(40, 140, { s: .86, k: 'a', hs: 'bob', shirt: MA.pink, shirtS: '#963A65', look: [1.6, 0], mouth: 'grin', armR: 70 }) +
      maKid(130, 140, { s: .86, k: 'c', hs: 'short', shirt: MA.green, shirtS: MA.greenS, look: [-1.6, 0], mouth: 'grin', armL: 70 }) +
      maG('mv', { '--f': 'none', '--t': 'translateX(64px)', '--d': '1.8s' }, maBall(54, 130, 7, MA.red)),
    // Free play: they build something of their own and show you.
    maRoom({ win: 160, floor: 120 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maBlock(110, 140, 14, MA.red) + maBlock(124, 140, 14, MA.gold) + maBlock(117, 126, 14, MA.teal) + '<path d="M106 112L117 100 128 112z" fill="' + MA.pink + '"/>' +
      maKid(74, 140, { s: .86, k: 'd', hs: 'pig', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.6, -.4], mouth: 'grin', armL: 150, armR: 100, aL: { f: 140, t: 165, d: '.5s' } }) +
      maAdult(190, 150, { sit: 1, s: .6, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .4], eyes: 'smile', mouth: 'grin' } }) +
      maBubble(70, 34, 'Look!', 't1', 1) + maBubble(184, 26, 'Wow! A castle!', 't2', -1),
    // A clean-up song, then the same calm bedtime every night.
    maG('fa rm-hide', { '--d': '7s' }, maRoom({ floor: 120 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' + maBin(150, 140, 36, 24, '#7FB7D0') + maBlock(190, 140, 11, MA.red) +
      maKid(116, 140, { s: .86, k: 'b', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, look: [1.4, 1], mouth: 'o', mouthCls: 'tk', armR: 50, aR: { c: 'lp', f: 20, t: 70, d: '3.5s' }, propR: maBlock(0, 6, 10, MA.gold) }) + maNote(80, 70, 0) + maNote(94, 56, 1.4, 12)) +
    maG('fb rm-show', { '--d': '7s' }, '<rect width="240" height="150" rx="12" fill="#3E4A66"/><circle cx="200" cy="30" r="10" fill="#F6E7A6"/><circle cx="205" cy="27" r="9" fill="#3E4A66"/><path d="M0 120H240V138Q240 150 228 150H12Q0 150 0 138Z" fill="#5A5470"/>' +
      '<rect x="40" y="92" width="130" height="30" rx="6" fill="#8FB8C9"/><rect x="40" y="80" width="12" height="44" rx="4" fill="#8D6748"/><rect x="48" y="86" width="30" height="14" rx="6" fill="#fff"/>' +
      '<g transform="translate(46 64) scale(.8)">' + maKidHead({ k: 'b', hs: 'short', eyes: 'shut', mouth: 'smile' }) + '</g><path d="M74 96Q110 86 168 94V122H74Z" fill="#B4CFE0"/>' +
      maAdult(196, 152, { sit: 1, s: .58, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.6, .8], mouth: 'talk', mouthCls: 'tk' }, armL: 40, propL: '<rect x="-10" y="-2" width="20" height="14" rx="2" fill="' + MA.red + '"/>' }) +
      '<text class="fl" x="96" y="66" font-size="10" fill="#F6E7A6" font-family="system-ui,sans-serif">z</text>')
  ],
  language: [
    // At the library: read together and name the colors.
    maShelfWall() + '<rect x="70" y="118" width="110" height="8" rx="3" fill="#C9A27C"/>' +
      maAdult(160, 150, { sit: 1, s: .62, skin: 'B', hair: MA.hairB, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.4, 1.4], mouth: 'talk', mouthCls: 'tk1' }, armL: -30 }) +
      maKid(96, 146, { s: .84, k: 'a', hs: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, look: [1, 1.4], mouth: 'o', mouthCls: 'tk2', armR: 60 }) +
      maBook(130, 136, 48, 'apple', MA.gold) + maBubble(160, 24, 'What color?', 't1', -1) + maBubble(80, 50, 'Red!', 't2', 1),
    // Add the action: "Doggie!" becomes "The doggie is running!"
    maPark({ tree: 20 }) +
      maG('mv', { '--f': 'translateX(-20px)', '--t': 'translateX(40px)', '--d': '2.4s' }, maDog(150, 138, .9, 1)) +
      maKid(56, 140, { s: .84, k: 'c', hs: 'puff', shirt: MA.red, shirtS: '#B84C3C', look: [1.6, 0], mouth: 'o', mouthCls: 'tk1', armR: 90 }) +
      maBubble(70, 40, 'Doggie!', 't1', 1) + maBubble(150, 40, 'The doggie is running!', 't2', -1),
    // Who, what and where questions about the story.
    maRoom({ win: 20, floor: 120 }) + maCouch(140, 148, 140, '#C27A63') +
      maAdult(170, 150, { sit: 1, s: .62, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1, 1.4], mouth: 'talk', mouthCls: 'tk1' }, armL: -40 }) +
      maSitter(118, 138, { s: .8, k: 'b', hs: 'curly', look: [1, 1], mouth: 'o', mouthCls: 'tk2', armR: 60 }) +
      maBook(144, 134, 48, null, MA.teal) + maPic('tree', 132, 120, 1.3) + maPic('bear', 140, 124, .9) + maPic('sun', 158, 118, 1) +
      maBubble(170, 26, 'Who is hiding?', 't1', -1) + maBubble(80, 50, 'Bear!', 't2', 1),
    // Turn-taking, shown: "My turn... your turn!"
    maRoom({ plant: 206, floor: 118 }) + '<rect x="16" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(56, 140, { s: .84, k: 'd', hs: 'bob', look: [1.6, .6], mouth: 'grin', armR: 60 }) +
      maAdult(178, 152, { sit: 1, s: .64, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk' }, armL: 60 }) +
      maG('mv', { '--f': 'none', '--t': 'translateX(-74px)', '--d': '2.2s' }, maPic('car', 150, 134, 1.6)) +
      maBubble(170, 26, 'My turn...', 't1', -1) + maBubble(170, 26, 'Your turn!', 't2', -1)
  ],
  cognitive: [
    // A big box becomes a car.
    maRoom({ win: 160, floor: 118 }) +
      maKid(100, 136, { s: .84, k: 'a', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', eyes: 'happy', mouth: 'grin', armL: -40, armR: -40, front: 1 }) +
      maG('sh', { '--f': 'translateY(-1.5px)', '--t': 'translateY(1.5px)', '--d': '1s' }, maBox(100, 140, 70, 32) + '<circle cx="76" cy="140" r="7" fill="#3D4148"/><circle cx="124" cy="140" r="7" fill="#3D4148"/><circle cx="76" cy="140" r="2.4" fill="#9AA3AD"/><circle cx="124" cy="140" r="2.4" fill="#9AA3AD"/>') +
      maG('mv', { o: '100px 104px', '--f': 'rotate(-20deg)', '--t': 'rotate(20deg)', '--d': '.8s' }, '<circle cx="100" cy="104" r="9" fill="#fff" stroke="#CDBFA8" stroke-width="2"/><path d="M91 104h18M100 104v9" stroke="#CDBFA8" stroke-width="2"/>') +
      '<path d="M36 112h-14M40 124h-20M38 136h-12" stroke="#CDBFA8" stroke-width="2" stroke-linecap="round"/>' + maBubble(150, 40, 'Vroom!', 't1', -1),
    // Let them try their own way first; you wait nearby.
    maRoom({ plant: 16, floor: 120 }) + '<rect x="30" y="124" width="190" height="18" rx="8" fill="' + MA.mat + '"/>' +
      '<rect x="104" y="118" width="40" height="22" rx="3" fill="' + MA.teal + '"/><rect x="113" y="114" width="12" height="5" rx="1" fill="#1F5466"/>' +
      maKid(84, 140, { s: .84, k: 'b', hs: 'puff', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.4, 1], mouth: 'o', armR: 74 }) +
      maG('fa rm-hide', { '--d': '5s' }, maG('sh', { o: '119px 106px', '--f': 'rotate(-18deg)', '--t': 'rotate(18deg)', '--d': '1.6s' }, '<rect x="110" y="96" width="18" height="9" rx="1" fill="' + MA.red + '"/>')) +
      maG('fb rm-show', { '--d': '5s' }, '<rect x="113" y="110" width="12" height="9" rx="1" fill="' + MA.red + '"/>' + maSparkle(140, 96, 'fl')) +
      maAdult(194, 150, { sit: 1, s: .6, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .6], mouth: 'smile' } }),
    // Follow the leader: tiptoe, turn, walk backward, then they lead.
    maPark({ bush: 30 }) +
      maG('mv', { '--f': 'translateX(-20px)', '--t': 'translateX(30px)', '--d': '3s' },
        maAdult(150, 146, { s: .66, shirt: MA.teal, shirtS: MA.tealS, style: 'long', walk: .6, face: { eyes: 'smile', mouth: 'grin' }, armL: 150, armR: 150 }) +
        maKid(96, 140, { s: .84, k: 'c', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', walk: .6, eyes: 'happy', mouth: 'grin', armL: 150, armR: 150 })),
    // "Can you find the red crayon?" And which ball is big, which is small.
    maRoom({ win: 160, floor: 120 }) + '<rect x="30" y="124" width="190" height="18" rx="8" fill="' + MA.mat + '"/>' +
      '<rect x="120" y="120" width="40" height="18" rx="2" fill="' + MA.gold + '"/><path d="M126 120v-10l2-3 2 3v10M134 120v-10l2-3 2 3v10M142 120v-10l2-3 2 3v10M150 120v-10l2-3 2 3v10" fill="' + MA.teal + '"/><path d="M142 120v-10l2-3 2 3v10" fill="' + MA.green + '"/>' +
      maKid(84, 140, { s: .84, k: 'd', hs: 'pig', shirt: MA.pink, shirtS: '#963A65', look: [1.6, .2], mouth: 'grin', armR: 60, aR: { c: 'lp', f: 60, t: 140, d: '4.4s' }, propR: '<path d="M-2 -10h4v12h-4z" fill="' + MA.red + '"/><path d="M-2 -10l2-4 2 4z" fill="' + MA.red + '"/>' }) +
      maBall(186, 132, 10, MA.teal) + maBall(206, 136, 5, MA.teal) +
      maBubble(150, 26, 'Find the red crayon?', 't1', -1) + maBubble(60, 40, 'Red!', 't2', 1)
  ],
  movement: [
    // Lids to twist off and on.
    maKitchen() +
      maKid(90, 146, { s: .7, k: 'b', hs: 'short', shirt: MA.green, shirtS: MA.greenS, look: [1.6, 1], mouth: 'o', part: 'body' }) +
      maTable(120, 148, 160, 34) + '<rect x="116" y="100" width="22" height="16" rx="3" fill="#DDEBF3" stroke="#AFC6D3"/><circle cx="122" cy="109" r="2.4" fill="' + MA.red + '"/><circle cx="130" cy="110" r="2.4" fill="' + MA.gold + '"/>' +
      maG('mv', { o: '127px 97px', '--f': 'rotate(-30deg)', '--t': 'rotate(30deg)', '--d': '.8s' }, '<rect x="114" y="93" width="26" height="8" rx="2" fill="' + MA.red + '"/><path d="M118 93v8M124 93v8M130 93v8M136 93v8" stroke="#B84C3C"/>') +
      maKid(90, 146, { s: .7, part: 'arms', k: 'b', shirt: MA.green, armL: -110, armR: 104 }) +
      '<path d="M166 114h14l-2-10h-10z" fill="#9AA3AD"/><path d="M60 114h16" stroke="#C9A27C" stroke-width="4"/><ellipse cx="80" cy="114" rx="5" ry="2.6" fill="#C9A27C"/>',
    // Two outfits to pick from, and a jacket they take off themselves.
    maRoom({ plant: 206, floor: 120 }) +
      maG('fa rm-hide', { '--d': '6s' }, maKid(90, 140, { s: .86, k: 'a', hs: 'bob', shirt: MA.red, shirtS: '#B84C3C', look: [0, -.4], mouth: 'o', armL: 30, armR: 30, aL: { f: 20, t: 40, d: '.6s' } })) +
      maG('fb rm-show', { '--d': '6s' }, maKid(90, 140, { s: .86, k: 'a', hs: 'bob', shirt: MA.yellow, shirtS: MA.yellowS, eyes: 'happy', mouth: 'grin', armR: 120, propR: '<path d="M-10 0h20l4 6-4 2v16h-16V8l-4-2z" fill="' + MA.red + '"/>' })) +
      '<path d="M150 60h70" stroke="#B99A73" stroke-width="3"/><path d="M164 60v6M206 60v6" stroke="#8E9AA6" stroke-width="1.6"/>' +
      '<path d="M154 66h20l5 7-5 2v20h-20V75l-5-2z" fill="' + MA.teal + '"/><path d="M196 66h20l5 7-5 2v20h-20V75l-5-2z" fill="' + MA.pink + '"/>',
    // Run, climb and jump in a safe spot.
    maPark({ tree: 24 }) + maSlide(140, 128) +
      maG('lp', { '--f': 'none', '--t': 'translateY(-22px)', '--d': '1.4s' }, maKid(96, 140, { s: .84, k: 'c', hs: 'curly', shirt: MA.gold, shirtS: MA.goldS, eyes: 'happy', mouth: 'grin', armL: 150, armR: 150 })) +
      '<ellipse cx="96" cy="142" rx="12" ry="2.4" fill="#86B46E"/>',
    // Turn one page at a time.
    maRoom({ win: 20, floor: 120 }) + '<rect x="40" y="114" width="160" height="8" rx="3" fill="#C9A27C"/>' +
      maKid(84, 146, { s: .7, k: 'd', hs: 'pig', shirt: MA.teal, shirtS: MA.tealS, look: [1, 1.6], mouth: 'smile', part: 'body' }) +
      maAdult(170, 154, { sit: 1, s: .6, shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.4, 1.4], mouth: 'smile' } }) +
      maTable(120, 148, 160, 34) + maBook(124, 114, 56, 'duck', MA.red) +
      maG('fa rm-hide', { '--d': '4s' }, '<path d="M124 112V80Q138 76 150 80V112Q138 108 124 112Z" fill="#F7F1E6" stroke="#E5D6BD"/>') +
      maG('fb rm-show', { '--d': '4s' }, '<path d="M124 112V80Q110 76 98 80V112Q110 108 124 112Z" fill="#F7F1E6" stroke="#E5D6BD"/>') +
      maKid(84, 146, { s: .7, part: 'arms', k: 'd', shirt: MA.teal, armL: 20, armR: -60, aR: { c: 'lp', f: -80, t: -30, d: '4s' } })
  ]
};

function maBanana(x, y, k){ return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')"><path d="M-10-2Q0 8 12-6Q4 2-8-4Z" fill="#F2D04C" stroke="#D9B32E" stroke-width=".8"/><path d="M12-6l2-2" stroke="#6E4A2E" stroke-width="1.6" stroke-linecap="round"/></g>'; }
function maNightWin(x, y){ return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-4" y="-3" width="68" height="5" rx="2" fill="#C9B79C"/><rect width="60" height="48" rx="2" fill="#3E4A66" stroke="#fff" stroke-width="3"/><path d="M30 0V48M0 24H60" stroke="#fff" stroke-width="2"/><circle cx="46" cy="12" r="6" fill="#F6E7A6"/><circle cx="49" cy="10" r="5.4" fill="#3E4A66"/></g>'; }
MS_ANIM['36m'] = {
  social: [
    // Name the feeling, then a calm-down step: a big breath with a favorite teddy.
    maRoom({ win: 170, floor: 118 }) + '<rect x="16" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maAdult(176, 152, { sit: 1, s: .64, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk' }, armL: 40 }) +
      maG('fa rm-hide', { '--d': '7s' }, maKid(88, 140, { s: .86, k: 'b', hs: 'curly', shirt: MA.red, shirtS: '#B84C3C', eyes: 'cry', mouth: 'cry', armL: 20, armR: 20 }) + maBubble(170, 26, 'You feel sad.', 't1', -1)) +
      maG('fb rm-show', { '--d': '7s' }, maKid(88, 140, { s: .86, k: 'b', hs: 'curly', shirt: MA.red, shirtS: '#B84C3C', eyes: 'shut', mouth: 'o', armL: -40, armR: -40, front: 1 }) + maTeddy(88, 114, .9) +
        maG('lp', { o: '56px 70px', '--f': 'scale(.4)', '--t': 'scale(1.3)', '--d': '3.5s' }, '<path d="M50 72q-6-4-2-9q1-6 8-4q5-3 8 2q6 1 3 7z" fill="#fff" stroke="#CDBFA8"/>') + maBubble(170, 26, 'Big breath in...', 't1', -1)),
    // Time with other children: two friends build one tower together.
    maRoom({ win: 20, floor: 118 }) + '<rect x="20" y="124" width="200" height="18" rx="8" fill="#E9C9DB"/>' +
      maBlock(120, 140, 14, MA.red) + maBlock(120, 126, 14, MA.gold) + maBlock(120, 112, 14, MA.teal) +
      maSitter(72, 140, { s: .9, k: 'a', hs: 'pig', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.6, -.4], mouth: 'grin', armR: 60, aR: { c: 'lp', f: 40, t: 140, d: '3s' }, propR: maBlock(0, 7, 13, MA.green) }) +
      maSitter(170, 140, { s: .9, k: 'c', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, look: [-1.6, -.4], eyes: 'happy', mouth: 'grin', armL: 70 }) +
      maHeart(116, 70, 'fl', { '--dl': '1s' }, 13)
  ],
  language: [
    // Say it back as a longer sentence: "Need nana!" becomes "You want a banana."
    maKitchen() + maBowl(120, 82, '#E9C9B4') + maBanana(116, 72) + maBanana(124, 70, .9) +
      maKid(84, 140, { s: .86, k: 'd', hs: 'bob', shirt: MA.green, shirtS: MA.greenS, look: [1.6, -1.2], mouth: 'o', mouthCls: 'tk1', armR: 130 }) +
      maAdult(180, 150, { shirt: MA.yellow, shirtS: MA.yellowS, skin: 'B', hair: MA.hairB, style: 'curly', face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk2' }, armL: 30 }) +
      maBubble(60, 28, 'Need nana!', 't1', 1) + maBubble(170, 28, 'You want a banana!', 't2', -1),
    // Answer their questions: "Where is the sun?"
    maRoom({ floor: 118 }) + maNightWin(14, 18) +
      maKid(104, 140, { s: .86, k: 'a', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, look: [-1.6, -1.6], mouth: 'o', mouthCls: 'tk1', armL: 140 }) +
      maAdult(196, 152, { shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, 0], mouth: 'talk', mouthCls: 'tk2' } }) +
      '<g class="fl" style="--dl:.6s"><path d="M46 42l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#F6E7A6"/></g>' +
      maBubble(150, 22, 'Where is the sun?', 't1', -1) + maBubble(150, 22, 'It went to sleep!', 't2', 1),
    // What's happening in the picture? The dog chases the ball.
    maRoom({ plant: 206, floor: 120 }) +
      '<rect x="66" y="34" width="108" height="66" rx="4" fill="' + MA.gold + '"/><rect x="70" y="38" width="100" height="58" rx="2" fill="#fff"/><path d="M120 38v58" stroke="#E6DCCB"/><path d="M70 86h100" stroke="#A9CF8E" stroke-width="10"/>' +
      maG('mv', { '--f': 'translateX(-8px)', '--t': 'translateX(18px)', '--d': '1.4s' }, maDog(110, 84, .52, 1) + maBall(138, 79, 4.5, MA.red)) +
      maKid(42, 146, { s: .86, k: 'c', hs: 'puff', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.6, -.6], mouth: 'o', mouthCls: 'tk2', armR: 120 }) +
      maAdult(206, 152, { s: .62, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, 0], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(170, 16, 'What is he doing?', 't1', -1) + maBubble(70, 16, 'He chases the ball!', 't2', 1),
    // Their name and age: "I'm Sam. I'm 3!"
    maRoom({ win: 20, floor: 118 }) + maTable(130, 146, 120, 34) +
      '<rect x="112" y="96" width="36" height="16" rx="3" fill="#F7D9E6"/><rect x="112" y="96" width="36" height="5" rx="2" fill="#fff"/><path d="M122 96v-9M130 96v-9M138 96v-9" stroke="' + MA.teal + '" stroke-width="2.4"/>' +
      maG('sh', { '--f': 'scaleY(.8)', '--t': 'scaleY(1.15)', '--d': '.4s', o: '130px 87px' }, '<path d="M122 87q-2-3 0-6q2 3 0 6M130 87q-2-3 0-6q2 3 0 6M138 87q-2-3 0-6q2 3 0 6" fill="#F2B632"/>') +
      maKid(66, 146, { s: .9, k: 'b', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', eyes: 'happy', mouth: 'grin', mouthCls: 'tk2', armL: 150, aL: { c: 'lp', f: 100, t: 165, d: '4.4s' }, propL: '<path d="M-2-4v-6M0-4v-7M2-4v-6" stroke="' + MK.b[0] + '" stroke-width="2" stroke-linecap="round"/>' }) +
      maAdult(196, 152, { shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, .4], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(180, 24, 'How old are you?', 't1', -1) + maBubble(76, 24, "I'm Sam. I'm 3!", 't2', 1),
    // Songs and rhymes: twinkle, twinkle with your hands.
    '<rect width="240" height="150" rx="12" fill="#E9E3F2"/>' + maNightWin(90, 14) + '<path d="M0 118H240V138Q240 150 228 150H12Q0 150 0 138Z" fill="' + MA.floor + '"/>' +
      maSparkle(104, 30, 'lp', { o: '104px 30px', '--f': 'scale(.6)', '--t': 'scale(1.2)', '--d': '1.2s' }, '#F6E7A6') + maSparkle(122, 48, 'lp', { o: '122px 48px', '--f': 'scale(1.2)', '--t': 'scale(.6)', '--d': '1.2s' }, '#F6E7A6') +
      maSitter(66, 140, { s: .92, k: 'd', hs: 'pig', shirt: MA.pink, shirtS: '#963A65', look: [1.2, -1], mouth: 'o', mouthCls: 'tk', armL: 150, armR: 150, aL: { c: 'sh', f: 140, t: 160, d: '.5s' }, aR: { c: 'sh', f: 140, t: 160, d: '.5s' } }) +
      maAdult(178, 152, { sit: 1, s: .64, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.4, -.6], mouth: 'talk', mouthCls: 'tk' }, armL: 150, armR: 150, aL: { c: 'sh', f: 140, t: 160, d: '.5s' }, aR: { c: 'sh', f: 140, t: 160, d: '.5s' } }) +
      maNote(110, 80, 0) + maNote(130, 70, 1.4, 12)
  ],
  cognitive: [
    // A box of paper and crayons: draw shapes side by side.
    maRoom({ win: 176, floor: 118 }) +
      '<path d="M96 140L108 40M144 140L132 40M120 40V140" stroke="#B98A5E" stroke-width="4" stroke-linecap="round"/><rect x="92" y="42" width="56" height="62" rx="2" fill="#fff" stroke="#E2D6C2"/><rect x="90" y="104" width="60" height="5" rx="2" fill="#B98A5E"/>' +
      '<circle cx="106" cy="58" r="8" fill="none" stroke="' + MA.teal + '" stroke-width="2"/><rect x="124" y="50" width="16" height="16" fill="none" stroke="' + MA.green + '" stroke-width="2"/>' +
      maG('fb rm-show', { '--d': '5s' }, '<path d="M108 96l12-20 12 20z" fill="none" stroke="' + MA.red + '" stroke-width="2"/>') +
      '<rect x="166" y="132" width="22" height="10" rx="2" fill="#D2A774"/><path d="M170 132v-5M176 132v-6M182 132v-4" stroke-width="3" stroke-linecap="round" stroke="' + MA.gold + '"/>' +
      maKid(64, 142, { s: .9, k: 'a', hs: 'bob', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.6, .4], mouth: 'smile', armR: 112, aR: { c: 'sh', f: 100, t: 124, d: '.5s' }, propR: '<path d="M0 0v-9" stroke="' + MA.red + '" stroke-width="2.6" stroke-linecap="round"/>' }) +
      maAdult(196, 152, { shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, 0], eyes: 'smile', mouth: 'talk', mouthCls: 'tk' }, armL: 60 }) +
      maBubble(196, 26, 'A triangle!', 't2', -1),
    // A few clear rules: show what to do instead, then praise.
    maRoom({ plant: 206, floor: 118 }) + '<rect x="16" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' + maBlock(126, 140, 13, MA.gold) +
      maG('fa rm-hide', { '--d': '7s' }, maKid(86, 140, { s: .86, k: 'c', hs: 'short', shirt: MA.green, shirtS: MA.greenS, look: [1.6, -.6], mouth: 'grin', armR: 160, propR: maBlock(0, 6, 12, MA.red) }) +
        maBubble(170, 26, 'Blocks are for building.', 't1', -1)) +
      maG('fb rm-show', { '--d': '7s' }, maBlock(126, 127, 13, MA.red) + maKid(86, 140, { s: .86, k: 'c', hs: 'short', shirt: MA.green, shirtS: MA.greenS, look: [1.6, .6], eyes: 'happy', mouth: 'grin', armR: 70 }) +
        maBubble(170, 26, 'Great building!', 't2', -1) + maSparkle(140, 100, 'fl')) +
      maAdult(190, 152, { sit: 1, s: .62, skin: 'B', hair: MA.hairB, shirt: MA.yellow, shirtS: MA.yellowS, style: 'curly', face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk' }, armL: 60 })
  ],
  movement: [
    // Squish, pinch and roll playdough.
    maRoom({ win: 20, floor: 118 }) +
      maKid(92, 140, { s: .84, k: 'd', hs: 'curly', shirt: MA.teal, shirtS: MA.tealS, look: [.4, 1.6], mouth: 'o', part: 'body' }) +
      maAdult(172, 150, { s: .64, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.4, 1.6], eyes: 'smile', mouth: 'grin' }, armL: -20, aL: { c: 'sh', f: -26, t: -14, d: '.4s' } }) + maTable(120, 148, 180, 34) +
      maG('mv', { '--f': 'translateX(-4px)', '--t': 'translateX(4px)', '--d': '.6s' }, '<rect x="79" y="108" width="26" height="6" rx="3" fill="' + MA.pink + '"/>' +
        maKid(92, 140, { s: .84, part: 'arms', k: 'd', shirt: MA.teal, armL: -14, armR: -14 })) +
      '<circle cx="140" cy="108" r="6" fill="' + MA.gold + '"/><circle cx="154" cy="110" r="4" fill="' + MA.gold + '"/>' +
      maBubble(120, 26, 'Roll a snake!', 't1', -1),
    // Two steps at a time: "Shoes, then coat!"
    maRoom({ floor: 118 }) + maDoor(186, 118) + '<path d="M150 46h26" stroke="#8D6748" stroke-width="3"/><path d="M156 46v6M170 46v6" stroke="#8D6748" stroke-width="2"/>' +
      maG('fa rm-hide', { '--d': '7s' }, '<path d="M160 52q-8 2-8 18h20q0-16-8-18z" fill="' + MA.red + '"/>' +
        maSitter(88, 140, { s: .9, k: 'b', hs: 'puff', shirt: MA.yellow, shirtS: MA.yellowS, look: [-.6, 1.6], mouth: 'o', armL: -20, armR: 40 }) + '<ellipse cx="66" cy="137" rx="6" ry="3.6" fill="' + MA.teal + '"/>') +
      maG('fb rm-show', { '--d': '7s' }, maKid(88, 140, { s: .9, k: 'b', hs: 'puff', shirt: MA.red, shirtS: '#B84C3C', shoe: MA.teal, eyes: 'happy', mouth: 'grin', armL: 150, armR: 150 }) +
        '<path d="M88 104v24" stroke="#B84C3C" stroke-width="1.4"/>' + maSparkle(60, 70, 'fl')) +
      maAdult(28, 152, { s: .62, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [1.8, .6], mouth: 'talk', mouthCls: 'tk' } }) +
      maBubble(120, 20, 'Shoes, then coat!', 't1', -1),
    // Cooking together: they stir, you chop.
    maKitchen({ counter: 96 }) + '<rect x="50" y="128" width="40" height="14" rx="2" fill="#C9A27C"/>' + maBowl(96, 94, '#7FB7D0', '#F3DC9E') +
      maKid(70, 128, { s: .78, k: 'a', hs: 'short', shirt: MA.green, shirtS: MA.greenS, look: [1.6, 1.2], mouth: 'grin', part: 'body' }) +
      maKid(70, 128, { s: .78, part: 'arms', k: 'a', shirt: MA.green, armL: 20, armR: 58, aR: { c: 'lp', f: 40, t: 78, d: '1.2s' }, propR: maSpoon(16, '#B98A5E') }) +
            maAdult(142, 150, { shirt: MA.teal, shirtS: MA.tealS, skin: 'B', hair: MA.hairB, style: 'curly', face: { look: [-1.6, 1], mouth: 'talk', mouthCls: 'tk' }, armL: 70 }) + maBowl(96, 94, '#7FB7D0', '#F3DC9E').replace(/<ellipse[^>]*>/, '') +
      maBubble(150, 24, 'Stir, stir, stir!', 't1', -1)
  ]
};

// A table seen a little from above, so what's on it shows; top from y to y + 16, legs to the floor at f.
function maDesk(x0, x1, y, f){ return '<path d="M' + x0 + ' ' + y + 'H' + x1 + 'L' + (x1 + 12) + ' ' + (y + 16) + 'H' + (x0 - 12) + 'Z" fill="#D6B48C"/><rect x="' + (x0 - 12) + '" y="' + (y + 16) + '" width="' + (x1 - x0 + 24) + '" height="6" rx="2" fill="#B98A5E"/><path d="M' + (x0 - 4) + ' ' + (y + 22) + 'V' + f + 'M' + (x1 + 4) + ' ' + (y + 22) + 'V' + f + '" stroke="#B98A5E" stroke-width="5" stroke-linecap="round"/>'; }
function maPaper(x0, x1, y){ return '<path d="M' + x0 + ' ' + y + 'H' + x1 + 'L' + (x1 + 5) + ' ' + (y + 12) + 'H' + (x0 - 5) + 'Z" fill="#fff" stroke="#E2D6C2" stroke-width=".8"/>'; }
var maCrown = '<path d="M8 6L10 -4 15 2 20 -6 25 2 30 -4 32 6Z" fill="' + MA.gold + '" stroke="' + MA.goldS + '" stroke-width=".8"/><circle cx="20" cy="1" r="1.6" fill="' + MA.red + '"/>';
MS_ANIM['48m'] = {
  social: [
    // Dress-up and pretend: a crown and cape, and you join in with a pot for a hat.
    maRoom({ win: 20, floor: 118 }) + '<rect x="160" y="122" width="22" height="12" rx="3" fill="#9AA3AD"/><path d="M182 126h10" stroke="#7B848E" stroke-width="3" stroke-linecap="round"/>' +
      maKid(92, 142, { s: .94, k: 'c', hs: 'puff', shirt: MA.yellow, shirtS: MA.yellowS, cape: MA.red, hat: maCrown, eyes: 'happy', mouth: 'grin', mouthCls: 'tk1', armR: 150, aR: { c: 'lp', f: 120, t: 165, d: '2s' }, propR: '<path d="M0 0v-16" stroke="' + MA.gold + '" stroke-width="2.4" stroke-linecap="round"/><path d="M0-22l1.6 4 4 .6-3 2.6.8 4L0-13l-3.4 2.2.8-4-3-2.6 4-.6z" fill="' + MA.gold + '"/>' }) +
      maAdult(184, 152, { sit: 1, s: .64, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, 0], eyes: 'smile', mouth: 'talk', mouthCls: 'tk2' }, hat: '<path d="M4 10Q25-6 46 10Z" fill="#9AA3AD"/><path d="M46 8h10" stroke="#7B848E" stroke-width="3.4" stroke-linecap="round"/>', armL: 120 }) +
      maBubble(70, 30, 'I am the queen!', 't1', 1) + maBubble(176, 30, 'Yes, Your Majesty!', 't2', -1),
    // Play groups: friends at the park, taking turns on the slide.
    maPark({ tree: 214 }) + maSlide(70, 132) +
      maG('lp', { '--f': 'none', '--t': 'translate(38px,50px)', '--d': '3s' }, maSitter(106, 76, { s: .7, k: 'a', hs: 'pig', shirt: MA.pink, shirtS: '#963A65', eyes: 'happy', mouth: 'grin', armL: 120, armR: 120 })) +
      maKid(48, 134, { s: .8, k: 'b', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, look: [1.6, -1], mouth: 'grin', armR: 150 }) +
      maKid(200, 134, { s: .8, k: 'c', hs: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, look: [-1.6, -.6], eyes: 'happy', mouth: 'grin', armL: 120, aL: { c: 'sh', f: 110, t: 150, d: '.6s' } }),
    // Name a friend's feelings, and suggest a kind thing to do.
    maRoom({ plant: 16, floor: 118 }) + '<rect x="16" y="124" width="210" height="18" rx="8" fill="' + MA.mat + '"/>' +
      maSitter(176, 140, { s: .86, k: 'a', hs: 'bob', shirt: MA.green, shirtS: MA.greenS, eyes: 'cry', mouth: 'cry', armL: -20, armR: -20 }) +
      maG('lp', { '--f': 'none', '--t': 'translateX(26px)', '--d': '6s' }, maKid(88, 140, { s: .86, k: 'd', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, look: [1.6, .4], mouth: 'smile', walk: .5, armR: 80, propR: maTeddy(0, 8, .6) })) +
      maAdult(36, 152, { s: .62, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [1.8, .4], mouth: 'talk', mouthCls: 'tk' } }) +
      maBubble(100, 30, 'Mia is sad. Bring her a teddy?', 't1', 1),
    // Say briefly why not, then offer two safe choices.
    maRoom({ win: 120, floor: 118 }) +
      maG('fa rm-hide', { '--d': '7s' }, maCouch(80, 136, 96, '#C27A63') + maKid(80, 104, { s: .86, k: 'b', hs: 'puff', shirt: MA.red, shirtS: '#B84C3C', eyes: 'happy', mouth: 'grin', armL: 150, armR: 150 }) +
        maBubble(170, 26, 'You might fall.', 't1', -1)) +
      maG('fb rm-show', { '--d': '7s' }, '<rect x="30" y="128" width="96" height="14" rx="6" fill="' + MA.teal + '"/><ellipse cx="60" cy="122" rx="16" ry="7" fill="#E9C9DB"/>' +
        maG('lp', { '--f': 'none', '--t': 'translateY(-14px)', '--d': '.8s' }, maKid(90, 132, { s: .86, k: 'b', hs: 'puff', shirt: MA.red, shirtS: '#B84C3C', eyes: 'happy', mouth: 'grin', armL: 150, armR: 150 })) +
        maBubble(170, 26, 'The mat or the pillows?', 't2', -1)) +
      maAdult(196, 152, { s: .66, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .2], mouth: 'talk', mouthCls: 'tk' }, armL: 70 }),
    // Simple chores: feeding the pet.
    maKitchen({ counter: 90 }) + '<path d="M140 140q14-8 28 0z" fill="' + MA.red + '"/>' +
      maG('fb rm-show', { '--d': '5s' }, '<path d="M144 138q10-6 20 0" fill="none" stroke="#8D6748" stroke-width="4" stroke-dasharray="2 2"/>') +
      maDog(204, 142, .8, 1) +
      maKid(108, 142, { s: .9, k: 'c', hs: 'pig', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.6, 1.4], mouth: 'grin', armR: 60, aR: { c: 'lp', f: 40, t: 100, d: '2.5s' }, propR: '<path d="M-5 0h14l-2 7H-3z" fill="#9AA3AD"/>' }) +
      maAdult(40, 152, { s: .66, shirt: MA.teal, shirtS: MA.tealS, face: { look: [1.8, .4], eyes: 'smile', mouth: 'talk', mouthCls: 'tk' } }) +
      maBubble(120, 24, 'Thank you, helper!', 't1', 1),
    // Before somewhere new, pretend-play it: a visit to the doctor.
    maRoom({ win: 170, floor: 118 }) + '<rect x="16" y="124" width="210" height="18" rx="8" fill="' + MA.mat + '"/>' + maTeddy(134, 140, 1.5) +
      maSitter(92, 140, { s: .9, k: 'a', hs: 'curly', shirt: '#fff', shirtS: '#D9D2C4', look: [1.6, .6], mouth: 'smile', mouthCls: 'tk2', armR: 70, aR: { c: 'sh', f: 64, t: 78, d: '.8s' },
        propR: '<circle cx="2" cy="4" r="4" fill="#9AA3AD"/>', hat: '<path d="M12 37Q20 50 28 37" fill="none" stroke="#5B6672" stroke-width="1.6"/>' }) +
      maAdult(196, 152, { sit: 1, s: .62, skin: 'B', hair: MA.hairB, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.8, .6], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(150, 24, 'The doctor will listen.', 't1', -1) + maBubble(80, 24, 'Thump, thump!', 't2', 1)
  ],
  language: [
    // Talk in full sentences with grown-up words.
    maRoom({ win: 20, floor: 118 }) +
      maKid(84, 140, { s: .9, k: 'd', hs: 'bob', shirt: MA.green, shirtS: MA.greenS, look: [1.6, -.4], mouth: 'smile', mouthCls: 'tk2' }) +
      maAdult(170, 150, { s: .66, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .2], mouth: 'talk', mouthCls: 'tk1' } }) +
      maDesk(60, 180, 106, 146) + maCup(100, 118, '#7FB7D0') + maCup(140, 118, '#F3DC9E') +
      maBubble(150, 22, 'Would you like milk or water?', 't1', -1) + maBubble(90, 22, 'I would like water, please.', 't2', 1),
    // Dance together and copy each other's moves.
    maRoom({ plant: 110, floor: 118 }) +
      maKid(60, 140, { s: .92, k: 'b', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', eyes: 'happy', mouth: 'grin', armL: 150, armR: 40, aL: { c: 'lp', f: 150, t: 40, d: '2s', dl: '.4s' }, aR: { c: 'lp', f: 40, t: 150, d: '2s', dl: '.4s' } }) +
      maAdult(176, 152, { s: .7, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { eyes: 'smile', mouth: 'grin' }, armL: 150, armR: 40, aL: { c: 'lp', f: 150, t: 40, d: '2s' }, aR: { c: 'lp', f: 40, t: 150, d: '2s' } }) +
      maNote(100, 60, 0) + maNote(130, 48, 1.2, 12) + maNote(118, 76, 2.2, 13),
    // First, next, finally: the steps of washing hands.
    maRoom({ floor: 118 }) + maSink(80, 140) +
      [['1', 'Soap', 162], ['2', 'Scrub', 190], ['3', 'Dry', 218]].map(function(c){ return '<rect x="' + (c[2] - 13) + '" y="50" width="26" height="34" rx="4" fill="#fff" stroke="#CDBFA8"/><text x="' + c[2] + '" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="' + MA.teal + '" font-family="system-ui,sans-serif">' + c[0] + '</text><text x="' + c[2] + '" y="78" text-anchor="middle" font-size="7" fill="' + MA.greenS + '" font-family="system-ui,sans-serif">' + c[1] + '</text>'; }).join('') +
      maG('mv', { '--f': 'none', '--t': 'translateX(56px)', '--d': '3s' }, '<path d="M162 90l-5 7h10z" fill="' + MA.red + '"/>') +
      maKid(80, 140, { s: .78, k: 'a', hs: 'pig', shirt: MA.yellow, shirtS: MA.yellowS, look: [0, 1.6], mouth: 'smile', armL: -30, armR: -30, aL: { c: 'sh', f: -36, t: -22, d: '.3s' }, aR: { c: 'sh', f: -36, t: -22, d: '.3s' } }) +
      maBubble(150, 24, 'First soap, next scrub!', 't1', -1) + maBubble(150, 24, 'Finally, dry!', 't2', -1),
    // Answer "Why?", or look it up together in a book.
    maShelfWall() + '<rect x="0" y="100" width="240" height="2" fill="#E6DCCB"/>' +
      maKid(70, 146, { s: .9, k: 'c', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, look: [1.6, -.6], mouth: 'o', mouthCls: 'tk1', armR: 80 }) +
      maAdult(170, 152, { shirt: MA.yellow, shirtS: MA.yellowS, style: 'curly', face: { look: [-1.4, 1.2], mouth: 'talk', mouthCls: 'tk2' }, armL: -10 }) + maBook(146, 118, 40, 'sun', MA.teal) +
      maBubble(70, 30, 'Why is it rainy?', 't1', 1) + maBubble(170, 30, "Let's look it up!", 't2', -1)
  ],
  cognitive: [
    // Colors and sizes on a walk: "What color is the car?"
    maPark({ tree: 30, sun: false }) + '<rect x="0" y="122" width="240" height="14" fill="#C7C2B8"/>' +
      maG('mv', { '--f': 'translateX(140px)', '--t': 'translateX(-60px)', '--d': '3s' }, '<g transform="translate(70 120) scale(3)">' + maPic('car', 0, 0, 1) + '</g>') +
      maKid(130, 116, { s: .84, k: 'd', hs: 'curly', shirt: MA.pink, shirtS: '#963A65', look: [-1.6, .4], mouth: 'o', mouthCls: 'tk2', armL: 100 }) +
      maAdult(190, 118, { s: .66, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, .4], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(180, 22, 'What color is it?', 't1', -1) + maBubble(80, 22, 'Red! A big car!', 't2', 1),
    // Read and guess what comes next: what will hatch?
    maRoom({ win: 20, floor: 118 }) + maCouch(130, 148, 150, '#8FB8C9') +
      '<rect x="98" y="82" width="64" height="40" rx="3" fill="' + MA.gold + '"/><rect x="101" y="85" width="58" height="34" rx="2" fill="#fff"/>' +
      maG('fa rm-hide', { '--d': '6s' }, '<ellipse cx="130" cy="103" rx="9" ry="12" fill="#F7F1E3" stroke="#D9CDB8"/><path d="M122 100l4 3 4-4 4 4 4-3" fill="none" stroke="#B79E79"/>') +
      maG('fb rm-show', { '--d': '6s' }, '<circle cx="130" cy="102" r="9" fill="#F2D04C"/><circle cx="127" cy="100" r="1.2" fill="' + MA.ink + '"/><circle cx="133" cy="100" r="1.2" fill="' + MA.ink + '"/><path d="M128.6 103l1.4 2 1.4-2z" fill="#E08A3C"/><path d="M120 112q10 6 20 0" fill="#F7F1E3"/>') +
      maSitter(72, 136, { s: .84, k: 'b', hs: 'puff', shirt: MA.red, shirtS: '#B84C3C', look: [1.4, .8], mouth: 'o', mouthCls: 'tk2', armR: 60 }) +
      maAdult(190, 150, { sit: 1, s: .6, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk1' }, armL: 60 }) +
      maBubble(170, 26, 'What will hatch?', 't1', -1) + maBubble(80, 26, 'A baby chick!', 't2', 1),
    // Crayons and paper in reach: draw together.
    maRoom({ win: 176, floor: 118 }) +
      maKid(84, 140, { s: .9, k: 'a', hs: 'bob', shirt: MA.yellow, shirtS: MA.yellowS, look: [.4, 1.6], mouth: 'smile', part: 'body' }) +
      maAdult(166, 150, { s: .66, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.green, shirtS: MA.greenS, face: { look: [-1, 1.6], eyes: 'smile', mouth: 'grin' }, armL: -10, armR: 10, aL: { c: 'sh', f: -16, t: -4, d: '.5s' }, propL: '<path d="M0 0v-9" stroke="' + MA.gold + '" stroke-width="2.6" stroke-linecap="round"/>' }) +
      maDesk(48, 196, 108, 146) + maPaper(70, 180, 110) +
      '<path d="M86 120l8-7 8 7z" fill="' + MA.red + '"/><rect x="88" y="120" width="12" height="2" fill="' + MA.red + '"/><circle cx="160" cy="114" r="4" fill="' + MA.gold + '"/>' +
      maKid(84, 140, { s: .9, part: 'arms', k: 'a', shirt: MA.yellow, armL: -24, armR: 10, aL: { c: 'sh', f: -32, t: -18, d: '.5s' }, propL: '<path d="M0 0v-9" stroke="' + MA.teal + '" stroke-width="2.6" stroke-linecap="round"/>' }) +
      maBubble(120, 26, 'You draw a house!', 't1', -1)
  ],
  movement: [
    // Active play every day: hopscotch outside.
    maPark({ tree: 210 }) +
      [40, 70, 100, 130, 160].map(function(x, n){ return '<rect x="' + (x - 13) + '" y="126" width="26" height="12" fill="none" stroke="#fff" stroke-width="2"/><text x="' + x + '" y="136" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">' + (n + 1) + '</text>'; }).join('') +
      maG('lp', { '--f': 'none', '--t': 'translateX(90px)', '--d': '3s' }, maG('sh', { '--f': 'translateY(0)', '--t': 'translateY(-12px)', '--d': '.4s' }, maKid(40, 132, { s: .84, k: 'b', hs: 'curly', shirt: MA.teal, shirtS: MA.tealS, eyes: 'happy', mouth: 'grin', armL: 70, armR: 70 }))) +
      maAdult(206, 142, { s: .62, shirt: MA.yellow, shirtS: MA.yellowS, style: 'long', face: { look: [-1.8, .4], eyes: 'smile', mouth: 'grin' }, armL: 30, armR: 30, aL: { c: 'sh', f: 10, t: 40, d: '.4s' }, aR: { c: 'sh', f: 10, t: 40, d: '.4s' } }) +
      maBubble(100, 26, 'Hop, hop, jump!', 't1', 1),
    // Meals together: they pour their own water while you watch.
    maRoom({ win: 20, floor: 118 }) +
      maKid(98, 140, { s: .9, k: 'd', hs: 'pig', shirt: MA.green, shirtS: MA.greenS, look: [1.2, 1.6], mouth: 'o', part: 'body' }) +
      maAdult(180, 150, { s: .64, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, 1.2], eyes: 'smile', mouth: 'smile' } }) +
      maDesk(54, 200, 106, 146) + maBowl(150, 118, '#F3DC9E', '#E08A3C') + maCup(122, 120, '#7FB7D0') +
      maG('fb rm-show', { '--d': '3s' }, '<path d="M118 112h8v6h-8z" fill="#BFE0EE"/>') +
      maKid(98, 140, { s: .9, part: 'arms', k: 'd', shirt: MA.green, armL: -20, armR: 80, aR: { c: 'lp', f: 70, t: 106, d: '3s' }, propR: '<path d="M-4 2h10l-1 13H-3z" fill="#DDEBF3" stroke="#9AA3AD"/><path d="M6 4q5 2 0 7" fill="none" stroke="#9AA3AD" stroke-width="1.6"/>' }),
    // Dressing themselves: buttons take time, and that's fine.
    maRoom({ plant: 206, floor: 118 }) + maMirror(60, 112, 50, 80, '') +
      maKid(120, 144, { s: 1.04, k: 'c', hs: 'short', shirt: '#8FB8C9', shirtS: '#6F98A9', look: [0, 1.6], mouth: 'o', armL: -40, armR: -40, aL: { c: 'sh', f: -46, t: -34, d: '.6s' }, aR: { c: 'sh', f: -46, t: -34, d: '.6s', dl: '.3s' }, front: 1 }) +
      '<g fill="#fff" stroke="#6F98A9" stroke-width=".8"><circle cx="120" cy="104" r="1.8"/><circle cx="120" cy="112" r="1.8"/><circle cx="120" cy="120" r="1.8"/></g><path d="M120 98v28" stroke="#6F98A9"/>' +
      maG('fb rm-show', { '--d': '6s' }, maSparkle(150, 70, 'fl') + maBubble(180, 30, 'You did it!', 't2', -1)),
    // Playdough, crayons and simple games: tic-tac-toe.
    maRoom({ win: 176, floor: 118 }) +
      maKid(70, 140, { s: .9, k: 'b', hs: 'puff', shirt: MA.red, shirtS: '#B84C3C', look: [1.2, 1.6], mouth: 'smile', part: 'body' }) +
      maAdult(176, 150, { s: .64, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.4, 1.6], eyes: 'smile', mouth: 'grin' }, armL: -14 }) +
      maDesk(46, 200, 106, 146) + maPaper(96, 150, 108) + '<path d="M112 108l-2 12M128 108l2 12M96 112h56M95 116h58" stroke="' + MA.ink + '" stroke-width="1"/>' +
      '<path d="M100 109l6 2M106 109l-6 2" stroke="' + MA.red + '" stroke-width="1.4"/><ellipse cx="120" cy="114" rx="4" ry="1.4" fill="none" stroke="' + MA.teal + '" stroke-width="1.4"/>' +
      maG('fb rm-show', { '--d': '5s' }, '<path d="M134 117l7 2.4M141 117l-7 2.4" stroke="' + MA.red + '" stroke-width="1.4"/>') +
      maKid(70, 140, { s: .9, part: 'arms', k: 'b', shirt: MA.red, armL: 10, armR: -40, aR: { c: 'lp', f: -30, t: -62, d: '5s' }, propR: '<path d="M0 0v-9" stroke="' + MA.red + '" stroke-width="2.6" stroke-linecap="round"/>' }) +
      maBubble(120, 26, 'Your turn!', 't1', 1)
  ]
};

function maCard(x, y, inner, c){ return '<rect x="' + (x - 9) + '" y="' + (y - 12) + '" width="18" height="24" rx="2.5" fill="' + (c || '#fff') + '" stroke="#CDBFA8" stroke-width=".8"/>' + (inner || ''); }
function maHatPic(x, y, k){ return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')"><rect x="-5" y="-9" width="10" height="10" rx="1" fill="#3E4A66"/><rect x="-9" y="0" width="18" height="3" rx="1.5" fill="#3E4A66"/><rect x="-5" y="-3" width="10" height="2" fill="' + MA.red + '"/></g>'; }
function maBed(x, y, w, c){ return '<rect x="' + (x - w / 2 - 6) + '" y="' + (y - 52) + '" width="10" height="52" rx="3" fill="#B98A5E"/><rect x="' + (x + w / 2 - 4) + '" y="' + (y - 34) + '" width="10" height="34" rx="3" fill="#B98A5E"/><rect x="' + (x - w / 2) + '" y="' + (y - 26) + '" width="' + w + '" height="16" rx="4" fill="#F7F3EC"/><rect x="' + (x - w / 2 + 4) + '" y="' + (y - 34) + '" width="26" height="10" rx="5" fill="#fff" stroke="#E2D6C2"/>'; }
MS_ANIM['60m'] = {
  social: [
    // Board games: roll, count, take turns.
    maRoom({ win: 20, floor: 118 }) +
      maKid(70, 140, { s: .92, k: 'c', hs: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, look: [1.2, 1.6], mouth: 'grin', part: 'body' }) +
      maAdult(178, 150, { s: .66, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.4, 1.6], eyes: 'smile', mouth: 'talk', mouthCls: 'tk2' } }) +
      maDesk(48, 200, 106, 146) + '<path d="M98 108H150L154 120H94Z" fill="#F7F1E3" stroke="#D9CDB8" stroke-width=".8"/>' +
      [[100, 116, MA.red], [108, 116, MA.gold], [116, 116, MA.teal], [124, 116, MA.green], [132, 116, MA.pink], [140, 116, MA.red], [146, 112, MA.gold], [138, 111, MA.teal], [130, 111, MA.green], [122, 111, MA.pink], [114, 111, MA.red], [106, 111, MA.gold]].map(function(c){ return '<rect x="' + (c[0] - 3) + '" y="' + (c[1] - 2) + '" width="6" height="4" rx="1" fill="' + c[2] + '"/>'; }).join('') +
      '<path d="M107 113l2-6 2 6z" fill="' + MA.pink + '"/><path d="M129 118l2-6 2 6z" fill="' + MA.teal + '"/>' +
      maG('sh', { o: '86px 116px', '--f': 'rotate(-20deg)', '--t': 'rotate(20deg)', '--d': '.3s' }, '<rect x="82" y="112" width="8" height="8" rx="1.5" fill="#fff" stroke="#9AA3AD"/><circle cx="84.5" cy="114.5" r=".9" fill="' + MA.ink + '"/><circle cx="87.5" cy="117.5" r=".9" fill="' + MA.ink + '"/>') +
      maKid(70, 140, { s: .92, part: 'arms', k: 'c', shirt: MA.yellow, armL: 10, armR: -30, aR: { c: 'sh', f: -36, t: -20, d: '.3s' } }) +
      maBubble(70, 26, 'I rolled a 2!', 't1', 1) + maBubble(170, 26, 'My turn next!', 't2', -1),
    // Dress-up and pretend play, and you enjoy the show.
    maRoom({ floor: 118 }) + '<path d="M20 10h200" stroke="#B98A5E" stroke-width="4"/><path d="M22 12Q30 60 24 104H40Q44 58 36 12Z" fill="' + MA.red + '"/><path d="M218 12Q210 60 216 104H200Q196 58 204 12Z" fill="' + MA.red + '"/>' +
      '<ellipse cx="96" cy="136" rx="52" ry="8" fill="#E9C9DB"/>' +
      maKid(96, 136, { s: .98, k: 'd', hs: 'bob', shirt: MA.teal, shirtS: MA.tealS, cape: '#8F6BB0', hat: '<path d="M8 6L20-22 32 6Z" fill="#8F6BB0"/><circle cx="20" cy="-8" r="2" fill="' + MA.gold + '"/><circle cx="14" cy="2" r="1.5" fill="' + MA.gold + '"/>', eyes: 'happy', mouth: 'grin', mouthCls: 'tk1', armL: 120, armR: 150, aR: { c: 'lp', f: 120, t: 170, d: '2s' }, propR: '<path d="M0 0v-14" stroke="#3E4A66" stroke-width="2.4" stroke-linecap="round"/><path d="M0-14v-3" stroke="#fff" stroke-width="2.4"/>' }) +
      maSparkle(130, 60, 'fl') + maSparkle(146, 76, 'fl', { '--dl': '1s' }) +
      maAdult(186, 152, { sit: 1, s: .62, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, 0], eyes: 'smile', mouth: 'grin' }, armL: -30, armR: -30, aL: { c: 'sh', f: -10, t: -34, d: '.4s' }, aR: { c: 'sh', f: -10, t: -34, d: '.4s' } }) +
      maBubble(80, 26, 'Abracadabra!', 't1', 1) + maBubble(176, 26, 'Bravo!', 't2', -1),
    // Tasks they do themselves, like making the bed, even if it's lumpy.
    maRoom({ win: 160, floor: 118 }) + maBed(90, 140, 120) +
      maG('lp', { '--f': 'none', '--t': 'translateY(-6px)', '--d': '2.4s' }, '<path d="M64 112Q100 106 150 112L152 126Q100 132 62 126Z" fill="' + MA.teal + '"/><path d="M80 116q10 3 20 0" fill="none" stroke="' + MA.tealS + '" stroke-width="1.4"/>') +
      maKid(166, 142, { s: .9, k: 'a', hs: 'pig', shirt: MA.yellow, shirtS: MA.yellowS, look: [-1.6, .8], mouth: 'grin', armL: 70, aL: { c: 'lp', f: 50, t: 80, d: '2.4s' } }) +
      maAdult(214, 152, { s: .6, skin: 'B', hair: MA.hairB, shirt: MA.green, shirtS: MA.greenS, style: 'curly', face: { look: [-1.8, .6], eyes: 'smile', mouth: 'talk', mouthCls: 'tk' } }) +
      maBubble(150, 24, 'You made your bed!', 't1', -1)
  ],
  language: [
    // "What are you making?" then "Why?" and "How?"
    maRoom({ plant: 206, floor: 118 }) + '<rect x="16" y="124" width="200" height="18" rx="8" fill="' + MA.mat + '"/>' +
      '<path d="M112 140V100l12-18 12 18v40z" fill="#E6E9EE" stroke="#9AA3AD"/><circle cx="124" cy="104" r="5" fill="#8FB8C9" stroke="#9AA3AD"/><path d="M112 128l-8 12h8M136 128l8 12h-8" fill="' + MA.red + '"/>' +
      maG('sh', { o: '124px 142px', '--f': 'scaleY(.7)', '--t': 'scaleY(1.2)', '--d': '.3s' }, '<path d="M116 140l8 10 8-10z" fill="' + MA.gold + '"/>') +
      maKid(78, 140, { s: .92, k: 'b', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', look: [1.6, -.4], eyes: 'happy', mouth: 'grin', mouthCls: 'tk2', armR: 100 }) +
      maAdult(188, 152, { sit: 1, s: .62, shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.8, .2], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(170, 24, 'What are you making?', 't1', -1) + maBubble(80, 24, 'A rocket for the moon!', 't2', 1),
    // Read aloud at bedtime and ask what might happen next.
    maRoom({ floor: 118 }) + '<g transform="translate(20 18)"><rect width="52" height="44" rx="2" fill="#3E4A66" stroke="#fff" stroke-width="3"/><circle cx="38" cy="12" r="5" fill="#F6E7A6"/></g>' + maBed(110, 140, 110) +
      '<g transform="translate(64 88) scale(.8)">' + maKidHead({ k: 'c', hs: 'puff', look: [1.6, .4], mouth: 'o', mouthCls: 'tk2' }) + '</g><path d="M90 112Q120 104 162 112V126H90Z" fill="' + MA.pink + '"/>' +
      maAdult(196, 152, { sit: 1, s: .62, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.6, .6], mouth: 'talk', mouthCls: 'tk1' }, armL: 40, propL: '<rect x="-12" y="-4" width="24" height="16" rx="2" fill="' + MA.gold + '"/><path d="M0-4v16" stroke="#fff"/>' }) +
      maBubble(170, 26, 'What happens next?', 't1', -1) + maBubble(90, 52, 'The bear gets home!', 't2', 1),
    // Let them "read" a picture book to you, telling the story from the pictures.
    maRoom({ win: 20, floor: 118 }) + maCouch(150, 148, 150, '#8FB8C9') +
      maAdult(184, 150, { sit: 1, s: .6, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.6, .8], eyes: 'smile', mouth: 'smile' } }) +
      maKid(108, 142, { s: .9, k: 'd', hs: 'short', shirt: MA.green, shirtS: MA.greenS, look: [0, 1.4], mouth: 'talk', mouthCls: 'tk', armL: -50, armR: -50, front: 1 }) + maBook(108, 128, 44, 'bear', MA.red) +
      maBubble(90, 26, 'Once upon a time...', 't1', 1),
    // Rhyming games: what rhymes with cat?
    maRoom({ plant: 16, floor: 118 }) +
      '<rect x="88" y="34" width="34" height="40" rx="4" fill="#fff" stroke="#CDBFA8"/>' + maPic('cat', 105, 52, 1.8) +
      '<text x="105" y="70" text-anchor="middle" font-size="8" font-weight="700" fill="' + MA.greenS + '" font-family="system-ui,sans-serif">cat</text>' +
      maG('fb rm-show', { '--d': '5s' }, '<rect x="130" y="34" width="34" height="40" rx="4" fill="#fff" stroke="#CDBFA8"/>' + maHatPic(147, 54, 1.4) + '<text x="147" y="70" text-anchor="middle" font-size="8" font-weight="700" fill="' + MA.greenS + '" font-family="system-ui,sans-serif">hat</text>') +
      maKid(66, 140, { s: .92, k: 'a', hs: 'curly', shirt: MA.pink, shirtS: '#963A65', look: [1.6, -1], eyes: 'happy', mouth: 'grin', mouthCls: 'tk2', armR: 130 }) +
      maAdult(196, 152, { s: .66, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, -.4], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(150, 100, 'Cat... and?', 't1', -1) + maBubble(70, 28, 'Hat! Bat! Mat!', 't2', 1)
  ],
  cognitive: [
    // Count everyday things together, like the stairs.
    maRoom({ floor: 126 }) + maStairs(90, 140, 5, 24, 14) +
      maG('lp', { '--f': 'none', '--t': 'translate(72px,-42px)', '--d': '5s' }, maKid(90, 138, { s: .8, k: 'b', hs: 'puff', shirt: MA.red, shirtS: '#B84C3C', look: [1.6, -.4], mouth: 'o', mouthCls: 'tk', walk: .5, armR: 40 })) +
      ['1', '2', '3', '4', '5'].map(function(n, i){ return '<text class="fl" style="--dl:' + (i * .8) + 's" x="' + (104 + i * 24) + '" y="' + (118 - i * 14) + '" font-size="12" font-weight="700" fill="' + MA.teal + '" font-family="system-ui,sans-serif">' + n + '</text>'; }).join('') +
      maAdult(46, 152, { s: .64, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [1.8, -.4], mouth: 'talk', mouthCls: 'tk' }, armR: 60 }),
    // Card and matching games: say the numbers as you go.
    maRoom({ win: 176, floor: 118 }) +
      maKid(70, 140, { s: .92, k: 'd', hs: 'pig', shirt: MA.teal, shirtS: MA.tealS, look: [1.2, 1.6], mouth: 'o', mouthCls: 'tk', part: 'body' }) +
      maAdult(180, 150, { s: .64, shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.4, 1.6], eyes: 'smile', mouth: 'grin' } }) +
      maDesk(48, 200, 98, 146) +
      [96, 116, 136, 156].map(function(x){ return '<rect x="' + (x - 7) + '" y="101" width="14" height="5" rx="1" fill="#8FB8C9"/><rect x="' + (x - 8) + '" y="108" width="16" height="5" rx="1" fill="#8FB8C9"/>'; }).join('') +
      '<rect x="88" y="101" width="14" height="5" rx="1" fill="#fff" stroke="#CDBFA8" stroke-width=".6"/><text x="95" y="105.5" text-anchor="middle" font-size="5" font-weight="700" fill="' + MA.red + '" font-family="system-ui,sans-serif">3</text>' +
      maG('fb rm-show', { '--d': '5s' }, '<rect x="128" y="108" width="16" height="5" rx="1" fill="#fff" stroke="#CDBFA8" stroke-width=".6"/><text x="136" y="112.5" text-anchor="middle" font-size="5" font-weight="700" fill="' + MA.red + '" font-family="system-ui,sans-serif">3</text>' + maSparkle(136, 92, 'fl')) +
      maKid(70, 140, { s: .92, part: 'arms', k: 'd', shirt: MA.teal, armL: 10, armR: -40, aR: { c: 'lp', f: -40, t: -76, d: '5s' } }) +
      maBubble(150, 26, 'Three and three!', 't2', -1),
    // A days-of-the-week song, and today, tomorrow, yesterday.
    maRoom({ floor: 118 }) +
      '<rect x="56" y="8" width="128" height="34" rx="4" fill="#fff" stroke="#CDBFA8"/><rect x="56" y="8" width="128" height="8" rx="3" fill="' + MA.red + '"/>' +
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function(d, i){ return '<text x="' + (66 + i * 18) + '" y="33" text-anchor="middle" font-size="9" font-weight="700" fill="' + MA.greenS + '" font-family="system-ui,sans-serif">' + d + '</text>'; }).join('') +
      '<circle cx="84" cy="30" r="7" fill="none" stroke="' + MA.gold + '" stroke-width="2"/>' +
      maG('fb rm-show', { '--d': '6s' }, '<path d="M88 40q5 5 12 0" fill="none" stroke="' + MA.teal + '" stroke-width="1.6"/><path d="M100 40l-4-1 2 3z" fill="' + MA.teal + '"/>') +
      maKid(36, 140, { s: .9, k: 'c', hs: 'short', shirt: MA.yellow, shirtS: MA.yellowS, look: [.6, -1.6], mouth: 'talk', mouthCls: 'tk2', armR: 150 }) +
      maAdult(206, 152, { s: .66, shirt: MA.green, shirtS: MA.greenS, style: 'long', face: { look: [-1.6, -.6], mouth: 'talk', mouthCls: 'tk1' } }) +
      maNote(110, 110, 0) + maNote(130, 100, 1.4, 12) +
      maBubble(130, 62, 'Today is Monday.', 't1', -1) + maBubble(120, 62, 'Tomorrow is Tuesday!', 't2', 1),
    // I Spy, with screens kept to an hour or less.
    maPark({ tree: 210 }) + maBall(150, 128, 8, MA.red) +
      maKid(70, 134, { s: .9, k: 'a', hs: 'bob', shirt: MA.green, shirtS: MA.greenS, look: [1.6, .8], mouth: 'o', mouthCls: 'tk2', armR: 70 }) +
      maAdult(30, 144, { s: .64, shirt: MA.teal, shirtS: MA.tealS, face: { look: [1.8, .2], mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(110, 26, 'I spy something round...', 't1', 1) + maBubble(120, 26, 'The ball!', 't2', 1),
    // Paper, paint, child-safe scissors and glue out for projects.
    maRoom({ win: 176, floor: 118 }) +
      maKid(80, 140, { s: .92, k: 'b', hs: 'curly', shirt: MA.pink, shirtS: '#963A65', look: [.6, 1.6], mouth: 'o', part: 'body' }) +
      maAdult(186, 150, { s: .64, skin: 'B', hair: MA.hairB, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.4, 1.6], eyes: 'smile', mouth: 'grin' } }) +
      maDesk(48, 200, 106, 146) + maPaper(116, 164, 108) + '<path d="M130 116l4-6 2 4 4-2-2 5z" fill="' + MA.gold + '"/><rect x="150" y="110" width="5" height="9" rx="1" fill="#8F6BB0"/>' +
      '<rect x="60" y="110" width="20" height="8" fill="' + MA.teal + '"/>' +
      maKid(80, 140, { s: .92, part: 'arms', k: 'b', shirt: MA.pink, armL: -10, armR: -20, propL: '<rect x="-2" y="-4" width="8" height="6" fill="' + MA.teal + '"/>',
        aR: { c: 'sh', f: -28, t: -12, d: '.4s' }, propR: '<path d="M0 0l-6-10M0 0l6-10" stroke="#9AA3AD" stroke-width="1.6"/><circle cx="-2" cy="3" r="2.4" fill="none" stroke="' + MA.red + '" stroke-width="1.4"/><circle cx="2" cy="3" r="2.4" fill="none" stroke="' + MA.red + '" stroke-width="1.4"/>' }) +
      maBubble(120, 26, 'Snip, snip!', 't1', -1),
    // Library trips: pick books about what they love.
    maShelfWall() +
      maKid(86, 146, { s: .9, k: 'c', hs: 'puff', shirt: MA.yellow, shirtS: MA.yellowS, look: [1, -1.6], eyes: 'happy', mouth: 'grin', mouthCls: 'tk2', armR: 150, aR: { c: 'lp', f: 170, t: 120, d: '3s' }, propR: '<rect x="-7" y="-2" width="14" height="18" rx="1" fill="' + MA.green + '"/><path d="M-3 9q3-6 6-2l2 4h-8z" fill="#A9CF8E"/>' }) +
      maAdult(178, 152, { shirt: MA.teal, shirtS: MA.tealS, style: 'long', face: { look: [-1.8, -.4], eyes: 'smile', mouth: 'talk', mouthCls: 'tk1' } }) +
      maBubble(170, 22, 'Dinosaurs?', 't1', -1) + maBubble(80, 22, 'Yes! Dinosaurs!', 't2', 1)
  ],
  movement: [
    // Let them button their own coat, and don't jump in to fix it.
    maRoom({ floor: 118 }) + maDoor(16, 118) +
      maKid(110, 142, { s: 1.04, k: 'd', hs: 'bob', shirt: MA.red, shirtS: '#B84C3C', look: [0, 1.6], mouth: 'smile', armL: -40, armR: -40, aL: { c: 'sh', f: -46, t: -34, d: '.6s' }, aR: { c: 'sh', f: -46, t: -34, d: '.6s', dl: '.3s' }, front: 1 }) +
      '<g fill="' + MA.gold + '"><circle cx="110" cy="102" r="1.8"/><circle cx="110" cy="110" r="1.8"/><circle cx="110" cy="118" r="1.8"/></g><path d="M110 96v28" stroke="#B84C3C"/>' +
      maAdult(190, 152, { s: .66, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, .6], eyes: 'smile', mouth: 'smile' }, armL: 150, propL: '<path d="M-3 4v-6h3v-4q2 0 2 4h3v6z" fill="' + MP.A[0] + '"/>' }) +
      maBubble(120, 26, 'I can do it myself!', 't1', 1),
    // At the playground: pumping on the swing, and the monkey bars.
    maPark({ sun: 30 }) +
      maSwing(82, 140, 104, '<path d="M70 36V104M94 36V104" stroke="#8E9AA6" stroke-width="1.6"/><rect x="66" y="104" width="32" height="6" rx="2" fill="' + MA.red + '"/>' +
        maSitter(82, 108, { s: .74, k: 'b', hs: 'short', shirt: MA.teal, shirtS: MA.tealS, eyes: 'happy', mouth: 'grin', armL: 172, armR: 172 }), 'mv', { o: '82px 36px', '--f': 'rotate(-20deg)', '--t': 'rotate(20deg)', '--d': '1.4s' }) +
      '<path d="M150 140V50M224 140V50M146 50h82" stroke="' + MA.gold + '" stroke-width="4" stroke-linecap="round"/><path d="M160 50v-2M172 50v-2M184 50v-2M196 50v-2M208 50v-2" stroke="' + MA.goldS + '" stroke-width="3"/>' +
      maG('sh', { '--f': 'translateX(0)', '--t': 'translateX(12px)', '--d': '.7s' }, maKid(184, 128, { s: .8, k: 'a', hs: 'pig', shirt: MA.pink, shirtS: '#963A65', eyes: 'happy', mouth: 'grin', armL: 176, armR: 176 })) +
      maBubble(82, 20, 'Legs out, legs in!', 't1', 1)
  ]
};

/* ---- Drawings for guide articles (not milestone tips). MS_ANIM.art[name][i] is drawn into an
   <span class="ms-anim-slot" data-a="art name i"> inside a figure.art-anim in the article;
   tools.js loads this file when one of those figures comes near the screen. */
// A baby bottle, centre x, y, turned ang degrees (0 = nipple up), scale k.
function maBottle(x, y, ang, k){
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (ang || 0) + ') scale(' + (k || 1) + ')">' +
    '<path d="M-3.6-20q0-7 3.6-8q3.6 1 3.6 8z" fill="#E9C9A0"/><rect x="-7.5" y="-21" width="15" height="6" rx="2" fill="#7FB7D0"/>' +
    '<rect x="-6.5" y="-15" width="13" height="29" rx="4.5" fill="#E6F1F6" stroke="#B9CED8"/><path d="M-6-1h12v10.5q0 4-4 4h-4q-4 0-4-4z" fill="#FFFDF7"/>' +
    '<path d="M-6.5-8h4M-6.5-2h4M-6.5 4h4" stroke="#9FB4BF" stroke-width=".9"/></g>';
}
// A pacifier from the front, centre x, y: a shield with air holes, the button and the ring.
function maPaci(x, y, k, c){
  c = c || MA.teal;
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')"><circle cy="5.5" r="4.4" fill="none" stroke="' + c + '" stroke-width="1.8"/>' +
    '<path d="M-8.5 0q0-5 8.5-5t8.5 5t-8.5 5t-8.5-5z" fill="' + c + '"/><circle cx="-5" r="1.1" fill="#fff" opacity=".75"/><circle cx="5" r="1.1" fill="#fff" opacity=".75"/><circle r="2.7" fill="#fff" opacity=".9"/></g>';
}
// A window at night, top left corner at x, y (same size as maRoom's window).
function maNightWin(x, y){
  return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-4" y="-3" width="60" height="5" rx="2" fill="#C9B79C"/><rect width="52" height="44" rx="2" fill="#33456E" stroke="#fff" stroke-width="3"/>' +
    '<circle cx="12" cy="11" r="6" fill="#F6E7A8"/><circle cx="15" cy="9" r="5" fill="#33456E"/><circle cx="38" cy="8" r="1" fill="#fff"/><circle cx="10" cy="33" r="1" fill="#fff"/><circle cx="42" cy="32" r="1.2" fill="#fff"/>' +
    '<path d="M26 0V44M0 22H52" stroke="#fff" stroke-width="2"/><path d="M-3 2Q4 22 -1 50H9Q12 24 8 2Z" fill="#E9C9B4"/><path d="M55 2Q48 22 53 50H43Q40 24 44 2Z" fill="#E9C9B4"/></g>';
}
function maZ(x, y, dl){ return '<text class="fl"' + maVars({ '--dl': dl + 's', '--d': '3s' }) + ' x="' + x + '" y="' + y + '" font-size="12" font-weight="700" fill="#8F6BB0" font-family="system-ui,sans-serif">z</text>'; }

MS_ANIM.art = {
  cup: [
    // Around 6 months: a few sips from an open cup that you hold.
    maKitchen() +
      maChair(92, 146, { baby: { k: 'a', front: 1, armL: 26, armR: 26,
        head: maG('fa rm-hide', { '--d': '4s' }, maKidHead({ k: 'a', look: [1.6, 0], mouth: 'smile' })) + maG('fb rm-show', { '--d': '4s' }, maKidHead({ k: 'a', eyes: 'happy', mouth: 'o' })) } }) +
      maAt(178, 30, .8, maTorso(MA.teal, MA.tealS) + maAdultHead({ style: 'long', look: [-1.8, .8], eyes: 'smile', mouth: 'smile' })) +
      maG('lp', { '--f': 'translate(16px,6px)', '--t': 'none', '--d': '4s' },
        '<path d="M184 90Q150 98 120 79" fill="none" stroke="' + MA.teal + '" stroke-width="8" stroke-linecap="round"/>' +
        '<g transform="rotate(-28 106 72)">' + maCup(106, 78, '#7FB7D0', 12) + '</g>' + maHand(114, 76, 200, 1.1, MA.adA, MA.adAS)) +
      maBubble(150, 20, 'Tiny sips!', 't1', 1),
    // From 9 months: they practise with an open cup; praise the sips, not the spills.
    maKitchen() +
      maAdult(40, 150, { s: .62, skin: 'B', hair: MA.hairB, shirt: MA.green, shirtS: MA.greenS, face: { look: [1.8, .4], eyes: 'smile', mouth: 'grin' },
        armL: 150, armR: 150, aL: { f: 140, t: 168, d: '.5s' }, aR: { f: 140, t: 168, d: '.5s', dl: '.25s' } }) +
      maChair(144, 146, { baby: { k: 'c', hs: 'curly', look: [0, -.6], mouth: 'o', front: 1, armL: 36, armR: 30, aR: { c: 'lp', f: 30, t: 200, d: '4s' }, propR: maCup(0, 7, MA.gold, 11) },
        onTray: maG('fb', { '--d': '4s' }, '<ellipse cx="160" cy="87" rx="7" ry="1.8" fill="#BFE0F0"/><path d="M166 91q-2 3 0 4.4q2-1.4 0-4.4z" fill="#9ED0EA"/>') }) +
      maBubble(70, 24, 'Great sipping!', 't1', -1),
    // 12 to 18 months: the bedtime bottle goes first, swapped for snuggles and a story.
    maRoom({ floor: 118 }) + maNightWin(26, 16) +
      '<path d="M226 118V70" stroke="#8E9AA6" stroke-width="2"/><circle cx="226" cy="64" r="18" fill="#F6E7A8" opacity=".35"/><path d="M216 70h20l-4-14h-12z" fill="#F3DC9E"/>' +
      maCouch(124, 150, 168, '#8FA9C4') +
      maAdult(90, 152, { sit: 1, s: .68, skin: 'C', style: 'long', shirt: MA.pink, shirtS: '#963A65', face: { look: [1.6, 1.4], eyes: 'smile', mouth: 'talk', mouthCls: 'tk1' },
        armL: -20, armR: 108, propR: maBook(0, 2, 30, 'bear', MA.teal) }) +
      maG('fa rm-hide', { '--d': '6s' }, maSitter(160, 136, { s: .68, k: 'd', hs: 'pig', shirt: MA.yellow, shirtS: MA.yellowS, look: [-.6, .6], mouth: 'o', armL: 20, armR: 150 }) + maBottle(171, 104, -110, .55)) +
      maG('fb rm-show', { '--d': '6s' }, maSitter(160, 136, { s: .68, k: 'd', hs: 'pig', shirt: MA.yellow, shirtS: MA.yellowS, look: [-1.6, -.6], eyes: 'happy', mouth: 'grin', armL: 110, armR: 20 }) +
        maHeart(150, 74, 'fl') + maHeart(170, 78, 'fl', { '--dl': '1.2s' }) + maBubble(112, 30, 'Story time!', '', -1)),
    // By about 2: an open cup, just like everyone else at the table.
    maKitchen() +
      maAdult(70, 150, { s: .7, skin: 'D', hair: MA.hairB, shirt: MA.teal, shirtS: MA.tealS, face: { look: [1.8, .8], eyes: 'smile', mouth: 'smile' },
        armL: 10, armR: 20, aR: { c: 'lp', f: 20, t: 207, d: '4s' }, propR: maCup(0, -2, '#7FB7D0', 13) }) +
      maKid(164, 150, { s: .9, k: 'b', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', look: [-1.6, -.6], mouth: 'grin',
        armL: 20, armR: 14, aL: { c: 'lp', f: 20, t: 198, d: '4s' }, propL: maCup(0, 2, MA.gold, 11) }) +
      maBubble(96, 22, 'Cheers!', 't1', -1) + maBubble(186, 28, 'Big kid cup!', 't2', -1)
  ],
  paci: [
    // The first months: at naps and bedtime it still helps if it falls out once they're asleep.
    '<rect width="240" height="150" rx="12" fill="#E9E1D2"/><rect x="34" y="8" width="172" height="134" rx="10" fill="#C9A27C"/><rect x="42" y="16" width="156" height="118" rx="6" fill="#F7F7FA"/>' +
      '<path d="M54 30h132M54 60h132M54 90h132M54 120h132" stroke="#E6E8F1" stroke-width="5"/>' +
      '<path d="M101 70Q92 62 88 52" fill="none" stroke="' + MA.onesie + '" stroke-width="8" stroke-linecap="round"/><circle cx="87" cy="49" r="4.6" fill="' + MA.baby + '"/>' +
      '<path d="M139 70Q148 62 152 52" fill="none" stroke="' + MA.onesie + '" stroke-width="8" stroke-linecap="round"/><circle cx="153" cy="49" r="4.6" fill="' + MA.baby + '"/>' +
      maG('mv', { o: '120px 66px', '--t': 'scale(1.04,1.03)', '--d': '1.6s' }, '<path d="M98 68Q120 60 142 68L150 122Q120 134 90 122Z" fill="' + MA.onesie + '"/><path d="M120 68V122" stroke="' + MA.onesieS + '" stroke-width="2"/><circle cx="120" cy="70" r="2" fill="' + MA.onesieS + '"/>') +
      maAt(100, 26, 1, maBabyHead({ eyes: 'shut', mouth: 'smile' })) +
      maG('fa', { '--d': '6s' }, maPaci(120, 56, .9, MA.teal)) +
      maG('fb', { '--d': '6s' }, '<g transform="rotate(35 156 82)">' + maPaci(156, 82, .9, MA.teal) + '</g>') +
      maZ(146, 36, 0) + maZ(156, 30, 1) + maZ(166, 24, 2),
    // Around 18 months: cut back to naps and bedtime, and keep hands busy with play.
    maRoom({ win: 20, floor: 112 }) +
      '<rect x="126" y="66" width="54" height="5" fill="#B99A73"/>' + maPaci(152, 48, 1, MA.teal) + maBin(152, 66, 30, 16, '#E4D2E4') +
      '<circle cx="152" cy="58" r="4" fill="#fff"/><circle cx="154" cy="56.5" r="3.4" fill="#E4D2E4"/>' +
      maSitter(84, 140, { s: .8, k: 'c', hs: 'puff', shirt: MA.green, shirtS: MA.greenS, pants: MA.jeans, look: [1.4, 1], mouth: 'grin', armL: 30, armR: 60, aR: { c: 'lp', f: 60, t: 100, d: '3s' }, propR: maBlock(0, 5, 10, MA.red) }) +
      maBlock(118, 140, 14, MA.teal) + maBlock(118, 126, 14, MA.gold) +
      maAdult(206, 150, { s: .62, skin: 'D', hair: MA.hairB, shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .8], eyes: 'smile', mouth: 'talk', mouthCls: 'tk1' }, armL: 40 }) +
      maBubble(160, 22, 'Paci is for sleep', 't1', 1) + maBubble(96, 30, 'Look, a tower!', 't2', -1),
    // Make it an event: pacifiers in the box for the Binky Fairy, and a new teddy.
    maRoom({ win: 172, plant: 206, floor: 116 }) +
      maBox(136, 146, 40, 30) + maPic('star', 136, 131, 1) +
      maG('fa rm-hide', { '--d': '6s' }, maKid(96, 146, { s: .95, k: 'a', hs: 'bob', shirt: MA.pink, shirtS: '#963A65', look: [1.6, 1.2], mouth: 'o', armL: 14, armR: 50, aR: { c: 'lp', f: 40, t: 70, d: '6s' }, propR: maPaci(0, 4, .8, MA.teal) }) +
        maBubble(80, 26, 'Bye-bye, paci!', '', -1)) +
      maG('fb rm-show', { '--d': '6s' }, maKid(96, 146, { s: .95, k: 'a', hs: 'bob', shirt: MA.pink, shirtS: '#963A65', eyes: 'happy', mouth: 'grin', part: 'body' }) + maTeddy(96, 126, .9) +
        maKid(96, 146, { s: .95, k: 'a', shirt: MA.pink, armL: -40, armR: -40, part: 'arms' }) +
        maSparkle(66, 74, 'fl') + maSparkle(128, 70, 'fl', { '--dl': '1s' }) + maBubble(80, 26, 'My new teddy!', '', -1)),
    // Have a new comfort ready at bedtime, like a favourite stuffed animal.
    maRoom({ floor: 120 }) + maNightWin(172, 16) +
      '<rect x="14" y="70" width="12" height="62" rx="4" fill="#C9A27C"/><rect x="18" y="118" width="144" height="10" fill="#B48D66"/><path d="M24 128v10M156 128v10" stroke="#B48D66" stroke-width="5"/>' +
      '<rect x="22" y="96" width="136" height="24" rx="6" fill="#F4F1EA"/><rect x="26" y="84" width="28" height="14" rx="6" fill="#fff" stroke="#E2DACB"/>' +
      maSitter(62, 112, { s: .72, k: 'b', hs: 'curly', shirt: MA.onesie, shirtS: MA.onesieS, armL: 10, armR: 10,
        head: maG('fa rm-hide', { '--d': '6s' }, maKidHead({ k: 'b', hs: 'curly', look: [1.4, -1], mouth: 'smile' })) + maG('fb rm-show', { '--d': '6s' }, maKidHead({ k: 'b', hs: 'curly', eyes: 'shut', mouth: 'smile' })) }) +
      '<path d="M40 96h118v24H40z" fill="#C8A9D9"/><path d="M40 96h118" stroke="#B394C6" stroke-width="3"/>' +
      maTeddy(62, 104, .6) + '<circle cx="54" cy="96" r="2.8" fill="' + MK.b[0] + '"/><circle cx="70" cy="96" r="2.8" fill="' + MK.b[0] + '"/>' +
      '<rect x="154" y="88" width="10" height="44" rx="4" fill="#C9A27C"/>' +
      maAdult(128, 124, { sit: 1, s: .66, skin: 'A', hair: MA.hairA, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, .6], eyes: 'smile', mouth: 'talk', mouthCls: 'tk1' },
        armL: 100, armR: -10, propL: maBook(0, 2, 24, 'duck', MA.gold) }) +
      maHeart(96, 52, 'fl') + maG('fb', { '--d': '6s' }, maZ(40, 60, 0) + maZ(48, 52, 1)) +
      maBubble(150, 20, 'Night night, Bear', 't1', -1)
  ]
};

// A flower on a stem, base at x, y, height h.
function maFlower(x, y, c, h){ h = h || 22; return '<path d="M' + x + ' ' + y + 'V' + (y - h) + '" stroke="#6E9C78" stroke-width="2.2"/><path d="M' + x + ' ' + (y - 8) + 'q6-5 9-2q-4 4-9 2z" fill="#7FAF82"/>' +
  '<g transform="translate(' + x + ' ' + (y - h) + ')">' + [0, 72, 144, 216, 288].map(function(a){ return '<ellipse cy="-4.5" rx="3.2" ry="4.6" fill="' + c + '" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="2.8" fill="' + MA.gold + '"/></g>'; }
// A small chapter book held closed, centre 0, 0, for a hand prop.
function maChapterBook(c){ return '<rect x="-9" y="-12" width="18" height="24" rx="2" fill="' + (c || MA.red) + '"/><rect x="-6" y="-8" width="12" height="5" rx="1" fill="#fff" opacity=".8"/><path d="M-9 9h18" stroke="#fff" stroke-opacity=".5"/>'; }
MS_ANIM.art.lang = [
  // Birth to 6 months: talk, sing and answer their coos.
  maRoom({ win: 150, floor: 118 }) + '<ellipse cx="78" cy="132" rx="60" ry="9" fill="' + MA.mat + '"/>' +
    maBabyOnBack(52, 122, { kick: 1, wave: 1.3, mouth: 'o', mouthCls: 'tk1', tilt: -70 }) +
    maAdult(176, 152, { sit: 1, s: .64, skin: 'C', style: 'long', shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.8, 1.2], mouth: 'talk', mouthCls: 'tk2' }, armL: 40, armR: 16 }) +
    maNote(112, 64, 0) + maNote(126, 50, 1.4, 12) +
    maBubble(70, 70, 'aah!', 't1', 1) + maBubble(170, 22, 'Hello, sweet pea!', 't2', 1),
  // Around 1: they point and name, you answer.
  maPark({ tree: 30 }) + maDog(66, 132, .8, 1) +
    maKid(124, 140, { s: .72, k: 'b', hs: 'short', shirt: MA.yellow, shirtS: MA.yellowS, look: [-1.6, 0], mouth: 'o', mouthCls: 'tk1', armL: 96, armR: 14 }) +
    maAdult(196, 150, { s: .66, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.teal, shirtS: MA.tealS, face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk2' }, armL: 30 }) +
    maBubble(110, 44, 'Dog!', 't1', 1) + maBubble(160, 22, 'Yes! A fluffy dog!', 't2', 1),
  // 2 to 3: repeat their words and add a little more.
  maPark({ sun: 34, bush: 216 }) + maFlower(40, 134, MA.red, 24) + maFlower(54, 138, MA.pink, 18) + maFlower(150, 138, MA.red, 20) + maFlower(164, 136, '#8F6BB0', 26) +
    maKid(92, 142, { s: .78, k: 'd', hs: 'pig', shirt: MA.teal, shirtS: MA.tealS, look: [1.4, -.4], mouth: 'grin', armL: 14, armR: 80, propR: maFlower(0, 6, MA.red, 16) }) +
    maAdult(196, 152, { sit: 1, s: .64, shirt: MA.red, shirtS: '#B84C3C', face: { look: [-1.8, .4], mouth: 'talk', mouthCls: 'tk2' }, armL: 20, armR: 14 }) +
    maBubble(80, 30, 'Pretty flower!', 't1', 1) + maBubble(170, 22, 'A pretty red flower!', 't2', 1),
  // 4 to 5: they tell stories; a puppet show with a teddy.
  maRoom({ win: 18, floor: 120 }) +
    maKid(158, 128, { s: .86, k: 'c', hs: 'curly', shirt: MA.pink, shirtS: '#963A65', look: [-1.4, -.6], mouth: 'talk', mouthCls: 'tk', armL: 150, armR: 10, aL: { c: 'lp', f: 150, t: 160, d: '1.2s' }, propL: maTeddy(0, 12, .7) }) +
    maBox(158, 140, 76, 34) + '<text x="158" y="128" text-anchor="middle" font-size="9" font-weight="700" fill="#8E6236" font-family="system-ui,sans-serif">SHOW</text>' +
    maAdult(58, 152, { sit: 1, s: .62, skin: 'A', hair: MA.hairA, shirt: MA.teal, shirtS: MA.tealS, face: { look: [1.8, 0], eyes: 'smile', mouth: 'grin' },
      armL: -30, armR: -30, aL: { f: -30, t: -18, d: '.5s' }, aR: { f: -30, t: -18, d: '.5s' } }) +
    maBubble(166, 26, 'The bear got lost...', 't1', 1) + maBubble(166, 26, 'Then he found home!', 't2', 1),
  // School age: reading out loud, smoothly, on their own.
  maRoom({ plant: 206, floor: 122 }) + maCouch(112, 146, 160, '#8FA9C4') +
    maSitter(84, 128, { s: .86, k: 'b', hs: 'bob', shirt: MA.green, shirtS: MA.greenS, pants: MA.jeans, look: [.6, 1.6], mouth: 'talk', mouthCls: 'tk1', armL: -40, armR: -40, front: 1,
      propL: '<g transform="translate(10 -2)">' + maBook(0, 4, 30, 'cat', MA.red) + '</g>' }) +
    maAdult(150, 152, { sit: 1, s: .64, skin: 'D', hair: MA.hairB, shirt: MA.yellow, shirtS: MA.yellowS, face: { look: [-1.8, 1], eyes: 'smile', mouth: 'smile' }, armL: 16, armR: 10 }) +
    maHeart(176, 70, 'fl') + maBubble(80, 26, '"Off we go!" said Cat.', 't1', 1),
  // By fifth grade: planned talks to the class.
  '<rect width="240" height="150" rx="12" fill="#F1E9DC"/><rect x="10" y="10" width="84" height="46" rx="4" fill="#3F5F4E" stroke="#B99A73" stroke-width="4"/>' +
    '<path d="M20 24h36M20 34h50M20 44h28" stroke="#E8EFE9" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="168" y="12" width="62" height="50" rx="3" fill="#fff" stroke="#D3C0A1"/><circle cx="199" cy="37" r="11" fill="#E2B86B"/><ellipse cx="199" cy="37" rx="20" ry="5" fill="none" stroke="#B98A55" stroke-width="3" transform="rotate(-14 199 37)"/>' +
    '<circle cx="178" cy="21" r="1.4" fill="' + MA.gold + '"/><circle cx="222" cy="54" r="1.4" fill="' + MA.gold + '"/>' +
    '<path d="M0 122H240V138Q240 150 228 150H12Q0 150 0 138Z" fill="' + MA.floor + '"/>' +
    maKid(156, 146, { s: 1.04, k: 'a', hs: 'short', shirt: MA.red, shirtS: '#B84C3C', look: [-.8, 0], mouth: 'talk', mouthCls: 'tk', armL: 14, armR: 112, aR: { f: 104, t: 120, d: '1.6s' } }) +
    maBubble(72, 74, 'Saturn has rings!', 't1', 1) + maBubble(72, 74, 'Any questions?', 't2', 1),
  // Bilingual: a grandparent reads in the home language.
  maRoom({ win: 26, floor: 120 }) + maCouch(130, 148, 160, '#C27A63') +
    maAdult(110, 152, { sit: 1, s: .66, skin: 'A', hair: '#C8C2BA', style: 'long', shirt: '#8F6BB0', shirtS: '#765897', face: { look: [1.4, 1.4], mouth: 'talk', mouthCls: 'tk' },
      armL: -16, armR: 104, propR: maBook(0, 2, 30, 'duck', MA.gold) }) +
    maSitter(168, 132, { s: .66, k: 'a', hs: 'short', shirt: MA.yellow, shirtS: MA.yellowS, look: [-1.6, -.6], eyes: 'open', mouth: 'smile', armL: 30, armR: 20 }) +
    maHeart(186, 76, 'fl') + maBubble(120, 26, 'Érase una vez...', '', -1),
  // Bilingual: mixing words from both languages is normal.
  maKitchen() + maTable(120, 150, 130, 34) + maCup(96, 115, '#7FB7D0', 11) + maBowl(150, 118, '#F1E5F1', MA.red) +
    maKid(64, 150, { s: .86, k: 'c', hs: 'short', shirt: MA.green, shirtS: MA.greenS, look: [1.6, -.4], mouth: 'talk', mouthCls: 'tk1', armL: 14, armR: 70, propR: maCup(0, 4, MA.gold, 11) }) +
    maAdult(190, 150, { s: .68, skin: 'B', hair: MA.hairB, style: 'long', shirt: MA.pink, shirtS: '#963A65', face: { look: [-1.8, .8], mouth: 'talk', mouthCls: 'tk2' }, armL: 20, armR: 10 }) +
    maBubble(70, 30, 'More agua, please!', 't1', 1) + maBubble(170, 22, 'More water? Here!', 't2', 1)
];

/* ---- Newborn day simulator (newborn-day.js): MS_ANIM.art.nb[0..13], one
   drawing per kind of moment. Scene numbers are named in newborn-day.js. */
// A bassinet on legs, centre x, floor y; baby is drawn between its back and front walls.
function nbBassinet(x, y, baby){
  var t = y - 66;
  return '<path d="M' + (x - 36) + ' ' + y + 'L' + (x - 22) + ' ' + (t + 44) + 'M' + (x + 36) + ' ' + y + 'L' + (x + 22) + ' ' + (t + 44) + 'M' + (x - 30) + ' ' + (y - 6) + 'H' + (x + 30) + '" stroke="#C9B79C" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M' + (x - 52) + ' ' + t + 'H' + (x + 52) + 'V' + (t + 36) + 'Q' + (x + 52) + ' ' + (t + 46) + ' ' + (x + 42) + ' ' + (t + 46) + 'H' + (x - 42) + 'Q' + (x - 52) + ' ' + (t + 46) + ' ' + (x - 52) + ' ' + (t + 36) + 'Z" fill="#E8F0F4" stroke="#C3D2DA" stroke-width="1.5"/>' +
    (baby || '') +
    '<path d="M' + (x - 52) + ' ' + (t + 20) + 'H' + (x + 52) + 'V' + (t + 36) + 'Q' + (x + 52) + ' ' + (t + 46) + ' ' + (x + 42) + ' ' + (t + 46) + 'H' + (x - 42) + 'Q' + (x - 52) + ' ' + (t + 46) + ' ' + (x - 52) + ' ' + (t + 36) + 'Z" fill="#F7FAFB" stroke="#C3D2DA" stroke-width="1.5"/>' +
    '<path d="M' + (x - 44) + ' ' + (t + 27) + 'H' + (x + 44) + 'M' + (x - 44) + ' ' + (t + 35) + 'H' + (x + 44) + '" stroke="#DCE6EB" stroke-width="1.5"/>' +
    '<rect x="' + (x - 56) + '" y="' + (t - 3) + '" width="112" height="6" rx="3" fill="#C3D2DA"/>';
}
// A baby asleep on their back in a sleep sack, head to the left at x, y (fits inside nbBassinet).
function nbSleeper(x, y, o){
  o = o || {};
  var sack = o.sack || '#BFD9C4', sackS = o.sackS || '#A3C6AB';
  return '<path d="M' + (x + 8) + ' ' + (y - 10) + 'Q' + (x + 60) + ' ' + (y - 16) + ' ' + (x + 62) + ' ' + (y + 4) + 'Q' + (x + 58) + ' ' + (y + 16) + ' ' + (x + 8) + ' ' + (y + 12) + 'Z" fill="' + sack + '"/>' +
    '<path d="M' + (x + 22) + ' ' + (y - 11) + 'V' + (y + 12) + '" stroke="' + sackS + '" stroke-width="1.5" stroke-dasharray="2 3"/>' +
    '<path d="M' + (x + 14) + ' ' + (y - 9) + 'q8 -6 14 -2" fill="none" stroke="' + sack + '" stroke-width="6" stroke-linecap="round"/><circle cx="' + (x + 29) + '" cy="' + (y - 11) + '" r="3.4" fill="' + MA.baby + '"/>' +
    '<g transform="translate(' + (x - 30) + ' ' + (y - 21) + ') rotate(-82 20 21) scale(.95)">' + maBabyProfile({ eyes: o.eyes || 'happy', mouth: o.mouth }) + '</g>';
}
// A bassinet with a sleeping baby, centre x, floor y, scaled by k.
function nbBed(x, y, k, o){ return maAt(x, y, k, nbBassinet(0, 0, nbSleeper(-22, -50, o))); }
// A grown-up in an armchair holding a swaddled baby; head is the baby's head (maBabyHead), extra goes on top.
function nbChair(head, o){
  o = o || {};
  var shirt = o.shirt || MA.teal, shirtS = o.shirtS || MA.tealS, sk = o.skin || MA.adA, skS = o.skinS || MA.adAS, wrap = o.wrap || MA.yellow, wrapS = o.wrapS || MA.yellowS;
  var inner = maAt(95, 24, 1, maTorso(shirt, shirtS) + maAdultHead({ skin: sk, shade: skS, hair: o.hair, style: o.style || 'long', look: o.look || [-1.2, 1.3], eyes: o.eyes, mouth: o.mouth || 'smile', mouthCls: o.mouthCls })) +
    '<path d="M80 98Q78 86 96 84H150Q168 86 162 104Q156 118 136 116H96Q80 114 80 98Z" fill="' + wrap + '"/><path d="M100 88Q124 96 150 88M104 108Q126 114 150 106" fill="none" stroke="' + wrapS + '" stroke-width="2"/>' +
    '<g transform="translate(74 71) rotate(-14 20 21) scale(.92)">' + head + '</g>' +
    '<path d="M70 108Q88 126 130 120Q152 116 160 106" fill="none" stroke="' + sk + '" stroke-width="9" stroke-linecap="round"/>' + maHand(146, 92, -18, 1.2, sk, skS) + (o.prop || '');
  return '<path d="M58 150V64Q58 48 74 48H166Q182 48 182 64V150Z" fill="' + (o.chair || '#C7B293') + '"/><path d="M50 150V100Q50 92 60 92H72V150ZM168 150V92H180Q190 92 190 100V150Z" fill="' + (o.chairS || '#B49D7C') + '"/>' +
    (o.rock ? maG('mv', { o: '120px 150px', '--f': 'rotate(-3deg)', '--t': 'rotate(3deg)', '--d': '2.6s' }, inner) : inner);
}
// A digital thermometer lying at x, y, with text on its little screen.
function nbThermo(x, y, ang, txt){
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"><rect x="-34" y="-7" width="62" height="14" rx="7" fill="#fff" stroke="#B9C3CC" stroke-width="1.5"/><path d="M28 -3H38Q41 0 38 3H28Z" fill="#B9C3CC"/>' +
    '<rect x="-24" y="-4.5" width="30" height="9" rx="2" fill="#DDEBD5"/><text x="-9" y="2.6" text-anchor="middle" font-size="7" font-weight="700" fill="#2B4A35" font-family="system-ui,sans-serif">' + txt + '</text><circle cx="16" cy="0" r="3" fill="#7FB7D0"/></g>';
}
// A small phone on its side at x, y.
function nbPhone(x, y, ang){ return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (ang || 0) + ')"><rect x="-9" y="-16" width="18" height="32" rx="4" fill="#3D4148"/><rect x="-7" y="-12" width="14" height="22" rx="1.5" fill="#9FD0E2"/><path d="M-4 -4q4-3 8 0M-2 -1q2-1.6 4 0" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g>'; }
// A baby's crib seen from the front: bars over the baby's head.
function nbCrib(x, y, w, inner){
  var t = y - 70, s = '<rect x="' + (x - w / 2) + '" y="' + (t + 30) + '" width="' + w + '" height="34" fill="#F7FAFB"/>' + (inner || '');
  for (var bx = x - w / 2 + 8; bx < x + w / 2 - 4; bx += 11) s += '<path d="M' + bx + ' ' + (t + 6) + 'V' + (t + 62) + '" stroke="#D3B48D" stroke-width="3"/>';
  return s + '<rect x="' + (x - w / 2 - 6) + '" y="' + t + '" width="8" height="70" rx="3" fill="#C9A27C"/><rect x="' + (x + w / 2 - 2) + '" y="' + t + '" width="8" height="70" rx="3" fill="#C9A27C"/>' +
    '<rect x="' + (x - w / 2 - 6) + '" y="' + (t + 2) + '" width="' + (w + 12) + '" height="6" rx="3" fill="#C9A27C"/><rect x="' + (x - w / 2 - 6) + '" y="' + (t + 60) + '" width="' + (w + 12) + '" height="7" rx="3" fill="#C9A27C"/>';
}

MS_ANIM.art.nb = [
  // 0 Early hunger cues: a fist finds the mouth and the head turns, searching.
  MS_ANIM['2m'].movement[2] + maBubble(196, 26, 'Early cues', 't1', -1),
  // 1 Late hunger cue: hard crying.
  maRoom({ floor: 160 }) + '<path d="M0 118Q120 98 240 118V138Q240 150 228 150H12Q0 150 0 138Z" fill="' + MA.yellow + '"/>' +
    '<path d="M66 150Q70 104 120 100Q170 104 174 150Z" fill="' + MA.onesie + '"/><path d="M106 102Q120 112 134 102" fill="none" stroke="' + MA.onesieS + '" stroke-width="2.5"/>' +
    maG('sh', { o: '120px 100px', '--f': 'rotate(-3deg)', '--t': 'rotate(3deg)', '--d': '.5s' },
      '<g transform="translate(86 32) scale(1.7)">' + maBabyHead({ eyes: 'cry', mouth: 'cry' }) + '<circle cx="10" cy="27" r="4.5" fill="' + MA.red + '" opacity=".35"/><circle cx="30" cy="27" r="4.5" fill="' + MA.red + '" opacity=".35"/></g>') +
    '<path d="M56 40l-12-6M54 56l-14 0M184 40l12-6M186 56l14 0" stroke="' + MA.red + '" stroke-width="3" stroke-linecap="round" class="fl"/>' +
    '<path d="M74 112Q60 124 64 140M166 112Q180 124 176 140" fill="none" stroke="' + MA.onesie + '" stroke-width="12" stroke-linecap="round"/>' +
    '<circle cx="64" cy="142" r="7.5" fill="' + MA.baby + '"/><circle cx="176" cy="142" r="7.5" fill="' + MA.baby + '"/>',
  // 2 Feeding in the armchair: content, eyes closed, a heart floats up.
  maRoom({ win: 168, floor: 122 }) + nbChair(maBabyHead({ eyes: 'shut', mouth: 'o', mouthCls: 'tk' }), { look: [-1.4, 1.6] }) + maHeart(186, 80, 'fl') + maHeart(202, 92, 'fl', { '--dl': '1.3s' }, 12),
  // 3 Diaper change, face to face.
  MS_ANIM['2m'].social[1],
  // 4 Asleep on the back, in a sleep sack, in a bare bassinet.
  maRoom({ win: 24, plant: 200, floor: 120 }) + nbBed(120, 146, 1) + maZ(150, 52, 0) + maZ(162, 40, 1) + maZ(174, 28, 2),
  // 5 Tummy time with you close by.
  MS_ANIM['2m'].movement[0],
  // 6 From the car seat to the bassinet.
  maRoom({ win: 92, floor: 120 }) +
    '<path d="M18 132Q16 96 46 90H70Q88 92 88 112V132Q88 140 80 140H26Q18 140 18 132Z" fill="#5E6B7A"/><path d="M26 130Q26 102 48 98H68Q80 100 80 114V128" fill="none" stroke="#4A5562" stroke-width="2"/>' +
    '<path d="M14 104Q52 58 92 104" fill="none" stroke="#4A5562" stroke-width="5" stroke-linecap="round"/>' +
    '<g transform="translate(34 92) scale(.8)">' + maBabyHead({ eyes: 'shut', mouth: 'smile' }) + '</g><path d="M36 124Q52 112 70 124V136H36Z" fill="' + MA.onesie + '"/><path d="M40 116L58 136M66 116L48 136" stroke="#2B2F36" stroke-width="2.5"/>' +
    maG('lp', { '--f': 'translateX(-6px)', '--t': 'translateX(6px)', '--d': '1.6s' }, '<path d="M98 108H126" stroke="' + MA.green + '" stroke-width="4" stroke-linecap="round"/><path d="M120 100L130 108L120 116" fill="none" stroke="' + MA.green + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>') +
    nbBed(190, 146, .82),
  // 7 Checking for a fever: a digital thermometer, and the phone to call.
  maRoom({ floor: 160 }) + '<path d="M0 118Q120 98 240 118V138Q240 150 228 150H12Q0 150 0 138Z" fill="' + MA.mat + '"/>' +
    '<path d="M46 150Q50 108 96 104Q142 108 146 150Z" fill="' + MA.onesie + '"/>' +
    '<g transform="translate(64 38) scale(1.6)">' + maBabyHead({ eyes: 'shut', mouth: 'smile' }) + '<circle cx="10" cy="27" r="4" fill="' + MA.red + '" opacity=".3"/><circle cx="30" cy="27" r="4" fill="' + MA.red + '" opacity=".3"/></g>' +
    nbThermo(186, 76, -20, '°F') + maG('lp', { '--t': 'translateY(-4px)', '--d': '1.4s' }, nbPhone(200, 122, 12)) + maBubble(190, 30, 'Check, then call', 't1', 1),
  // 8 Looking after you: a friend takes over so you can rest.
  maRoom({ win: 24, floor: 120 }) + maCouch(84, 148, 120, '#8FA9C4') +
    maAdult(70, 150, { sit: 1, s: .6, skin: 'B', hair: MA.hairB, style: 'curly', shirt: MA.pink, shirtS: '#963A65', face: { look: [1.6, .6], eyes: 'smile', mouth: 'smile' }, armL: -10, armR: 120, propR: maCup(0, 0, '#F3EDE2', 11) }) +
    nbBed(196, 146, .78) +
    maAdult(134, 150, { s: .62, skin: 'C', hair: MA.hairA, shirt: MA.green, shirtS: MA.greenS, face: { look: [-1.6, .6], mouth: 'talk', mouthCls: 'tk' }, armL: 20, armR: 20 }) +
    maBubble(150, 26, 'I\'ve got the baby', 't1', -1) + maHeart(60, 62, 'fl'),
  // 9 Jaundice check in daylight: a yellow tint by the window.
  maRoom({ win: 172, floor: 122 }) + '<path d="M172 36L120 150H226Z" fill="#FFF6D6" opacity=".7"/>' +
    nbChair(maBabyHead({ sk: '#F2DA92', skS: '#E2C36E', eyes: 'shut', mouth: 'smile' }), { look: [-1.6, 1.4], mouth: 'o', shirt: MA.green, shirtS: MA.greenS, skin: MA.adB, skinS: MA.adBS, hair: MA.hairB, style: 'curly' }),
  // 10 Long crying: rocking and singing until the crying settles.
  MS_ANIM['2m'].social[0],
  // 11 Stepping away: the baby is safe on their back in the crib, and you breathe outside the door.
  maRoom({ floor: 120 }) + nbCrib(76, 136, 104, '<g transform="translate(52 82) scale(.9)">' + maBabyHead({ eyes: 'cry', mouth: 'cry' }) + '</g><rect x="28" y="96" width="96" height="10" fill="#D9E8DC"/>') +
    '<rect x="150" y="28" width="52" height="96" rx="2" fill="#B98A5E"/><rect x="156" y="34" width="40" height="40" rx="2" fill="#A97B52"/><circle cx="194" cy="80" r="2.6" fill="#E2C57F"/>' +
    maAdult(214, 150, { s: .56, skin: 'A', style: 'long', shirt: MA.teal, shirtS: MA.tealS, face: { eyes: 'smile', mouth: 'o' }, armL: 30, armR: 10, propL: nbPhone(0, 6, 10) }) +
    maBubble(206, 18, 'Breathe', 't1', 1) + maBubble(196, 18, '10 minutes', 't2', 1),
  // 12 The night feed: sitting up in bed, the bassinet beside it.
  maRoom({ floor: 120 }) + maNightWin(26, 16) + '<path d="M226 118V70" stroke="#8E9AA6" stroke-width="2"/><circle cx="226" cy="64" r="18" fill="#F6E7A8" opacity=".35"/><path d="M216 70h20l-4-14h-12z" fill="#F3DC9E"/>' +
    '<rect x="96" y="58" width="96" height="62" rx="8" fill="#A7896B"/>' +
    maAt(120, 50, .8, maTorso(MA.pink, '#963A65') + maAdultHead({ skin: MA.adB, shade: MA.adBS, hair: MA.hairB, style: 'long', eyes: 'smile', mouth: 'smile' })) +
    '<path d="M126 100Q124 92 136 90H160Q170 92 166 102Q162 110 150 110H134Q126 108 126 100Z" fill="' + MA.yellow + '"/><g transform="translate(120 82) scale(.62)">' + maBabyHead({ eyes: 'shut', mouth: 'o', mouthCls: 'tk' }) + '</g>' +
    '<path d="M118 104Q134 116 160 108" fill="none" stroke="' + MA.adB + '" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M90 110H200V140Q200 146 194 146H96Q90 146 90 140Z" fill="#E9E2F0"/><path d="M90 118H200" stroke="#D3C8DE" stroke-width="2"/>' +
    nbBed(54, 146, .74) + maZ(180, 60, 0),
  // 13 Morning: sunrise, a sleeping baby and the day's care log.
  maRoom({ floor: 120 }) + '<g transform="translate(26 16)"><rect x="-4" y="-3" width="60" height="5" rx="2" fill="#C9B79C"/><rect width="52" height="44" rx="2" fill="#FBE3C4" stroke="#fff" stroke-width="3"/><circle cx="26" cy="40" r="12" fill="#F6B45C"/><path d="M26 0V44M0 22H52" stroke="#fff" stroke-width="2"/></g>' +
    nbBed(90, 146, 1) +
    '<g transform="translate(166 30) rotate(4)"><rect width="56" height="74" rx="5" fill="#C9A27C"/><rect x="5" y="8" width="46" height="62" rx="2" fill="#fff"/><rect x="18" y="2" width="20" height="9" rx="3" fill="#8E9AA6"/>' +
      '<path d="M11 22l3 3 5-6M11 36l3 3 5-6M11 50l3 3 5-6" fill="none" stroke="' + MA.green + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 23h20M24 37h20M24 51h16M11 63h30" stroke="#B9A88F" stroke-width="2.4" stroke-linecap="round"/></g>' +
    maSparkle(160, 26, 'fl', null) + maSparkle(228, 110, 'fl', { '--dl': '1.2s' })
];

window.NaperMsAnim = {
  svg: function(id, dom, i){
    var a = MS_ANIM[id] && MS_ANIM[id][dom] && MS_ANIM[id][dom][i];
    return a ? '<svg class="ms-anim" viewBox="0 0 240 150" aria-hidden="true" focusable="false">' + a + '</svg>' : '';
  }
};
})();
