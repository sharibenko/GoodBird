import { divisions } from "./ranking.mjs";
import endpoint from "./config.js";

const desk = document.body.dataset.view === "desk";
const local = ["localhost","127.0.0.1","[::1]"].includes(location.hostname) && !endpoint;
const key = "valentines-doubles-2027";
const main = document.querySelector("main");
const $ = id => document.getElementById(id);
const esc = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const samples = ["Birdie & Clyde","Chain Reaction","Love at First Flight","Ace of Hearts","Double Trouble","Perfect Pair","Discs & Kisses","The Sweet Spots","Fairway Flames","Basket Cases"];
const initial = {revision:0, teams:local ? samples.map((name,i)=>({id:String(i), name, score:[44,46,47,49,50,51,53,54,56,58][i]})) : []};
let state = initial, busy = false, editing = null;
const labels = ["Hearts of Glory","The Hearty Bunch"];
main.innerHTML = `
<header><div class="top"><span>GOODBIRD.STORE <i>&amp;</i> BIRDIE BOGEY BROS.</span>
<a href="${desk?"display/":"../"}" ${desk?'target="_blank" rel="noopener"':""}>${desk?"Leaderboard ↗":"Scoring desk →"}</a></div>
<div class="hero"><span class="script">Valentine’s Day</span><h1>Best Shot Doubles</h1>
<p>February 14, 2027 &nbsp; · &nbsp; Twin Creeks Disc Golf Course &nbsp; · &nbsp; Rogers, AR</p></div></header>
<div class="bar"><h2>${desk?"Scoring desk":"Leaderboard"}</h2><span id="status"></span></div>
<p id="error" role="alert"></p>
${desk?`<div class="desk"><section class="panel entry"><h3 id="form-title">Add a team</h3>
<form id="score"><label>Team name<input id="name" required maxlength="90" placeholder="Team or partners’ names"></label>
<label>Round total<input id="total" type="number" min="1" max="999" step="1" placeholder="Strokes"></label>
<p>Leave the score blank to register a team before play.</p><button class="primary" id="save">Add team</button>
<button type="button" id="cancel" hidden>Cancel edit</button></form></section>
<section class="panel roster"><div class="search"><h3>Teams</h3><input type="search" id="search" placeholder="Find a team" aria-label="Find a team"></div><div id="rows"></div></section></div>`:
`<div class="boards" id="rows"></div><footer><h3>Prizes for both divisions</h3><div>${["Melting Pot dinner for 2 · $150","Movie night for 2 · $80","Kyya Chocolates gift card · $50","Onyx Coffee gift card · $30"].map((p,i)=>`<p><b>${["1st","2nd","3rd","Last"][i]} place</b>${p}</p>`).join("")}</div></footer>`}
<dialog><form id="confirm"><h3 id="question"></h3><p id="detail"></p><label id="access">Event PIN<input id="pin" type="password" autocomplete="off"></label>
<div><button type="button" id="back" autofocus>Cancel</button><button class="primary" id="accept">Save</button></div></form></dialog>`;
let selectedDivision = 0;
const mobile = window.matchMedia("(max-width: 760px)");
function updateTabs(){
  labels.forEach((_, i) => {
    const tab = $("tab-"+i);
    const panel = $("division-"+i);
    tab.setAttribute("aria-selected", String(i === selectedDivision));
    tab.tabIndex = i === selectedDivision ? 0 : -1;
    panel.hidden = mobile.matches && i !== selectedDivision;
    panel.setAttribute("role", mobile.matches ? "tabpanel" : "region");
    panel.setAttribute("aria-labelledby", (mobile.matches ? "tab-" : "title-")+i);
    panel.tabIndex = mobile.matches ? 0 : -1;
  });
}
if(!desk){
  const tabs = document.createElement("div");
  tabs.className = "division-tabs";
  tabs.setAttribute("role","tablist");
  tabs.setAttribute("aria-label","Leaderboard divisions");
  tabs.innerHTML = labels.map((label,i) =>
    `<button id="tab-${i}" role="tab" aria-controls="division-${i}"><span aria-hidden="true">♥</span> ${label}</button>`
  ).join("");
  $("rows").before(tabs);
  Array.from(tabs.children).forEach((tab,i) => {
    tab.onclick = () => { selectedDivision = i; updateTabs(); };
    tab.onkeydown = e => {
      if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key)) return;
      e.preventDefault();
      selectedDivision = e.key === "Home" ? 0 : e.key === "End" ? 1 : 1-i;
      updateTabs();
      tabs.children[selectedDivision].focus();
    };
  });
  mobile.addEventListener("change",updateTabs);
}
function render(){
  const groups = divisions(state.teams);
  $("status").textContent = (local?"Local preview · ":endpoint?"":"Setup pending · ")+groups.flat().length+" of "+state.teams.length+" scored";
  if(desk){
    const query = $("search").value.trim().toLowerCase();
    $("rows").innerHTML = state.teams.filter(t=>t.name.toLowerCase().includes(query)).map(t=>`
      <div class="team"><strong>${esc(t.name)}</strong><b>${t.score??"Pending"}</b>
      <button data-edit="${esc(t.id)}">${t.score===null?"Score":"Edit"}</button>
      <button data-remove="${esc(t.id)}" aria-label="Remove ${esc(t.name)}" title="Remove team">×</button></div>`).join("") || "<p>No teams to show.</p>";
    $("save").disabled=busy || (!local && !endpoint);
  }else{
    $("rows").innerHTML = groups.map((g,i)=>`<section class="panel" id="division-${i}"><h3 id="title-${i}"><span>♥</span> ${labels[i]}</h3>
      <div class="line headings"><span>Rank</span><span>Team</span><span>Strokes</span></div>
      ${g.map(t=>`<div class="line"><b>${t.place}</b><strong>${esc(t.name)}</strong><b>${t.score}</b></div>`).join("") || "<p>Waiting for scores</p>"}</section>`).join("");
    updateTabs();
  }
}
function edit(team){
  editing = team ? {...team} : null;
  $("name").value=team?.name??"";
  $("total").value=team?.score??"";
  $("form-title").textContent=team?"Edit team":"Add a team";
  $("save").textContent=team?"Save changes":"Add team";
  $("cancel").hidden=!team;
  if(team) $("total").focus();
}
const dialog=document.querySelector("dialog");
function confirmChange(team,remove){
  return new Promise(resolve=>{
    $("question").textContent=remove?"Remove this team?":"Save scorecard";
    $("detail").textContent=team.name+" · "+(team.score??"Pending")+(remove?" — This permanently removes the team and score.":"");
    $("access").hidden=local;
    $("pin").required=!local;
    $("pin").value="";
    $("accept").textContent=remove?"Remove team":"Save";
    dialog.onclose=()=>resolve(dialog.returnValue==="yes"?$("pin").value:null);
    $("back").onclick=()=>dialog.close("no");
    $("confirm").onsubmit=e=>{e.preventDefault();dialog.close("yes")};
    dialog.returnValue="";
    dialog.showModal();
  });
}
function readLocal(){return JSON.parse(localStorage.getItem(key) || "null")??initial}
async function request(body){
  const res=await fetch(endpoint,body?{method:"POST",body:JSON.stringify({...body,event:key})}:{cache:"no-store"});
  const json=await res.json();
  if(!res.ok || json.event!==key || !json.ok) throw Error(json.error || "Check the Valentine’s event connection.");
  return json.state;
}
async function refresh(){
  if(busy || (!local&&!endpoint)) return;
  try{
    const next=local?readLocal():await request();
    if(!busy && next.revision>=state.revision && (next.revision!==state.revision || state===initial)){
      state=next;render();
    }
  }catch(e){$("error").textContent=e.message}
}
async function save(team,remove=false){
  if(busy || (!local&&!endpoint))return;
  const revision=state.revision;
  const current=state.teams.find(t=>t.id===team.id);
  if(!remove && editing && (!current || current.name!==editing.name || current.score!==editing.score)){
    $("error").textContent="This team changed. Cancel the edit and select it again.";return;
  }
  if(!remove && state.teams.some(t=>t.id!==team.id && t.name.toLowerCase()===team.name.toLowerCase())){
    $("error").textContent="That team is already registered. Edit its score instead.";return;
  }
  busy=true;$("error").textContent="";$("save").disabled=true;
  try{
    const pin=local&&!remove?"":await confirmChange(team,remove);
    if(pin===null)return;
    if(local){
      if(readLocal().revision!==revision)throw Error("Scores changed. Please try again.");
      const teams=state.teams.filter(t=>t.id!==team.id);
      if(!remove)teams.unshift(team);
      const next={revision:revision+1,teams};
      localStorage.setItem(key,JSON.stringify(next));state=next;
    }else state=await request({pin,revision,team,remove});
    if(!remove||editing?.id===team.id)edit(null);
  }catch(e){$("error").textContent=e.message}
  finally{busy=false;render();void refresh()}
}
if(desk){
  $("search").oninput=render;
  $("cancel").onclick=()=>edit(null);
  $("rows").onclick=e=>{
    if(busy || !(e.target instanceof HTMLButtonElement))return;
    const {remove,edit:id}=e.target.dataset;
    const team=state.teams.find(t=>t.id===(remove??id));
    if(team)remove!==undefined?save(team,true):edit(team);
  };
  $("score").onsubmit=e=>{
    e.preventDefault();
    const name=$("name").value.trim();
    if(name)void save({id:editing?.id??crypto.randomUUID(),name,score:$("total").value===""?null:Number($("total").value)});
  };
}
if(!local&&!endpoint)$("error").textContent="The Valentine’s event is awaiting its separate scoring connection.";
render();void refresh();window.addEventListener("storage",refresh);setInterval(refresh,5000);
