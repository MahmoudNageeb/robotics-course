/* ============ منطق المنصة (متعدد الوحدات) ============ */
const PKEY="robotics_progress_v1";
let prog=JSON.parse(localStorage.getItem(PKEY)||"{}");
function saveProg(){localStorage.setItem(PKEY,JSON.stringify(prog))}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2000)}

/* UNITS = مصفوفة الوحدات الجاهزة (محقونة). كل عنصر فيه lessons + unitExam.
   readyCount = عدد الوحدات الجاهزة فعلاً في المرحلة 1. */
const readyUnits = UNITS.length;            // عدد وحدات التأسيس الجاهزة
let curU = 0;                               // الوحدة الحالية (index في UNITS)
let curL = 0;                               // الدرس الحالي
const U = () => UNITS[curU];                // الوحدة الحالية
// مفتاح تقدّم لكل (وحدة, درس) — متوافق قديمًا: الوحدة 0 تستخدم الصيغة القديمة
const lid = (u,i) => (u===0 ? `0-0-l-${i}` : `u${u}-l-${i}`);
function lessonDone(u,i){return !!prog[lid(u,i)]}
function unitProgress(u){
  if(u>=UNITS.length) return {done:0,total:0,pct:0};
  const total=UNITS[u].lessons.length;
  const done=UNITS[u].lessons.filter((_,i)=>lessonDone(u,i)).length;
  return {done,total,pct:Math.round(done/total*100)};
}

/* ============ تنقّل هرمي: المراحل ← الوحدات ← الدروس ============ */
let navPhase=0;

function buildHome(){ goPhases(); }

/* المستوى 1: المراحل */
function goPhases(){
  show('homeView');
  const wrap=document.getElementById('phasesWrap');
  // إجمالي تقدّم المرحلة 1 عبر كل الوحدات الجاهزة
  let allDone=0,allTotal=0;
  for(let u=0;u<readyUnits;u++){const pr=unitProgress(u);allDone+=pr.done;allTotal+=pr.total;}
  const p1pct=allTotal?Math.round(allDone/allTotal*100):0;
  wrap.innerHTML=`
    <div class="nav-hint">📍 اختر المرحلة اللي عايز تبدأ منها</div>
    <div class="lvl-grid">
      <div class="lvl-card phase-card p1" data-phase="0">
        <div class="lvl-badge">المرحلة 1</div>
        <div class="lvl-emoji">🏗️</div>
        <div class="lvl-title">التأسيس العميق</div>
        <div class="lvl-desc">8 وحدات — إلكترونيات، طاقة، برمجة، حساسات، محركات، ميكانيكا، تحكم، ESP32</div>
        <div class="lvl-bar"><i style="width:${p1pct}%"></i></div>
        <div class="lvl-foot"><span>8 وحدات · ${readyUnits} متاحة</span><span class="lvl-go">ادخل ←</span></div>
      </div>
      <div class="lvl-card phase-card p2" data-phase="1">
        <div class="lvl-badge p2b">المرحلة 2</div>
        <div class="lvl-emoji">🚀</div>
        <div class="lvl-title">المشاريع الكبرى</div>
        <div class="lvl-desc">9 مشاريع متدرّجة — تطبّق كل اللي اتعلمته في روبوتات حقيقية</div>
        <div class="lvl-bar"><i style="width:0%"></i></div>
        <div class="lvl-foot"><span>9 مشاريع · 🔒 بعد التأسيس</span><span class="lvl-go">ادخل ←</span></div>
      </div>
    </div>`;
  wrap.querySelectorAll('[data-phase]').forEach(c=>c.onclick=()=>openPhase(+c.dataset.phase));
  document.getElementById('navTitle').textContent='كل المراحل';
  document.getElementById('homeBack').style.display='none';
  updateDash();
}

/* المستوى 2: وحدات المرحلة */
function openPhase(p){
  navPhase=p;
  show('homeView');
  const wrap=document.getElementById('phasesWrap');
  const list = p===0 ? META.p1 : META.p2;
  let h=`<div class="nav-hint">📍 المرحلة ${p+1} ‹ اختر ${p===0?'الوحدة':'المشروع'}</div><div class="ugrid">`;
  list.forEach((u,i)=>{
    const ready = p===0 && i<readyUnits;       // الوحدة جاهزة لو ضمن المحمّلة
    const pr = ready ? unitProgress(i) : {pct:0};
    const isDone=ready&&pr.pct===100;
    const cnt = p===0 ? u[3]+' دروس' : u[2];
    h+=`<div class="ucard ${ready?'':'locked'} ${isDone?'done':''}" ${ready?`data-unit="${i}"`:''}>
      <div class="uc-tag ${ready?'ready':'soon'}">${ready?'✓ متاح':'قريبًا'}</div>
      <div class="uc-top"><div class="uc-emoji">${u[0]}</div>
        <div><div class="uc-n">${p===0?'الوحدة '+(i+1):'مشروع '+(i+1)}</div><div class="uc-t">${u[1]}</div></div></div>
      <div class="uc-o">${u[2]}</div>
      ${p===0?`<div class="uc-bar"><i style="width:${pr.pct}%"></i></div>`:''}
      <div class="uc-foot"><span>${cnt}</span><span>${ready?pr.pct+'%':'🔒'}</span></div>
    </div>`;
  });
  h+=`</div>`;
  wrap.innerHTML=h;
  wrap.querySelectorAll('[data-unit]').forEach(c=>c.onclick=()=>openUnit(+c.dataset.unit));
  document.getElementById('navTitle').textContent=`المرحلة ${p+1}: ${p===0?'التأسيس العميق':'المشاريع الكبرى'}`;
  const hb=document.getElementById('homeBack');hb.style.display='inline-flex';hb.onclick=goPhases;
  window.scrollTo(0,0);
}

