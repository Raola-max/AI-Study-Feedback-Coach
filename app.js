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
let authMode='up';
function openSignUp(){ switchAuthMode('up'); document.getElementById('authModal').classList.add('open'); }
function openSignIn(){ switchAuthMode('in'); document.getElementById('authModal').classList.add('open'); }
function openAuth(){ openSignUp(); }
function switchAuthMode(m){ authMode=m; let up=document.getElementById('tabUp'); let inn=document.getElementById('tabIn'); if(up) up.className=m==='up'?'sel':''; if(inn) inn.className=m==='in'?'sel':''; let title=document.getElementById('authTitle'); if(title) title.textContent=m==='up'?'Create your free account':'Welcome back - Sign in'; let hint=document.getElementById('authHint'); if(hint) hint.textContent=m==='up'?'New here? Create a code like S01. It is saved on this device only.':'Returning? Enter the same code + password you used to sign up.'; let btn=document.getElementById('authBtn'); if(btn) btn.textContent=m==='up'?'Create account':'Sign in'; let sw=document.getElementById('authSwitchText'); if(sw) sw.innerHTML=m==='up'?'Already have an account? <a href="#" onclick="switchAuthMode(\'in\');return false">Sign in instead</a>':'New here? <a href="#" onclick="switchAuthMode(\'up\');return false">Create account instead</a>'; }
function closeModal(id){ document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click', e=>{ if(e.target===m) m.classList.remove('open'); }));
function showMsg(t, txt){ document.getElementById('msgTitle').textContent=t; document.getElementById('msgText').textContent=txt; document.getElementById('msgModal').classList.add('open'); }
function saveAuth(){
  let n=document.getElementById('aName').value.trim() || 'S01';
  let pass=document.getElementById('aPass').value.trim();
  let users={}; try{ users=JSON.parse(localStorage.getItem('asfc_users')||'{}'); }catch(e){ users={}; }
  if(authMode==='up'){
    if(users[n]){ showMsg('Account already exists', n+' already has an account on this device. Tap Sign in instead, with the same code + password.'); return; }
    if(!pass){ showMsg('Password needed','For sign up, pick any password, e.g. 1234. It is demo only, saved on this device.'); return; }
    users[n]={pass:pass, role:document.getElementById('aRole').value};
    localStorage.setItem('asfc_users', JSON.stringify(users));
    localStorage.setItem('asfc_user', JSON.stringify({name:n, role:document.getElementById('aRole').value}));
    document.getElementById('profileInfo').textContent=n+' - '+document.getElementById('aRole').value;
    closeModal('authModal'); showMsg('Account created '+n, 'Sign up done. Next time, use Sign in with the same code + password.');
  } else {
    let u=users[n];
    if(!u){ showMsg('No account found', 'No account for '+n+' on this device. Tap Create account instead.'); return; }
    if(u.pass!==pass){ showMsg('Wrong password', 'That password does not match the one you used at sign up on this device.'); return; }
    localStorage.setItem('asfc_user', JSON.stringify({name:n, role:u.role}));
    document.getElementById('profileInfo').textContent=n+' - '+u.role;
    closeModal('authModal'); showMsg('Welcome back '+n, 'Signed in. Your reports are still here.');
  }
}
function saveKey(){ showMsg('No key needed', 'You do not need a key. Real AI is already ON for everyone. The key is saved once by the owner in Netlify.'); }

/* No key in browser. Key lives in Netlify only. */
document.getElementById('fImage').addEventListener('change', e=>{
  let f=e.target.files[0]; if(!f) return; let r=new FileReader();
  r.onload=()=>{ let img=document.getElementById('imgPreview'); img.src=r.result; img.style.display='block'; };
  r.readAsDataURL(f);
});
function getReports(){ try{ return JSON.parse(localStorage.getItem('asfc_reports')||'[]'); }catch(e){ return []; } }
function saveReports(r){ localStorage.setItem('asfc_reports', JSON.stringify(r)); }
async function callRealAI(prompt, imageData){
  try{
    let res = await fetch('/.netlify/functions/feedback', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({prompt: prompt, imageData: imageData})});
    if(!res.ok){ console.log('AI function failed', res.status); return null; }
    let j = await res.json();
    return j.text || null;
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
  let text = ai || ('Demo - server key not set yet: Top fix - '+cause+'. Weakest topic for '+subj+' is the first topic you struggled with. Day 1-2: Weakest topic 45 min. Day 3-4: Second weak topic. Day 5: Misreading drill. Day 6: Mixed revision. Day 7: 5-question retest. Real AI will work once the key is added in Netlify. See README.');
  let rec={code, subject:subj, score, cause, answer:ans, plan:text, date:new Date().toISOString().slice(0,10), isReal};
  let all=getReports(); all.unshift(rec); saveReports(all); updateHome();
  box.innerHTML='<span class="badge">'+(isReal?'REAL AI - GEMINI':'SMART DEMO - SERVER KEY NOT SET YET')+'</span><h2 style="margin-top:10px">'+subj+' - Score '+score+'</h2><p style="white-space:pre-wrap">'+text.replace(/</g,'')+'</p><div class="btnrow"><button class="btn" onclick="go(\'reports\')">See my saved reports</button><button class="btn2" onclick="document.getElementById(\'resultBox\').style.display=\'none\'">Close</button></div>';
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