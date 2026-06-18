/* ============================================================
   محاكيات التدريب العملي التفاعلي — الوحدة 1
   كل دالة بتبني محاكاة حقيقية تشتغل بالماوس/اللمس داخل الموقع.
   بترجع HTML string + بتسجّل نفسها في SIMS[lessonId].
   بعد الرسم، نادِ SIM_INIT[lessonId]() لتفعيل التفاعل.
   ============================================================ */
const SIM_INIT = {};

/* ---------- 1.1 محاكي قانون أوم ---------- */
const sim_1_1 = () => {
  SIM_INIT["1.1"] = () => {
    const V = document.getElementById('ohmV'), R = document.getElementById('ohmR');
    const out = () => {
      const v = +V.value, r = +R.value, i = v / r;
      const mA = i * 1000;
      document.getElementById('ohmVval').textContent = v + ' V';
      document.getElementById('ohmRval').textContent = r + ' Ω';
      document.getElementById('ohmI').textContent = mA.toFixed(1) + ' mA';
      // سُمك تدفق المية حسب التيار
      const flow = document.getElementById('ohmFlow');
      const w = Math.min(100, Math.max(4, mA / 3));
      flow.style.height = w + '%';
      flow.style.background = mA > 100 ? 'var(--red)' : mA > 40 ? 'var(--amb)' : 'var(--grn)';
      const st = document.getElementById('ohmState');
      if (mA > 100) { st.textContent = '⚠️ تيار عالي جدًا — هيحرق المكونات!'; st.style.color = 'var(--red)'; }
      else if (mA < 5) { st.textContent = '🐌 تيار ضعيف جدًا'; st.style.color = 'var(--amb)'; }
      else { st.textContent = '✅ تيار آمن وسليم'; st.style.color = 'var(--grn)'; }
    };
    V.oninput = R.oninput = out; out();
  };
  return `<div class="sim">
    <div class="sim-title">🔬 مختبر قانون أوم — حرّك السلايدرز وشوف التيار بيتغيّر حيّ</div>
    <div class="sim-flow">
      <div class="pipe"><div class="pipe-fill" id="ohmFlow"></div></div>
      <div class="sim-read"><div class="big" id="ohmI">0 mA</div><small>التيار الناتج (I = V ÷ R)</small></div>
    </div>
    <div class="sim-ctrl">
      <label>الفولت (V): <b id="ohmVval">5 V</b></label>
      <input type="range" id="ohmV" min="1" max="12" value="5" step="0.5">
      <label>المقاومة (R): <b id="ohmRval">220 Ω</b></label>
      <input type="range" id="ohmR" min="50" max="2000" value="220" step="10">
    </div>
    <div class="sim-status" id="ohmState"></div>
  </div>`;
};

/* ---------- 1.2 محاكي القدرة والطاقة ---------- */
const sim_1_2 = () => {
  SIM_INIT["1.2"] = () => {
    const V = document.getElementById('pwV'), I = document.getElementById('pwI'), C = document.getElementById('pwC');
    const out = () => {
      const v = +V.value, i = +I.value, cap = +C.value;
      const p = v * i; const hrs = cap / (i * 1000);
      document.getElementById('pwVval').textContent = v + ' V';
      document.getElementById('pwIval').textContent = (i * 1000).toFixed(0) + ' mA';
      document.getElementById('pwCval').textContent = cap + ' mAh';
      document.getElementById('pwP').textContent = p.toFixed(2) + ' W';
      document.getElementById('pwH').textContent = hrs.toFixed(1) + ' ساعة';
      const bat = document.getElementById('pwBat');
      bat.style.width = Math.min(100, hrs * 5) + '%';
      bat.style.background = hrs < 2 ? 'var(--red)' : hrs < 6 ? 'var(--amb)' : 'var(--grn)';
    };
    V.oninput = I.oninput = C.oninput = out; out();
  };
  return `<div class="sim">
    <div class="sim-title">🔋 حاسبة القدرة وعمر البطارية — جرّب قيم مختلفة</div>
    <div class="sim-grid2">
      <div class="sim-read"><div class="big" id="pwP">0 W</div><small>القدرة (P = V × I)</small></div>
      <div class="sim-read"><div class="big" id="pwH">0 ساعة</div><small>عمر البطارية التقريبي</small></div>
    </div>
    <div class="batbar"><i id="pwBat"></i></div>
    <div class="sim-ctrl">
      <label>الفولت: <b id="pwVval">5 V</b></label><input type="range" id="pwV" min="1" max="12" value="5" step="0.5">
      <label>التيار المسحوب: <b id="pwIval">250 mA</b></label><input type="range" id="pwI" min="0.05" max="2" value="0.25" step="0.05">
      <label>سعة البطارية: <b id="pwCval">2000 mAh</b></label><input type="range" id="pwC" min="500" max="5000" value="2000" step="100">
    </div>
  </div>`;
};