/* المستوى 3: دروس الوحدة */
function openUnit(u){
  curU=u;
  show('homeView');
  const unit=UNITS[u];
  const wrap=document.getElementById('phasesWrap');
  let h=`<div class="nav-hint">📍 المرحلة 1 ‹ الوحدة ${u+1} ‹ اختر الدرس</div><div class="llist">`;
  unit.lessons.forEach((l,i)=>{
    const done=lessonDone(u,i);
    h+=`<div class="lrow ${done?'done':''}" data-lesson="${i}">
      <div class="lrow-n">${done?'✓':l.id}</div>
      <div class="lrow-info"><div class="lrow-t">${l.title}</div>
        <div class="lrow-meta">📖 شرح · 🧪 تطبيق · 📝 اختبار · 🧠 خريطة · 📌 ملخص</div></div>
      <div class="lrow-go">←</div>
    </div>`;
  });
  h+=`</div>`;
  h+=`<div class="exam-row" id="examCard"><div class="lrow-n" style="background:var(--acc2)">🏆</div>
    <div class="lrow-info"><div class="lrow-t">اختبار نهاية الوحدة</div>
      <div class="lrow-meta">${unit.unitExam.length} أسئلة على كل الدروس</div></div><div class="lrow-go">←</div></div>`;
  wrap.innerHTML=h;
  wrap.querySelectorAll('[data-lesson]').forEach(c=>c.onclick=()=>openLesson(+c.dataset.lesson));
  const ec=document.getElementById('examCard');if(ec)ec.onclick=openExam;
  document.getElementById('navTitle').textContent=`الوحدة ${u+1}: ${unit.title}`;
  const hb=document.getElementById('homeBack');hb.style.display='inline-flex';hb.onclick=()=>openPhase(0);
  window.scrollTo(0,0);
}

function updateDash(){
  let allDone=0,allTotal=0;
  for(let u=0;u<readyUnits;u++){const pr=unitProgress(u);allDone+=pr.done;allTotal+=pr.total;}
  const pct=allTotal?Math.round(allDone/allTotal*100):0;
  document.getElementById('ringPct').textContent=pct+"%";
  document.getElementById('ringFill').style.strokeDashoffset=251-(251*pct/100);
  document.getElementById('dDone').textContent=allDone+" درس مكتمل من "+allTotal;
  document.getElementById('dLessons').textContent=allDone;
  document.getElementById('dReady').innerHTML=readyUnits+'<span style="font-size:14px;color:var(--mut)">/8</span>';
  const s=document.getElementById('dStreak');
  s.textContent=pct===0?'🔥 يلا نبدأ!':pct<50?'🔥 ماشي حلو!':pct<100?'🔥 قربت تخلّص!':'🎉 خلّصت المتاح!';
}

/* ---- فتح درس ---- */
function openLesson(i){
  curL=i;const unit=U();const l=unit.lessons[i];
  show('lessonView');
  document.getElementById('lvTitle').innerHTML=`<span class="bc">الوحدة ${curU+1} · ${esc(unit.title)}</span><br>${l.id} ${l.title}`;
  let dots='';for(let s=0;s<unit.lessons.length;s++)dots+=`<span class="step-dot ${s===i?'cur':''} ${lessonDone(curU,s)?'ok':''}" data-go="${s}" title="الدرس ${s+1}"></span>`;
  document.getElementById('stepRow').innerHTML=`<span class="step-lbl">الدرس ${i+1} من ${unit.lessons.length}</span><div class="step-dots">${dots}</div>`;
  document.querySelectorAll('.step-dot').forEach(d=>d.onclick=()=>openLesson(+d.dataset.go));
  renderExplain(l);renderPractice(l);renderQuiz(l);renderMindmap(l);renderSummary(l);
  switchTab('explain');
  document.getElementById('prevL').style.visibility=i>0?'visible':'hidden';
  document.getElementById('nextL').textContent=i<unit.lessons.length-1?'التالي →':'تم ✓ رجوع';
  window.scrollTo(0,0);
}
function show(id){['homeView','lessonView','examView'].forEach(v=>document.getElementById(v).style.display=v===id?'block':'none');}
function switchTab(name){
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.pane===name));
  document.querySelectorAll('.pane').forEach(p=>p.classList.remove('active'));
  document.getElementById('pane-'+name).classList.add('active');
}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>switchTab(t.dataset.pane));

