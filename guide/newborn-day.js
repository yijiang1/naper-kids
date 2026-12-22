/* The newborn day practice simulator (tool "newborn-day", hosted by the
   article newborn-day-simulator). tools.js loads this file when the tool comes
   near the screen: the page names it in a <script type="text/x-lazy"> tag the
   browser doesn't run, so other pages don't download it.

   One scripted day 5 at home, 7 AM to 7 AM, as a list of scenes. Each choice
   says what the guidance is and cites it. Every fact here comes from a source
   in SRC, and every SRC entry is also in the article's own sources (same key
   and URL; build_guide.py --check compares them). The "What if" scenes are
   practice for rarer moments and don't change the day's care log. Progress is
   kept in this browser only (localStorage "nk-newborn-day"). */
(function(){
'use strict';
var G = window.NaperGuide;
if (!G) return;
var esc = G.esc;
var KEY = 'nk-newborn-day';

/* ---- Sources (same keys and URLs as the article's sources). */
var SRC = {
  'cdc-newborn': ['CDC', 'Newborn Breastfeeding Basics', 'https://www.cdc.gov/infant-toddler-nutrition/breastfeeding/newborn-basics.html'],
  'cdc-howoften': ['CDC', 'How Much and How Often to Breastfeed', 'https://www.cdc.gov/infant-toddler-nutrition/breastfeeding/how-much-and-how-often.html'],
  'cdc-cues': ['CDC', 'Signs Your Child Is Hungry or Full', 'https://www.cdc.gov/infant-toddler-nutrition/mealtime/signs-your-child-is-hungry-or-full.html'],
  'cdc-vitd': ['CDC', 'Vitamin D', 'https://www.cdc.gov/infant-toddler-nutrition/vitamins-minerals/vitamin-d.html'],
  'aap-formula': ['AAP', 'Amount and Schedule of Baby Formula Feedings', 'https://www.healthychildren.org/English/ages-stages/baby/formula-feeding/Pages/amount-and-schedule-of-formula-feedings.aspx'],
  'aap-homemade': ['AAP', 'Is Homemade Baby Formula Safe?', 'https://www.healthychildren.org/English/ages-stages/baby/formula-feeding/Pages/Is-Homemade-Baby-Formula-Safe.aspx'],
  'fda-formula': ['FDA', 'Infant Formula: Safety Do\'s and Don\'ts', 'https://www.fda.gov/consumers/consumer-updates/infant-formula-safety-dos-and-donts'],
  'aap-burp': ['AAP', 'Baby Burping, Hiccups & Spit-Up', 'https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/Baby-Burping-Hiccups-and-Spit-Up.aspx'],
  'aap-cord': ['AAP', 'Umbilical Cord Care', 'https://www.healthychildren.org/English/ages-stages/baby/bathing-skin-care/Pages/Umbilical-Cord-Care.aspx'],
  'aap-sleep': ['AAP', 'How to Keep Your Sleeping Baby Safe', 'https://healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx'],
  'aap-newsleep': ['AAP', 'Getting Your Baby to Sleep', 'https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/getting-your-baby-to-sleep.aspx'],
  'aap-fever': ['AAP', 'Fever and Your Baby', 'https://www.healthychildren.org/English/health-issues/conditions/fever/Pages/Fever-and-Your-Baby.aspx'],
  'aap-temp': ['AAP', 'How to Take Your Child\'s Temperature', 'https://www.healthychildren.org/English/health-issues/conditions/fever/Pages/How-to-Take-a-Childs-Temperature.aspx'],
  'aap-jaundice': ['AAP', 'Jaundice in Newborns', 'https://www.healthychildren.org/English/ages-stages/baby/Pages/jaundice.aspx'],
  'aap-colic': ['AAP', 'Colic Relief Tips for Parents', 'https://www.healthychildren.org/English/ages-stages/baby/crying-colic/Pages/Colic.aspx'],
  'aap-calm': ['AAP', 'How to Calm a Fussy Baby', 'https://www.healthychildren.org/English/ages-stages/baby/crying-colic/Pages/Calming-A-Fussy-Baby.aspx'],
  'cdc-aht': ['CDC', 'About Abusive Head Trauma', 'https://www.cdc.gov/child-abuse-neglect/about/about-abusive-head-trauma.html'],
  'nimh-ppd': ['NIMH', 'Perinatal Depression', 'https://www.nimh.nih.gov/health/publications/perinatal-depression'],
  'hrsa-hotline': ['HRSA', 'National Maternal Mental Health Hotline', 'https://mchb.hrsa.gov/programs-impact/national-maternal-mental-health-hotline'],
  'acog-736': ['ACOG (via Lamaze)', 'New Postpartum Care Recommendations', 'https://lamaze.org/Connecting-the-Dots/Post/new-postpartum-care-recommendations-released-by-acog']
};

/* ---- Guide pages to read next. */
var READ = {
  cues: ['feeding-your-baby.html#the-first-weeks', 'Feeding: the first weeks'],
  formula: ['feeding-your-baby.html#how-much-formula', 'How much formula'],
  fsafe: ['feeding-your-baby.html#formula-safety', 'Formula safety'],
  vitd: ['feeding-your-baby.html#vitamin-d', 'Vitamin D'],
  space: ['safe-sleep.html#a-firm-flat-bare-sleep-space', 'A firm, flat, bare sleep space'],
  room: ['safe-sleep.html#your-room-not-your-bed', 'Your room, not your bed'],
  back: ['safe-sleep.html#back-to-sleep-every-sleep', 'Back to sleep, every sleep'],
  tummy: ['safe-sleep.html#swaddling-tummy-time-and-monitors', 'Swaddling and tummy time'],
  nsleep: ['safe-sleep.html#how-much-newborns-sleep', 'How much newborns sleep'],
  fever: ['newborn-health.html#fever-when-to-call', 'Fever: when to call'],
  jaundice: ['newborn-health.html#jaundice', 'Jaundice'],
  crying: ['newborn-health.html#crying', 'Crying'],
  blues: ['after-birth.html#baby-blues-or-postpartum-depression', 'Baby blues or postpartum depression?'],
  you: ['after-birth.html#care-for-you-not-only-the-baby', 'Care for you after birth'],
  diapers: ['newborn-day-simulator.html#feeds-and-diapers', 'Feeds and diapers on day 5'],
  burp: ['newborn-day-simulator.html#burping-and-spit-up', 'Burping and spit-up'],
  cord: ['newborn-day-simulator.html#cord-care', 'Cord care'],
  calls: ['newborn-day-simulator.html#when-to-call', 'When to call the doctor']
};

/* ---- Times are minutes after 7:00 AM on day 5 (so 1440 is 7:00 AM on day 6). */
function T(s){
  var m = /^(\d+):(\d\d) (AM|PM)$/.exec(s), h = +m[1] % 12 + (m[3] === 'PM' ? 12 : 0), x = h * 60 + +m[2] - 420;
  return x < 0 ? x + 1440 : x;
}
function clock(t){
  var x = (t + 420) % 1440, h = Math.floor(x / 60), mm = x % 60;
  return ((h + 11) % 12 + 1) + ':' + (mm < 10 ? '0' : '') + mm + ' ' + (h < 12 ? 'AM' : 'PM');
}
function dur(min){ var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + m + ' min' : ''); }

/* What one feed looks like in the log, by how this baby is fed. */
function feedText(st, extra){
  var f = st.feed === 'formula' ? 'Formula, about 1 to 2 oz' : st.feed === 'both' ? 'Breast milk, then a small formula top-up' : 'Breastfed, both sides';
  return f + (extra ? '; ' + extra : '');
}
function isBreast(st){ return st.feed !== 'formula'; }
function isFormula(st){ return st.feed !== 'breast'; }

/* ---- Log helpers used by the scenes. */
function feed(t, extra){ return function(st){ return { t: T(t), k: 'feed', d: feedText(st, extra) }; }; }
function diaper(t, wet, dirty, d){ return { t: T(t), k: 'diaper', wet: wet ? 1 : 0, dirty: dirty ? 1 : 0, d: d || '' }; }
function sleep(a, b, d){ var t = T(a), e = T(b); return { t: t, k: 'sleep', e: e <= t ? e + 1440 : e, d: d || '' }; }
function note(t, d){ return { t: T(t), k: 'note', d: d }; }

/* ---- The day. Each scene: id, at (time), art (drawing index in ms-anim.js
   MS_ANIM.art.nb), title, text (string or function of state), optional when
   (show only if it returns true), drill (a "What if" practice scene), log
   (entries added when you move on), choices. Each choice: label, v ("good",
   "ok", "no" or "unsafe"), why, src (keys of SRC), read (key of READ), and
   optionally log (entries for that choice) and then (id of an extra scene to
   show next). Extra scenes (extra: true) only show when a choice asks. */
var SCENES = [
  { id: 'wake', at: '7:00 AM', art: 0, title: 'Morning stirring',
    text: 'Your baby last ate at 4:30 AM and is stirring in the bassinet. They turn their head from side to side with their mouth open and bring a fist up to their mouth. They aren\'t crying.',
    choices: [
      { label: 'Feed now', v: 'good', src: ['cdc-cues', 'cdc-newborn'], read: 'cues',
        why: 'Hands to the mouth, turning the head and an open mouth are early hunger cues. Feeding when you see them, before crying starts, is what the CDC suggests. Newborns eat 8 to 12 times in 24 hours.',
        log: [feed('7:00 AM')] },
      { label: 'Wait until they cry, so you know they\'re really hungry', v: 'no', src: ['cdc-cues'], read: 'cues', then: 'wake-cry',
        why: 'Crying is often a late sign of hunger. The earlier cues are your baby\'s way of asking, so there\'s no need to wait for tears.' },
      { label: 'Give a pacifier and hold off until it\'s been 3 hours', v: 'no', src: ['cdc-newborn', 'aap-sleep'], read: 'cues', then: 'wake-cry',
        why: 'In the first weeks newborns may eat every 1 to 3 hours, so follow the cues rather than the clock. If you\'re breastfeeding, the AAP suggests waiting until breastfeeding is going well before offering a pacifier.' }
    ] },
  { id: 'wake-cry', extra: true, at: '7:15 AM', art: 1, title: 'Now there are tears',
    text: 'Fifteen minutes later your baby is crying hard, red in the face, and has trouble latching on or taking the bottle.',
    choices: [
      { label: 'Calm them first with skin-to-skin and gentle rocking, then feed', v: 'good', src: ['cdc-aht', 'cdc-cues'], read: 'crying',
        why: 'Skin-to-skin contact and gentle rocking are among the soothing steps the CDC lists. Once your baby settles, feed. Next time, try at the first early cues.',
        log: [feed('7:20 AM', 'after crying')] },
      { label: 'Put them back down until they stop crying', v: 'no', src: ['cdc-cues'], read: 'cues',
        why: 'Your baby is crying because they\'re hungry. Settle them and feed them.',
        log: [feed('7:30 AM', 'after crying')] }
    ] },
  { id: 'feed-breast', when: isBreast, at: '7:25 AM', art: 2, title: 'Halfway through the feed',
    text: 'Feeding on the first breast, your baby\'s sucking slows. They pause, and their hands have gone from clenched fists to open and relaxed.',
    choices: [
      { label: 'Try a burp, then offer the other side', v: 'good', src: ['aap-burp', 'cdc-cues'], read: 'burp',
        why: 'The AAP suggests burping a breastfed baby when you switch sides. Some breastfed babies swallow little air and don\'t need it. Relaxed hands are a fullness cue for this side, and your baby may still want the other.' },
      { label: 'Keep them on the same side for another 30 minutes, no matter what', v: 'no', src: ['cdc-cues'], read: 'cues',
        why: 'Watch your baby rather than a timer. When they slow down and relax, offer a burp and the other side, and let them stop when they show they\'re full: mouth closed, turning away, hands relaxed.' }
    ] },
  { id: 'feed-bottle', when: function(st){ return st.feed === 'formula'; }, at: '7:25 AM', art: 2, title: 'How much in the bottle?',
    text: 'You\'re making the morning bottle. Your baby is 5 days old.',
    choices: [
      { label: 'About 1 to 2 ounces, and watch for fullness', v: 'good', src: ['aap-formula', 'aap-burp'], read: 'formula',
        why: 'In the first week the AAP says babies take no more than about 1 to 2 ounces per feed. Feed on demand, and burp after every 2 to 3 ounces or partway through. A fidgety, distracted baby is usually done.' },
      { label: 'Four ounces, so they sleep longer', v: 'no', src: ['aap-formula'], read: 'formula',
        why: 'That\'s more than a 5-day-old usually takes. The AAP gives about 1 to 2 ounces per feed in the first week, and amounts grow over the coming weeks.' },
      { label: 'Finish the bottle left over from the 4:30 AM feed', v: 'unsafe', src: ['fda-formula'], read: 'fsafe',
        why: 'The FDA says to throw away formula left in the bottle after a feed. Make a fresh bottle.' }
    ] },
  { id: 'diaper1', at: '7:50 AM', art: 3, title: 'First diaper of the day',
    text: 'The diaper is wet and has a yellow, seedy poop in it.',
    log: [diaper('7:50 AM', 1, 1, 'Yellow, seedy')],
    choices: [
      { label: 'That\'s normal by now. Write it down', v: 'good', src: ['cdc-newborn'], read: 'diapers',
        why: 'During the first week poop changes from black or dark green to yellow, and breast-milk poop looks seedy. Counting diapers is how you know your baby is getting enough: by day 5 the CDC looks for at least 6 wet and 3 dirty a day.' },
      { label: 'Yellow poop is jaundice. Call the doctor', v: 'no', src: ['cdc-newborn', 'aap-jaundice'], read: 'jaundice',
        why: 'Yellow poop is what the CDC expects by the end of the first week. Jaundice shows in the skin and the whites of the eyes, not in the diaper.' }
    ] },
  { id: 'cord', at: '7:55 AM', art: 3, title: 'The cord stump',
    text: 'While the diaper is off you see the umbilical cord stump. It\'s dry and darker than yesterday, with no redness around it.',
    choices: [
      { label: 'Keep it clean and dry, and fold the diaper down below it', v: 'good', src: ['aap-cord'], read: 'cord',
        why: 'That\'s the AAP\'s advice. Folding the diaper below the stump keeps urine off it. It should dry up and fall off by about 3 weeks.' },
      { label: 'Wipe it with rubbing alcohol at every change', v: 'ok', src: ['aap-cord'], read: 'cord',
        why: 'The AAP says there\'s no need for alcohol: just keep the stump clean and dry. Call the doctor if you see a bad-smelling yellow discharge, red skin around the base, crying when it\'s touched, or bleeding.' }
    ] },
  { id: 'down1', at: '8:00 AM', art: 4, title: 'Asleep after the feed',
    text: 'Fed, burped and changed, your baby has fallen asleep in your arms. The house feels a little cool this morning.',
    log: [sleep('8:00 AM', '9:50 AM')],
    choices: [
      { label: 'On their back in the bassinet, in a sleep sack, with nothing else in it', v: 'good', src: ['aap-sleep'], read: 'space',
        why: 'Back to sleep, on a firm flat surface with only a fitted sheet. For warmth, the AAP suggests layers or a wearable blanket, with no more than one layer more than you\'re wearing.' },
      { label: 'In the bassinet with a soft blanket tucked around them', v: 'unsafe', src: ['aap-sleep'], read: 'space',
        why: 'Loose bedding raises the risk of suffocation. Keep the sleep space bare and use a sleep sack or layers instead.' },
      { label: 'In the baby swing, since it keeps them asleep', v: 'unsafe', src: ['aap-sleep'], read: 'space',
        why: 'Swings, car seats and carriers aren\'t for sleep. If your baby falls asleep in one, the AAP says to move them to a firm, flat surface on their back as soon as you can.' }
    ] },
  { id: 'feed2', at: '9:50 AM', art: 0, title: 'Hungry again already?',
    text: 'Just under 3 hours since the last feed, your baby wakes, smacks their lips and turns toward your chest when you pick them up.',
    log: [diaper('10:20 AM', 1, 0)],
    choices: [
      { label: 'Feed them', v: 'good', src: ['cdc-howoften', 'cdc-cues'], read: 'cues',
        why: 'Lip smacking and turning toward the breast or bottle are hunger cues. Newborns may eat every 1 to 3 hours, day and night.',
        log: [feed('9:50 AM')] },
      { label: 'Wait for a set 3-hour schedule', v: 'no', src: ['cdc-cues', 'aap-formula'], read: 'cues', then: 'feed2-late',
        why: 'In the first weeks, feeding on demand works better than a fixed schedule. Watch your baby, not the clock.' }
    ] },
  { id: 'feed2-late', extra: true, at: '10:05 AM', art: 1, title: 'Crying for the feed',
    text: 'Your baby is now crying. You calm them with a cuddle and feed.',
    choices: [
      { label: 'Feed them now', v: 'good', src: ['cdc-cues'], read: 'cues',
        why: 'Now that they\'re calm enough, feed them. Next time, feed at the lip smacking stage.',
        log: [feed('10:05 AM', 'after crying')] }
    ] },
  { id: 'tummy', at: '10:30 AM', art: 5, title: 'Awake and alert',
    text: 'After the feed and a wet diaper, your baby is wide awake, looking around.',
    choices: [
      { label: 'A few minutes of tummy time on a blanket on the floor, with you right there', v: 'good', src: ['aap-sleep'], read: 'tummy',
        why: 'Tummy time while awake and watched by an awake adult builds neck and shoulder strength. Start with short sessions and work up to 15 to 30 minutes a day by about 7 weeks.' },
      { label: 'Tummy time on the bed while you take a quick shower', v: 'unsafe', src: ['aap-sleep'], read: 'tummy',
        why: 'The AAP says an awake adult should watch every tummy time. Wait until someone can stay with your baby.' },
      { label: 'Skip it: 5 days is too young', v: 'no', src: ['aap-sleep'], read: 'tummy',
        why: 'Short, supervised tummy time can start in the first days. A few minutes at a time is plenty to begin with.' }
    ] },
  { id: 'carseat', at: '12:15 PM', art: 6, title: 'Asleep in the car seat',
    text: 'You drove to the pharmacy and your baby fell asleep in the car seat on the way. You\'re home now and they\'re still sound asleep.',
    log: [sleep('10:50 AM', '12:55 PM', 'Fell asleep in the car seat')],
    choices: [
      { label: 'Move them to the bassinet, on their back', v: 'good', src: ['aap-sleep'], read: 'space',
        why: 'A car seat is for the car. Once you\'re home, the AAP says to move a sleeping baby to a firm, flat surface on their back as soon as you can.' },
      { label: 'Leave them in the car seat on the floor so they don\'t wake', v: 'unsafe', src: ['aap-sleep'], read: 'space',
        why: 'Sitting up in a car seat out of the car isn\'t a safe place to sleep. Move them to their bassinet even if it wakes them.' }
    ] },
  { id: 'fever1', drill: true, at: '12:30 PM', art: 7, title: 'What if your baby feels warm?',
    text: 'Practice: imagine that when you lift your baby, they feel warm to you and are sleepier than usual. How do you check?',
    choices: [
      { label: 'Take a rectal temperature with a digital thermometer', v: 'good', src: ['aap-temp', 'aap-fever'], read: 'fever',
        why: 'For babies, especially under 3 months, a rectal reading with a digital thermometer is the most accurate.', then: 'fever2' },
      { label: 'Feel their forehead', v: 'no', src: ['aap-fever'], read: 'fever', then: 'fever2',
        why: 'Feeling the forehead or skin isn\'t accurate. Use a digital thermometer, rectally for a young baby.' },
      { label: 'Use an ear thermometer', v: 'no', src: ['aap-temp', 'aap-fever'], read: 'fever', then: 'fever2',
        why: 'The AAP says not to use ear thermometers for babies under 6 months. Use a digital thermometer rectally.' }
    ] },
  { id: 'fever2', extra: true, drill: true, at: '12:35 PM', art: 7, title: 'The thermometer reads 100.6°F',
    text: 'Practice, continued: the rectal reading is 100.6°F (38.1°C). Your baby is 5 days old and otherwise seems fine.',
    choices: [
      { label: 'Call the pediatrician right away', v: 'good', src: ['aap-fever'], read: 'fever',
        why: 'For a baby 3 months or younger, a rectal temperature of 100.4°F (38°C) or higher means calling the pediatrician right away, even with no other signs of illness. After hours, use the practice\'s after-hours line.' },
      { label: 'Wait an hour and check again', v: 'unsafe', src: ['aap-fever'], read: 'fever',
        why: 'In a baby this young, a fever needs a call now, not a second reading later.' },
      { label: 'Check again under the arm to be sure', v: 'unsafe', src: ['aap-temp', 'aap-fever'], read: 'fever',
        why: 'Armpit readings are the least accurate. A rectal reading of 100.4°F or more under 3 months is the signal to call.' }
    ] },
  { id: 'vitd', when: isBreast, at: '1:00 PM', art: 2, title: 'Vitamin D',
    text: function(st){ return 'Your baby fed again at 1:00. Your pediatrician mentioned vitamin D at the hospital checkup. ' + (st.feed === 'both' ? 'Your baby gets breast milk and some formula.' : 'Your baby gets only breast milk.'); },
    log: [feed('1:00 PM'), diaper('1:30 PM', 1, 0), sleep('1:30 PM', '3:15 PM')],
    choices: [
      { label: 'Give the 400 IU vitamin D drops every day', v: 'good', src: ['cdc-vitd'], read: 'vitd',
        why: 'Babies who get any breast milk need 400 IU of vitamin D a day, starting soon after birth, because breast milk usually doesn\'t have enough.' },
      { label: 'Skip it: breast milk has everything a baby needs', v: 'no', src: ['cdc-vitd'], read: 'vitd',
        why: 'Breast milk is the best food for most babies, but it\'s usually low in vitamin D. The CDC recommends the daily drops for any baby who gets breast milk.' }
    ] },
  { id: 'mix', when: function(st){ return st.feed === 'formula'; }, at: '1:00 PM', art: 2, title: 'Making the 1:00 bottle',
    text: 'Time for the next bottle, and the formula can is getting low.',
    log: [feed('1:00 PM'), diaper('1:30 PM', 1, 0), sleep('1:30 PM', '3:15 PM')],
    choices: [
      { label: 'Water first, then the exact scoops on the label', v: 'good', src: ['fda-formula', 'aap-homemade'], read: 'fsafe',
        why: 'Mix exactly as the label says, using its own scoop. Don\'t water it down or make your own, and don\'t warm it in the microwave.' },
      { label: 'Add a little extra water to make the can last', v: 'unsafe', src: ['aap-homemade'], read: 'fsafe',
        why: 'Extra water dilutes the nutrients and can cause serious growth problems. Mix every bottle exactly as the label says.' },
      { label: 'Warm the bottle in the microwave', v: 'unsafe', src: ['fda-formula'], read: 'fsafe',
        why: 'The FDA says never to warm formula in the microwave.' }
    ] },
  { id: 'blues', at: '2:15 PM', art: 8, title: 'Looking after you',
    text: 'While the baby naps you suddenly feel teary and worn out, though the morning went well. A friend has dropped by with lunch.',
    choices: [
      { label: 'Tell your friend how you feel, and nap while they watch the baby', v: 'good', src: ['nimh-ppd', 'acog-736'], read: 'blues',
        why: 'Feeling weepy and worn out in the first two weeks is common. These "baby blues" are mild and pass on their own. Accept help, and plan to be in touch with your own provider within 3 weeks of the birth.',
        log: [note('2:15 PM', 'Parent napped while a friend helped')] },
      { label: 'Keep it to yourself: every new parent feels this way', v: 'ok', src: ['nimh-ppd', 'hrsa-hotline'], read: 'blues',
        why: 'The blues are common, but talking about it helps. If low mood lasts more than two weeks, or you have thoughts of harming yourself or your baby, call your provider, or call or text 1-833-TLC-MAMA, any time.' }
    ] },
  { id: 'spit', at: '3:15 PM', art: 2, title: 'A little spit-up',
    text: 'Your baby feeds at 3:15. Afterward a small dribble of milk comes up, and they look content.',
    log: [feed('3:15 PM'), diaper('3:30 PM', 1, 1, 'Yellow'), sleep('3:30 PM', '5:00 PM')],
    choices: [
      { label: 'Wipe it up. A little spit-up is normal', v: 'good', src: ['aap-burp', 'aap-calm'], read: 'burp',
        why: 'Spit-up is usually no cause for concern and almost never makes a baby choke, even in sleep. Call the doctor if your baby is fussy after feeds with a lot of spitting up or vomiting and isn\'t gaining weight.' },
      { label: 'Lay them on their side for the next nap so they don\'t choke', v: 'unsafe', src: ['aap-sleep', 'aap-burp'], read: 'back',
        why: 'Side sleeping is as unsafe as tummy sleeping. Back is best for every sleep, and spit-up almost never causes choking.' }
    ] },
  { id: 'jaundice', drill: true, at: '4:00 PM', art: 9, title: 'What if your baby looks yellow?',
    text: 'Practice: imagine that in daylight by the window you see that your baby\'s face and the whites of their eyes look yellow, and today the yellow has spread to their belly. They\'re hard to wake for feeds.',
    choices: [
      { label: 'Call the pediatrician now', v: 'good', src: ['aap-jaundice'], read: 'jaundice',
        why: 'Yellow on the belly, arms or legs, or a baby who is hard to wake or not feeding well, means a call to the doctor. They may want to check the bilirubin level.' },
      { label: 'Keep them in the sunny window to clear it', v: 'unsafe', src: ['aap-jaundice'], read: 'jaundice',
        why: 'The AAP says sunlight is not a safe way to treat jaundice. Treatment, if needed, is light therapy from the doctor.' },
      { label: 'Mention it at the next checkup', v: 'unsafe', src: ['aap-jaundice'], read: 'jaundice',
        why: 'Jaundice that is spreading, or a baby who is hard to wake, needs a call today, not at the next visit.' }
    ] },
  { id: 'cluster', at: '5:00 PM', art: 2, title: 'Evening feeding marathon',
    text: 'Your baby fed at 5:00, wanted more at 6:00, and at 7:00 is rooting again. You wonder if something is wrong.',
    log: [feed('5:00 PM'), diaper('5:15 PM', 1, 0), feed('6:00 PM'), sleep('6:15 PM', '6:50 PM'), feed('7:00 PM'), diaper('7:15 PM', 1, 1, 'Yellow')],
    choices: [
      { label: 'Feed whenever they show hunger cues. Evening cluster feeding is normal', v: 'good', src: ['cdc-howoften', 'cdc-newborn'], read: 'cues',
        why: 'Some babies feed as often as every hour at times, often in the evening. Your diaper count is the check that they\'re getting enough.' },
      { label: 'Make them wait until 3 hours have passed', v: 'no', src: ['cdc-howoften', 'cdc-cues'], read: 'cues',
        why: 'Cluster feeding is normal. Feed on cues: spacing feeds out by the clock can leave your baby hungry.' }
    ] },
  { id: 'cry1', at: '8:30 PM', art: 10, title: 'Crying with no clear reason',
    text: 'Your baby fed at 7:45, burped, and has a dry diaper. They\'re dressed in about one layer more than you. They\'ve been crying for 40 minutes anyway.',
    log: [feed('7:45 PM')],
    choices: [
      { label: 'Check for a fever, then try one soothing step at a time: swaddle, hold, rock, white noise, a walk', v: 'good', src: ['aap-calm', 'aap-colic'], read: 'crying',
        why: 'The AAP suggests checking hunger, diaper, temperature and signs of illness, then trying calming steps. Fussing peaks at about 3 hours a day around 6 weeks, so long spells with no clear cause are common.' },
      { label: 'Feed again, even though they keep turning away', v: 'no', src: ['cdc-cues', 'aap-calm'], read: 'cues',
        why: 'Turning away and closing the mouth are fullness cues, and overfeeding can make a baby uncomfortable. Try soothing instead.' },
      { label: 'Lay them on their tummy: some babies settle better that way', v: 'unsafe', src: ['aap-sleep', 'aap-calm'], read: 'back',
        why: 'You can hold a fussy baby on their side or tummy while you rub their back, but always lay them down to sleep on their back.' }
    ] },
  { id: 'cry2', at: '9:10 PM', art: 11, title: 'Still crying, and you\'re at your limit',
    text: 'Nothing has worked yet. You\'re exhausted and feel your patience slipping.',
    choices: [
      { label: 'Lay them on their back in the bare crib, leave the room for 10 to 15 minutes, and call someone', v: 'good', src: ['aap-calm', 'cdc-aht', 'hrsa-hotline'], read: 'crying',
        why: 'That\'s exactly what the AAP and CDC suggest. Check on your baby without picking them up, and pick them up again once you\'ve calmed down. A friend, relative, your doctor or the 24/7 hotline at 1-833-852-6262 can help.' },
      { label: 'Bounce them faster and harder until they stop', v: 'unsafe', src: ['aap-colic', 'cdc-aht'], read: 'crying',
        why: 'Never shake a baby. Shaking can cause blindness, brain damage and death, and frustration with crying is a common trigger. Putting your baby down safely and stepping away is always OK.' },
      { label: 'Hand them to a relative who is getting angry about the noise', v: 'unsafe', src: ['cdc-aht'], read: 'crying',
        why: 'The CDC says never to leave a baby alone with someone who is easily irritated or has a temper. Choose a calm helper, or lay the baby down safely and take a break yourself.' }
    ] },
  { id: 'settled', at: '9:40 PM', art: 4, title: 'Finally asleep',
    text: 'After your break and some more rocking, your baby falls asleep. You lay them on their back in the bassinet in your room.',
    log: [sleep('9:40 PM', '12:30 AM'), note('8:30 PM', 'Cried about 70 minutes, no clear cause; settled with rocking')],
    choices: [
      { label: 'Go to bed, with the bassinet next to your bed', v: 'good', src: ['aap-sleep', 'aap-newsleep'], read: 'room',
        why: 'The AAP recommends room-sharing without bed-sharing for at least 6 months, which can lower the risk of SIDS by as much as half. Keep nights calm and dark to help your baby learn day from night.' }
    ] },
  { id: 'night', at: '12:30 AM', art: 12, title: 'The 12:30 feed',
    text: 'Your baby wakes to feed. You can barely keep your eyes open. The couch is closer to the kitchen, and the bed is warm.',
    log: [feed('12:30 AM'), diaper('12:50 AM', 1, 0), sleep('1:00 AM', '5:00 AM')],
    choices: [
      { label: 'Feed sitting up in bed, then put the baby back in the bassinet before you could doze off', v: 'good', src: ['aap-sleep'], read: 'room',
        why: 'If you feed in bed, the AAP says to put your baby back in their own sleep space before you might fall asleep.' },
      { label: 'Feed on the couch so you don\'t wake anyone', v: 'unsafe', src: ['aap-sleep'], read: 'room', then: 'couch',
        why: 'Falling asleep with a baby on a couch or armchair raises the risk of sleep-related death up to 67 times. When you\'re this tired, a couch is the riskiest place to feed.' },
      { label: 'Keep the baby in your bed for the rest of the night', v: 'unsafe', src: ['aap-sleep'], read: 'room',
        why: 'The AAP advises against bed-sharing, and the risk is higher with a baby under 4 months. Put your baby back in their bassinet.' }
    ] },
  { id: 'couch', extra: true, drill: true, at: '1:20 AM', art: 12, title: 'What if you fell asleep?',
    text: 'Practice: you wake on the couch at 1:20 with your baby asleep on your chest.',
    choices: [
      { label: 'Move them to the bassinet, on their back, right away', v: 'good', src: ['aap-sleep'], read: 'room',
        why: 'If you fall asleep with your baby, move them to their own flat sleep space as soon as you wake. Next time, feed somewhere you can put them down before you doze off.' },
      { label: 'Leave them: they\'re sleeping so well', v: 'unsafe', src: ['aap-sleep'], read: 'room',
        why: 'A couch is the riskiest place for a baby to sleep. Move them now.' }
    ] },
  { id: 'longsleep', at: '5:00 AM', art: 4, title: 'A long stretch',
    text: 'Your baby has slept since 1:00 AM, more than 4 hours, and hasn\'t stirred.',
    choices: [
      { label: 'Wake them gently to feed: unwrap, change the diaper, stroke their back', v: 'good', src: ['cdc-howoften', 'aap-formula'], read: 'cues',
        why: 'Sleepy newborns sometimes need waking to eat. The AAP says to wake a baby who sleeps more than 4 to 5 hours in the first weeks and is missing feeds. Undressing, patting or a diaper change can help.',
        log: [diaper('5:00 AM', 1, 1, 'Yellow'), feed('5:05 AM', 'woken to feed'), sleep('5:35 AM', '7:00 AM')] },
      { label: 'Let them sleep: never wake a sleeping baby', v: 'no', src: ['cdc-howoften', 'aap-formula'], read: 'cues',
        why: 'In the first weeks newborns need 8 to 12 feeds a day, so a very long stretch can mean missed feeds. Wake them gently.',
        log: [diaper('5:45 AM', 1, 1, 'Yellow'), feed('5:45 AM', 'woke crying'), sleep('6:15 AM', '7:00 AM')] }
    ] }
];
var BY_ID = {};
SCENES.forEach(function(s){ BY_ID[s.id] = s; s.t = T(s.at); });

/* The goals the end-of-day log is checked against (cited in the article). */
var GOALS = { feedsLo: 8, feedsHi: 12, wet: 6, dirty: 3 };

/* ---- Drawings (ms-anim.js, MS_ANIM.art.nb), filled in when that file loads. */
function art(i){
  var A = window.NaperMsAnim, s = A ? A.svg('art', 'nb', i) : null;
  return s ? s : '<span class="ms-anim-slot" data-a="art nb ' + i + '"></span>';
}

/* ---- State */
function fresh(feedType){ return { v: 1, feed: feedType, q: mainOrder(feedType), i: 0, picks: {}, log: [], done: false }; }
function mainOrder(feedType){
  var st = { feed: feedType };
  return SCENES.filter(function(s){ return !s.extra && (!s.when || s.when(st)); }).map(function(s){ return s.id; });
}
function load(){ var s = G.store(KEY); return s && s.v === 1 && s.q && s.feed ? s : null; }
function save(st){ G.store(KEY, st); }

function resolve(entry, st){ return typeof entry === 'function' ? entry(st) : entry; }
function addLog(st, list){ (list || []).forEach(function(e){ st.log.push(resolve(e, st)); }); }

function totals(st){
  var t = { feeds: 0, wet: 0, dirty: 0, sleep: 0 };
  st.log.forEach(function(e){
    if (e.k === 'feed') t.feeds++;
    else if (e.k === 'diaper') { t.wet += e.wet; t.dirty += e.dirty; }
    else if (e.k === 'sleep') t.sleep += e.e - e.t;
  });
  return t;
}

/* ---- Rendering */
var VERDICT = { good: 'Good call', ok: 'Okay, with a catch', no: 'Not the best move', unsafe: 'Not safe' };
function srcLinks(keys){
  return keys.map(function(k){ var s = SRC[k]; return '<a href="' + s[2] + '" target="_blank" rel="noopener">' + esc(s[0] + ': ' + s[1]) + '</a>'; }).join('; ');
}
function readLink(k){ var r = READ[k]; return r ? '<a href="' + r[0] + '">' + esc(r[1]) + '</a>' : ''; }
function text(scene, st){ return typeof scene.text === 'function' ? scene.text(st) : scene.text; }

function countsHtml(st){
  var t = totals(st);
  function item(n, label, goal, ok){ return '<li' + (ok ? ' class="met"' : '') + '><b>' + n + '</b><span>' + label + '</span><small>' + goal + '</small></li>'; }
  return '<ul class="nd-counts" aria-label="Care log so far">' +
    item(t.feeds, 'feeds', GOALS.feedsLo + ' to ' + GOALS.feedsHi + ' a day', t.feeds >= GOALS.feedsLo) +
    item(t.wet, 'wet diapers', GOALS.wet + '+ by day 5', t.wet >= GOALS.wet) +
    item(t.dirty, 'dirty diapers', GOALS.dirty + '+ by day 5', t.dirty >= GOALS.dirty) +
    item(Math.floor(t.sleep / 60) + 'h' + (t.sleep % 60 ? ' ' + t.sleep % 60 + 'm' : ''), 'baby sleep', 'about 16 to 17 h', false) + '</ul>';
}

function logRows(st){
  var rows = st.log.slice().sort(function(a, b){ return a.t - b.t; });
  if (!rows.length) return '<p class="nd-empty">Nothing logged yet.</p>';
  return '<div class="table-wrap"><table class="nd-log"><thead><tr><th scope="col">Time</th><th scope="col">What</th><th scope="col">Details</th></tr></thead><tbody>' +
    rows.map(function(e){
      var what = e.k === 'feed' ? 'Feed' : e.k === 'sleep' ? 'Sleep' : e.k === 'note' ? 'Note' : (e.wet && e.dirty ? 'Wet + dirty diaper' : e.dirty ? 'Dirty diaper' : 'Wet diaper');
      var det = e.k === 'sleep' ? 'Until ' + clock(e.e) + ' (' + dur(e.e - e.t) + ')' + (e.d ? '. ' + e.d : '') : e.d;
      return '<tr class="k-' + e.k + '"><td>' + clock(e.t) + '</td><td>' + what + '</td><td>' + esc(det || '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
}

function mount(el){
  var body = el.querySelector('.tool-body');
  var st = load();

  function start(){
    var saved = load();
    body.innerHTML = '<div class="nd nd-start"><div class="nd-scene">' +
      '<div class="nd-art">' + art(0) + '</div><div class="nd-text">' +
      '<p class="nd-kicker">Day 5 at home</p><h4>A practice day with a newborn</h4>' +
      '<p>Your baby is 5 days old and came home from the hospital on day 2. You\'ll go through one day, from 7 AM to 7 AM, choosing what to do at each moment. Every answer explains what pediatric guidance says, with its source. A few <strong>What if</strong> moments let you practice rarer situations, like a fever.</p>' +
      '<p>Nothing is scored. It\'s practice, not a care plan: your own pediatrician knows your baby.</p>' +
      (saved && !saved.done ? '<div class="nd-actions"><button type="button" class="qs-btn" data-act="resume">Pick up at ' + clock(BY_ID[saved.q[saved.i]].t) + '</button><button type="button" class="step-btn" data-act="new">Start over</button></div>' :
        '<fieldset class="nd-feedtype"><legend>How is your baby fed?</legend><div class="nd-seg" role="group" aria-label="How is your baby fed?">' +
          '<button type="button" data-feed="breast">Breast milk</button><button type="button" data-feed="formula">Formula</button><button type="button" data-feed="both">Both</button></div></fieldset>') +
      '</div></div></div>';
    G.$$('[data-feed]', body).forEach(function(b){ b.addEventListener('click', function(){ st = fresh(b.dataset.feed); save(st); scene(); toTop(); }); });
    var r = body.querySelector('[data-act="resume"]'), n = body.querySelector('[data-act="new"]');
    if (r) r.addEventListener('click', function(){ st = saved; scene(); toTop(); });
    if (n) n.addEventListener('click', function(){ G.store(KEY, null); start(); });
    fillArt();
  }

  function scene(){
    if (st.i >= st.q.length) return summary();
    var sc = BY_ID[st.q[st.i]], pick = st.picks[sc.id];
    var pct = Math.min(100, Math.round(sc.t / 1440 * 100));
    body.innerHTML = '<div class="nd" data-drill="' + (sc.drill ? 1 : 0) + '">' +
      '<div class="nd-top"><div class="nd-clock"><span>' + (sc.t >= T('12:00 AM') ? 'Night, day 5 to 6' : 'Day 5') + '</span><strong>' + clock(sc.t) + '</strong></div>' +
        '<div class="nd-bar" role="progressbar" aria-label="How far through the day" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
        countsHtml(st) + '</div>' +
      '<div class="nd-scene"><div class="nd-art">' + art(sc.art) + '</div><div class="nd-text">' +
        '<p class="nd-kicker">' + (sc.drill ? '<span class="nd-drill">What if</span> Practice moment' : clock(sc.t)) + '</p>' +
        '<h4 tabindex="-1">' + esc(sc.title) + '</h4><p>' + esc(text(sc, st)) + '</p>' +
        '<div class="nd-opts" role="group" aria-label="What do you do?">' +
          sc.choices.map(function(c, k){
            var cls = pick == null ? '' : (k === pick ? ' picked v-' + c.v : ' other');
            return '<button type="button" class="nd-opt' + cls + '" data-k="' + k + '"' + (pick != null ? ' aria-pressed="' + (k === pick) + '"' : '') + '>' + esc(c.label) + '</button>';
          }).join('') + '</div>' +
        '<div class="nd-fb" aria-live="polite">' + (pick != null ? feedback(sc, pick) : '') + '</div>' +
      '</div></div>' +
      '<details class="nd-logfold"><summary>Care log so far</summary>' + logRows(st) + '</details>' +
      '<p class="nd-foot"><button type="button" class="nd-link" data-act="restart">Start the day over</button></p></div>';
    G.$$('.nd-opt', body).forEach(function(b){
      b.addEventListener('click', function(){
        var k = +b.dataset.k;
        if (st.picks[sc.id] == null) { st.picks[sc.id] = k; save(st); scene(); focusFb(); }
        else showOther(sc, k);
      });
    });
    var nx = body.querySelector('[data-act="next"]');
    if (nx) nx.addEventListener('click', function(){ next(sc); });
    body.querySelector('[data-act="restart"]').addEventListener('click', function(){ G.store(KEY, null); st = null; start(); });
    fillArt();
  }

  function feedback(sc, k){
    var c = sc.choices[k];
    return '<div class="nd-verdict v-' + c.v + '"><p class="nd-vlabel">' + VERDICT[c.v] + '</p><p>' + esc(c.why) + '</p>' +
      '<p class="nd-src">Source: ' + srcLinks(c.src) + '</p>' + (c.read ? '<p class="nd-read">Read more: ' + readLink(c.read) + '</p>' : '') + '</div>' +
      (sc.choices.length > 1 ? '<p class="nd-hint">Tap another answer to see what the guidance says about it.</p><div class="nd-other" hidden></div>' : '') +
      '<div class="nd-actions"><button type="button" class="qs-btn" data-act="next">' + (sc.drill && !c.then ? 'Back to the day' : 'Next') + '</button></div>';
  }
  function showOther(sc, k){
    var box = body.querySelector('.nd-other'), c = sc.choices[k];
    if (!box || k === st.picks[sc.id]) return;
    box.hidden = false;
    box.innerHTML = '<p class="nd-vlabel v-' + c.v + '">' + esc(c.label) + ': ' + VERDICT[c.v].toLowerCase() + '</p><p>' + esc(c.why) + '</p><p class="nd-src">Source: ' + srcLinks(c.src) + '</p>';
    G.$$('.nd-opt.other', body).forEach(function(b){ b.classList.toggle('peek', +b.dataset.k === k); });
  }
  function focusFb(){ var h = body.querySelector('.nd-verdict'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }

  function next(sc){
    var c = sc.choices[st.picks[sc.id]];
    if (!sc.drill) addLog(st, sc.log);
    if (!sc.drill) addLog(st, c.log);
    st.i++;
    if (c.then) st.q.splice(st.i, 0, c.then);
    save(st);
    scene();
    toTop();
  }
  // Keep the top of the tool in view after the scene changes, and move focus to the new heading.
  function toTop(){
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
    var h = body.querySelector('h4'); if (h) h.focus({ preventScroll: true });
  }

  function summary(){
    st.done = true; save(st);
    var t = totals(st), review = [];
    st.q.forEach(function(id){
      var sc = BY_ID[id], k = st.picks[id]; if (k == null) return;
      var c = sc.choices[k];
      if (c.v !== 'good') review.push('<li><strong>' + esc(sc.title) + '.</strong> ' + esc(c.why) + ' <span class="nd-read">' + readLink(c.read) + '</span></li>');
    });
    function line(ok, s){ return '<li class="' + (ok ? 'met' : 'short') + '">' + s + '</li>'; }
    body.innerHTML = '<div class="nd nd-end"><div class="nd-scene"><div class="nd-art">' + art(13) + '</div><div class="nd-text">' +
      '<p class="nd-kicker">7:00 AM, day 6</p><h4 tabindex="-1">You made it through day 5</h4>' +
      '<p>Here is the day as a care log, the kind your pediatrician asks about at the first checkups. In the first week, feeds and diapers are how you know your baby is getting enough.</p>' +
      '<ul class="nd-check">' +
        line(t.feeds >= GOALS.feedsLo, '<b>' + t.feeds + ' feeds</b> in 24 hours. Newborns usually eat 8 to 12 times a day, and fewer than 8 on most days can mean a baby isn\'t getting enough.') +
        line(t.wet >= GOALS.wet && t.dirty >= GOALS.dirty, '<b>' + t.wet + ' wet and ' + t.dirty + ' dirty diapers.</b> By day 5 the CDC looks for at least 6 wet and 3 dirty a day. Fewer is a reason to call.') +
        line(true, '<b>' + dur(t.sleep) + ' of sleep</b>, in stretches of 4 hours or less. Newborns sleep about 16 to 17 hours a day, often only 1 to 2 hours at a time.') +
      '</ul>' +
      '<p class="nd-src">Source: ' + srcLinks(['cdc-newborn', 'aap-newsleep']) + '</p>' +
      '<p class="nd-well">' + (review.length ? (review.length === 1 ? 'One moment is' : review.length + ' moments are') + ' worth another look. They\'re below, with what the guidance says.' : 'Every choice you made matched the guidance. Nice work.') + '</p>' +
      '</div></div>' +
      (review.length ? '<h5 class="nd-h5">Worth another look</h5><ul class="nd-review">' + review.join('') + '</ul>' : '') +
      '<h5 class="nd-h5">Care log</h5>' + logRows(st) +
      '<div class="callout nd-tip"><p><b>One tip for real life:</b> keep a log like this for the first week or two, on paper or in an app, and bring it to the first checkups. It makes "Is my baby eating enough?" much easier to answer.</p></div>' +
      '<div class="nd-actions"><button type="button" class="qs-btn" data-act="again">Try the day again</button><button type="button" class="step-btn" data-act="print">Print the log</button></div></div>';
    body.querySelector('[data-act="again"]').addEventListener('click', function(){ G.store(KEY, null); st = null; start(); });
    body.querySelector('[data-act="print"]').addEventListener('click', function(){
      document.body.classList.add('nd-print');
      var off = function(){ document.body.classList.remove('nd-print'); window.removeEventListener('afterprint', off); };
      window.addEventListener('afterprint', off);
      window.print();
    });
    fillArt();
    toTop();
  }

  function fillArt(){ if (window.NaperMsAnimLoad) window.NaperMsAnimLoad(); }

  if (st && st.done) st = null;
  start();
}

window.NaperNewbornDay = { mount: mount, SRC: SRC, SCENES: SCENES, T: T, clock: clock };
})();