/* ---------- 1.3 محاكي الأفوميتر ---------- */
const sim_1_3 = () => {
  SIM_INIT["1.3"] = () => {
    let mode = 'V';
    const modes = {
      V: { label: 'فولت (V⎓)', read: () => '5.02 V', tip: 'وصّل الأطراف بالتوازي على المكوّن' },
      R: { label: 'مقاومة (Ω)', read: () => '219.6 Ω', tip: 'لازم المكوّن مفصول عن الكهرباء' },
      C: { label: 'استمرارية 🔔', read: () => 'بيب! متّصل', tip: 'صفّارة = فيه توصيل بين النقطتين' },
      A: { label: 'تيار (A)', read: () => '0.0228 A', tip: 'لازم بالتوالي — اقطع الدائرة' }
    };
    const render = () => {
      document.getElementById('dmmRead').textContent = modes[mode].read();
      document.getElementById('dmmTip').textContent = '💡 ' + modes[mode].tip;
      document.querySelectorAll('.dmm-mode').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    };
    document.querySelectorAll('.dmm-mode').forEach(b => b.onclick = () => { mode = b.dataset.m; render(); });
    render();
  };
  return `<div class="sim">
    <div class="sim-title">🔧 أفوميتر افتراضي — لُفّ المؤشر على كل وضع وشوف بيقرأ إيه</div>
    <div class="dmm">
      <div class="dmm-screen"><div class="dmm-read" id="dmmRead">—</div></div>
      <div class="dmm-modes">
        <button class="dmm-mode" data-m="V">V⎓</button>
        <button class="dmm-mode" data-m="R">Ω</button>
        <button class="dmm-mode" data-m="C">🔔</button>
        <button class="dmm-mode" data-m="A">A</button>
      </div>
    </div>
    <div class="sim-status" id="dmmTip"></div>
  </div>`;
};

/* ---------- 1.4 محاكي كود ألوان المقاومات ---------- */
const sim_1_4 = () => {
  const colors = [["أسود",0,"#222"],["بني",1,"#7a4a23"],["أحمر",2,"#e23b3b"],["برتقالي",3,"#f08a24"],["أصفر",4,"#f0d024"],["أخضر",5,"#33c46a"],["أزرق",6,"#3b7de2"],["بنفسجي",7,"#9b59d0"],["رمادي",8,"#9aa0aa"],["أبيض",9,"#f0f0f0"]];
  SIM_INIT["1.4"] = () => {
    window.__rc = [1, 0, 2]; // bands: digit, digit, multiplier
    const calc = () => {
      const [a, b, m] = window.__rc;
      const val = (a * 10 + b) * Math.pow(10, m);
      let disp = val >= 1000 ? (val / 1000) + ' kΩ' : val + ' Ω';
      document.getElementById('rcVal').textContent = disp;
      ['rcB0', 'rcB1', 'rcB2'].forEach((id, i) => {
        document.getElementById(id).style.background = colors[window.__rc[i]][2];
      });
    };
    window.__rcCalc = calc;
    document.querySelectorAll('.rc-pick').forEach(sel => {
      sel.onchange = () => { window.__rc[+sel.dataset.band] = +sel.value; calc(); };
    });
    calc();
  };
  const optsHtml = colors.map((c, i) => `<option value="${i}">${c[0]} (${c[1]})</option>`).join('');
  return `<div class="sim">
    <div class="sim-title">🎨 قارئ كود الألوان — غيّر ألوان الشرائط وشوف القيمة</div>
    <div class="resistor"><span class="rc-leg"></span>
      <span class="rc-band" id="rcB0"></span><span class="rc-band" id="rcB1"></span><span class="rc-band" id="rcB2"></span>
      <span class="rc-leg"></span></div>
    <div class="sim-read" style="margin:10px 0"><div class="big" id="rcVal">—</div><small>قيمة المقاومة</small></div>
    <div class="rc-sels">
      <div><small>الشريط 1</small><select class="rc-pick" data-band="0">${optsHtml}</select></div>
      <div><small>الشريط 2</small><select class="rc-pick" data-band="1">${optsHtml}</select></div>
      <div><small>المضروب</small><select class="rc-pick" data-band="2">${optsHtml}</select></div>
    </div>
  </div>`;
};

