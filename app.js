const COURSES = {
  "Computer Engineering": [
    "CPE 201 - Digital Logic Design",
    "CPE 202 - Computer Architecture",
    "CPE 203 - Data Structures and Algorithms",
    "CPE 204 - Discrete Mathematics",
    "CPE 205 - Electrical Circuits",
    "CPE 301 - Operating Systems",
    "CPE 302 - Computer Networks",
    "CPE 303 - Database Systems",
    "CPE 304 - Microprocessors and Assembly",
    "CPE 305 - Signals and Systems",
    "CPE 306 - Software Engineering",
    "CPE 401 - Embedded Systems",
    "CPE 402 - Artificial Intelligence",
    "CPE 403 - Cybersecurity Fundamentals",
    "CPE 404 - Control Systems",
    "CPE 405 - Final Year Project"
  ],
  "Software Engineering": [
    "SEN 201 - Introduction to Software Engineering",
    "SEN 202 - Programming in Python / Java",
    "SEN 203 - Data Structures and Algorithms",
    "SEN 204 - Database Systems",
    "SEN 205 - Discrete Mathematics",
    "SEN 301 - Web Development",
    "SEN 302 - Mobile App Development",
    "SEN 303 - Software Requirements and Design",
    "SEN 304 - Software Testing and Quality",
    "SEN 305 - Operating Systems",
    "SEN 306 - Computer Networks",
    "SEN 401 - Machine Learning",
    "SEN 402 - Cloud Computing",
    "SEN 403 - DevOps and Deployment",
    "SEN 404 - Human Computer Interaction",
    "SEN 405 - Final Year Project"
  ],
  "Administration": [
    "ADM 201 - Principles of Management",
    "ADM 202 - Introduction to Business Administration",
    "ADM 203 - Organisational Behaviour",
    "ADM 204 - Business Communication",
    "ADM 205 - Principles of Economics",
    "ADM 301 - Human Resource Management",
    "ADM 302 - Financial Management",
    "ADM 303 - Marketing Management",
    "ADM 304 - Business Law",
    "ADM 305 - Entrepreneurship",
    "ADM 306 - Operations Management",
    "ADM 401 - Strategic Management",
    "ADM 402 - Public Administration",
    "ADM 403 - Project Management",
    "ADM 404 - Research Methods",
    "ADM 405 - Final Year Project"
  ],
  "General / Other": [
    "MTH 101 - Calculus",
    "MTH 102 - Linear Algebra",
    "ENG 101 - Use of English",
    "ENG 102 - Communication Skills",
    "PHY 101 - General Physics",
    "CHM 101 - General Chemistry",
    "BIO 101 - General Biology",
    "GST 101 - Use of Library",
    "GST 102 - Philosophy and Logic",
    "ECO 101 - Microeconomics",
    "ACC 101 - Financial Accounting"
  ]
};
let level = 'Secondary';
function setLevel(v){
  level = v;
  document.getElementById('segSec').className = v==='Secondary' ? 'sel' : '';
  document.getElementById('segUni').className = v==='University' ? 'sel' : '';
  document.getElementById('secFields').style.display = v==='Secondary' ? 'block' : 'none';
  document.getElementById('uniFields').style.display = v==='University' ? 'block' : 'none';
}
function updateCourses(){
  const dept = document.getElementById('fDept').value;
  const sel = document.getElementById('fCoursePick');
  const list = COURSES[dept] || [];
  sel.innerHTML = list.map(c => '<option>'+c+'</option>').join('') + '<option>Other - Type my course below</option>';
  const codeEl = document.getElementById('fCourseCode');
  const titleEl = document.getElementById('fCourseTitle');
  const first = list[0] || '';
  if(first && first.includes(' - ')){
    const parts = first.split(' - ');
    codeEl.value = parts[0]; titleEl.value = parts.slice(1).join(' - ');
  }
}
function onCoursePick(){
  const v = document.getElementById('fCoursePick').value;
  if(v.startsWith('Other')){ document.getElementById('fCourseCode').value=''; document.getElementById('fCourseTitle').value=''; return; }
  if(v.includes(' - ')){ const p=v.split(' - '); document.getElementById('fCourseCode').value=p[0]; document.getElementById('fCourseTitle').value=p.slice(1).join(' - '); }
}
function go(p){
  document.querySelectorAll('.page').forEach(e=>e.classList.remove('show'));
  document.getElementById('page-'+p).classList.add('show');
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active', b.dataset.page===p));
  window.scrollTo({top:0, behavior:'smooth'});
  if(p==='reports') renderReports();
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.page));
function toggleTheme(){
  let h=document.documentElement; let d=h.getAttribute('data-theme')==='dark';
  h.setAttribute('data-theme', d?'light':'dark'); localStorage.setItem('asfc_theme', d?'light':'dark');
  document.getElementById('themeBtn').textContent = d ? 'Dark mode' : 'Light mode';
}
let th = localStorage.getItem('asfc_theme') || 'light';
document.documentElement.setAttribute('data-theme', th);
let ii=0; let tm=setInterval(()=>{ ii+=12; let b=document.getElementById('loadBar'); if(b) b.style.width=ii+'%'; if(ii>=100){ clearInterval(tm); setTimeout(()=>document.getElementById('splash').style.display='none',200); } },90);
function openAuth(){ document.getElementById('authModal').classList.add('open'); }
function closeModal(id){ document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click', e=>{ if(e.target===m) m.classList.remove('open'); }));
function showMsg(t, txt){ document.getElementById('msgTitle').textContent=t; document.getElementById('msgText').textContent=txt; document.getElementById('msgModal').classList.add('open'); }
function saveAuth(){
  let n=document.getElementById('aName').value.trim() || 'S01';
  localStorage.setItem('asfc_user', JSON.stringify({name:n, role:document.getElementById('aRole').value}));
  document.getElementById('profileInfo').textContent = n+' - '+document.getElementById('aRole').value;
  closeModal('authModal'); showMsg('Welcome '+n, 'You are signed in on this device. Now create your first real AI report.');
}
function saveKey(){
  let k=document.getElementById('gemKey').value.trim();
  if(!k){ showMsg('Key missing','Paste your Gemini key from AI Studio.'); return; }
  localStorage.setItem('gem_key', k);
  document.getElementById('keyStatus').textContent='Key saved in this browser. Real AI is ON.';
  showMsg('Real AI is ON','Your app will now call Gemini for real reasons, not generic tips.');
}
document.getElementById('gemKey').value = localStorage.getItem('gem_key') || '';
if(localStorage.getItem('gem_key')) document.getElementById('keyStatus').textContent='Key saved. Real AI is ON.';
document.getElementById('fImage').addEventListener('change', e=>{
  let f=e.target.files[0]; if(!f) return; let r=new FileReader();
  r.onload=()=>{ let img=document.getElementById('imgPreview'); img.src=r.result; img.style.display='block'; };
  r.readAsDataURL(f);
});
function getReports(){ try{ return JSON.parse(localStorage.getItem('asfc_reports')||'[]'); }catch(e){ return []; } }
function saveReports(r){ localStorage.setItem('asfc_reports', JSON.stringify(r)); }
async function callRealAI(prompt, imageData){
  let key=localStorage.getItem('gem_key'); if(!key) return null;
  try{
    let parts=[{text:prompt}];
    if(imageData) parts.push({inline_data:{mime_type:'image/jpeg', data:imageData.split(',')[1]}});
    let res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key='+key, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({contents:[{parts:parts}]})});
    let j=await res.json(); return j.candidates?.[0]?.content?.parts?.[0]?.text || null;
  }catch(e){ return null; }
}
async function makeReport(){
  let code=document.getElementById('fCode').value.trim() || 'S01';
  let score=parseInt(document.getElementById('fScore').value);
  if(isNaN(score)){ showMsg('Score missing','Enter your last score, e.g. 38.'); return; }
  if(!document.getElementById('fConsent').checked){ showMsg('Consent needed','Please tick consent. Use code, not real name.'); return; }
  let subj = level==='University' ? (document.getElementById('fDept').value + ' | ' + document.getElementById('fCourseCode').value.trim() + ' - ' + document.getElementById('fCourseTitle').value.trim()) : document.getElementById('fSubject').value;
  let ans=document.getElementById('fAnswer').value.trim();
  let cause=document.getElementById('fCause').value;
  let img=document.getElementById('imgPreview').src;
  let imgData = img && img.startsWith('data:') ? img : null;
  let box=document.getElementById('resultBox'); box.style.display='block';
  box.innerHTML='<p>Real AI is reading your answer... Please wait 5-10 seconds.</p>'; box.scrollIntoView({behavior:'smooth'});
  let prompt='You are a kind Nigerian study coach. Student level: '+level+'. Course: '+subj+'. Score: '+score+'/100. Self-reported cause: '+cause+'. Student answer: '+ans+'. Give: 1) Real reason they lost marks, specific to this answer, not generic. 2) Top 3 fixes. 3) Weakest concept. 4) 7-day plan. Keep it short, plain language, supportive. Do not predict official results.';
  let ai=await callRealAI(prompt, imgData); let isReal=!!ai;
  let text = ai || ('Demo (no key): Top fix - '+cause+'. Weakest topic for '+subj+' is the first topic you struggled with. Day 1-2: Weakest topic 45 min. Day 3-4: Second weak topic. Day 5: Misreading drill. Day 6: Mixed revision. Day 7: 5-question retest. Add your Gemini key in Settings for real AI.');
  let rec={code, subject:subj, score, cause, answer:ans, plan:text, date:new Date().toISOString().slice(0,10), isReal};
  let all=getReports(); all.unshift(rec); saveReports(all); updateHome();
  box.innerHTML='<span class="badge">'+(isReal?'REAL AI - GEMINI':'SMART DEMO - ADD KEY FOR REAL AI')+'</span><h2 style="margin-top:10px">'+subj+' - Score '+score+'</h2><p style="white-space:pre-wrap">'+text.replace(/</g,'')+'</p><div class="btnrow"><button class="btn" onclick="go(\'reports\')">See my saved reports</button><button class="btn2" onclick="document.getElementById(\'resultBox\').style.display=\'none\'">Close</button></div>';
}
function renderReports(){
  let all=getReports(); let el=document.getElementById('reportList');
  if(!all.length){ el.innerHTML='<div class="card">No reports yet.</div>'; return; }
  el.innerHTML=all.map((r,i)=>'<div class="card"><b>'+r.code+' - '+r.subject+' - Score '+r.score+'</b><p class="mut">'+r.date+' | '+(r.isReal?'Real AI':'Demo')+'</p><p style="white-space:pre-wrap">'+String(r.plan).slice(0,600)+'</p><button class="btn2" onclick="delReport('+i+')">Delete</button></div>').join('');
}
function delReport(i){ let a=getReports(); a.splice(i,1); saveReports(a); renderReports(); updateHome(); }
function clearReports(){ if(!confirm('Clear all?')) return; localStorage.removeItem('asfc_reports'); renderReports(); updateHome(); }
function exportCSV(){
  let a=getReports(); if(!a.length){ showMsg('No data','Create one report first.'); return; }
  let csv='code,subject,score,cause,date,realAI\n'+a.map(r=>[r.code,'"'+r.subject+'"',r.score,'"'+r.cause+'"',r.date,r.isReal].join(',')).join('\n');
  let link=document.createElement('a'); link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); link.download='feedback.csv'; link.click();
}
function updateHome(){ let a=getReports(); document.getElementById('kTotal').textContent=a.length; document.getElementById('kAvg').textContent=a.length?Math.round(a.reduce((s,r)=>s+r.score,0)/a.length):'-'; }
let u=localStorage.getItem('asfc_user');
if(u){ try{ let p=JSON.parse(u); document.getElementById('profileInfo').textContent=p.name+' - '+p.role; }catch(e){} }
updateCourses(); updateHome();