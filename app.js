'use strict';
/* Offline, dependency-free exhibition. All field summaries derive from researcher-supplied readings, including confirmed corrections. */
const D=window.FIELD_DATA;
const $=id=>document.getElementById(id);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const fixed=(v,n=2)=>(Math.round((Number(v)+1e-10)*10**n)/10**n).toFixed(n);
const zones=['Interior','Canopy edge','Nominal open'];
const zoneDistances=D.treeSampling.zoneDistancesCm;
const pointDistance=i=>zoneDistances[Math.floor(i/4)];
const zoneColors=['#47775c','#a67b3e','#537f99'];
const treeColors={E01:'#526b4e',D01:'#547e9a',D02:'#9b713d',D03:'#82688d',E02:'#173e31'};
const trees=D.trees.map(t=>({...t,means:[0,1,2].map(z=>mean(t.values.slice(z*4,z*4+4)))}));
trees.forEach(t=>{t.delta=t.means[2]-t.means[0];t.relative=t.means[2]===0?null:t.means[0]/t.means[2]*100});
const h=D.hedge.values,hs=[...h].sort((a,b)=>a-b),hm=mean(h),hstd=Math.sqrt(h.reduce((s,v)=>s+(v-hm)**2,0)/(h.length-1));
const table=(headers,rows)=>`<thead><tr>${headers.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>i===0?`<th scope="row">${v}</th>`:`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody>`;
function activate(el,on){el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on))}
function keyboardClick(el,fn){el.addEventListener('click',fn);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
const observations={E01:'Dense evergreen foliage; snow on foliage and nearby ground, with an exposed area beneath.',D01:'Leafless branching crown. Ground photograph shows patchy snow and footprints.',D02:'Leafless branching form. Identified by the researcher as ginkgo, a deciduous gymnosperm.',D03:'Leafless spreading branches. Identified by the researcher as Chinese scholar tree, the same species as D01.',E02:'Needle-bearing crown with open branch structure. Identified by the researcher as Chinese pine.'};
const shortNames={E01:'Deodar cedar · 雪松',E02:'Chinese pine · 油松',D01:'Scholar tree · 国槐',D02:'Ginkgo · 银杏',D03:'Scholar tree · 国槐'};
let tree=trees[0],point=1,mapMode='points';
function pointSelect(n){
 point=n;const i=n-1;
 $('pointDetail').innerHTML=`<span class="sample-id">${tree.id}-${String(n).padStart(2,'0')}</span><div class="depth-value">${fixed(tree.values[i],1)}<span>cm</span></div><p class="sample-meta">${D.directions[i%4]} · ${zones[Math.floor(i/4)]}<br><strong>${pointDistance(i)} cm from trunk center</strong><br>Original measured snow depth</p>`;
 document.querySelectorAll('#treeMap .point').forEach(el=>{const on=+el.dataset.point===n;el.classList.toggle('selected',on);el.setAttribute('aria-pressed',String(on))});
}
function heatColor(v){const t=v/7.4;return `rgb(${Math.round(229-193*t)},${Math.round(237-162*t)},${Math.round(240-142*t)})`}
function drawTree(){
 let s=`<circle cx="230" cy="220" r="172" fill="none" stroke="#bccfc3" stroke-dasharray="2 7"/><circle cx="230" cy="220" r="119" fill="#dae6dc" stroke="#98b49f" stroke-dasharray="5 5"/><circle cx="230" cy="220" r="64" fill="#ccddce" stroke="#9db9a3" stroke-dasharray="3 5"/><g stroke="#a6bdae" stroke-width="1"><path d="M230 35V405M45 220H415"/></g><circle cx="230" cy="220" r="14" fill="#8b7355"/><circle cx="230" cy="220" r="7" fill="none" stroke="#b49c79"/><g fill="#5b7766" font-size="12" text-anchor="middle"><text x="230" y="17">NORTH</text><text x="437" y="224">E</text><text x="230" y="432">SOUTH</text><text x="23" y="224">W</text></g>`;
 [64,119,172].forEach((r,z)=>{for(let d=0;d<4;d++){const n=z*4+d+1,x=230+r*Math.sin(d*Math.PI/2),y=220-r*Math.cos(d*Math.PI/2),v=tree.values[n-1];s+=`<g class="point" data-point="${n}" role="button" tabindex="0" aria-pressed="false" aria-label="${tree.id} point ${n}, ${D.directions[d]}, ${zones[z]}, ${pointDistance(n-1)} centimetres from trunk center, snow depth ${v} centimetres"><title>${tree.id}-${String(n).padStart(2,'0')}: snow ${v} cm; ${pointDistance(n-1)} cm from trunk center</title><circle cx="${x}" cy="${y}" r="20" fill="${mapMode==='depth'?heatColor(v):zoneColors[z]}"/><text x="${x}" y="${y}" style="fill:${mapMode==='depth'&&v<3.5?'#193f33':'#fff'}">${mapMode==='depth'?fixed(v,1):n}</text></g>`}});
 s+=`<g fill="#36594e" font-size="13" text-anchor="middle">${[64,119,172].map((r,i)=>`<text x="${230+r*.707}" y="${220-r*.707}">${zoneDistances[i]} cm</text>`).join('')}</g>`;
 $('treeMap').innerHTML=s;
 document.querySelectorAll('#treeMap .point').forEach(el=>keyboardClick(el,()=>pointSelect(+el.dataset.point)));
 $('mapLegend').innerHTML=mapMode==='points'?zones.map((z,i)=>`<span><i style="background:${zoneColors[i]}"></i>${z}</span>`).join(''):'<span>0 cm</span><span class="heat-gradient"></span><span>7.4 cm</span><span>Recorded depth only</span>';
 pointSelect(point);
}
function selectTree(id){
 tree=trees.find(t=>t.id===id);point=1;
 document.querySelectorAll('#treeTabs button').forEach(b=>activate(b,b.dataset.id===id));
 $('treeTitle').textContent=tree.name;$('treeLatin').textContent=`${tree.latin} (${tree.chinese})`;
 $('treePhoto').src=tree.photo;$('treePhoto').alt=`Researcher field photograph of ${tree.id}, ${tree.name}`;
 const rotated=id.startsWith('D');$('treePhotoButton').classList.toggle('rotate-photo',rotated);
 $('treeCaption').textContent=`Figure 3${String.fromCharCode(97+['E01','E02','D01','D02','D03'].indexOf(id))}. ${id}. Researcher field photograph${rotated?'; rotated for viewing':''}.`;
 $('treeObserved').textContent=observations[id];$('treeIdentification').textContent=tree.identification;
 $('treeStats').innerHTML=tree.means.map((v,i)=>`<div class="zone-stat"><span>${zones[i]} mean<br><small>${zoneDistances[i]} cm from center</small></span><b>${fixed(v)} cm</b></div>`).join('');
 $('treeCaution').textContent=id==='E01'?'Points 1–8 are snow-free (0 cm), while points 9–12 at 60 cm have 4.2–5.6 cm of snow. Relative interior depth is 0%; this does not establish complete interception.':id==='E02'?'The 25 cm group is shallowest (0.48 cm mean), compared with 1.00 cm at 10 cm and 5.20 cm at 60 cm. Nominal open readings range from 3.8 to 6.5 cm; the pattern is not strictly increasing outward.':'Zone means increase outward. Individual points vary; canopy boundaries and a causal canopy effect were not established.';
 $('selectedTreeTable').innerHTML=table(['Point','Zone','Direction','From trunk center / cm','Snow depth / cm'],tree.values.map((v,i)=>[`${id}-${String(i+1).padStart(2,'0')}`,zones[Math.floor(i/4)],D.directions[i%4],pointDistance(i),fixed(v,1)]));
 drawTree();
}
$('treeTabs').innerHTML=trees.map(t=>`<button data-id="${t.id}" aria-pressed="false"><b>${t.id}</b><span>${shortNames[t.id]}</span></button>`).join('');
document.querySelectorAll('#treeTabs button').forEach(b=>b.onclick=()=>selectTree(b.dataset.id));
$('numberMode').onclick=()=>{mapMode='points';activate($('numberMode'),true);activate($('depthMode'),false);drawTree()};
$('depthMode').onclick=()=>{mapMode='depth';activate($('numberMode'),false);activate($('depthMode'),true);drawTree()};
selectTree(tree.id);
$('treeTable').innerHTML=table(['Tree',...Array.from({length:12},(_,i)=>`P${i+1}<br>${pointDistance(i)} cm from center`)],trees.map(t=>[t.id,...t.values.map(v=>fixed(v,1))]));
$('summaryTable').innerHTML=table(['Tree','Interior / cm','Edge / cm','Open / cm','Open − interior / cm','Relative depth'],trees.map(t=>[t.id,...t.means.map(v=>fixed(v)),fixed(t.delta),t.relative===null?'Undefined (0/0)':`${fixed(t.relative,1)}%`]));
$('pairedFinding').textContent=`${fixed(mean(trees.filter(t=>t.group==='Deciduous').map(t=>t.delta)))} cm`;
let highlight=null;
function renderComparison(){
 const exclude=$('exclude').checked,ts=trees.filter(t=>!exclude||t.id!=='E01'),groups=['Evergreen conifer','Deciduous'];
 $('sensitivityText').textContent=exclude?'Sensitivity view ON. E01 is excluded from these group means and profile lines only; original records and tables are unchanged. Evergreen n = 1 tree (E02), deciduous n = 3 trees.':'Sensitivity view OFF. All five trees included: evergreen n = 2, deciduous n = 3. The toggle tests how E01’s eight snow-free points at 10 and 25 cm influence the summaries.';
 $('bars').innerHTML=groups.map(g=>{const a=ts.filter(t=>t.group===g);return `<div class="bar-group"><h4>${g} · n = ${a.length} tree${a.length===1?'':'s'}</h4>${[0,1,2].map(i=>{const m=mean(a.map(t=>t.means[i]));return `<button class="bar-row" data-tip="${g}: ${zones[i]} mean ${fixed(m)} cm (${a.length} tree${a.length===1?'':'s'})" aria-label="${g} ${zones[i]} ${fixed(m)} centimetres"><span>${['Interior','Edge','Open'][i]}</span><span class="bar-track"><span class="bar-fill" style="width:${m/7*100}%;background:${zoneColors[i]}"></span></span><b>${fixed(m)}</b></button>`}).join('')}</div>`}).join('');
 document.querySelectorAll('.bar-row').forEach(b=>{const show=()=>{$('barTooltip').textContent=b.dataset.tip};b.onmouseenter=show;b.onfocus=show;b.onclick=show});
 const eg=ts.filter(t=>t.group==='Evergreen conifer'),dc=ts.filter(t=>t.group==='Deciduous'),em=mean(eg.map(t=>t.means[0])),dm=mean(dc.map(t=>t.means[0])),eo=mean(eg.map(t=>t.means[2])),doo=mean(dc.map(t=>t.means[2]));
 $('compareText').textContent=`Evergreen interior mean: ${fixed(em)} cm. Deciduous interior mean: ${fixed(dm)} cm. Their nominal open means are closer (${fixed(eo)} versus ${fixed(doo)} cm). E02’s interior depth is ${fixed(trees.find(t=>t.id==='E02').relative,1)}% of its local open mean, a smaller fraction than any sampled deciduous tree. This pattern is consistent with stronger canopy-related snow reduction at the evergreen sites, but depth ratios do not measure interception efficiency or isolate tree type from other site conditions.`;
 $('barTooltip').textContent='Select a bar to inspect its mean.';
 renderProfiles();
}
function renderProfiles(){
 const ts=trees.filter(t=>(!$('exclude').checked||t.id!=='E01')&&($('profileFilter').value==='all'||t.group===$('profileFilter').value));
 if(!ts.some(t=>t.id===highlight))highlight=null;
 const X=[65,245,425],Y=v=>240-v*29;
 let svg=`<svg viewBox="0 0 480 280" role="group" aria-label="Individual tree mean snow depths by zone"><g fill="#5b7164" font-size="12">${[0,2,4,6].map(v=>`<text x="12" y="${Y(v)+4}">${v}</text><path d="M45 ${Y(v)}H453" stroke="#c9d7cc"/>`).join('')}<text x="12" y="28">cm</text>${['Interior','Edge','Nominal open'].map((z,i)=>`<text x="${X[i]}" y="269" text-anchor="middle">${z}</text>`).join('')}</g>`;
 ts.forEach(t=>{const faded=highlight&&highlight!==t.id;svg+=`<g opacity="${faded?.18:1}"><polyline points="${t.means.map((v,i)=>`${X[i]},${Y(v)}`).join(' ')}" fill="none" stroke="${treeColors[t.id]}" stroke-width="${highlight===t.id?3.5:2}"/>${t.means.map((v,i)=>`<circle class="profile-point" data-tree="${t.id}" data-zone="${i}" cx="${X[i]}" cy="${Y(v)}" r="7" fill="${treeColors[t.id]}" stroke="#edf3ed" stroke-width="2" role="button" tabindex="0" aria-label="${t.id} ${zones[i]}, ${fixed(v)} centimetres"><title>${t.id}: ${zones[i]} ${fixed(v)} cm</title></circle>`).join('')}</g>`});
 $('profiles').innerHTML=svg+'</svg>';
 $('profileLegend').innerHTML=ts.map(t=>`<button data-id="${t.id}" aria-pressed="${highlight===t.id}" class="${highlight===t.id?'active':''}"><i style="background:${treeColors[t.id]}"></i>${t.id}</button>`).join('');
 document.querySelectorAll('#profileLegend button').forEach(b=>b.onclick=()=>{highlight=highlight===b.dataset.id?null:b.dataset.id;renderProfiles()});
 document.querySelectorAll('.profile-point').forEach(p=>{const show=()=>{const t=trees.find(t=>t.id===p.dataset.tree),z=+p.dataset.zone;$('profileTooltip').textContent=`${t.id} · ${zones[z]} · ${zoneDistances[z]} cm from trunk center: snow ${fixed(t.means[z])} cm (mean of 4 points)`};p.onmouseenter=show;p.onfocus=show;keyboardClick(p,show)});
 $('profileTooltip').textContent=highlight?`${highlight} highlighted. Select its legend label again to restore all lines.`:'Hover, focus or click a point to inspect its mean.';
}
$('exclude').onchange=renderComparison;$('profileFilter').onchange=()=>{highlight=null;renderProfiles()};renderComparison();
// Hedge: a point index, never a physical transect or invented second dataset.
function selectHedge(i){
 $('hedgeDetail').innerHTML=`<span class="eyebrow">H01-${String(i+1).padStart(2,'0')} · MEASURED</span><div class="depth-value">${fixed(h[i],1)}<span>cm</span></div><p class="sample-meta">Snow-bearing side · direction and distance not recorded</p>`;
 document.querySelectorAll('#hedgePoints button').forEach((b,j)=>activate(b,i===j));
 document.querySelectorAll('.hedge-dot').forEach((b,j)=>{b.setAttribute('stroke',i===j?'#142d27':'#fff');b.setAttribute('stroke-width',i===j?4:2);b.setAttribute('aria-pressed',String(i===j))});
}
$('hedgePoints').innerHTML=h.map((v,i)=>`<button aria-label="H01-${String(i+1).padStart(2,'0')}, ${v} centimetres" aria-pressed="false">${i+1}</button>`).join('');
document.querySelectorAll('#hedgePoints button').forEach((b,i)=>b.onclick=()=>selectHedge(i));
$('hedgeStats').innerHTML=[[fixed(hm),'Mean / cm'],[fixed((hs[4]+hs[5])/2),'Median / cm'],[fixed(hstd),'Sample SD / cm'],[`${hs[0]}–${hs[9]}`,'Range / cm']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('');
$('hedgePlot').innerHTML=`<svg viewBox="0 0 500 190" role="group" aria-label="Ten measured hedge snow depths"><g fill="#5d7565" font-size="12">${[0,2,4,6,8].map(v=>`<text x="5" y="${153-v*17+4}">${v}</text><path d="M30 ${153-v*17}H490" stroke="#d0dcd2"/>`).join('')}${h.map((v,i)=>`<circle class="hedge-dot" data-index="${i}" cx="${45+i*48}" cy="${153-v*17}" r="8" fill="#537f99" role="button" tabindex="0" aria-label="H01-${String(i+1).padStart(2,'0')}, ${v} centimetres"><title>H01-${i+1}: ${v} cm</title></circle><text x="${45+i*48}" y="177" text-anchor="middle">${i+1}</text>`).join('')}</g></svg>`;
document.querySelectorAll('.hedge-dot').forEach(p=>{keyboardClick(p,()=>selectHedge(+p.dataset.index))});selectHedge(0);
$('hedgeTable').innerHTML=table(['Sample ID','Side','Depth / cm'],h.map((v,i)=>[`H01-${String(i+1).padStart(2,'0')}`,'Snow-bearing',fixed(v,1)]));
$('photoSlider').oninput=()=>{$('photoCompare').style.setProperty('--split',`${$('photoSlider').value}%`);$('photoSliderOut').value=`${$('photoSlider').value}%`};
// Modal photograph viewer preserves the unmodified image files.
let photoOpener=null;
function openPhoto(src,caption,rotate=0,opener=document.activeElement){photoOpener=opener;$('largePhoto').src=src;$('largePhoto').alt=caption;$('largeCaption').textContent=caption;$('largeFrame').classList.toggle('rotated',!!rotate);$('originalLink').href=src;$('lightbox').showModal();$('closeLightbox').focus()}
document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>openPhoto(b.dataset.photo,b.dataset.caption,+b.dataset.rotate||0,b));
$('treePhotoButton').onclick=()=>openPhoto(tree.photo,$('treeCaption').textContent,tree.id.startsWith('D')?90:0,$('treePhotoButton'));
$('heroPhoto').onclick=()=>openPhoto('assets/forest-contrast.jpg','Figure 1. Contrasting snow cover among trees. Original researcher field photograph.',0,$('heroPhoto'));
$('closeLightbox').onclick=()=>$('lightbox').close();$('lightbox').addEventListener('close',()=>photoOpener?.focus());$('lightbox').onclick=e=>{if(e.target===$('lightbox'))$('lightbox').close()};
// Evidence cards keep observation, interpretation and uncertainty separate.
const evidence=[
 {title:'Canopy snow interception',kind:'canopy',explain:'Foliage and branches catch falling snow. Some remains temporarily in the canopy before falling, melting or sublimating. [1]',field:'Observed: snow rests on pine foliage (Figure 7). Measured: all three deciduous interiors have less snow on average than their nominal open points.',limit:'Ground depth is not an interception measurement. E01 has zero snow at 10 and 25 cm but snow at 60 cm; melt, wind and local conditions still prevent a direct estimate of interception.',ref:1},
 {title:'Vegetation architecture',kind:'architecture',explain:'Needles, leafless branches and crown gaps offer different interception surfaces and openings. Structure can influence the path snow takes. [1]',field:'Observed: evergreen foliage and leafless winter crowns differ. Measured: E02 has a shallow edge and highly variable nominal open readings.',limit:'Canopy cover, branch area, tree size and gap geometry were not measured. Species identity alone cannot establish an architectural effect.',ref:1},
 {title:'Wind-driven redistribution',kind:'wind',explain:'A hedge changes near-ground airflow. If wind transports loose snow, sheltered areas may receive deposits while exposed areas lose snow. [2]',field:'Measured: ten snow-bearing side points average 4.02 cm. Observed: the opposite side was reported snow-free.',limit:'No wind history, orientation or spatial point coordinates. Shade, traffic, clearing and snow supply could also explain the contrast.',ref:2},
 {title:'Solar radiation & snowmelt',kind:'sun',explain:'Sunlight supplies energy for melting, while vegetation can shade the snow surface. This can modify an accumulation pattern after snowfall. [1]',field:'Observed: the field photographs show shadows and patchy snow. The measurements record depth at the survey, not immediately after deposition.',limit:'Radiation, temperature and survey times were not recorded. Shadows in one photograph do not quantify cumulative exposure or melt.',ref:1},
 {title:'Snow unloading from branches',kind:'unloading',explain:'Snow held in a canopy can later fall in clumps or melt and drip, redistributing water and snow beneath the tree. [1]',field:'Observed: pine foliage supports snow. Measured: E02’s individual depths vary strongly, but there is no before-and-after record.',limit:'No unloading event was monitored. The 6.5 cm nominal open reading must not be attributed to unloading without direct evidence.',ref:1},
 {title:'Snow insulation',kind:'insulation',explain:'Air within snow can reduce heat exchange between soil and cold air. The effect depends on snow depth, density and duration. [3]',field:'Measured: snow depth varies across the sampling points. These depths motivate questions about the conditions beneath the snow.',limit:'Soil temperature, snow density and heat flux were not measured. Thin, patchy snow need not provide strong insulation.',ref:3},
 {title:'Potential ecological consequences',kind:'ecology',explain:'Different snow conditions may alter frost exposure and meltwater timing, affecting roots and soil organisms. [3]',field:'Measured: spatially uneven snow. Potential implication: overwintering microenvironments may differ among those patches.',limit:'No root damage, microbial activity, plant survival or soil moisture was measured. Ecological outcomes remain hypotheses.',ref:3}
];
function evidenceArt(kind){
 const snow=Array.from({length:12},(_,i)=>`<circle class="snow-dot" cx="${35+i*42}" cy="${20+(i%3)*17}" r="3" fill="#f9ffff" style="animation-delay:-${i*.19}s"/>`).join('');
 let art='';
 if(['canopy','architecture','unloading'].includes(kind))art=`<path d="M250 161V41" stroke="#8d795d" stroke-width="8"/><path d="M250 37L164 133H336Z" fill="#4c7b5c"/><path d="M250 71L188 108M250 90L310 128" stroke="#91b396" fill="none"/><path d="M213 79l22-21m38 38 30 28" stroke="white" stroke-width="7" stroke-linecap="round"/>${kind==='architecture'?'<path d="M420 164V40m0 35-40-30m40 58 40-42m-40 71-47-23" stroke="#8d795d" stroke-width="5" fill="none"/>':''}${kind==='unloading'?'<circle class="snow-dot" cx="205" cy="130" r="8" fill="white"/>':''}`;
 else if(kind==='wind')art=`<rect x="230" y="82" width="75" height="85" rx="20" fill="#527953"/><path class="flow-path" d="M20 110C130 110 155 60 245 60S350 130 500 112M20 145C110 145 160 100 205 100M330 145Q415 124 500 145" fill="none" stroke="#739eae" stroke-width="3"/><path d="M300 166Q365 119 433 166" fill="white"/>`;
 else if(kind==='sun')art=`<circle cx="410" cy="45" r="23" fill="#c4a35f"/><g class="sun-ray" stroke="#c4a35f" stroke-width="3"><path d="M380 73L310 145M406 84L380 145M440 75L464 142"/></g><path d="M110 161V40" stroke="#897758" stroke-width="7"/><path d="M110 32L40 140H180Z" fill="#47765b"/><path d="M170 167L270 147L320 167" fill="#879f94"/>`;
 else art=`<path d="M0 130H540V180H0Z" fill="#9d8265"/><path d="M0 105Q130 89 260 106T540 104V130H0Z" fill="white"/><path d="M260 130V169m0-20-25 12m25-18 28 19" stroke="#5f513b" stroke-width="3"/><path class="flow-path" d="M110 35V95M420 35V95" stroke="#739eae" stroke-width="3" fill="none"/>${kind==='ecology'?'<g fill="#c9ba8d"><circle cx="135" cy="155" r="5"/><circle cx="370" cy="159" r="4"/><circle cx="395" cy="142" r="3"/></g>':''}`;
 return `<svg class="evidence-art" viewBox="0 0 540 180" role="img" aria-label="Conceptual illustration of ${kind}"><rect width="540" height="180" fill="#d7e6e5"/><path d="M0 165H540V180H0Z" fill="#c6d4c7"/>${snow}${art}</svg>`;
}
function selectEvidence(i){const e=evidence[i];document.querySelectorAll('#evidenceCards button').forEach((b,j)=>activate(b,i===j));$('evidenceDetail').innerHTML=`${evidenceArt(e.kind)}<p class="caption">Figure 13${String.fromCharCode(97+i)}. ${e.title}; conceptual illustration, not a measured process.</p><h3>${e.title}</h3><div class="evidence-columns"><div><span class="eyebrow">SCIENTIFIC EXPLANATION</span><p>${e.explain}</p><span class="eyebrow">RELEVANT FIELD EVIDENCE</span><p>${e.field}</p></div><div><span class="eyebrow">LIMITATIONS & ALTERNATIVES</span><p>${e.limit}</p><a href="#ref${e.ref}">Read source [${e.ref}]</a></div></div>`}
$('evidenceCards').innerHTML=evidence.map((e,i)=>`<button data-evidence="${i}" aria-pressed="false">${e.title}<span>+</span></button>`).join('');document.querySelectorAll('[data-evidence]').forEach(b=>b.onclick=()=>selectEvidence(+b.dataset.evidence));selectEvidence(0);
const eco=[
 ['Soil temperature','Temperature fluctuations','More continuous snow can buffer soil against rapid changes in air temperature. Density, timing and duration also matter; there is no calibrated temperature prediction here.'],
 ['Heat transfer','A porous insulating layer','Air spaces can slow conductive heat loss. Thin or dense snow may offer less thermal resistance; this schematic changes the illustrated heat-flow arrows, not measured heat flux.'],
 ['Meltwater','Water stored until melting','For equal density, a thicker snowpack stores more water. Infiltration, runoff and melt timing determine how much enters the soil. Depth alone cannot quantify available meltwater.'],
 ['Roots','Potential root protection','Persistent insulating snow may reduce root exposure to severe cold. The response depends on species and soil conditions. No root temperature or damage was measured.'],
 ['Overwintering','Plants and soil organisms','Snow can influence the thermal and moisture conditions experienced through winter. Survival and microbial activity were not tested, so more snow is not assigned a guaranteed benefit.']
];let ecoIndex=0;
function drawSoil(){const d=+$('soilDepth').value/100,top=185-d*95,cover=d<.15?'Very thin / exposed':d<.7?'Moderate cover':'Deeper cover';$('soilDepthOut').value=cover;
 $('soilSvg').innerHTML=`<rect width="680" height="430" fill="#dce9e9"/><path d="M0 215H680V430H0Z" fill="#987c5d"/><path d="M0 260Q160 245 320 262T680 260V430H0Z" fill="#745c44"/><path d="M0 ${top}Q100 ${top-10} 200 ${top}T400 ${top}T680 ${top}V215H0Z" fill="#f9ffff"/><g fill="#c7d9dd" opacity="${d*.6}">${Array.from({length:26},(_,i)=>`<circle cx="${(i*73)%670}" cy="${top+10+(i%3)*9}" r="2"/>`).join('')}</g><path d="M342 205V326m0-80-63 45m63-30 65 54m-65-16-30 52m30-31 32 56M280 290l-23 3m152 19 25 2" fill="none" stroke="#d4b88b" stroke-width="5" stroke-linecap="round"/><path d="M342 205V101m0 41-40-24m40 4 40-38" stroke="#6e6249" stroke-width="9" fill="none"/><g fill="#bca47d"><ellipse cx="154" cy="337" rx="9" ry="4"/><circle cx="511" cy="297" r="5"/><ellipse cx="546" cy="362" rx="7" ry="3"/><circle cx="195" cy="382" r="4"/></g><g class="flow-path" stroke="#5f91a1" stroke-width="${5-d*3}" fill="none" opacity="${1-d*.65}"><path d="M100 40V${top-10}m-8-10 8 10 8-10M560 40V${top-10}m-8-10 8 10 8-10"/></g>${ecoIndex===2?`<g fill="#8bbacb" opacity="${.3+d*.6}"><path d="M160 215q-12 18 0 18q12 0 0-18M480 215q-12 18 0 18q12 0 0-18M220 230q-12 18 0 18q12 0 0-18"/></g>`:''}<g font-family="system-ui,sans-serif" font-size="15" fill="#36594e"><text x="26" y="30">COLD AIR</text><text x="26" y="${top+24}">SNOW · AIR SPACES</text><text x="26" y="246" fill="#fff1d8">SOIL</text><text x="370" y="331" fill="#ead6b4">Roots</text><text x="454" y="398" fill="#ead6b4">Soil organisms</text></g>`;
 const e=eco[ecoIndex];$('ecoDetail').innerHTML=`<span class="eyebrow">POTENTIAL IMPLICATION / NOT MEASURED</span><h4>${e[1]}</h4><p>${e[2]}</p><p class="note">Current illustration: ${cover.toLowerCase()}. ${d<.15?'Little continuous snow is shown, so its insulating effect may be limited.':'The diagram assumes more continuous cover as depth increases; actual field snow was patchy.'}</p><a href="#ref3">Explore the scientific background [3]</a>`;
}
$('ecoTabs').innerHTML=eco.map((e,i)=>`<button data-eco="${i}" aria-pressed="${i===0}" class="${i===0?'active':''}">${e[0]}</button>`).join('');document.querySelectorAll('[data-eco]').forEach(b=>b.onclick=()=>{ecoIndex=+b.dataset.eco;document.querySelectorAll('[data-eco]').forEach(x=>activate(x,x===b));drawSoil()});$('soilDepth').oninput=drawSoil;drawSoil();
// Opening a numbered in-page reference expands its containing disclosure first.
document.querySelectorAll('a[href^="#ref"]').forEach(a=>a.addEventListener('click',()=>{$('references').open=true}));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#ref"]');if(a)$('references').open=true});
// Concept lab. Unitless particles are counted when intercepted or deposited.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let globalPaused=motionPreference.matches,simPaused=motionPreference.matches,mode='vertical',direction=1;
let particles=[],retained=[],ground=Array(90).fill(0),released=0,deposited=0,escaped=0,simTime=0,spawnRemainder=0;
const cv=$('sim'),ctx=cv.getContext('2d'),W=900,H=510,groundY=448;
const density=()=>+$('density').value/100,supply=()=>+$('supply').value/100,wind=()=>+$('wind').value/100;
function counterUpdate(){
 $('simCounters').innerHTML=`<span><b>${released}</b> released</span><span><b>${retained.length}</b> held in canopy</span><span><b>${deposited}</b> settled</span><span><b>${escaped}</b> left scene</span>`;
 $('simCounters').dataset.released=released;$('simCounters').dataset.deposited=deposited;
 $('simStatus').textContent=`${globalPaused||simPaused?'PAUSED':'RUNNING'} · CONCEPT ONLY`;
 $('pauseSim').textContent=globalPaused||simPaused?'Play':'Pause';
}
function clearSimulation(){particles=[];retained=[];ground=Array(90).fill(0);released=0;deposited=0;escaped=0;simTime=0;spawnRemainder=0;counterUpdate();drawSimulation()}
function updateControls(){
 ['density','supply','wind'].forEach(id=>$(id+'Out').value=$(id).value+'%');
 $('densityLabel').textContent=mode==='vertical'?'Canopy density':'Hedge density';$('density').setAttribute('aria-label',$('densityLabel').textContent);
 $('formControl').hidden=mode!=='vertical';$('windControl').hidden=mode==='vertical';
 $('simInfo').textContent=mode==='vertical'?'Particles contact branches and foliage or fall through to the ground. Density and tree form change the chance of interception. Accumulation grows only when particles settle.':'Airflow slows near the illustrative hedge, allowing moving particles to settle. Density, wind and direction alter transport. Drift shape is illustrative; actual deposits can form on either side.';
 $('reverse').textContent=`Wind: ${direction===1?'left to right':'right to left'} · Reverse`;
 activate($('verticalMode'),mode==='vertical');activate($('horizontalMode'),mode==='horizontal');
}
function changeMode(m){mode=m;updateControls();clearSimulation()}
$('verticalMode').onclick=()=>changeMode('vertical');$('horizontalMode').onclick=()=>changeMode('horizontal');
['density','supply','wind','form'].forEach(id=>$(id).oninput=()=>{updateControls();clearSimulation()});
$('reverse').onclick=()=>{direction*=-1;updateControls();clearSimulation()};
$('restartSim').onclick=clearSimulation;
$('resetSim').onclick=()=>{$('density').value=65;$('supply').value=60;$('wind').value=45;$('form').value='conifer';direction=1;updateControls();clearSimulation()};
$('pauseSim').onclick=()=>{if(globalPaused){globalPaused=false;simPaused=false;syncMotion()}else simPaused=!simPaused;counterUpdate()};
function addGround(x){const bin=Math.max(0,Math.min(89,Math.floor(x/10)));ground[bin]=Math.min(92,ground[bin]+1.6);if(bin>0)ground[bin-1]=Math.min(92,ground[bin-1]+.5);if(bin<89)ground[bin+1]=Math.min(92,ground[bin+1]+.5);deposited++}
function groundHeight(x){return ground[Math.max(0,Math.min(89,Math.floor(x/10)))]}
function drawSimulation(){
 const den=density(),con=$('form').value==='conifer';
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#193c33');grad.addColorStop(1,'#294b3b');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 // Context silhouettes, visually separate from the active specimen.
 ctx.globalAlpha=.13;ctx.fillStyle='#8fb8a2';for(const [x,y,r] of [[50,310,75],[800,300,95],[120,220,40],[750,180,45]]){ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x-r*.5,groundY);ctx.lineTo(x+r*.5,groundY);ctx.closePath();ctx.fill()}ctx.globalAlpha=1;
 ctx.fillStyle='#665c45';ctx.fillRect(0,groundY,W,H-groundY);ctx.fillStyle='#e6f3ee';ctx.beginPath();ctx.moveTo(0,groundY);for(let i=0;i<90;i++)ctx.lineTo(i*10,groundY-ground[i]);ctx.lineTo(W,groundY-ground[89]);ctx.lineTo(W,groundY+4);ctx.lineTo(0,groundY+4);ctx.closePath();ctx.fill();
 if(mode==='vertical'){
  ctx.strokeStyle='#ab9571';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(450,groundY);ctx.lineTo(450,84);ctx.stroke();
  for(let i=0;i<8;i++){const y=100+i*36,w=40+i*23;ctx.lineWidth=con?4:5;ctx.beginPath();ctx.moveTo(450-w,y+25);ctx.lineTo(450,y);ctx.lineTo(450+w,y+25);ctx.stroke();
   if(con){const n=Math.round(den*36);ctx.fillStyle='#5a8964';for(let j=0;j<n;j++){const x=450-w+(j/Math.max(1,n-1))*w*2,yy=y+Math.abs(x-450)/w*24;ctx.beginPath();ctx.ellipse(x,yy,16,7,-Math.sign(x-450)*.4,0,Math.PI*2);ctx.fill()}}
   else{ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(450-w*.65,y+16);ctx.lineTo(450-w*.8,y-3);ctx.moveTo(450+w*.7,y+17);ctx.lineTo(450+w*.86,y-5);ctx.stroke()}
  }
 }else{
  // Flow trajectories bend over the barrier and move with the selected wind.
  ctx.save();ctx.strokeStyle='#9ec6cb';ctx.globalAlpha=.45*wind();ctx.lineWidth=1.5;ctx.setLineDash([13,14]);ctx.lineDashOffset=-direction*simTime*(25+wind()*70);
  for(let i=0;i<6;i++){let y=135+i*40;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(230,y,280,y-den*75,450,y-den*95);ctx.bezierCurveTo(610,y-den*80,650,y,900,y);ctx.stroke()}ctx.restore();
  ctx.fillStyle='#75875d';for(let i=0;i<8;i++){ctx.fillRect(398+i*15,360,4,88)}
  const n=Math.round(den*100);for(let i=0;i<n;i++){ctx.fillStyle=i%3?'#537e53':'#6a915f';ctx.beginPath();ctx.ellipse(395+(i*41)%116,300+(i*67)%118,19,15,0,0,7);ctx.fill()}
  ctx.fillStyle='#bfd1c5';ctx.font='14px system-ui';ctx.fillText(direction===1?'AIRFLOW: LEFT TO RIGHT':'AIRFLOW: RIGHT TO LEFT',28,70);
 }
 ctx.fillStyle='#f2ffff';retained.forEach(p=>{ctx.beginPath();ctx.ellipse(p.x,p.y,p.r+1,p.r,0,0,7);ctx.fill()});
 particles.forEach(p=>{ctx.globalAlpha=p.alpha;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()});ctx.globalAlpha=1;
 ctx.fillStyle='#c7d9cd';ctx.font='13px system-ui';ctx.fillText(mode==='vertical'?'CANOPY INTERCEPTION':'WIND REDISTRIBUTION',28,32);ctx.fillStyle='#e2e8db';ctx.font='12px system-ui';ctx.fillText('ILLUSTRATIVE ACCUMULATION · NO PHYSICAL UNITS',28,487);
}
function simulate(dt){
 simTime+=dt;spawnRemainder+=dt*(supply()*65);
 while(spawnRemainder>=1){spawnRemainder--;if(particles.length<650){particles.push({x:mode==='vertical'?Math.random()*W:direction===1?0:W,y:mode==='vertical'?-5:85+Math.random()*320,r:1.3+Math.random()*2,alpha:.5+Math.random()*.5,vy:38+Math.random()*30});released++}}
 const den=density(),con=$('form').value==='conifer',wi=wind();
 particles=particles.filter(p=>{
  const prevY=p.y;
  if(mode==='vertical'){
   p.y+=p.vy*dt;p.x+=Math.sin(simTime+p.y*.015)*dt*7;
   for(let i=0;i<8;i++){const y=100+i*36,w=40+i*23,dx=Math.abs(p.x-450),collision=y+dx/w*24;
    if(dx<w&&prevY<collision&&p.y>=collision&&Math.random()<den*(con?.58:.12)){
     if(retained.length<700){retained.push({x:p.x,y:collision-3,r:p.r});return false}
    }
   }
  }else{
   const near=Math.exp(-(((p.x-450)/95)**2)),slow=1-den*near*.88;
   p.x+=direction*wi*190*slow*dt;p.y+=(15+den*near*38)*dt;
  }
  if(p.x< -10||p.x>W+10){escaped++;return false}
  if(p.y>=groundY-groundHeight(p.x)){addGround(p.x);return false}
  return true;
 });
 drawSimulation();counterUpdate();
}
// Shared animation loop pauses work when the document or relevant section is hidden.
const heroCanvas=$('heroSnow'),heroCtx=heroCanvas.getContext('2d');let flakes=[],heroW=0,heroH=0,heroVisible=true,labVisible=false;
function resizeHero(){const box=heroCanvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);heroW=box.width;heroH=box.height;heroCanvas.width=Math.round(heroW*dpr);heroCanvas.height=Math.round(heroH*dpr);heroCtx.setTransform(dpr,0,0,dpr,0,0);flakes=Array.from({length:70},()=>({x:Math.random()*heroW,y:Math.random()*heroH,r:.7+Math.random()*2.2,s:10+Math.random()*26,a:.15+Math.random()*.45}));drawHero(0)}
function drawHero(dt){heroCtx.clearRect(0,0,heroW,heroH);flakes.forEach(p=>{p.y+=p.s*dt;p.x+=(3+Math.sin(p.y*.009)*6)*dt;if(p.y>heroH){p.y=-4;p.x=Math.random()*heroW}if(p.x>heroW)p.x=0;heroCtx.beginPath();heroCtx.fillStyle=`rgba(255,255,255,${p.a})`;heroCtx.arc(p.x,p.y,p.r,0,7);heroCtx.fill()})}
function syncMotion(){document.body.classList.toggle('motion-paused',globalPaused);$('motionToggle').textContent=globalPaused?'Play motion':'Pause motion';$('motionToggle').setAttribute('aria-pressed',String(globalPaused));counterUpdate()}
$('motionToggle').onclick=()=>{globalPaused=!globalPaused;if(!globalPaused)simPaused=false;syncMotion()};
motionPreference.addEventListener('change',e=>{globalPaused=e.matches;simPaused=e.matches;syncMotion()});
const visibility=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.target.id==='top')heroVisible=e.isIntersecting;if(e.target.id==='lab')labVisible=e.isIntersecting}),{threshold:0});visibility.observe($('top'));visibility.observe($('lab'));
let lastFrame=0;
function frame(now){const dt=Math.min((now-lastFrame)/1000,.05);lastFrame=now;if(!document.hidden&&!globalPaused){if(heroVisible)drawHero(dt);if(labVisible&&!simPaused)simulate(dt)}requestAnimationFrame(frame)}
window.addEventListener('resize',resizeHero);resizeHero();updateControls();clearSimulation();syncMotion();requestAnimationFrame(frame);
// Scroll position, chapter indicators and gently revealed editorial transitions.
const navLinks=[...document.querySelectorAll('.masthead nav a')],sections=navLinks.map(a=>document.querySelector(a.getAttribute('href')));
let scrollQueued=false;
function updateScroll(){const total=document.documentElement.scrollHeight-innerHeight;$('readingProgress').style.width=(total>0?scrollY/total*100:0)+'%';let current=null;sections.forEach(s=>{if(s.getBoundingClientRect().top<=innerHeight*.4)current=s.id});navLinks.forEach(a=>{const on=a.hash==='#'+current;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});if(heroVisible&&!globalPaused&&!motionPreference.matches)document.querySelector('.hero-image').style.transform=`translateY(${Math.min(scrollY*.18,65)}px)`;scrollQueued=false}
window.addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateScroll)}},{passive:true});updateScroll();
const reveals=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');e.target.classList.remove('ready');reveals.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll('.heading-row,.editorial,.pathways,.photo-story,.finding-grid').forEach(el=>{el.classList.add('reveal');if(!motionPreference.matches){el.classList.add('ready');reveals.observe(el)}});