/* ---------- 1.5 محاكي LED + مقاومة الحماية ---------- */
const sim_1_5 = () => {
  SIM_INIT["1.5"] = () => {
    const R = document.getElementById('ledR'), VL = document.getElementById('ledVf');
    const out = () => {
      const r = +R.value, vf = +VL.value, vs = 5;
      const i = (vs - vf) / r * 1000; // mA
      document.getElementById('ledRval').textContent = r + ' Ω';
      document.getElementById('ledVfval').textContent = vf + ' V';
      document.getElementById('ledI').textContent = i.toFixed(1) + ' mA';
      const bulb = document.getElementById('ledBulb'), st = document.getElementById('ledState');
      if (i > 35) { bulb.className = 'led-bulb burnt'; bulb.textContent = '💥'; st.textContent = 'احترق! التيار ' + i.toFixed(0) + 'mA عالي جدًا'; st.style.color = 'var(--red)'; }
      else if (i < 3) { bulb.className = 'led-bulb off'; bulb.textContent = '⚫'; st.textContent = 'مش بيضيء — التيار ضعيف'; st.style.color = 'var(--amb)'; }
      else { bulb.className = 'led-bulb on'; bulb.textContent = '💡'; bulb.style.filter = `brightness(${0.6 + i / 30})`; st.textContent = '✅ بيضيء تمام — تيار ' + i.toFixed(0) + 'mA آمن'; st.style.color = 'var(--grn)'; }
    };
    R.oninput = VL.oninput = out; out();
  };
  return `<div class="sim">
    <div class="sim-title">💡 مختبر الـ LED — اختار المقاومة الصح قبل ما تحرقه! (المصدر 5V)</div>
    <div class="led-stage"><div class="led-bulb off" id="ledBulb">⚫</div></div>
    <div class="sim-read"><div class="big" id="ledI">0 mA</div><small>التيار المار في الـ LED</small></div>
    <div class="sim-ctrl">
      <label>مقاومة الحماية: <b id="ledRval">220 Ω</b></label><input type="range" id="ledR" min="50" max="1000" value="220" step="10">
      <label>نوع الـ LED (هبوط الجهد): <b id="ledVfval">2 V</b></label><input type="range" id="ledVf" min="1.8" max="3.4" value="2" step="0.2">
    </div>
    <div class="sim-status" id="ledState"></div>
  </div>`;
};

/* ---------- 1.6 محاكي تقسيم الجهد ---------- */
const sim_1_6 = () => {
  SIM_INIT["1.6"] = () => {
    const R1 = document.getElementById('vdR1'), R2 = document.getElementById('vdR2'), VI = document.getElementById('vdVin');
    const out = () => {
      const r1 = +R1.value, r2 = +R2.value, vin = +VI.value;
      const vout = vin * r2 / (r1 + r2);
      document.getElementById('vdR1val').textContent = r1 + ' Ω';
      document.getElementById('vdR2val').textContent = r2 + ' Ω';
      document.getElementById('vdVinval').textContent = vin + ' V';
      document.getElementById('vdVout').textContent = vout.toFixed(2) + ' V';
      const m = document.getElementById('vdMatch');
      if (Math.abs(vout - 3.3) < 0.15) { m.textContent = '🎯 ممتاز! ده مناسب لتغذية ESP32 (3.3V)'; m.style.color = 'var(--grn)'; }
      else m.textContent = '';
    };
    R1.oninput = R2.oninput = VI.oninput = out; out();
  };
  return `<div class="sim">
    <div class="sim-title">➗ مقسّم الجهد — اظبط المقاومات عشان تطلّع الفولت اللي عايزه</div>
    <div class="sim-read"><div class="big" id="vdVout">0 V</div><small>الفولت الخارج (V_out)</small></div>
    <div class="sim-ctrl">
      <label>الفولت الداخل: <b id="vdVinval">5 V</b></label><input type="range" id="vdVin" min="3" max="12" value="5" step="0.5">
      <label>R1: <b id="vdR1val">1800 Ω</b></label><input type="range" id="vdR1" min="100" max="5000" value="1800" step="100">
      <label>R2: <b id="vdR2val">3300 Ω</b></label><input type="range" id="vdR2" min="100" max="5000" value="3300" step="100">
    </div>
    <div class="sim-status" id="vdMatch"></div>
  </div>`;
};

