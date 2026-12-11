'use strict';
const data=window.LIFESIM_DATA;
const names={childcare:'育儿',dining:'饮食营养',education:'学习教育',elderlycare:'老年照护',entertainment:'休闲娱乐',mental_health:'心理健康',sport_health:'运动健康',travel:'旅行'};
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let current,index=0,map=null,mapLayer=null,mapSequence=null,mapMarkers=[];
const themes=[...new Set(data.map(s=>s.theme))];
$('theme').innerHTML='<option value="all">全部领域</option>'+themes.map(t=>`<option value="${esc(t)}">${esc(names[t]||t)}</option>`).join('');
function renderFallbackRoute(){
 const events=current.events;
 const cos=Math.cos((events.reduce((n,e)=>n+(Number(e.geo?.latitude)||0),0)/events.length)*Math.PI/180);
 const points=events.map((e,i)=>{const g=e.geo;const valid=g&&g.latitude!=null&&g.longitude!=null&&Number.isFinite(Number(g.latitude))&&Number.isFinite(Number(g.longitude));return {i,x:valid?Number(g.longitude)*cos:null,y:valid?-Number(g.latitude):null};});
 const valid=points.filter(p=>p.x!==null);const xs=valid.map(p=>p.x),ys=valid.map(p=>p.y);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);const scale=valid.length?Math.min(680/(maxX-minX||0.001),200/(maxY-minY||0.001)):1;
 const placed=points.map(p=>({...p,px:p.x===null?60+p.i*65:400+(p.x-(minX+maxX)/2)*scale,py:p.y===null?300:200+(p.y-(minY+maxY)/2)*scale}));
 const used=[];
 for(const p of placed){let tries=0;while(used.some(q=>Math.hypot(q.px-p.px,q.py-p.py)<32)&&tries<30){p.px+=12;p.py+=tries%2?12:-12;tries++;}used.push(p);}
 $('map').innerHTML=`<svg viewBox="0 0 800 360" role="img" aria-label="离线轨迹示意图，按节点顺序连接"><defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#dce4ef"/></pattern></defs><rect width="800" height="360" fill="#f1f5fa"/><rect width="800" height="360" fill="url(#grid)"/><text x="755" y="90" fill="#738199" font-size="12">北 ↑</text><polyline points="${placed.map(p=>p.px+','+p.py).join(' ')}" fill="none" stroke="#8b6cf0" stroke-width="3" stroke-dasharray="6 6"/>${placed.map(p=>`<g class="route-node ${p.i===index?'chosen':''}" data-route="${p.i}" role="button" tabindex="0" aria-label="事件 ${p.i+1}：${esc(events[p.i].location)}" aria-pressed="${p.i===index}" transform="translate(${p.px},${p.py})"><title>${p.i+1} · ${esc(events[p.i].location)}</title><circle r="15"/><text text-anchor="middle" dy="5">${p.i+1}</text></g>`).join('')}</svg>`;
 $('map-status').textContent='离线示意图 · 连线表示事件先后，不代表道路或实际行程；相邻重合点已错开。';
}

try {
 if (window.L) {
  map=L.map('map',{zoomControl:false}).setView([35.68,139.75],11);
  L.control.zoom({position:'bottomright'}).addTo(map);
  mapLayer=L.layerGroup().addTo(map);
  const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
   maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  tiles.on('tileerror',()=>{$('map-status').hidden=false;$('map-status').textContent='街道底图加载失败，请检查网络后刷新；事件节点和详情仍可浏览。';});
  tiles.on('load',()=>{$('map-status').hidden=true;});
 }
} catch(error) { map=null; }
function renderRoute(){
 if(!map){renderFallbackRoute();$('map-status').textContent='在线地图组件未加载，暂显示轨迹示意图。请联网后刷新以显示真实街道。';return;}
 if(mapSequence!==current.id){
  mapLayer.clearLayers();mapMarkers=[];let segment=[];const coords=[];
  current.events.forEach((e,i)=>{
   const g=e.geo;
   const valid=g&&g.latitude!=null&&g.longitude!=null&&Number.isFinite(Number(g.latitude))&&Number.isFinite(Number(g.longitude))&&Math.abs(Number(g.latitude))<=90&&Math.abs(Number(g.longitude))<=180;
   if(!valid){if(segment.length>1)L.polyline(segment,{color:'#16b58d',weight:3,dashArray:'7 9'}).addTo(mapLayer);segment=[];return;}
   const pt=[Number(g.latitude),Number(g.longitude)];coords.push(pt);segment.push(pt);
   const marker=L.marker(pt,{icon:L.divIcon({className:'marker',html:String(i+1),iconSize:[34,34],iconAnchor:[17,17]}),title:`事件 ${i+1}：${e.location}`,keyboard:true}).addTo(mapLayer);
   marker.bindTooltip(`${i+1} · ${esc(e.location)}`);marker.on('click',()=>selectEvent(i));mapMarkers[i]=marker;
  });
  if(segment.length>1)L.polyline(segment,{color:'#16b58d',weight:3,dashArray:'7 9'}).addTo(mapLayer);
  if(coords.length)map.fitBounds(L.latLngBounds(coords),{padding:[45,65],maxZoom:14});
  else{$('map-status').hidden=false;$('map-status').textContent='这条轨迹没有有效经纬度，请查看左侧事件。';}
  mapSequence=current.id;
 }
 mapMarkers.forEach((marker,i)=>{if(!marker)return;marker.setIcon(L.divIcon({className:'marker '+(i===index?'selected':''),html:String(i+1),iconSize:[34,34],iconAnchor:[17,17]}));marker.setZIndexOffset(i===index?1000:0);});
 if(mapMarkers[index])map.panTo(mapMarkers[index].getLatLng());
}

