import {sculpture,spatialStyles} from "./spatial.ts";
import type {PortfolioSkinMeta,ProfileData} from "./types.ts";
import {escapeXml,truncate} from "./utils.ts";

// Each page has an explicit desktop floor plan. Reading order follows the
// first occurrence of each block on small screens and when a block is hidden.
type Plan=[string,string,PortfolioSkinMeta["style"],string,string,string,string,string,string,string,string];
const plans:Plan[]=[
["wind-estate","Wind Estate","3D","ecf1de 163436 ed6e27","iiiaa/dddaa/sssll/ppppp","eb","mosaic","Powering projects with @","Field sites","A working wind farm rises from a gridded field.",".scene{border-radius:50% 50% 6px 6px}"],
["opal-gallery","Opal Gallery","3D","131219 fff9db c9bfff","aai/aad/ssl/ppp","ei","stagger","Curated by @","Objects on view","An iridescent wire sculpture balances on a plinth.",".scene{background:radial-gradient(ellipse at bottom,#81708f,transparent 77%)}.repo-head{font-style:italic}"],
["letter-factory","Letter Factory","Creative","fee639 161611 ba3927","iiii/daaa/llss/pppp","ub","type","@ makes things move","The type drawer","Slanted type rolls across three conveyor belts.",".scene{max-height:350px;background:var(--bg)}.cta{border-radius:60px}"],
["slide-rule","Slide Rule","Technical","0b2033 fffeeb dbff61","isa/ida/lla/ppp","m","timeline","@ / Systems notebook","Measured work","Moving precision scales frame a technical notebook.",".scene{border:1px solid}.stats{border-style:dashed}"],
["chrome-loop","Chrome Loop","3D","18181a ece6df f2411f","ai/ad/ap/sl","ub","ledger","The work of @","Build log","A metallic torus turns beside a fixed project directory.","@media(min-width:860px){.scene{position:sticky;top:14px;align-self:start;border-radius:30px}}"],
["bindery","Bindery","Editorial","f6efdb 33261c 265ec7","iia/lda/sss/ppp","e","columns","Edited by @","Chapters","A pocket book opens to a moving flyleaf.",".id{border-bottom:5px double}.cta{background:transparent;color:var(--fg);border-bottom:1px solid}"],
["pool-lane","Pool Lane","Product","045af3 f5ffff ccff47","aii/add/ass/lll/ppp","u","steps","Fast lanes with @","Lap times","Swimmers race along three cobalt lanes.",".scene{background:repeating-linear-gradient(60deg,#338aff 0 5px,#4294ff 6px 11px)}.cta{background:var(--accent);color:#111}"],
["scope-rental","Scope Rental","Technical","141a12 e0fccc 74ff60","iaa/saa/dll/ppp","mu","folder","@ on the air","Channels","A luminous broadcast tower sends expanding signals.",".scene{background:repeating-linear-gradient(#121 0 2px,#152719 3px 5px)}"],
["puzzle-box","Puzzle Box","Creative","ffcab9 431922 d13d24","ia/ds/pl","b","notes","Pieces by @","Build pieces","Interlocking puzzle parts move into place.",".scene{border-radius:44px}.cta{box-shadow:4px 4px var(--accent)}"],
["tower-block","Tower Block","3D","e5eff7 112336 f77a32","aais/aads/llpp","u","album","Built by @","Floors","An exploded architectural model hovers over its footprint.",".scene{background:linear-gradient(#8fccef,transparent)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)}}"],
["cable-car","Cable Car","Creative","f9e2b2 253f52 d64530","iiidd/aaaaa/sslll/ppppp","ei","tickets","Travel with @","Route stops","Cable cars glide down a sunlit diagonal.",".scene{max-height:340px;background:linear-gradient(123deg,#80c3cd,#f9e2b2)}.summary{border-left:1px solid;padding-left:24px}"],
["color-lab","Color Lab","Product","fffff4 0e1535 f45689","idd/aaa/lss/ppp","b","mosaic","@ in living color","Experiments","A rotating calibration wheel and oversized block text.",".scene{background:linear-gradient(90deg,#20266c 50%,#ffc7d8 50%)}.stats{border:0}"],
["signal-tower","Signal Tower","Recruiter","f1f5fa 121a25 4934ee","ias/das/lll/ppp","n","ledger","@ at a glance","Experience by project","A stack of live status indicators with a compact résumé.",".scene{border-radius:100px}.stat-num{color:var(--accent)}"],
["kiln-studio","Kiln Studio","3D","2f140e ffecd2 ff895c","aaai/aaad/ppsl","ei","stagger","Shaped by @","Fired pieces","A terracotta vessel built from breathing elliptical rings.",".scene{background:radial-gradient(#ed7643,#32120e 72%)}"],
["open-envelope","Open Envelope","Recruiter","fff7ed 30231d d33248","iid/aad/ssl/ppp","e","notes","A letter from @","Enclosures","A handwritten note rises out of a red paper envelope.",".scene{background:none}.summary{font-family:Georgia}"],
["record-gauge","Record Gauge","Technical","181816 f7f4ea fc962e","siid/aaaa/llpp","m","type","@ in the red","Bench tests","A wide analog meter swings between instrument ticks.",".scene{border:10px double var(--line);max-height:330px}"],
["ink-spill","Ink Spill","Creative","e3e1fe 170634 5f31e4","ail/ads/ppp","ib","album","Fluid ideas from @","Studies","Liquid shapes merge into an ink blot.",".scene{border-radius:50%;background:none}.cta{border-radius:99px}"],
["mosaic-floor","Mosaic Floor","Editorial","efe5c9 1f332b 994121","aiii/asdd/alll/pppp","e","columns","The collection of @","Tiles","Tiles pivot between ceramic medallions and chevrons.",".scene{background:transparent}.stats{border-block:4px double}"],
["ferry-book","Ferry Book","Product","022538 fff5dc ffb132","iiia/ssda/llla/pppp","bu","timeline","Crossings by @","Ports of call","A ferry sails through bands of rolling ocean.",".scene{background:linear-gradient(#14699b,#042537);border-radius:160px 160px 0 0}"],
["night-shift-radio","Night Shift Radio","3D","111116 faf9ea ed61dd","aaii/aass/ddll/pppp","m","tickets","Broadcasting with @","Episodes","A 3D radio face with a moving tuner and speaker grille.",".scene{background:linear-gradient(40deg,#251443,#c74f7d)}"],
["tea-house","Tea House","Editorial","eff3df 103c31 c65d27","iaaa/daaa/slll/pppp","ei","steps","A quiet table for @","The menu","A steaming pot pours into a porcelain cup.",".scene{background:var(--bg);border-bottom:2px solid}"],
["sailcloth","Sailcloth","Creative","f6f2ef 152148 2869ed","iia/ssa/ddl/ppp","ei","stagger","Set sail with @","Voyages","A spinnaker catches the wind above a navy hull.",".scene{border-radius:60% 0 0 0}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.6fr)}}"],
["optical-club","Optical Club","3D","181818 f4f4f1 e7fa4c","aadd/aaii/llss/pppp","ub","type","@ sees in layers","Focal points","A rotating optical tunnel recedes into black.",".scene{background:var(--bg)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.4fr) minmax(0,1fr)}}"],
["paper-parade","Paper Parade","Creative","ffdee9 351951 e43365","iill/aads/pppp","b","notes","Cut and folded by @","Paper cuts","Concertina paper flexes across a pink background.",".id{rotate:-3deg}"],
["split-second","Split Second","Technical","152025 dbfafa 56edbf","iss/iad/lll/ppp","m","ledger","@ in milliseconds","Event queue","A wall of ticking dials marks the intervals.",".stats{background:var(--wash);padding:22px}"],
["soft-serve","Soft Serve","Product","fff0b5 30171d cf4686","aai/aal/ssd/ppp","ei","mosaic","Made fresh by @","Flavors","A wobbling swirl rests on a waffle cone.",".scene{background:#eda8d1;border-radius:45%}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.45fr)}}"],
["pulse-train","Pulse Train","Technical","11214d e9fff8 9cf840","iiid/sssa/llla/pppp","um","stack","Deployments by @","Releases","Packets travel down a color-coded routing board.",".scene{outline:1px solid var(--accent)}"],
["nebula-press","Nebula Press","Editorial","100d25 ffdabc be84ff","ia/dl/sp","eb","columns","@ after dark","Essays in code","A rotating field of drifting star clusters.",".scene{background:radial-gradient(#683292,transparent 66%)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}}"],
["brutalist-bus","Brutalist Bus","Product","f6522e 1b1b18 ffefb3","iiiss/aaadd/lllll/ppppp","ub","tickets","Local service by @","Next stops","A city bus drives past a row of stop signs.",".cta{border-radius:50px}.scene{border:3px solid}"],
["shell-study","Shell Study","3D","ddeee3 142421 078271","iaa/dss/lll/ppp","e","album","@ along the coast","Specimens","A twisting nautilus shell rendered in fine wire.",".scene{background:none}.stat-num{font-style:italic}"],
["flower-market","Flower Market","Creative","fef7ec 38250f d52531","lia/dda/sss/ppp","bi","folder","In season with @","The stall","Five geometric poppies grow out of a poster.",".scene{background:#ffc6d9}"],
["turnstile","Turnstile","3D","0f1418 eef3ff 2173ed","iiaa/llaa/ddss/pppp","u","timeline","Step inside with @","Entries","A rotating four-way glass gate seen from above.",".scene{border-radius:48px;background:linear-gradient(55deg,#0e2651,#1a2840)}"],
["editorial-staple","Editorial Staple","Editorial","fcfbf8 14151a d64a24","iiii/llld/aaas/pppp","e","columns","Notes from @","The issue","Offset project pages linked by a black staple.","header{border-bottom:6px solid}"],
["watch-shop","Watch Shop","3D","251d18 e0ceb4 f8a443","aaiii/aaddd/ssssl/ppppp","ei","stagger","Precision by @","Movements","A turning gear train in bronze and ink.",".scene{background:radial-gradient(#583718,#151311)}"],
["foil-stamp","Foil Stamp","Recruiter","20201e f9f1df d6af6c","isla/idda/pppp","e","ledger","Credentials of @","Case file","A rotating embossed seal stamps a compact credential.",".scene{background:none}.cta{background:var(--accent)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.7fr)}}"],
["roller-rink","Roller Rink","Creative","abdef7 250734 b93375","iaa/iss/dll/ppp","bu","steps","Rolling with @","Rounds","A roller skate coasts above a striped floor.",".scene{border-radius:100px 0}"],
["braille-index","Braille Index","Technical","141819 f3efea ffb24f","aiss/addd/llll/pppp","m","ledger","@ / Dot matrix","Modules","A matrix of mechanical pins ripples across the panel.",".scene{background:none}"],
["ink-roller","Ink Roller","Editorial","f4ece0 162334 083ebb","iia/dda/lss/ppp","ebu","type","Impressions by @","Proofs","A blue print roller drags a fresh stripe across paper.",".scene{background:transparent}.cta{background:var(--accent);color:#fff}"],
["kite-trail","Kite Trail","Creative","bae3ff 1c293a fa4724","aiii/addl/asss/pppp","ei","timeline","Updrafts by @","Flight path","A paper kite floats above a winding ribbon.",".scene{background:linear-gradient(#6eb6ff,#fdf8df);border-radius:240px}"],
["science-fair","Science Fair","Technical","eff7e5 1b2c14 47a239","iiad/ssad/llll/pppp","m","notes","A lab report by @","Trials","A bubbling flask and procedural lab notebook.",".scene{border:1px dashed}"],
["key-maker","Key Maker","3D","1c1037 fff8e9 c7fa7c","iid/ssa/lla/ppp","ub","folder","Shortcuts by @","Key bindings","Three large 3D keycaps press in sequence.",".scene{background:var(--accent)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.6fr)}}"],
["gallery-rope","Gallery Rope","Recruiter","f9f4ed 350d20 ba263d","aaa/iid/ssl/ppp","e","stagger","On display with @","Works on loan","A framed monogram behind swaying velvet ropes.",".scene{max-height:420px;background:linear-gradient(90deg,#c0ad99,#fff2dd,#c0ad99)}"],
["daybreak-hotel","Daybreak Hotel","Editorial","ffd19f 562320 df3824","aai/ddl/sss/ppp","ei","tickets","Stay awhile with @","Rooms","Arched windows frame a sunrise over the hotel.",".scene{background:none}"],
["counterweight","Counterweight","3D","232428 ebe1ce ffd942","ssii/aadd/aall/pppp","n","mosaic","Balanced by @","Studies in balance","A suspended kinetic brass mobile.",".scene{background:linear-gradient(#383942,#171818)}"],
["circuit-boardwalk","Circuit Boardwalk","Technical","081520 d4eeff 42bff9","llia/ddia/sspp","m","steps","Connections by @","Connected projects","Stepped copper traces illuminate one after another.",".scene{border:2px solid var(--accent)}"],
["parcel-post","Parcel Post","Product","e1c99d 25180a d34125","iddd/iaaa/ssll/pppp","bu","notes","Packed by @","Shipment list","A parcel turns to show its label and sealing tape.",".scene{background:repeating-linear-gradient(45deg,#bd9c68 0 2px,transparent 2px 15px)}"],
["moon-gate","Moon Gate","Creative","14292e fff2d1 ea8352","aaid/aaid/llss/pppp","ei","album","Beyond the gate with @","Gardens","A circular garden gate frames an evening landscape.",".scene{background:none}"],
["orbit-terminal","Orbit Terminal","Technical","151b2a d5fffb 32ecd1","aail/aadd/ssss/pppp","m","timeline","Telemetry from @","Flight log","A satellite sweeps a graticule of latitude lines.",".scene{border-radius:36px;background:var(--bg)}"],
["woven-label","Woven Label","Editorial","fff7ea 242d64 be263d","iiia/dlla/sssa/pppp","eu","columns","@ and company","Patterns","Ribbon labels cross like the threads of a loom.",".scene{border:3px dashed}"],
["mirror-steps","Mirror Steps","3D","e6dfff 21134c 6f46e8","iadd/iall/ssss/pppp","b","steps","In perspective with @","The ascent","A hovering spiral stair of mirrored treads.",".scene{background:radial-gradient(white,transparent)}"],
["carbon-copy","Carbon Copy","Recruiter","eff1ec 272829 a8130c","iiss/addd/alll/pppp","m","ledger","Filed by @","Work history","Sheets of carbon paper slide from a résume folder.",".scene{background:none}.summary{padding:18px;border-block:1px solid}"],
["poster-fold","Poster Fold","Creative","cbfa3e 161914 ea3c21","iii/aaa/dsl/ppp","bu","type","Printed loud by @","Poster index","A folded black poster turns on the crease.",".scene{background:var(--accent);max-height:310px}"],
["cherry-pick","Cherry Pick","Product","ffe6ed 580f25 da1438","lii/add/sss/ppp","ib","album","Picked by @","The harvest","Twin cherries sway from a branching stem.",".scene{background:none}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr)}}"],
["grid-sport","Grid Sport","Product","161827 ebeffa f76344","llaa/iiaa/ddss/pppp","bu","mosaic","Playbook by @","The roster","A basketball spins through a court diagram.",".scene{border:1px solid var(--accent)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.45fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)}}"],
["drawbridge","Drawbridge","Technical","193043 e1ece6 e39d58","iil/add/ass/ppp","m","timeline","Bridges by @","Connections","A suspension bridge spans animated tide lines.",".scene{border-radius:20px}"],
["telescope-club","Telescope Club","3D","08061f f3efff f59abc","aai/aai/ddl/sss/ppp","e","stack","Looking farther with @","Observations","Faceted star maps turn under a night lens.",".scene{background:radial-gradient(#1a4072,transparent 60%)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.6fr)}}"],
["bakery-counter","Bakery Counter","Creative","fff1ce 6e241a e58629","iiiss/ddaaa/llaaa/ppppp","ei","notes","Fresh from @","The batch","Scored loaves rise in a tiled bakery.",".scene{background:#ab4025;border-radius:40px}"],
["elevator-music","Elevator Music","Editorial","1f1619 f0e1ce dcb264","ssa/iia/ddl/ppp","e","type","Up the lift with @","Floor directory","Gold lift doors part around a luminous floor number.",".scene{background:linear-gradient(90deg,#604d36,#311b12,#604d36)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,.74fr)}}"],
["blue-tape","Blue Tape","Recruiter","f7f8f9 142343 203cda","iid/lla/ssa/ppp","m","folder","On record with @","Case folders","A label maker feeds a waving strip of blue tape.",".scene{background:none}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.8fr)}}"],
["wind-chimes","Wind Chimes","3D","daeaf5 1c2b53 6575b5","iaas/daas/llll/pppp","ei","stagger","Notes in air by @","Resonances","Brushed metal chimes hang at different lengths.",".scene{background:linear-gradient(#c3d8ee,#fff)}"],
["cinder-club","Cinder Club","Creative","210e19 ffe4bb ff4c25","aiid/alll/asss/pppp","u","stack","Hot off the keys with @","Forge log","An animated bed of sparks frames a volcanic monogram.",".scene{background:radial-gradient(#992b0a,transparent 71%)}"],
["pit-wall","Pit Wall","Technical","11151a f2f4eb a5ff09","ssdd/iiia/llla/pppp","um","ledger","Fast builds by @","Race strategy","An animated circuit map and timing readouts.",".stats{background:var(--accent);color:var(--bg);padding:20px}.stats .mono{color:inherit}"],
["studio-steps","Studio Steps","3D","faf4ed 25251c ce3919","aass/aaid/llll/pppp","eb","mosaic","Studio @","Installations","Minimal red portals swing open in perspective.",".scene{background:#e7dbcc}"],
["parasol","Parasol","Creative","fee1b7 632017 c53824","iaa/daa/sll/ppp","ei","tickets","A shade of @","Day trips","A striped beach parasol turns above soft sand.",".scene{background:#ffd576;border-radius:50%}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr)}}"],
["labyrinth","Labyrinth","3D","112f26 e7ffbc 91d5ad","aall/aaii/ssdd/pppp","bu","steps","Find your way through @","Routes","A rotating square maze with open corners.",".scene{background:transparent}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.3fr) minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr)}}"],
["light-table","Light Table","Editorial","eaf1ff 1b2931 035cf2","iiiid/aasss/aalll/ppppp","b","stagger","Selected frames of @","Studies on light","A loupe floats above a four-color negative sheet.",".scene{border:1px solid}"],
["bowling-alley","Bowling Alley","Product","10284f f9f6f1 f54c69","aii/sdd/lll/ppp","u","album","Striking work from @","Frames","An animated bowling ball approaches a triangle of pins.",".scene{background:linear-gradient(20deg,#ffb683,#756455)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.9fr) minmax(0,1fr) minmax(0,1fr)}}"],
["spindle","Spindle","3D","e9d9fe 291351 7851e5","liad/sspp","e","timeline","Threaded by @","Strands","A sculpted helix of indigo rods.",".scene{background:transparent}"],
["solder-mask","Solder Mask","Technical","051c19 aefdc9 ffd079","siia/sdda/llla/pppp","m","folder","Assembled by @","Modules on board","A field of pins around a breathing silicon die.",".scene{background:#174337}"],
["torn-edge","Torn Edge","Editorial","f6e8d2 232020 cc3218","iill/ddaa/ssaa/pppp","eb","columns","Clippings by @","Index of clippings","A torn sheet drifts across a red field.",".scene{background:var(--accent)}"],
["balance-sheet","Balance Sheet","Recruiter","f1fde9 0a2619 358a38","ssid/aaid/llll/pppp","e","ledger","Results from @","Deliverables","Weighing pans tip beneath a bold results column.",".stats{border-top:6px solid}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)}}"],
["game-token","Game Token","3D","23182c ffe98b ee8141","ddaa/iiaa/ssll/pppp","bu","notes","Press start with @","Unlocked work","An arcade coin turns above a violet checkerboard.",".scene{background:repeating-conic-gradient(#46136f 0 25%,#662988 0 50%) 0 0/90px 90px}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.3fr) minmax(0,1.4fr)}}"],
["static-bloom","Static Bloom","Creative","140b1e f6c4ff bca3ff","iiiaa/sssaa/ddlll/ppppp","ei","type","@ in bloom","Generative pieces","A spirograph of twisting luminous trails.",".scene{background:radial-gradient(#632d6f,transparent 70%)}"],
["timber-frame","Timber Frame","3D","e4dbc9 282519 916a35","laa/iaa/dss/ppp","eu","mosaic","Framed by @","The workshop","Nested wooden frames turn around a central joint.",".scene{border-radius:20px}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr)}}"],
["sidewalk-cafe","Sidewalk Cafe","Product","fffaf1 25422c bd4527","aaaa/iids/llls/pppp","ei","tickets","The table of @","On the menu","A moving café awning and hanging sign.",".scene{max-height:410px;background:#dbc89f}"],
["monument","Monument","Editorial","f0f1ec 11120c 6653da","iaa/iss/ddl/ppp","bu","stack","Structures by @","Monographs","A slowly rotating monolith over a violet courtyard.",".scene{background:linear-gradient(#adb6cd 65%,#7755ef 65%)}"],
["cycling-team","Cycling Team","Product","ff5433 151927 fff4d5","aass/ddii/llll/pppp","bu","ledger","The pace of @","Stage results","Spinning spoked wheels ride under a compact frame.",".scene{border-radius:14px}"],
["navigation-buoys","Navigation Buoys","Technical","0b2138 f3e6c5 f18a62","ddii/llaa/ssaa/pppp","m","steps","Waypoints for @","Coordinates","Moving markers on a hand-drawn coastline.",".scene{border:1px solid}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.25fr) minmax(0,1.7fr)}}"],
["gold-rush","Gold Rush","3D","15120c f9e8aa eeac34","iiia/ddda/ssll/pppp","eu","album","Mined by @","Findings","A cluster of gold crystals rises from a shadow.",".scene{background:radial-gradient(#624700,transparent 66%)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.8fr)}}"],
["parcel-route","Parcel Route","Recruiter","f1ede1 272221 c95132","aaal/iiid/sssd/pppp","m","timeline","Progress with @","Milestones","A route of hand-stamped project labels.",".scene{background:none;max-height:306px}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.6fr)}}"],
["hot-spring","Hot Spring","Creative","17242e ffeec7 fe7848","ia/dl/ss/pp","ei","stagger","Calm code by @","Pools","A glowing spring with undulating contour lines.",".scene{border-radius:42px;background:linear-gradient(#555436,#0a2938)}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.38fr) minmax(0,1fr)}}"],
["camera-bag","Camera Bag","Recruiter","f9ebd9 38211c a34331","isda/llpp","e","folder","Through the lens of @","Contact sheets","A compact instant camera develops the first project.",".scene{background:none}@media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.7fr)}}"],
["after-hours","After Hours","Creative","07100d cefae4 90ff79","aidd/aill/asss/pppp","um","type","@ on the night desk","Night log","An animated desk lamp throws a changing cone of light.",".scene{background:#123728;border-radius:100px 100px 0 0}"],
["kilometer-zero","Kilometer Zero","Editorial","ececff 13142d 4737d9","iiiis/daaas/dllls/ppppp","ib","columns","It starts with @","A travelogue","A ruled road unfolds toward a distant horizon.",".scene{background:linear-gradient(#9699ed 27%,#bcbeec 27%);max-height:360px}"]
];
export const rooms:PortfolioSkinMeta[]=plans.map(([slug,name,style,colors,,,,,,description])=>{
 const [bg,fg,accent]=colors.split(" ");
 return {slug,name,style,description,bgHex:"#"+bg,fgHex:"#"+fg,accentHex:"#"+accent,kind:"portfolio",tier:"free",animated:true,tags:["Motion",style,"Showcase"],likes:0,saves:0,author:{name:"GitFaces",handle:"gitfaces",url:"https://github.com/priyanshubishtme/git-faces"}};
});
const lookup=(slug:string)=>plans.find(p=>p[0]===slug);
export function roomCopy(slug:string,name:string):[string,string]|undefined{
 const p=lookup(slug);
 if(p)return [p[7].replace("@",()=>name),p[8]];
}
const grids:Record<string,string>={
 ledger:`.grid:not(.custom){grid-template-columns:1fr;gap:0}.grid:not(.custom) .repo-card{border-width:1px 0 0;padding:25px 0;display:grid;gap:16px;grid-template-columns:1fr 1fr;align-items:start}.repo-meta{grid-column:1/-1}`,
 stack:`.grid:not(.custom){grid-template-columns:1fr}.grid:not(.custom) .repo-card{position:sticky;top:20px;background:var(--bg);min-height:220px;border-top:8px solid var(--accent);box-shadow:0 -12px 24px #0001}`,
 stagger:`.grid:not(.custom){grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.grid:not(.custom) .repo-card:nth-child(even){position:relative;top:28px}.grid:not(.custom){padding-bottom:28px}`,
 album:`.grid:not(.custom) .repo-card{border-radius:24px;background:var(--wash);border:0}.grid:not(.custom) .repo-card:before{display:block;font-size:40px;letter-spacing:-.08em}`,
 steps:`.grid:not(.custom){grid-template-columns:1fr}.grid:not(.custom) .repo-card{border-width:0 0 0 4px}.grid:not(.custom) .repo-card:nth-child(3n+2){margin-left:8%}.grid:not(.custom) .repo-card:nth-child(3n){margin-left:16%}`,
 columns:`.grid:not(.custom){display:block;columns:260px 3;column-rule:1px solid var(--line)}.grid:not(.custom) .repo-card{break-inside:avoid;border-width:0 0 1px;padding:26px 14px}`,
 mosaic:`.grid:not(.custom){grid-template-columns:repeat(3,minmax(0,1fr))}.grid:not(.custom) .repo-card:nth-child(4n+1),.grid:not(.custom) .repo-card:nth-child(4n){grid-column:span 2;background:var(--wash)}`,
 notes:`.grid:not(.custom) .repo-card{box-shadow:5px 6px var(--fg);border:1px solid var(--fg);margin:5px;background:var(--bg)}.grid:not(.custom) .repo-card:nth-child(odd){rotate:-1deg}`,
 tickets:`.grid:not(.custom) .repo-card{border:2px dashed var(--accent);border-radius:12px}.repo-meta{padding-top:12px;border-top:1px dashed var(--line)}`,
 type:`.grid:not(.custom){grid-template-columns:1fr;gap:0}.grid:not(.custom) .repo-card{border-width:0 0 1px;padding:26px 0}.grid:not(.custom) .repo-head strong{font-size:clamp(24px,4vw,58px);line-height:1}`,
 timeline:`.grid:not(.custom){grid-template-columns:1fr;border-left:2px solid var(--line);padding-left:12px}.grid:not(.custom) .repo-card{border:none;position:relative}.grid:not(.custom) .repo-card:before{position:absolute;left:-21px;width:16px;height:16px;overflow:hidden;border-radius:50%;background:var(--accent);color:transparent}`,
 folder:`.grid:not(.custom){gap:32px 12px}.grid:not(.custom) .repo-card{margin-top:17px;background:var(--wash);position:relative;border-radius:0 18px 18px 18px}.grid:not(.custom) .repo-card:before{position:absolute;top:-20px;left:-1px;background:var(--fg);color:var(--bg);padding:3px 38px 3px 16px;border-radius:9px 9px 0 0}`,
};
export function roomStyles(slug:string){
 const p=lookup(slug);
 if(!p)return "";
 const [,,,,map,face,layout,,,,extra]=p;
 const rows=map.split("/");
 const stacked=rows[0].includes("a")&&rows[0].startsWith("a");
 const paired=rows.some(row=>row.includes("a")&&row.includes("i"));
 const position=stacked?"a i":"i a";
 const sideBySide=paired?`"${position}" "d d"`:`"i i" "a a" "d d"`;
 const lower=map.indexOf("s")<map.indexOf("l")?'"s l"':'"l s"';
 const phoneArt=layout==="type"||layout==="stack"?"1":layout==="tickets"?"3":stacked?"-3":"-1";
 const serif=face.includes("e"),mono=face.includes("m");
 const font=serif?"Georgia,serif":mono?"monospace":"Arial,sans-serif";
 return `
 :root{--line:color-mix(in srgb,var(--fg) 24%,var(--bg));--wash:color-mix(in srgb,var(--accent) 13%,var(--bg));--mute:color-mix(in srgb,var(--fg) 83%,var(--bg))}
 .wrap{max-width:1460px;padding:24px clamp(17px,5vw,82px)}
 header{margin-bottom:24px;padding-bottom:14px}
 main{display:grid;gap:clamp(20px,3vw,51px);grid-template-columns:minmax(0,1fr)}
 main>*{min-width:0;align-self:center}main>.id,main>.summary,main>.stats{container-type:inline-size}
 main>section{margin:0!important;min-width:0;align-self:start}
 .id{grid-area:i}.summary{grid-area:d}.scene{grid-area:a}.work{grid-area:p}.stats{grid-area:s}.tools{grid-area:l}
 h1{font:${face.includes("i")?"italic ":""}${serif?500:800} clamp(32px,12cqw,${face.includes("b")?154:91}px)/.98 ${font};letter-spacing:-.06em;text-wrap:balance;margin:14px 0 0;${face.includes("u")?"text-transform:uppercase;":""}}
 .lead{font-size:clamp(16px,3.8cqw,24px);margin:0 0 20px;line-height:1.4}
 .scene{position:relative;display:grid;place-items:center;overflow:hidden;background:var(--wash);isolation:isolate;min-height:180px}
 .scene svg{display:block;width:100%;max-height:clamp(280px,57vh,620px);height:100%;overflow:visible}
 .scene text{font-family:${font};font-weight:bold}
 .stats{grid-template-columns:repeat(auto-fit,minmax(min(115px,100%),1fr));gap:14px}
 .stat-num{font:600 clamp(23px,6cqw,46px)/1.2 ${font};letter-spacing:-.04em}
 .mono{font-size:11px}.lang-row{min-width:0}.lang-dot{flex:none}
 .grid{counter-reset:project}
 .repo-card{counter-increment:project;border-radius:0;transition:background .35s,translate .35s}
 .repo-card:hover,.repo-card:focus-visible{translate:0 -5px;background:var(--wash)}
 .grid:not(.custom) .repo-card:before{content:counter(project,decimal-leading-zero);font:13px monospace;color:var(--accent)}
 .repo-head strong{font:600 clamp(19px,2.3vw,31px)/1.14 ${font};letter-spacing:-.04em}
 .repo-meta{flex-wrap:wrap;gap:6px}.repo-head strong,.repo-meta span{overflow-wrap:anywhere}
 ${grids[layout]}
 @media(min-width:860px){main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:repeat(${rows[0].length},minmax(0,1fr));grid-template-areas:${rows.map(r=>'"'+[...r].join(' ')+'"').join(" ")}}}
 main:not(:has(.work))>*,main:not(:has(.tools))>*,main:not(:has(.stats))>*,main:not(:has(.scene))>*{grid-area:auto}
 @media(min-width:600px) and (max-width:859px){
  main:has(.work):has(.tools):has(.stats):has(.scene){grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:${sideBySide} ${lower} "p p"}
  .scene svg{max-height:360px}
 }
 @media(max-width:599px){
  main>*{grid-area:auto!important}
  .id{order:-2}.scene{order:${phoneArt}}.summary{order:0}.stats{order:2}.tools{order:${map.indexOf("l")<map.indexOf("s")?1:4}}.work{order:${map.indexOf("p")<map.indexOf("s")?1:5}}
 }
 @media(max-width:680px){.grid:not(.custom){grid-template-columns:minmax(0,1fr)}main .grid:not(.custom) .repo-card:nth-child(n){grid-column:auto;display:block;margin-left:0;top:0;rotate:none}}
 @keyframes orbit{to{transform:rotate(1turn)}}@keyframes breathe{to{transform:scale(.78);opacity:.58}}
 @keyframes bob{to{transform:translateY(-18px)}}@keyframes slide{to{transform:translateX(24px)}}
 @keyframes tilt{to{transform:perspective(600px) rotateY(44deg) rotateX(12deg)}}
 @keyframes sweep{to{transform:skew(-16deg) translateX(24px)}}
 @keyframes flip{to{transform:perspective(550px) rotateX(60deg) rotateZ(24deg)}}
 .scene g{transform-box:fill-box;transform-origin:center}
 ${extra}
 ${p[2]==="3D"?spatialStyles:""}
 .scene{grid-template-rows:minmax(0,1fr)}.scene:has(text){min-height:195px}
 @media(max-width:859px){.scene{max-height:350px}.scene svg{height:auto;max-height:340px}.summary{align-self:start}.tools .langs{gap:8px}.stats{padding:15px 0}.id h1{max-width:100%}}
 @media(max-width:540px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.scene{min-height:120px}main{row-gap:24px}.work .repo-card{position:relative}.repo-head{flex-wrap:wrap}}
 `;
}
export function roomPage(slug:string,p:ProfileData,intro:string,stats:string,work:string,langs:string,hide:boolean){
 const plan=lookup(slug);
 if(!plan)return;
 const parts=intro.split("</h1>");
 const x=escapeXml;
 const letters=x(p.login.slice(0,2).toUpperCase());
 const title=(i:number)=>x(truncate(p.repos[i]?.name||p.login,15));
 const a="var(--accent)",b="var(--bg)",f="var(--fg)",k="var(--line)",w="var(--wash)";
 const n=(count:number,fn:(i:number)=>string)=>Array.from({length:count},(_,i)=>fn(i)).join("");
 const sin=Math.sin,cos=Math.cos;
 const rect=(u:number,v:number,width:number,h:number,c=a,r=0)=>`<rect x="${u}" y="${v}" width="${width}" height="${h}" fill="${c}" rx="${r}"/>`;
 const dot=(u:number,v:number,r:number,c=a,width=0)=>`<circle cx="${u}" cy="${v}" r="${r}" stroke="${c}" stroke-width="${width}" fill="${width?"none":c}"/>`;
 const path=(d:string,c=a,width=2,fill="none")=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const word=(u:number,v:number,t:string,size=28,c=f)=>`<text x="${u}" y="${v}" font-size="${size}" text-anchor="middle" fill="${c}">${t}</text>`;
 const turn=(deg:number,el:string,u=250,v=180)=>`<g transform="rotate(${deg} ${u} ${v})" style="transform-box:view-box;transform-origin:0 0">${el}</g>`;
 const radial=(count:number,fn:(i:number)=>string)=>n(count,i=>turn(i*360/count,fn(i)));
 const move=(kind:string,d:number,el:string,delay=0)=>`<g style="animation:${kind} ${d}s ${kind==="orbit"?"linear":"ease-in-out alternate"} infinite;animation-delay:-${delay}s">${el}</g>`;
 const scene=()=>{
 switch(slug){
  case "letter-factory":return n(3,i=>turn(-9,move("slide",3+i,rect(-90,26+i*115,700,96,i%2?a:f)+word(233,92+i*115,title(i),55,b),i)));
  case "slide-rule":return n(3,i=>move("bob",4+i,rect(64+129*i,12,112,356,i===1?a:b)+n(28,j=>rect(64+i*129,22+j*12,j%5?20:64,2,i===1?b:f)),i));
  case "bindery":return rect(42,57,416,265,f,8)+rect(55,67,390,242,b)+path("M250 67V309",k,4)+move("tilt",5,path("M250 310V67L410 18V258Z",a,1,a)+word(327,161,letters,52,b));
  case "pool-lane":return n(4,i=>path("M0 "+(i*90)+"H500",b,8)+move("slide",1+i,rect(108+i*71,32+i*90,55,19,f,10)+dot(179+i*71,42+i*90,13,a)));
  case "scope-rental":return path("M188 344L250 155L312 344M204 292L275 237M225 237L296 292",f,5)+n(4,i=>move("breathe",3,dot(250,144,31+i*31,a,3),i))+dot(250,144,12,f);
  case "puzzle-box":return n(4,i=>move("slide",i+2,turn(i*90,rect(106,36,144,144,i%2?b:a,15)+dot(250,106,24,i%2?b:a)+dot(106,110,24,w))));
  case "cable-car":return dot(389,102,77,a)+path("M0 18L500 237",f,4)+n(3,i=>move("bob",4+i,rect(50+i*150,46+i*65,4,50,f)+rect(11+i*150,95+i*65,81,71,f,15)+rect(18+i*150,105+i*65,67,29,b)));
  case "color-lab":return move("orbit",36,radial(18,i=>path("M250 180L222 13H278Z",b,2,"hsl("+20*i+" 85% 59%)")))+dot(250,180,68,b)+word(250,198,letters,53);
  case "signal-tower":return rect(135,12,230,336,f,61)+n(3,i=>move("breathe",2,dot(250,73+i*105,43,["#ed5543","#fdc755","#63e594"][i]),i));
  case "open-envelope":return path("M45 152L250 9L455 152V310H45Z",f,2,k)+move("bob",3,rect(91,71,318,201,b)+word(250,139,letters,54,a))+path("M45 152L250 253L455 152V320H45Z",a,2,a);
  case "record-gauge":return n(21,i=>turn(i*6-60,rect(248,24,4,i%4?24:49,i>15?a:f),250,277))+move("sweep",3,path("M250 277L144 94",a,7))+dot(250,277,14,f);
  case "ink-spill":return move("orbit",29,radial(9,i=>move("breathe",4,dot(250,110,56+i*5,i%2?a:f),i)));
  case "mosaic-floor":return n(24,i=>move("tilt",4,rect(12+i%6*80,18+Math.floor(i/6)*81,76,76,i%2?a:f)+dot(50+i%6*80,56+Math.floor(i/6)*81,28,b),i*.37));
  case "ferry-book":return move("bob",5,path("M94 172H399L350 233H152Z",f,3,f)+rect(167,117,136,58,a)+rect(191,82,30,39,f))+n(5,i=>move("slide",3+i,path("M-35 "+(213+i*31)+"q33 -32 66 0t66 0t66 0t66 0t66 0t66 0t66 0t66 0t66 0",i%2?a:f,8)));
  case "tea-house":return move("sweep",6,dot(173,196,100,f)+dot(90,167,58,f,16)+path("M229 198L344 98L238 237Z",a,5,a)+rect(106,85,137,16,a,8))+path("M317 221H460Q452 357 380 316Q329 314 317 221",f,5,f);
  case "sailcloth":return move("sweep",5,path("M238 278V17Q67 123 57 278Z",a,2,a)+path("M252 44L439 278H252Z",f,2,f))+path("M43 294H453L400 334H104Z",f,2,f);
  case "paper-parade":return n(10,i=>move("flip",4,path("M"+(25+i*45)+" 81l45 -43v241l-45 43Z",b,1,i%2?f:a),i*.3));
  case "split-second":return n(6,i=>move("orbit",4+i,dot(100+i%3*150,92+Math.floor(i/3)*170,66,k)+rect(98+i%3*150,31+Math.floor(i/3)*170,5,68,a)));
  case "soft-serve":return path("M172 181H328L250 348Z",f,3,"#ea9e44")+n(6,i=>move("bob",4,rect(138+i*16,165-i*25,224-i*32,55,i%2?a:b,30),i*.2));
  case "pulse-train":return n(9,i=>path("M0 "+i*39+"h126l61 36h320",k,3)+move("slide",2+i%4,dot(206+i*26,i*39+36,9,i%2?a:f)));
  case "nebula-press":return move("orbit",95,n(234,i=>dot(250+sin(i)*i*.8,180+cos(i)*i*.72,i%6*.54,i%4?a:f)));
  case "brutalist-bus":return move("slide",3,rect(30,90,408,175,f,17)+n(5,i=>rect(52+i*76,110,59,73,a,6))+dot(116,272,34,f)+dot(364,272,34,f)+word(230,232,letters,32,b));
  case "flower-market":return n(5,i=>{const u=77+i*86,v=83+113*(i%2);return rect(u,v,5,300,f)+move("breathe",4,dot(u,v,54,a)+dot(u,v,17,f),i)});
  case "editorial-staple":return n(3,i=>move("bob",5,turn(i*9-9,rect(133,36,234,282,i===2?b:k)+word(251,133,title(i),21)+rect(158,182,184,91,a)),i))+rect(175,59,60,7,f);
  case "foil-stamp":return move("orbit",26,radial(55,()=>rect(246,14,8,31,a)))+dot(250,180,130,a,3)+word(250,213,letters,95,a);
  case "roller-rink":return move("slide",3,path("M106 33H237L243 158L401 187V233H106Z",f,6,a)+n(3,i=>move("orbit",3,dot(159+i*102,282,41,f)+rect(155+i*102,253,9,41,b))));
  case "braille-index":return n(117,i=>move("breathe",2,dot(32+i%13*36,34+Math.floor(i/13)*36,13,i%7<2?a:k),i*.09));
  case "ink-roller":return rect(48,67,272,208,a)+move("slide",4,rect(302,29,85,267,f,29)+rect(337,292,15,76,f))+word(159,195,letters,77,b);
  case "kite-trail":return path("M250 240Q105 278 242 312T234 379",f,3)+move("bob",5,path("M250 28L136 102L250 261L361 102Z",f,3,a)+path("M250 28V261L361 102Z",f,2,b));
  case "science-fair":return path("M189 40H311V148L418 309H82L189 148Z",f,6,b)+path("M111 291H390L338 212H161Z",a,1,a)+n(6,i=>move("bob",i+2,dot(217+i%3*33,97+i*27,9,a),i));
  case "gallery-rope":return rect(144,18,212,215,f)+rect(159,33,182,185,b)+word(250,151,letters,80)+n(3,i=>rect(72+i*177,201,7,162,f)+dot(75+i*177,198,11,f))+move("bob",6,path("M75 221Q162 349 252 221Q342 349 429 221",a,10));
  case "daybreak-hotel":return n(3,i=>rect(25+i*156,48,137,302,f,67)+move("bob",3+i,dot(94+i*156,183+62*cos(i),55,a))+rect(25+i*156,277,137,77,b));
  case "circuit-boardwalk":return n(12,i=>move("breathe",6,path("M0 "+(28*i)+"h"+(38+20*i)+"l48 36H500",i%2?a:f,4),i*.5));
  case "parcel-post":return move("tilt",6,rect(79,52,342,256,"#b9925b")+rect(211,52,80,256,a)+rect(102,118,182,98,b)+word(193,179,title(0),17));
  case "moon-gate":return dot(250,182,161,b)+move("bob",9,dot(259,126,70,a))+path("M112 236L173 152L248 244L328 181L387 236Z",f,3,f)+n(4,i=>rect(169+i*9,258+i*14,153-18*i,4,a));
  case "orbit-terminal":return dot(250,180,130,k)+n(7,i=>path("M250 50q"+(75*i-225)+" 130 0 260",a,1))+move("orbit",18,dot(250,180,163,f,1)+rect(229,11,42,16,a));
  case "woven-label":return n(6,i=>move("slide",6,turn(i%2?35:-35,rect(-110,i*61,750,53,i%2?f:a)+word(222,i*61+34,title(i),21,b)),i));
  case "carbon-copy":return n(5,i=>move("slide",5,turn(i*4-9,rect(68+i*13,22+i*8,292,253,i%2?f:b)+n(6,j=>rect(173,90+j*27,142,4,k))+word(215,87,"CV",39,a)),i));
  case "poster-fold":return move("tilt",5,turn(12,rect(105,-42,290,440,f)+word(250,235,letters,183,b)+rect(106,181,287,12,a)));
  case "cherry-pick":return move("sweep",4,path("M142 222Q230 155 247 58Q434 99 372 227",f,6)+dot(142,233,77,a)+dot(371,219,79,a)+dot(117,204,13,b)+dot(339,185,13,b));
  case "grid-sport":return rect(46,29,411,304,k,4)+dot(250,180,137,b,5)+move("orbit",8,dot(250,180,91,a)+path("M250 88V272M159 180H341M194 108Q258 180 194 252M306 108Q242 180 306 252",b,5));
  case "drawbridge":return n(2,i=>rect(102+i*273,41,15,239,f)+path("M110 42Q250 292 383 42",a,4))+rect(0,191,500,15,f)+n(12,i=>move("slide",3,rect(-19+45*i,271+i%3*13,40,4,a),i));
  case "bakery-counter":return n(4,i=>move("breathe",4,turn(24,rect(36+108*i,49,96,266,a,48)+n(4,j=>path("M"+(60+108*i)+" "+(120+j*42)+"l44 -24",b,8))),i*.5));
  case "elevator-music":return rect(96,15,308,330,f)+word(250,212,"01",84,b)+n(2,i=>move("slide",4,rect(103+i*196,25,99,310,a),i));
  case "blue-tape":return n(5,i=>move("slide",5,turn(i*3-9,rect(-50,25+i*65,608,57,a)+word(234,66+i*65,title(i),33,b)),i));
  case "cinder-club":return n(70,i=>move("bob",3+i%6,dot(18+465*(i*.618%1),177+152*cos(i*7),1+i%5,a),i))+word(250,232,letters,150);
  case "pit-wall":return path("M77 165Q22 32 206 64L425 118Q498 202 310 184L187 316Q100 340 77 165Z",k,28)+move("slide",2,dot(239,73,14,a))+word(190,183,"P1",57);
  case "parasol":return move("orbit",31,radial(12,i=>path("M250 180L207 18Q250 5 293 18Z",b,1,i%2?a:f)))+dot(250,180,18,b);
  case "light-table":return n(12,i=>rect(16+i%4*119,15+Math.floor(i/4)*111,112,106,[k,a,f,b,"#f2894e"][i%5]))+move("slide",4,dot(199,165,116,b,19)+path("M284 251L380 340",b,29));
  case "bowling-alley":return n(6,i=>rect(70+i*65,33+30*Math.abs(i-3),38,105,f,23)+rect(70+i*65,52+30*Math.abs(i-3),38,16,a))+move("bob",2,dot(250,267,85,a)+n(3,i=>dot(224+i*26,233+17*(i%2),8,b)));
  case "solder-mask":return n(12,i=>radial(4,()=>rect(146+i*18,18,9,46,a)))+rect(131,58,238,239,f,23)+move("breathe",5,rect(153,80,194,194,b,17)+word(250,204,letters,79,a));
  case "torn-edge":return move("bob",6,path("M0 0H500V235"+n(25,i=>"l-20 "+(i%2?31:-27))+"Z",f,2,f)+word(250,153,letters,147,b));
  case "balance-sheet":return path("M249 68V312H162H335",f,8)+move("bob",4,path("M50 105H450M115 107L47 237H180L115 107M388 107L320 237H457L388 107",a,5)+dot(251,102,20,f));
  case "static-bloom":return move("orbit",48,radial(32,i=>path("M250 180Q-28 122 250 13Q418 29 250 180Z",i%2?a:f,1)));
  case "sidewalk-cafe":return n(9,i=>move("bob",3,rect(i*56,-39,56,183,i%2?a:b,25),i*.24))+rect(85,169,330,136,f,12)+word(250,253,letters,59,b);
  case "monument":return move("tilt",10,path("M182 59L264 14L343 89V304L224 347L182 300Z",b,2,f)+path("M182 59L224 116L343 89L264 14Z",b,2,a)+path("M224 116V347",b,3));
  case "cycling-team":return n(2,i=>move("orbit",4,dot(124+i*252,221,108,f,12)+n(16,j=>turn(22.5*j,rect(123+i*252,120,2,101,f),124+i*252,221))))+path("M124 221L213 101L247 221H124M247 221L330 86L376 221M213 101L330 86",a,10);
  case "navigation-buoys":return path("M0 0H308Q269 92 102 139Q200 225 69 301L112 360H0Z",b,3,f)+n(5,i=>move("breathe",3,dot(274+101*sin(i*4),59+i*62,16,a),i));
  case "parcel-route":return path("M55 97L229 263L435 80",f,4)+n(3,i=>move("bob",4,dot(70+i*178,i%2?260:95,53,a)+word(70+i*178,i%2?265:102,"0"+(i+1),27,b),i));
  case "hot-spring":return n(13,i=>move("breathe",8,turn(16,rect(21+i*16,37+i*9,456-i*32,286-i*18,i%2?a:b,150)),i*.3));
  case "camera-bag":return rect(44,36,412,229,f,27)+rect(61,71,380,51,a)+dot(250,151,86,b)+dot(250,151,70,k)+move("bob",4,rect(114,232,272,112,b)+word(250,298,title(0),24));
  case "after-hours":return move("sweep",5,path("M198 98L55 315H422L266 98Z",w,1,a))+path("M89 310L66 54L232 84",f,11)+rect(173,66,126,53,f,19);
  case "kilometer-zero":return path("M227 86L18 360H482L273 86Z",f,1,f)+n(6,i=>move("bob",2,rect(247,128+i*44,6,23,b)))+dot(250,72,44,a);
 }
 };
 const blocks:Record<string,string>={
 i:'<div class="id">'+parts[0]+'</h1></div>',d:'<div class="summary">'+parts[1]+'</div>',
 a:hide?"":sculpture(slug,p.login)||'<div class="scene" aria-hidden="true"><svg viewBox="0 0 500 360">'+scene()+'</svg></div>',
 s:stats,p:work.replace("<section>",'<section class="work">'),l:langs.replace("<section ",'<section class="tools" ')
 };
 return [...new Set(plan[4].replaceAll("/",""))].map(id=>blocks[id]).join("");
}