/* ---- الشرح (أقسام مرقّمة) ---- */
function renderExplain(l){
  const blocks=[];let cur=null;
  const flush=()=>{if(cur)blocks.push(cur);cur=null;};
  l.explain.forEach(b=>{
    if(b.t==="h"){flush();cur={head:b.x,body:""};}
    else{
      if(!cur)cur={head:null,body:""};
      let x=cur.body;
      if(b.t==="p")x+=`<p>${esc(b.x)}</p>`;
      else if(b.t==="ul")x+=`<ul>${b.x.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>`;
      else if(b.t==="formula")x+=`<div class="formula">${esc(b.x)}</div>`;
      else if(b.t==="code")x+=`<pre>${esc(b.x)}</pre>`;
      else if(b.t==="note")x+=`<div class="note">📌 ${esc(b.x)}</div>`;
      else if(b.t==="warn")x+=`<div class="warn">⚠️ ${esc(b.x)}</div>`;
      else if(b.t==="table")x+=`<table><tr>${b.head.map(c=>`<th>${esc(c)}</th>`).join("")}</tr>`+b.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")+`</table>`;
      cur.body=x;
    }
  });
  flush();
  let h='';
  blocks.forEach((blk,i)=>{
    h+=`<section class="exp-sec">`;
    if(blk.head)h+=`<div class="exp-sec-head"><span class="exp-sec-n">${i+1}</span><h4>${esc(blk.head)}</h4></div>`;
    h+=`<div class="exp-sec-body">${blk.body}</div></section>`;
  });
  document.getElementById('pane-explain').innerHTML=`<div class="exp">${h}</div>`;
}

/* ---- التطبيق العملي (محاكي) ---- */
function renderPractice(l){
  const pane=document.getElementById('pane-practice');
  if(typeof SIMS!=='undefined' && SIMS[l.id]){
    pane.innerHTML=`<p style="color:var(--mut);font-size:13px;margin-bottom:10px">🧪 جرّب بنفسك — العب بالأدوات وشوف النتيجة بتتغيّر حيّ:</p>`+SIMS[l.id]();
    if(SIM_INIT[l.id])SIM_INIT[l.id]();
  } else pane.innerHTML=`<div class="sim"><p style="color:var(--mut);text-align:center">🧪 التطبيق العملي التفاعلي لهذا الدرس قيد الإضافة — راجع الشرح والاختبار.</p></div>`;
}

/* ---- الاختبار ---- */
let answered={};
function renderQuiz(l){
  const pane=document.getElementById('pane-quiz');
  let h='<p style="color:var(--mut);font-size:13px;margin-bottom:6px">جاوب كل الأسئلة وشوف درجتك.</p>';
  l.quiz.forEach((q,qi)=>{
    h+=`<div class="q" data-q="quiz-${qi}"><div class="qt"><span class="qn">${qi+1}.</span>${esc(q.q)}</div>`;
    q.opts.forEach((o,oi)=>h+=`<button class="opt" data-qi="${qi}" data-oi="${oi}">${esc(o)}</button>`);
    h+=`<div class="fb"></div></div>`;
  });
  h+=`<div class="scorebox" id="score-quiz"><div class="big"></div><div class="msg"></div></div>`;
  pane.innerHTML=h;
  pane.querySelectorAll('.opt').forEach(b=>b.onclick=()=>ansQuiz(l,+b.dataset.qi,+b.dataset.oi,b));
}
function ansQuiz(l,qi,oi,btn){
  const key='quiz'+qi+'-'+curU+'-'+curL;if(answered[key])return;answered[key]=true;
  const q=l.quiz[qi];const box=btn.closest('.q');
  box.querySelectorAll('.opt').forEach((b,idx)=>{b.classList.add('disabled');if(idx===q.a)b.classList.add('correct');if(idx===oi&&oi!==q.a)b.classList.add('wrong');});
  const fb=box.querySelector('.fb');const ok=oi===q.a;
  fb.className="fb show "+(ok?"ok":"no");fb.textContent=(ok?"✅ صح! ":"❌ غلط. ")+q.fb;
  let ans=0,cor=0;
  l.quiz.forEach((qq,i)=>{if(answered['quiz'+i+'-'+curU+'-'+curL]){ans++;const bx=document.querySelector(`[data-q="quiz-${i}"]`);if(!bx.querySelector('.opt.wrong'))cor++;}});
  if(ans===l.quiz.length){const sb=document.getElementById('score-quiz');const p=Math.round(cor/l.quiz.length*100);
    sb.className="scorebox show "+(p>=70?"pass":"fail");sb.querySelector('.big').textContent=cor+"/"+l.quiz.length;
    sb.querySelector('.msg').textContent=p>=70?"ممتاز! فهمت الدرس 🎉":"راجع الشرح وحاول تاني 💪";}
}