function refreshUsers(preferred){const rows=data.filter(s=>$('theme').value==='all'||s.theme===$('theme').value);$('user').innerHTML=rows.map(s=>`<option value="${esc(s.id)}">用户 ${esc(s.user_id)} · ${esc(names[s.theme]||s.theme)}</option>`).join('');if(rows.some(s=>s.id===preferred))$('user').value=preferred;selectUser();}
function selectUser(){current=data.find(s=>s.id===$('user').value);if(!current)return;index=0;const p=current.profile;const fields={gender:'性别',age:'年龄',employment:'就业',marital:'婚姻',income:'收入',area:'居住区域'};$('profile').innerHTML=Object.entries(fields).map(([k,v])=>`<div class="kv"><span>${v}</span><div>${esc(p[k])}</div></div>`).join('')+`<div class="tags">${(p.personality||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div><details><summary>查看长期偏好</summary>${(p.preferences||[]).map(t=>`<p class="pref">${esc(t)}</p>`).join('')}</details>`;$('count').textContent=current.events.length+' 个';$('badge').textContent=names[current.theme]||current.theme;
selectEvent(0);}
function selectEvent(i){index=i;const e=current.events[i];$('events').innerHTML=current.events.map((ev,j)=>`<button type="button" class="eventbtn ${j===i?'active':''}" data-index="${j}" aria-pressed="${j===i}"><b>${j+1}</b><span>${esc(ev.location)}<small>${esc((ev.time||'').slice(0,16))}${ev.record?' · 有对话':''}</small></span></button>`).join('');renderRoute();
const record=e.record;
$('detail').innerHTML=`<div class="titleline"><div class="number">${i+1}</div><div><h2>${esc(e.location)}</h2><div class="meta">${esc(e.time)} · ${esc(names[current.theme])}</div></div></div><p class="meta">${esc(e.weather)}</p><p class="sectionlabel">发生了什么</p><div class="content">${esc(e.event)}</div><p class="sectionlabel">当前主要意图</p><div class="content intent">${esc(e.intent)}</div><details><summary>原始细分意图 · ${e.sub_intents.length} 项</summary><p class="meta">按源数据保留，可能与改写后的事件不一致。</p>${e.sub_intents.map(s=>`<p><span class="tag">${s.type==='explicit'?'显式':'隐式'}</span> ${esc(s.description)}</p>`).join('')}</details><h2>已有对话记录</h2>${record?`<p class="meta">本地 pilot 批量运行记录；用户由模型模拟，助手也由模型回答。不是在线聊天。</p><details><summary>查看这段对话实际使用的事件与意图</summary><p>${esc(record.event)}</p><p>${esc(record.intent)}</p></details>${record.turns.map(t=>`<div class="turn ${t.role==='assistant'?'assistant':''}"><span class="role">${t.role==='user'?'模拟用户':'助手'}</span>${esc(t.content)}</div>`).join('')}`:'<div class="empty">此节点暂无已保存的对话。你可以切换用户 154910448、37022754 或 20517696，查看已记录的对话。</div>'}`;
history.replaceState(null,'',`#${encodeURIComponent(current.id)}/${i+1}`);}
$('theme').addEventListener('change',()=>refreshUsers());$('user').addEventListener('change',selectUser);$('events').addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(b)selectEvent(Number(b.dataset.index));});
$('map').addEventListener('click',e=>{const n=e.target.closest('[data-route]');if(n)selectEvent(Number(n.dataset.route));});
$('map').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const n=e.target.closest('[data-route]');if(n){e.preventDefault();selectEvent(Number(n.dataset.route));}}});
const initial=decodeURIComponent(location.hash.slice(1)).split('/');refreshUsers(initial[0]);if(initial[1]&&Number(initial[1])>=1&&Number(initial[1])<=current.events.length)selectEvent(Number(initial[1])-1);