/* ---------- 1.7 محاكي الترانزستور كمفتاح ---------- */
const sim_1_7 = () => {
  SIM_INIT["1.7"] = () => {
    let on = false;
    const render = () => {
      document.getElementById('trMotor').className = 'tr-motor ' + (on ? 'spin' : '');
      document.getElementById('trMotor').textContent = on ? '🌀' : '⚙️';
      document.getElementById('trSignal').textContent = on ? 'HIGH (5V)' : 'LOW (0V)';
      document.getElementById('trSignal').style.color = on ? 'var(--grn)' : 'var(--mut)';
      document.getElementById('trState').textContent = on ? '✅ الإشارة الصغيرة فتحت الترانزستور → الموتور بياخد التيار الكبير ويلف' : '⏸️ مفيش إشارة → الترانزستور مقفول → الموتور واقف';
      document.getElementById('trBtn').textContent = on ? 'أطفئ الإشارة (LOW)' : 'شغّل الإشارة (HIGH)';
    };
    document.getElementById('trBtn').onclick = () => { on = !on; render(); };
    render();
  };
  return `<div class="sim">
    <div class="sim-title">🔀 الترانزستور كمفتاح — إشارة صغيرة من الأردوينو بتتحكم في موتور كبير</div>
    <div class="tr-stage">
      <div class="tr-mcu">Arduino<br><b id="trSignal">LOW</b></div>
      <div class="tr-arrow">←</div>
      <div class="tr-motor" id="trMotor">⚙️</div>
    </div>
    <button class="btn primary" id="trBtn" style="width:100%;margin-top:10px">شغّل الإشارة</button>
    <div class="sim-status" id="trState"></div>
  </div>`;
};

/* ---------- 1.8 محاكي البريدبورد ---------- */
const sim_1_8 = () => {
  SIM_INIT["1.8"] = () => {
    const hint = document.getElementById('bbHint');
    document.querySelectorAll('.bb-hole').forEach(h => {
      const act = () => {
        const col = h.dataset.col;
        document.querySelectorAll('.bb-hole').forEach(x => x.classList.toggle('lit', x.dataset.col === col && x.dataset.zone === h.dataset.zone));
        document.querySelectorAll('.bb-rail').forEach(x => x.classList.remove('lit'));
        hint.textContent = `العمود ${(+col)+1}: كل الفتحات دي موصّلة ببعضها رأسيًا (نفس المجموعة).`;
      };
      h.onclick = act;
    });
    document.querySelectorAll('.bb-rail').forEach(r => {
      r.onclick = () => {
        document.querySelectorAll('.bb-rail').forEach(x => x.classList.toggle('lit', x.dataset.line === r.dataset.line));
        document.querySelectorAll('.bb-hole').forEach(x => x.classList.remove('lit'));
        hint.textContent = `خط الطاقة (${r.dataset.line === '+' ? 'الموجب +' : 'السالب −'}): موصّل أفقيًا بطول اللوحة كلها.`;
      };
    });
  };
  const grid = (zone) => {
    let s = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++)
      s += `<span class="bb-hole" data-col="${c}" data-row="${r}" data-zone="${zone}"></span>`;
    return s;
  };
  let topRail = '', botRail = '';
  for (let i = 0; i < 10; i++) { topRail += `<span class="bb-rail" data-line="+"></span>`; botRail += `<span class="bb-rail" data-line="-"></span>`; }
  return `<div class="sim">
    <div class="sim-title">🧩 بريدبورد تفاعلي — دوس على أي فتحة وشوف اللي موصّل معاها</div>
    <div class="breadboard">
      <div class="bb-railrow plus">${topRail}</div>
      <div class="bb-grid">${grid(0)}</div>
      <div class="bb-divider"></div>
      <div class="bb-grid">${grid(1)}</div>
      <div class="bb-railrow minus">${botRail}</div>
    </div>
    <div class="sim-status" id="bbHint">دوس على أي فتحة أو خط طاقة لتشوف التوصيل.</div>
  </div>`;
};

/* خريطة الدرس → دالة المحاكي */
const SIMS = {
  "1.1": sim_1_1, "1.2": sim_1_2, "1.3": sim_1_3, "1.4": sim_1_4,
  "1.5": sim_1_5, "1.6": sim_1_6, "1.7": sim_1_7, "1.8": sim_1_8
};