/* ---- خريطة ذهنية ---- */
function renderMindmap(l){
  const m=l.mindmap;
  let h=`<div class="mm"><div class="mm-center">${esc(m.c)}</div><div class="mm-line"></div><div class="mm-branches">`;
  m.b.forEach(br=>h+=`<div class="mm-branch"><h5>${esc(br.t)}</h5><ul>${br.s.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></div>`);
  h+=`</div></div>`;
  document.getElementById('pane-mindmap').innerHTML=h;
}
/* ---- ملخص ---- */
function renderSummary(l){
  document.getElementById('pane-summary').innerHTML=
    `<ul class="sum">${l.summary.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>
     <button class="btn primary complete-btn" id="markDone">${lessonDone(curU,curL)?'✓ الدرس مكتمل (اضغط للتراجع)':'✅ علّم الدرس كمكتمل'}</button>`;
  document.getElementById('markDone').onclick=()=>{
    const k=lid(curU,curL);prog[k]=!prog[k];if(!prog[k])delete prog[k];
    saveProg();renderSummary(U().lessons[curL]);toast(lessonDone(curU,curL)?'تم! الدرس اتعلّم ✓':'رجعناه مش مكتمل');};
}
/* ---- تنقل ---- */
document.getElementById('backBtn').onclick=()=>openUnit(curU);
document.getElementById('prevL').onclick=()=>openLesson(curL-1);
document.getElementById('nextL').onclick=()=>{if(curL<U().lessons.length-1)openLesson(curL+1);else openUnit(curU);};
function goHome(){goPhases();window.scrollTo(0,0);}

/* ---- اختبار الوحدة ---- */
document.getElementById('examBack').onclick=()=>openUnit(curU);
function openExam(){
  show('examView');window.scrollTo(0,0);answered={};
  const unit=U();
  document.querySelector('#examView h2').textContent=`🏆 اختبار الوحدة ${curU+1}`;
  let h='<p style="color:var(--mut);font-size:13px;margin-bottom:8px">جاوب كل الأسئلة وشوف نتيجتك.</p>';
  unit.unitExam.forEach((q,qi)=>{
    h+=`<div class="q" data-q="exam-${qi}"><div class="qt"><span class="qn">${qi+1}.</span>${esc(q.q)}</div>`;
    q.opts.forEach((o,oi)=>h+=`<button class="opt" data-qi="${qi}" data-oi="${oi}">${esc(o)}</button>`);
    h+=`<div class="fb"></div></div>`;
  });
  h+=`<div class="scorebox" id="score-exam"><div class="big"></div><div class="msg"></div></div>`;
  document.getElementById('examBody').innerHTML=h;
  document.querySelectorAll('#examBody .opt').forEach(b=>b.onclick=()=>ansExam(+b.dataset.qi,+b.dataset.oi,b));
}
function ansExam(qi,oi,btn){
  const key='exam'+qi+'-'+curU;if(answered[key])return;answered[key]=true;
  const unit=U();const q=unit.unitExam[qi];const box=btn.closest('.q');
  box.querySelectorAll('.opt').forEach((b,idx)=>{b.classList.add('disabled');if(idx===q.a)b.classList.add('correct');if(idx===oi&&oi!==q.a)b.classList.add('wrong');});
  const fb=box.querySelector('.fb');const ok=oi===q.a;
  fb.className="fb show "+(ok?"ok":"no");fb.textContent=(ok?"✅ صح! ":"❌ غلط. ")+q.fb;
  let ans=0,cor=0;
  unit.unitExam.forEach((qq,i)=>{if(answered['exam'+i+'-'+curU]){ans++;const bx=document.querySelector(`[data-q="exam-${i}"]`);if(!bx.querySelector('.opt.wrong'))cor++;}});
  if(ans===unit.unitExam.length){const sb=document.getElementById('score-exam');const p=Math.round(cor/unit.unitExam.length*100);
    sb.className="scorebox show "+(p>=70?"pass":"fail");sb.querySelector('.big').textContent=cor+"/"+unit.unitExam.length+" ("+p+"%)";
    sb.querySelector('.msg').textContent=p>=70?"مبروك! نجحت 🎉":"محتاج مراجعة، حاول تاني 💪";}
}

buildHome();
