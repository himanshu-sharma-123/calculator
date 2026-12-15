const TOOLS = [
  { id: 'basic', name: 'Basic Calculator', icon: '⊞' },
  { id: 'ai', name: 'AI Calculator', icon: '✨' },
  { id: 'unit', name: 'Unit Converter', icon: '📏' },
  { id: 'currency', name: 'Currency Converter', icon: '💱' },
  { id: 'discount', name: 'Discount Calculator', icon: '🏷️' },
  { id: 'tip', name: 'Tip Calculator', icon: '💵' },
  { id: 'date', name: 'Date Calculator', icon: '📅' },
  { id: 'loan', name: 'Loan / EMI Calculator', icon: '🏦' },
  { id: 'gpa', name: 'GPA / CGPA Calculator', icon: '🎓' },
  { id: 'bmi', name: 'BMI Calculator', icon: '⚖️' },
  { id: 'gst', name: 'GST Calculator', icon: '🧾' },
  { id: 'kirana', name: 'Weight & Price (Kirana)', icon: '🛒' },
  { id: 'cash', name: 'Cash / Note Counter', icon: '💴' },
  { id: 'profit', name: 'Profit & Margin Calculator', icon: '📈' },
  { id: 'percent', name: 'Percentage Calculator', icon: '%' },
  { id: 'scientific', name: 'Scientific Calculator', icon: '🔬' },
  { id: 'matrix', name: 'Matrix Calculator (2x2 & 3x3)', icon: '🔢' },
  { id: 'numsys', name: 'Number System Converter', icon: '💻' },
  { id: 'equation', name: 'Quadratic & Linear Solver', icon: '📐' },
  { id: 'age', name: 'Age Calculator', icon: '🎂' },
  { id: 'sip', name: 'SIP & FD Calculator', icon: '💰' },
  { id: 'fuel', name: 'Fuel Cost Calculator', icon: '⛽' }
];

let pinnedIds = JSON.parse(localStorage.getItem('pinned_calcs') || '["basic","kirana","gst","scientific"]');
let calcHistory = JSON.parse(localStorage.getItem('calc_history') || '[]');
let currentTool = null;

// --- THEME ---
const themeBtn = document.getElementById('themeBtn');
if (localStorage.getItem('calc_theme') === 'dark') {
  document.body.classList.add('dark');
  themeBtn.textContent = '☀️';
}
themeBtn.onclick = () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  localStorage.setItem('calc_theme', isDark ? 'dark' : 'light');
  themeBtn.textContent = isDark ? '☀️' : '🌙';
};

// --- CLIPBOARD HELPER ---
function copyText(txt, btnEl) {
  if (!txt) return;
  navigator.clipboard?.writeText(txt).catch(() => {});
  if (btnEl) {
    const old = btnEl.textContent;
    btnEl.textContent = 'Copied!';
    setTimeout(() => (btnEl.textContent = old), 1200);
  }
}

// --- HISTORY ---
function addHistory(toolName, summary) {
  calcHistory.unshift({
    tool: toolName,
    text: summary,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  if (calcHistory.length > 50) calcHistory.pop();
  localStorage.setItem('calc_history', JSON.stringify(calcHistory));
}

document.getElementById('historyBtn').onclick = () => {
  const modal = document.getElementById('modalContent');
  modal.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <h3>Calculation History</h3>
      <button class="btn-secondary" style="padding:6px 10px;" onclick="clearHistory()">Clear</button>
    </div>
    <p style="font-size:12px;color:var(--muted);">Tap any item to copy its result</p>
    ${calcHistory.length === 0
      ? '<p style="color:var(--muted);font-size:14px;">No calculations saved yet.</p>'
      : calcHistory.map((h, idx) => `
        <div class="history-item" onclick="copyHistoryItem(${idx}, this)">
          <strong>${h.tool}</strong> <span style="float:right;color:var(--muted);font-size:11px;">${h.time}</span>
          <div style="margin-top:4px;">${h.text}</div>
        </div>`).join('')}
    <button class="btn-primary" onclick="closeModal()">Close</button>
  `;
  document.getElementById('modalOverlay').classList.add('open');
};

function copyHistoryItem(idx, el) {
  const item = calcHistory[idx];
  if (!item) return;
  const val = item.text.includes('=') ? item.text.split('=').pop().trim() : item.text;
  copyText(val);
  el.style.borderColor = 'var(--primary)';
  el.innerHTML += `<div style="color:var(--primary);font-size:11px;margin-top:4px;">✓ Copied: ${val}</div>`;
}

function clearHistory() {
  calcHistory = [];
  localStorage.setItem('calc_history', '[]');
  closeModal();
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}
document.getElementById('modalOverlay').onclick = (e) => {
  if (e.target.id === 'modalOverlay') closeModal();
};

// --- HOME & NAVIGATION (With Hardware/Browser Back Button Support) ---
const homeScreen = document.getElementById('homeScreen');
const toolView = document.getElementById('toolView');
const navBtn = document.getElementById('navBtn');
const headerTitle = document.getElementById('headerTitle');
const searchInput = document.getElementById('searchInput');

function togglePin(e, id) {
  e.stopPropagation();
  if (pinnedIds.includes(id)) pinnedIds = pinnedIds.filter(x => x !== id);
  else pinnedIds.push(id);
  localStorage.setItem('pinned_calcs', JSON.stringify(pinnedIds));
  renderHome(searchInput.value);
}

function createCardHTML(tool) {
  const isPinned = pinnedIds.includes(tool.id);
  return `
    <div class="tool-card" onclick="openTool('${tool.id}')">
      <div class="tool-info">
        <div class="tool-icon">${tool.icon}</div>
        <div class="tool-name">${tool.name}</div>
      </div>
      <button class="pin-btn ${isPinned ? 'pinned' : ''}" onclick="togglePin(event, '${tool.id}')" title="Pin">📌</button>
    </div>`;
}

function renderHome(filter = '') {
  const q = filter.trim().toLowerCase();
  const filtered = TOOLS.filter(t => t.name.toLowerCase().includes(q));
  const pinnedTools = TOOLS.filter(t => pinnedIds.includes(t.id) && t.name.toLowerCase().includes(q));

  const pinnedSection = document.getElementById('pinnedSection');
  const pinnedList = document.getElementById('pinnedList');
  const allToolsList = document.getElementById('allToolsList');

  if (pinnedTools.length > 0 && !q) {
    pinnedSection.classList.remove('hidden');
    pinnedList.innerHTML = pinnedTools.map(createCardHTML).join('');
  } else {
    pinnedSection.classList.add('hidden');
  }

  allToolsList.innerHTML = filtered.length
    ? filtered.map(createCardHTML).join('')
    : '<p style="color:var(--muted);text-align:center;padding:20px;">No calculator found.</p>';
}

searchInput.addEventListener('input', (e) => renderHome(e.target.value));

navBtn.onclick = () => {
  if (currentTool) {
    if (history.state && history.state.tool) history.back();
    else goHome();
  } else {
    const modal = document.getElementById('modalContent');
    modal.innerHTML = `
      <h3>All-in-One Smart Calculator</h3>
      <p style="font-size:14px;color:var(--muted);line-height:1.6;">
        • <strong>22 Built-in Tools</strong> (Shop, Student, Coding & Finance)<br>
        • Supports coding operators (<code>**</code>, <code>//</code>, <code>++</code>) in Basic Calc<br>
        • Tap 📌 to pin favorites & 🕒 to reuse history<br>
        • Works offline once opened!
      </p>
      <button class="btn-primary" onclick="closeModal()">Close</button>
    `;
    document.getElementById('modalOverlay').classList.add('open');
  }
};

window.addEventListener('popstate', () => {
  if (document.getElementById('modalOverlay').classList.contains('open')) {
    closeModal();
    return;
  }
  if (currentTool) goHome();
});

function goHome() {
  currentTool = null;
  toolView.classList.remove('active');
  toolView.innerHTML = '';
  homeScreen.classList.remove('hidden');
  navBtn.textContent = '☰';
  headerTitle.textContent = 'Home';
}

function openTool(id) {
  const tool = TOOLS.find(t => t.id === id);
  if (!tool) return;
  currentTool = tool;
  history.pushState({ tool: id }, '', `#${id}`);
  homeScreen.classList.add('hidden');
  toolView.classList.add('active');
  navBtn.textContent = '←';
  headerTitle.textContent = tool.name;
  renderToolUI(id);
  window.scrollTo(0, 0);
}

// --- BALANCED PARENTHESIS PARSER FOR SCIENTIFIC FUNCTIONS ---
function replaceFuncCall(expr, fnName, transformer) {
  let idx;
  while ((idx = expr.indexOf(fnName + '(')) !== -1) {
    // Ensure it's not part of a longer identifier (e.g. 'sin(' matching inside 'asin(')
    if (idx > 0 && /[a-zA-Z0-9_]/.test(expr[idx - 1])) {
      // Temporarily mark to avoid infinite loop
      expr = expr.slice(0, idx) + '__SKIP_' + expr.slice(idx);
      continue;
    }
    let start = idx + fnName.length + 1;
    let depth = 1;
    let end = start;
    while (end < expr.length && depth > 0) {
      if (expr[end] === '(') depth++;
      else if (expr[end] === ')') depth--;
      end++;
    }
    if (depth !== 0) throw new Error('Unmatched parenthesis');
    const inner = expr.slice(start, end - 1);
    const replacement = transformer(inner);
    expr = expr.slice(0, idx) + replacement + expr.slice(end);
  }
  return expr.replace(/__SKIP_/g, '');
}

// --- CALCULATOR LOGIC ---
function renderToolUI(id) {
  switch (id) {
    // 1. BASIC CALCULATOR (Supports **, //, ++, smart %, blocks .., resets after =)
    case 'basic':
      toolView.innerHTML = `
        <div class="card-box">
          <div class="calc-display">
            <div class="calc-top-bar">
              <button class="copy-mini" onclick="copyText(document.getElementById('bVal').textContent, this)">📋 Copy</button>
              <div class="calc-expr" id="bExpr"></div>
            </div>
            <div class="calc-val" id="bVal">0</div>
          </div>
          <div class="keypad">
            <button class="key op" onclick="bClear()">C</button>
            <button class="key op" onclick="bBack()">⌫</button>
            <button class="key op" onclick="bInput('%')">%</button>
            <button class="key op" onclick="bInput('/')">÷</button>
            <button class="key" onclick="bInput('7')">7</button>
            <button class="key" onclick="bInput('8')">8</button>
            <button class="key" onclick="bInput('9')">9</button>
            <button class="key op" onclick="bInput('*')">×</button>
            <button class="key" onclick="bInput('4')">4</button>
            <button class="key" onclick="bInput('5')">5</button>
            <button class="key" onclick="bInput('6')">6</button>
            <button class="key op" onclick="bInput('-')">−</button>
            <button class="key" onclick="bInput('1')">1</button>
            <button class="key" onclick="bInput('2')">2</button>
            <button class="key" onclick="bInput('3')">3</button>
            <button class="key op" onclick="bInput('+')">+</button>
            <button class="key op" onclick="bInput('**')" title="Power (a**b)">xʸ</button>
            <button class="key" onclick="bInput('0')">0</button>
            <button class="key" onclick="bInput('.')">.</button>
            <button class="key eq" onclick="bEval()">=</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
            <button class="btn-secondary" style="padding:8px;font-size:13px;" onclick="bInput('//')">// (Floor)</button>
            <button class="btn-secondary" style="padding:8px;font-size:13px;" onclick="bInput('++')">++ (Inc)</button>
            <button class="btn-secondary" style="padding:8px;font-size:13px;" onclick="bInput('00')">00</button>
          </div>
        </div>`;
      window.bStr = '';
      window.bJustEvaluated = false;

      window.bInput = (ch) => {
        const isDigitOrDot = /^[0-9.]$/.test(ch) || ch === '00';
        // If '=' was just pressed: start fresh on digit, or continue expression on operator
        if (window.bJustEvaluated) {
          if (isDigitOrDot) window.bStr = '';
          window.bJustEvaluated = false;
        }
        // Prevent double decimal in the same number token (e.g., 5..2 or 5.2.3)
        if (ch === '.') {
          const lastNum = window.bStr.split(/[^0-9.]/).pop();
          if (lastNum.includes('.')) return;
          if (lastNum === '') ch = '0.';
        }
        window.bStr += ch;
        document.getElementById('bExpr').textContent = window.bStr;
      };

      window.bClear = () => {
        window.bStr = '';
        window.bJustEvaluated = false;
        document.getElementById('bExpr').textContent = '';
        document.getElementById('bVal').textContent = '0';
      };

      window.bBack = () => {
        window.bJustEvaluated = false;
        window.bStr = window.bStr.slice(0, -1);
        document.getElementById('bExpr').textContent = window.bStr;
      };

      window.bEval = () => {
        if (!window.bStr) return;
        try {
          let expr = window.bStr;
          // 1. Postfix increment: 5++ -> (5+1)
          expr = expr.replace(/(\d+(?:\.\d+)?)\+\+/g, '($1+1)');
          // 2. Floor division: a // b -> Math.floor(a / b)
          while (/(\d+(?:\.\d+)?|\([^()]+\))\s*\/\/\s*(\d+(?:\.\d+)?|\([^()]+\))/.test(expr)) {
            expr = expr.replace(/(\d+(?:\.\d+)?|\([^()]+\))\s*\/\/\s*(\d+(?:\.\d+)?|\([^()]+\))/g, 'Math.floor(($1)/($2))');
          }
          // 3. Smart percentage: A + B% -> A + (A*B/100), A - B% -> A - (A*B/100)
          expr = expr.replace(/(\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)%/g, (_, a, op, b) => `${a}${op}(${a}*${b}/100)`);
          expr = expr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

          const ans = Function('"use strict";return (' + expr + ')')();
          if (typeof ans !== 'number' || isNaN(ans)) throw new Error('Invalid');
          const cleanAns = Number(ans.toFixed(10));
          document.getElementById('bVal').textContent = cleanAns;
          addHistory('Basic Calculator', `${window.bStr} = ${cleanAns}`);
          window.bStr = String(cleanAns);
          window.bJustEvaluated = true;
        } catch {
          document.getElementById('bVal').textContent = 'Error';
          window.bJustEvaluated = true;
        }
      };
      break;

    // 2. AI CALCULATOR
    case 'ai':
      const savedKey = localStorage.getItem('gemini_api_key') || '';
      toolView.innerHTML = `
        <div class="card-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label style="margin:0;">Ask any Math or Shop Problem:</label>
            <button class="btn-secondary" style="padding:5px 9px;font-size:12px;" onclick="toggleApiBox()">⚙️ Gemini API</button>
          </div>
          <div id="apiKeyBox" class="hidden" style="background:var(--bg);padding:10px;border-radius:10px;border:1px solid var(--border);">
            <label>Optional Gemini API Key (for advanced AI):</label>
            <div style="display:flex;gap:6px;">
              <input type="password" id="gemKeyIn" value="${savedKey}" placeholder="AIzaSy..." />
              <button class="btn-primary" style="width:auto;padding:0 14px;" onclick="saveGemKey()">Save</button>
            </div>
          </div>
          <textarea id="aiPrompt" rows="3" placeholder="Examples:\n• 1450 ka 18% kitna hoga?\n• 380/kg chini mein 350g kitne ka hoga?\n• 5000 par 8% rate se 2 saal ka simple interest\n• average of 45, 60, 75, 90"></textarea>
          <button class="btn-primary" id="aiSolveBtn" onclick="solveAI()">Solve Step-by-Step</button>
          <div id="aiRes" class="result-box hidden"></div>
        </div>`;
      window.toggleApiBox = () => document.getElementById('apiKeyBox').classList.toggle('hidden');
      window.saveGemKey = () => {
        localStorage.setItem('gemini_api_key', document.getElementById('gemKeyIn').value.trim());
        alert('API Key Saved!');
        toggleApiBox();
      };
      window.solveAI = async () => {
        const raw = document.getElementById('aiPrompt').value.trim();
        if (!raw) return;
        const box = document.getElementById('aiRes');
        const apiKey = localStorage.getItem('gemini_api_key');

        if (apiKey) {
          const btn = document.getElementById('aiSolveBtn');
          btn.textContent = 'Solving with AI...';
          btn.disabled = true;
          try {
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: `Solve this math or calculation problem clearly step-by-step in concise plain text (no markdown symbols): ${raw}` }] }]
              })
            });
            const data = await res.json();
            const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (reply) {
              box.textContent = reply.trim();
              box.classList.remove('hidden');
              addHistory('AI Calculator', `${raw} → Solved via AI`);
              btn.textContent = 'Solve Step-by-Step';
              btn.disabled = false;
              return;
            }
          } catch {}
          btn.textContent = 'Solve Step-by-Step';
          btn.disabled = false;
        }

        const q = raw.toLowerCase();
        let out = '';
        const pctMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:ka|of)\s*(\d+(?:\.\d+)?)\s*%/);
        const wtMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:\/kg|per kg|kg).*?(\d+(?:\.\d+)?)\s*(g|gm|gram)/);
        const siMatch = q.match(/(\d+(?:\.\d+)?).*?(\d+(?:\.\d+)?)\s*%.*?(\d+(?:\.\d+)?)\s*(?:saal|year|yr)/);
        const avgMatch = q.includes('average') || q.includes('ausat');
        const nums = (q.match(/\d+(?:\.\d+)?/g) || []).map(Number);

        if (pctMatch) {
          const base = parseFloat(pctMatch[1]), pct = parseFloat(pctMatch[3]);
          const val = (base * pct) / 100;
          out = `Step 1: ${pct}% of ${base} = (${base} × ${pct}) ÷ 100\nResult: ${val.toFixed(2)}\n• After +${pct}%: ${(base + val).toFixed(2)}\n• After -${pct}%: ${(base - val).toFixed(2)}`;
        } else if (wtMatch) {
          const rate = parseFloat(wtMatch[1]), grams = parseFloat(wtMatch[3]);
          const price = (rate / 1000) * grams;
          out = `Rate: ₹${rate}/kg (₹${(rate / 1000).toFixed(3)} per gram)\nWeight: ${grams}g\nTotal Price: ₹${price.toFixed(2)}`;
        } else if (siMatch) {
          const p = parseFloat(siMatch[1]), r = parseFloat(siMatch[2]), t = parseFloat(siMatch[3]);
          const si = (p * r * t) / 100;
          out = `Principal: ₹${p}, Rate: ${r}%, Time: ${t} yrs\nSimple Interest: ₹${si.toFixed(2)}\nTotal Amount: ₹${(p + si).toFixed(2)}`;
        } else if (avgMatch && nums.length > 0) {
          const sum = nums.reduce((a, b) => a + b, 0);
          out = `Numbers: ${nums.join(', ')}\nSum = ${sum} | Count = ${nums.length}\nAverage = ${(sum / nums.length).toFixed(3)}`;
        } else {
          const mathOnly = q.replace(/[^0-9+\-*/().%]/g, '');
          if (mathOnly) {
            try {
              let exp = mathOnly
                .replace(/(\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)%/g, (_, a, op, b) => `${a}${op}(${a}*${b}/100)`)
                .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
              const ans = Function('"use strict";return (' + exp + ')')();
              out = `Expression: ${mathOnly}\nAnswer: ${Number(ans.toFixed(6))}`;
            } catch {
              out = 'Could not evaluate expression. Check brackets and operators.';
            }
          } else {
            out = 'Offline Mode supports:\n1. Percentage ("1200 ka 15%")\n2. Kirana Rate ("240/kg mein 350g")\n3. Simple Interest ("5000 par 8% 2 saal")\n4. Average ("average of 10, 20, 30")\n5. Any math formula "(45*12)+18%"\n\nFor general word problems, add a free Gemini API key via ⚙️ above.';
          }
        }

        box.textContent = out;
        box.classList.remove('hidden');
        addHistory('AI Calculator', `${raw} → ${out.split('\n')[1] || out}`);
      };
      break;

    // 3. UNIT CONVERTER
    case 'unit':
      toolView.innerHTML = `
        <div class="card-box">
          <label>Category</label>
          <select id="uCat" onchange="updateUnitOptions()">
            <option value="weight">Weight (kg, g, quintal, ton, lb)</option>
            <option value="length">Length (m, cm, mm, km, ft, inch)</option>
            <option value="area">Area (Sq.Ft, Sq.m, Acre, Hectare, Bigha)</option>
            <option value="volume">Volume (Liter, ml, Gallon, Cubic m)</option>
            <option value="temp">Temperature (°C, °F, K)</option>
          </select>
          <div><label>Value</label><input type="number" id="uVal" value="1" oninput="calcUnit()" /></div>
          <div class="row-2">
            <div><label>From</label><select id="uFrom" onchange="calcUnit()"></select></div>
            <div><label>To</label><select id="uTo" onchange="calcUnit()"></select></div>
          </div>
          <div id="uRes" class="result-box"></div>
        </div>`;
      const unitData = {
        weight: { kg: 1, g: 0.001, mg: 0.000001, quintal: 100, ton: 1000, lb: 0.453592 },
        length: { m: 1, cm: 0.01, mm: 0.001, km: 1000, ft: 0.3048, inch: 0.0254 },
        area: { 'Sq. Meter': 1, 'Sq. Feet': 0.092903, 'Sq. Yard (Gaj)': 0.836127, Acre: 4046.86, Hectare: 10000, 'Bigha (Standard)': 2529.29 },
        volume: { Liter: 1, Milliliter: 0.001, 'US Gallon': 3.78541, 'Cubic Meter': 1000 },
        temp: { Celsius: 'C', Fahrenheit: 'F', Kelvin: 'K' }
      };
      window.updateUnitOptions = () => {
        const cat = document.getElementById('uCat').value;
        const keys = Object.keys(unitData[cat]);
        document.getElementById('uFrom').innerHTML = keys.map(k => `<option value="${k}">${k}</option>`).join('');
        document.getElementById('uTo').innerHTML = keys.map((k, i) => `<option value="${k}" ${i === 1 ? 'selected' : ''}>${k}</option>`).join('');
        calcUnit();
      };
      window.calcUnit = () => {
        const cat = document.getElementById('uCat').value;
        const val = parseFloat(document.getElementById('uVal').value) || 0;
        const from = document.getElementById('uFrom').value;
        const to = document.getElementById('uTo').value;
        let res = 0;
        if (cat === 'temp') {
          let c = from === 'Celsius' ? val : from === 'Fahrenheit' ? (val - 32) * 5 / 9 : val - 273.15;
          res = to === 'Celsius' ? c : to === 'Fahrenheit' ? (c * 9 / 5) + 32 : c + 273.15;
        } else {
          res = (val * unitData[cat][from]) / unitData[cat][to];
        }
        document.getElementById('uRes').textContent = `${val} ${from} = ${Number(res.toFixed(6))} ${to}`;
      };
      updateUnitOptions();
      break;

    // 4. CURRENCY CONVERTER
    case 'currency':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Amount</label><input type="number" id="cAmt" value="100" oninput="calcCurr()" /></div>
          <div class="row-2">
            <div><label>From</label><select id="cFrom" onchange="calcCurr()"></select></div>
            <div><label>To</label><select id="cTo" onchange="calcCurr()"></select></div>
          </div>
          <button class="btn-secondary" onclick="fetchLiveRates()">🔄 Refresh Live Rates</button>
          <div id="cRes" class="result-box"></div>
        </div>`;
      window.rates = { INR: 1, USD: 0.0118, EUR: 0.0112, GBP: 0.0093, AED: 0.0434, SAR: 0.0443, JPY: 1.81 };
      const cKeys = Object.keys(window.rates);
      document.getElementById('cFrom').innerHTML = cKeys.map(k => `<option value="${k}" ${k === 'USD' ? 'selected' : ''}>${k}</option>`).join('');
      document.getElementById('cTo').innerHTML = cKeys.map(k => `<option value="${k}" ${k === 'INR' ? 'selected' : ''}>${k}</option>`).join('');
      window.calcCurr = () => {
        const amt = parseFloat(document.getElementById('cAmt').value) || 0;
        const f = document.getElementById('cFrom').value;
        const t = document.getElementById('cTo').value;
        const out = (amt / window.rates[f]) * window.rates[t];
        document.getElementById('cRes').textContent = `${amt} ${f} = ${out.toFixed(2)} ${t}`;
      };
      window.fetchLiveRates = async () => {
        try {
          const r = await fetch('https://open.er-api.com/v6/latest/INR');
          const d = await r.json();
          if (d && d.rates) {
            ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SAR', 'JPY'].forEach(k => (window.rates[k] = d.rates[k]));
            calcCurr();
            alert('Live exchange rates updated!');
          }
        } catch {
          alert('Offline mode: Using saved reference rates.');
        }
      };
      calcCurr();
      break;

    // 5. DISCOUNT CALCULATOR
    case 'discount':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Original Price (₹)</label><input type="number" id="dPrice" placeholder="1000" oninput="calcDisc()" /></div>
          <div><label>Discount (%)</label><input type="number" id="dPct" placeholder="15" oninput="calcDisc()" /></div>
          <div id="dRes" class="result-box">Final Price: ₹0.00\nYou Save: ₹0.00</div>
        </div>`;
      window.calcDisc = () => {
        const p = parseFloat(document.getElementById('dPrice').value) || 0;
        const d = parseFloat(document.getElementById('dPct').value) || 0;
        const save = (p * d) / 100;
        document.getElementById('dRes').textContent = `Final Price: ₹${(p - save).toFixed(2)}\nYou Save: ₹${save.toFixed(2)}`;
      };
      break;

    // 6. TIP CALCULATOR
    case 'tip':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Bill Amount (₹)</label><input type="number" id="tBill" placeholder="500" oninput="calcTip()" /></div>
          <div class="row-2">
            <div><label>Tip (%)</label><input type="number" id="tPct" value="10" oninput="calcTip()" /></div>
            <div><label>Split Between (People)</label><input type="number" id="tSplit" value="1" min="1" oninput="calcTip()" /></div>
          </div>
          <div id="tRes" class="result-box">Total Bill: ₹0.00\nPer Person: ₹0.00</div>
        </div>`;
      window.calcTip = () => {
        const b = parseFloat(document.getElementById('tBill').value) || 0;
        const p = parseFloat(document.getElementById('tPct').value) || 0;
        const s = Math.max(1, parseInt(document.getElementById('tSplit').value) || 1);
        const tip = (b * p) / 100;
        const tot = b + tip;
        document.getElementById('tRes').textContent = `Tip Amount: ₹${tip.toFixed(2)}\nTotal Bill: ₹${tot.toFixed(2)}\nPer Person: ₹${(tot / s).toFixed(2)}`;
      };
      break;

    // 7. DATE CALCULATOR (Exact Years, Months, Days + Past/Upcoming)
    case 'date':
      const today = new Date().toISOString().split('T')[0];
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Start Date</label><input type="date" id="dt1" value="${today}" onchange="calcDate()" /></div>
          <div><label>End Date</label><input type="date" id="dt2" value="${today}" onchange="calcDate()" /></div>
          <div id="dtRes" class="result-box">Difference: 0 Days</div>
        </div>`;
      window.calcDate = () => {
        const raw1 = new Date(document.getElementById('dt1').value);
        const raw2 = new Date(document.getElementById('dt2').value);
        if (isNaN(raw1) || isNaN(raw2)) return;
        const isPast = raw2 < raw1;
        const [start, end] = isPast ? [raw2, raw1] : [raw1, raw2];
        const totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));

        let y = end.getFullYear() - start.getFullYear();
        let m = end.getMonth() - start.getMonth();
        let d = end.getDate() - start.getDate();
        if (d < 0) {
          m--;
          d += new Date(end.getFullYear(), end.getMonth(), 0).getDate();
        }
        if (m < 0) {
          y--;
          m += 12;
        }
        const dir = totalDays === 0 ? 'Same Date' : isPast ? 'End Date is in the Past' : 'End Date is Ahead';
        document.getElementById('dtRes').textContent = `${dir}\nExact: ${y} Years, ${m} Months, ${d} Days\nTotal Days: ${totalDays} days (${(totalDays / 7).toFixed(1)} weeks)`;
      };
      break;

    // 8. LOAN / EMI CALCULATOR
    case 'loan':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Loan Amount (₹)</label><input type="number" id="lAmt" value="100000" oninput="calcLoan()" /></div>
          <div class="row-2">
            <div><label>Interest Rate (% p.a.)</label><input type="number" id="lRate" value="10" step="0.1" oninput="calcLoan()" /></div>
            <div><label>Tenure (Months)</label><input type="number" id="lMon" value="12" oninput="calcLoan()" /></div>
          </div>
          <div id="lRes" class="result-box"></div>
        </div>`;
      window.calcLoan = () => {
        const P = parseFloat(document.getElementById('lAmt').value) || 0;
        const r = (parseFloat(document.getElementById('lRate').value) || 0) / 12 / 100;
        const n = Math.max(1, parseInt(document.getElementById('lMon').value) || 1);
        const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = emi * n;
        document.getElementById('lRes').textContent = `Monthly EMI: ₹${emi.toFixed(2)}\nTotal Interest: ₹${(total - P).toFixed(2)}\nTotal Payable: ₹${total.toFixed(2)}`;
      };
      calcLoan();
      break;

    // 9. GPA CALCULATOR
    case 'gpa':
      toolView.innerHTML = `
        <div class="card-box">
          <div id="gpaRows" style="display:flex;flex-direction:column;gap:8px;"></div>
          <button class="btn-secondary" onclick="addGpaRow()">+ Add Subject</button>
          <button class="btn-primary" onclick="calcGpa()">Calculate SGPA</button>
          <div id="gpaRes" class="result-box hidden"></div>
        </div>`;
      window.addGpaRow = () => {
        const div = document.createElement('div');
        div.className = 'row-2';
        div.innerHTML = `<input type="number" placeholder="Credits (e.g. 4)" class="g-cred" value="4" /><input type="number" placeholder="Grade Point (0-10)" class="g-pt" value="8" />`;
        document.getElementById('gpaRows').appendChild(div);
      };
      window.calcGpa = () => {
        const creds = [...document.querySelectorAll('.g-cred')].map(i => parseFloat(i.value) || 0);
        const pts = [...document.querySelectorAll('.g-pt')].map(i => parseFloat(i.value) || 0);
        let totC = 0, totP = 0;
        creds.forEach((c, idx) => { totC += c; totP += c * pts[idx]; });
        const sgpa = totC ? (totP / totC).toFixed(2) : '0.00';
        const box = document.getElementById('gpaRes');
        box.textContent = `Total Credits: ${totC}\nCalculated SGPA: ${sgpa} / 10`;
        box.classList.remove('hidden');
        addHistory('GPA Calculator', `SGPA: ${sgpa}`);
      };
      addGpaRow(); addGpaRow(); addGpaRow();
      break;

    // 10. BMI CALCULATOR
    case 'bmi':
      toolView.innerHTML = `
        <div class="card-box">
          <div class="row-2">
            <div><label>Weight (kg)</label><input type="number" id="bmiW" value="65" oninput="calcBmi()" /></div>
            <div><label>Height (cm)</label><input type="number" id="bmiH" value="170" oninput="calcBmi()" /></div>
          </div>
          <div id="bmiRes" class="result-box"></div>
        </div>`;
      window.calcBmi = () => {
        const w = parseFloat(document.getElementById('bmiW').value) || 0;
        const h = (parseFloat(document.getElementById('bmiH').value) || 1) / 100;
        const bmi = w / (h * h);
        let cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal Weight' : bmi < 30 ? 'Overweight' : 'Obese';
        document.getElementById('bmiRes').textContent = `BMI Score: ${bmi.toFixed(1)}\nCategory: ${cat}`;
      };
      calcBmi();
      break;

    // 11. GST CALCULATOR
    case 'gst':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Amount (₹)</label><input type="number" id="gstAmt" value="1000" oninput="calcGst()" /></div>
          <div class="row-2">
            <div>
              <label>GST Slab (%)</label>
              <select id="gstSlab" onchange="calcGst()">
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18" selected>18%</option>
                <option value="28">28%</option>
              </select>
            </div>
            <div>
              <label>Type</label>
              <select id="gstMode" onchange="calcGst()">
                <option value="add">Add GST (+)</option>
                <option value="rem">Remove GST (-)</option>
              </select>
            </div>
          </div>
          <div id="gstRes" class="result-box"></div>
        </div>`;
      window.calcGst = () => {
        const amt = parseFloat(document.getElementById('gstAmt').value) || 0;
        const slab = parseFloat(document.getElementById('gstSlab').value);
        const mode = document.getElementById('gstMode').value;
        let net, gst, total;
        if (mode === 'add') { net = amt; gst = (amt * slab) / 100; total = amt + gst; }
        else { total = amt; net = amt / (1 + slab / 100); gst = total - net; }
        document.getElementById('gstRes').textContent = `Net Price: ₹${net.toFixed(2)}\nTotal GST (${slab}%): ₹${gst.toFixed(2)} (CGST: ₹${(gst / 2).toFixed(2)} + SGST: ₹${(gst / 2).toFixed(2)})\nFinal Amount: ₹${total.toFixed(2)}`;
      };
      calcGst();
      break;

    // 12. WEIGHT & PRICE (KIRANA) + MINI BILL LIST
    case 'kirana':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Item Rate (₹ per 1 kg / 1 Liter)</label><input type="number" id="kRate" value="120" oninput="calcKirana()" /></div>
          <div class="row-2">
            <div><label>Customer Paid (₹)</label><input type="number" id="kMoney" placeholder="e.g. 35" oninput="calcKirana('money')" /></div>
            <div><label>OR Weight (Grams / ml)</label><input type="number" id="kGrams" placeholder="e.g. 250" oninput="calcKirana('grams')" /></div>
          </div>
          <div id="kRes" class="result-box">Enter Customer Paid ₹ OR Grams above.</div>
          <button class="btn-secondary" onclick="addKiranaItem()">+ Add Item to Mini Bill</button>
          <div id="kBillBox" class="hidden" style="display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <label style="margin:0;">Customer Bill List</label>
              <button class="copy-mini" onclick="clearKiranaBill()">Clear Bill</button>
            </div>
            <div id="kBillList" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div id="kBillTotal" class="result-box" style="font-weight:700;">Total Bill: ₹0.00</div>
          </div>
        </div>`;
      window.kLastMode = 'grams';
      window.kLastEntry = null;
      window.kBillItems = [];

      window.calcKirana = (mode) => {
        if (mode) window.kLastMode = mode;
        const rate = parseFloat(document.getElementById('kRate').value) || 0;
        if (!rate) return;
        if (window.kLastMode === 'money') {
          const rs = parseFloat(document.getElementById('kMoney').value) || 0;
          const grams = (rs / rate) * 1000;
          document.getElementById('kRes').textContent = `₹${rs} mein dena hai: ${grams.toFixed(1)} grams (${(grams / 1000).toFixed(3)} kg)`;
          window.kLastEntry = rs > 0 ? { desc: `₹${rate}/kg • ${Math.round(grams)}g`, amt: rs } : null;
        } else {
          const g = parseFloat(document.getElementById('kGrams').value) || 0;
          const price = (rate / 1000) * g;
          document.getElementById('kRes').textContent = `${g} grams ka daam: ₹${price.toFixed(2)}`;
          window.kLastEntry = g > 0 ? { desc: `₹${rate}/kg • ${g}g`, amt: price } : null;
        }
      };

      window.addKiranaItem = () => {
        if (!window.kLastEntry) return;
        window.kBillItems.push(window.kLastEntry);
        renderKiranaBill();
      };

      window.clearKiranaBill = () => {
        window.kBillItems = [];
        renderKiranaBill();
      };

      window.renderKiranaBill = () => {
        const box = document.getElementById('kBillBox');
        if (window.kBillItems.length === 0) {
          box.classList.add('hidden');
          return;
        }
        box.classList.remove('hidden');
        let sum = 0;
        document.getElementById('kBillList').innerHTML = window.kBillItems.map((it, idx) => {
          sum += it.amt;
          return `<div class="bill-row"><span>${idx + 1}. ${it.desc}</span><strong>₹${it.amt.toFixed(2)}</strong></div>`;
        }).join('');
        document.getElementById('kBillTotal').textContent = `Total Bill (${window.kBillItems.length} items): ₹${sum.toFixed(2)}`;
      };
      break;

    // 13. CASH / NOTE COUNTER
    case 'cash':
      const denoms = [500, 200, 100, 50, 20, 10, 5, 2, 1];
      toolView.innerHTML = `
        <div class="card-box">
          ${denoms.map(d => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <span style="font-weight:600;width:70px;">₹${d} ×</span>
              <input type="number" min="0" placeholder="0" class="note-in" data-d="${d}" oninput="calcCash()" style="width:110px;" />
              <span id="sub_${d}" style="font-weight:600;text-align:right;flex:1;">₹0</span>
            </div>`).join('')}
          <div id="cashRes" class="result-box">Total Notes/Coins: 0\nGrand Total: ₹0</div>
        </div>`;
      window.calcCash = () => {
        let total = 0, count = 0;
        document.querySelectorAll('.note-in').forEach(inp => {
          const d = parseInt(inp.dataset.d);
          const c = parseInt(inp.value) || 0;
          const sub = d * c;
          document.getElementById(`sub_${d}`).textContent = `₹${sub}`;
          total += sub;
          count += c;
        });
        document.getElementById('cashRes').textContent = `Total Notes / Coins: ${count}\nGrand Total: ₹${total.toLocaleString('en-IN')}`;
      };
      break;

    // 14. PROFIT & MARGIN
    case 'profit':
      toolView.innerHTML = `
        <div class="card-box">
          <div class="row-2">
            <div><label>Cost Price (Khareed ₹)</label><input type="number" id="pCp" value="80" oninput="calcProfit()" /></div>
            <div><label>Selling Price (Bikri ₹)</label><input type="number" id="pSp" value="100" oninput="calcProfit()" /></div>
          </div>
          <div id="pRes" class="result-box"></div>
        </div>`;
      window.calcProfit = () => {
        const cp = parseFloat(document.getElementById('pCp').value) || 0;
        const sp = parseFloat(document.getElementById('pSp').value) || 0;
        const diff = sp - cp;
        const markup = cp ? (diff / cp) * 100 : 0;
        const margin = sp ? (diff / sp) * 100 : 0;
        document.getElementById('pRes').textContent = `${diff >= 0 ? 'Profit' : 'Loss'}: ₹${Math.abs(diff).toFixed(2)}\nProfit on Cost: ${markup.toFixed(2)}%\nMargin on Sale: ${margin.toFixed(2)}%`;
      };
      calcProfit();
      break;

    // 15. PERCENTAGE CALCULATOR
    case 'percent':
      toolView.innerHTML = `
        <div class="card-box">
          <label>What is X% of Y?</label>
          <div class="row-2">
            <input type="number" id="pc1" placeholder="X %" value="18" oninput="calcPct()" />
            <input type="number" id="pc2" placeholder="of Y" value="500" oninput="calcPct()" />
          </div>
          <div id="pcRes" class="result-box"></div>
        </div>`;
      window.calcPct = () => {
        const x = parseFloat(document.getElementById('pc1').value) || 0;
        const y = parseFloat(document.getElementById('pc2').value) || 0;
        const ans = (x / 100) * y;
        const share = y ? (x / y) * 100 : 0;
        document.getElementById('pcRes').textContent = `${x}% of ${y} = ${ans.toFixed(2)}\n(${x} is ${share.toFixed(2)}% of ${y})`;
      };
      calcPct();
      break;

    // 16. SCIENTIFIC CALCULATOR (Supports Nested Brackets & Parenthesized Factorials)
    case 'scientific':
      toolView.innerHTML = `
        <div class="card-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <button class="btn-secondary" id="degBtn" style="padding:5px 12px;font-size:12px;" onclick="toggleDeg()">Mode: DEG</button>
            <button class="copy-mini" onclick="copyText(document.getElementById('sVal').textContent, this)">📋 Copy</button>
          </div>
          <div class="calc-display">
            <div class="calc-expr" id="sExpr"></div>
            <div class="calc-val" id="sVal">0</div>
          </div>
          <div class="keypad sci">
            <button class="key op" onclick="sFn('sin(')">sin</button>
            <button class="key op" onclick="sFn('cos(')">cos</button>
            <button class="key op" onclick="sFn('tan(')">tan</button>
            <button class="key op" onclick="sFn('log(')">log</button>
            <button class="key op" onclick="sFn('ln(')">ln</button>
            <button class="key op" onclick="sFn('asin(')">sin⁻¹</button>
            <button class="key op" onclick="sFn('acos(')">cos⁻¹</button>
            <button class="key op" onclick="sFn('atan(')">tan⁻¹</button>
            <button class="key op" onclick="sFn('10^')">10ˣ</button>
            <button class="key op" onclick="sFn('e^')">eˣ</button>
            <button class="key op" onclick="sFn('sqrt(')">√</button>
            <button class="key op" onclick="sFn('^')">xʸ</button>
            <button class="key op" onclick="sFn('!')">n!</button>
            <button class="key op" onclick="sFn('(')">(</button>
            <button class="key op" onclick="sFn(')')">)</button>
            <button class="key" onclick="sFn('7')">7</button>
            <button class="key" onclick="sFn('8')">8</button>
            <button class="key" onclick="sFn('9')">9</button>
            <button class="key op" onclick="sBack()">⌫</button>
            <button class="key op" onclick="sClear()">C</button>
            <button class="key" onclick="sFn('4')">4</button>
            <button class="key" onclick="sFn('5')">5</button>
            <button class="key" onclick="sFn('6')">6</button>
            <button class="key op" onclick="sFn('*')">×</button>
            <button class="key op" onclick="sFn('/')">÷</button>
            <button class="key" onclick="sFn('1')">1</button>
            <button class="key" onclick="sFn('2')">2</button>
            <button class="key" onclick="sFn('3')">3</button>
            <button class="key op" onclick="sFn('+')">+</button>
            <button class="key op" onclick="sFn('-')">−</button>
            <button class="key" onclick="sFn('0')">0</button>
            <button class="key" onclick="sFn('.')">.</button>
            <button class="key op" onclick="sFn('π')">π</button>
            <button class="key eq" style="grid-column:span 2;" onclick="sEval()">=</button>
          </div>
        </div>`;
      window.sStr = '';
      window.isDeg = true;
      window.sJustEvaluated = false;

      window.toggleDeg = () => {
        window.isDeg = !window.isDeg;
        document.getElementById('degBtn').textContent = window.isDeg ? 'Mode: DEG' : 'Mode: RAD';
      };
      window.sFn = (v) => {
        if (window.sJustEvaluated) {
          if (/^[0-9.(]|sin|cos|tan|log|ln|sqrt|π/.test(v)) window.sStr = '';
          window.sJustEvaluated = false;
        }
        window.sStr += v;
        document.getElementById('sExpr').textContent = window.sStr;
      };
      window.sClear = () => {
        window.sStr = '';
        window.sJustEvaluated = false;
        document.getElementById('sExpr').textContent = '';
        document.getElementById('sVal').textContent = '0';
      };
      window.sBack = () => {
        window.sJustEvaluated = false;
        window.sStr = window.sStr.slice(0, -1);
        document.getElementById('sExpr').textContent = window.sStr;
      };
      window.fact = (n) => {
        n = Math.floor(n);
        if (n < 0 || n > 170) return NaN;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
      };
      window.sEval = () => {
        if (!window.sStr) return;
        try {
          const degFactor = window.isDeg ? `*(Math.PI/180)` : '';
          const invFactor = window.isDeg ? `*(180/Math.PI)` : '';
          let e = window.sStr
            .replace(/π/g, 'Math.PI')
            .replace(/10\^/g, '10**')
            .replace(/e\^/g, 'Math.E**')
            .replace(/\^/g, '**');

          // Handle both (3+2)! and 5!
          while (/(\([^()]+\)|\d+(?:\.\d+)?)!/.test(e)) {
            e = e.replace(/(\([^()]+\)|\d+(?:\.\d+)?)!/g, 'fact($1)');
          }

          // Balanced parenthesis replacement for nested functions like sin(cos(45))
          e = replaceFuncCall(e, 'asin', (inner) => `(Math.asin(${inner})${invFactor})`);
          e = replaceFuncCall(e, 'acos', (inner) => `(Math.acos(${inner})${invFactor})`);
          e = replaceFuncCall(e, 'atan', (inner) => `(Math.atan(${inner})${invFactor})`);
          e = replaceFuncCall(e, 'sin', (inner) => `Math.sin((${inner})${degFactor})`);
          e = replaceFuncCall(e, 'cos', (inner) => `Math.cos((${inner})${degFactor})`);
          e = replaceFuncCall(e, 'tan', (inner) => `Math.tan((${inner})${degFactor})`);
          e = replaceFuncCall(e, 'log', (inner) => `Math.log10(${inner})`);
          e = replaceFuncCall(e, 'ln', (inner) => `Math.log(${inner})`);
          e = replaceFuncCall(e, 'sqrt', (inner) => `Math.sqrt(${inner})`);

          const ans = Function('fact', '"use strict";return (' + e + ')')(window.fact);
          if (typeof ans !== 'number' || isNaN(ans)) throw new Error('Invalid');
          const clean = Number(ans.toFixed(10));
          document.getElementById('sVal').textContent = clean;
          addHistory('Scientific Calc', `${window.sStr} = ${clean}`);
          window.sStr = String(clean);
          window.sJustEvaluated = true;
        } catch {
          document.getElementById('sVal').textContent = 'Syntax Error';
          window.sJustEvaluated = true;
        }
      };
      break;

    // 17. MATRIX CALCULATOR (Single Matrix + Two-Matrix Operations A+B, A×B)
    case 'matrix':
      toolView.innerHTML = `
        <div class="card-box">
          <div class="tab-bar">
            <button class="tab-btn active" id="mTab1" onclick="switchMatTab(1)">Single Matrix (A)</button>
            <button class="tab-btn" id="mTab2" onclick="switchMatTab(2)">Two Matrices (A + B, A × B)</button>
          </div>
          <label>Matrix Size</label>
          <select id="mSize" onchange="renderMatGrid()">
            <option value="2">2 × 2 Matrix</option>
            <option value="3" selected>3 × 3 Matrix</option>
          </select>
          <label>Matrix A</label>
          <div id="matGridA"></div>
          <div id="matBWrap" class="hidden" style="display:flex;flex-direction:column;gap:8px;">
            <label>Matrix B</label>
            <div id="matGridB"></div>
          </div>
          <button class="btn-primary" id="matRunBtn" onclick="calcMatrix()">Find Det, Rank, Transpose & Inverse</button>
          <div id="matRes" class="result-box hidden"></div>
        </div>`;
      window.matMode = 1;
      window.switchMatTab = (m) => {
        window.matMode = m;
        document.getElementById('mTab1').classList.toggle('active', m === 1);
        document.getElementById('mTab2').classList.toggle('active', m === 2);
        document.getElementById('matBWrap').classList.toggle('hidden', m !== 2);
        document.getElementById('matRunBtn').textContent = m === 1
          ? 'Find Det, Rank, Transpose & Inverse'
          : 'Calculate A + B and A × B';
        document.getElementById('matRes').classList.add('hidden');
      };

      window.renderMatGrid = () => {
        const n = parseInt(document.getElementById('mSize').value);
        let htmlA = `<div class="row-${n}">`;
        let htmlB = `<div class="row-${n}">`;
        for (let i = 0; i < n * n; i++) {
          htmlA += `<input type="number" class="m-cell-a" value="${i % (n + 1) === 0 ? 1 : 0}" style="text-align:center;" />`;
          htmlB += `<input type="number" class="m-cell-b" value="${i % (n + 1) === 0 ? 2 : 1}" style="text-align:center;" />`;
        }
        htmlA += `</div>`;
        htmlB += `</div>`;
        document.getElementById('matGridA').innerHTML = htmlA;
        document.getElementById('matGridB').innerHTML = htmlB;
      };

      window.calcMatrix = () => {
        const n = parseInt(document.getElementById('mSize').value);
        const valsA = [...document.querySelectorAll('.m-cell-a')].map(i => parseFloat(i.value) || 0);
        const fmtMat = (arr, size) => {
          let rows = [];
          for (let r = 0; r < size; r++) {
            rows.push('[ ' + arr.slice(r * size, (r + 1) * size).map(v => Number(v.toFixed(3))).join('   ') + ' ]');
          }
          return rows.join('\n');
        };
        const box = document.getElementById('matRes');

        if (window.matMode === 2) {
          const valsB = [...document.querySelectorAll('.m-cell-b')].map(i => parseFloat(i.value) || 0);
          const sum = valsA.map((v, idx) => v + valsB[idx]);
          const prod = new Array(n * n).fill(0);
          for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
              for (let k = 0; k < n; k++) {
                prod[r * n + c] += valsA[r * n + k] * valsB[k * n + c];
              }
            }
          }
          box.textContent = `Addition (A + B):\n${fmtMat(sum, n)}\n\nMultiplication (A × B):\n${fmtMat(prod, n)}`;
          box.classList.remove('hidden');
          addHistory('Matrix Calculator', `${n}x${n} A+B & A×B computed`);
          return;
        }

        let M = [];
        for (let r = 0; r < n; r++) M.push(valsA.slice(r * n, (r + 1) * n));
        let rank = 0;
        for (let col = 0, row = 0; col < n && row < n; col++) {
          let sel = row;
          for (let i = row; i < n; i++) if (Math.abs(M[i][col]) > Math.abs(M[sel][col])) sel = i;
          if (Math.abs(M[sel][col]) < 1e-9) continue;
          [M[sel], M[row]] = [M[row], M[sel]];
          for (let i = row + 1; i < n; i++) {
            const factor = M[i][col] / M[row][col];
            for (let j = col; j < n; j++) M[i][j] -= factor * M[row][j];
          }
          row++; rank++;
        }

        let det = 0, trans = [], invText = '';
        if (n === 2) {
          const [a, b, c, d] = valsA;
          det = a * d - b * c;
          trans = [a, c, b, d];
          if (Math.abs(det) < 1e-9) invText = 'Inverse does not exist (Singular Matrix, |A| = 0)';
          else invText = fmtMat([d / det, -b / det, -c / det, a / det], 2);
        } else {
          const [a, b, c, d, e, f, g, h, i] = valsA;
          const C00 = e * i - f * h, C01 = -(d * i - f * g), C02 = d * h - e * g;
          const C10 = -(b * i - c * h), C11 = a * i - c * g, C12 = -(a * h - b * g);
          const C20 = b * f - c * e, C21 = -(a * f - c * d), C22 = a * e - b * d;
          det = a * C00 + b * C01 + c * C02;
          trans = [a, d, g, b, e, h, c, f, i];
          if (Math.abs(det) < 1e-9) invText = 'Inverse does not exist (Singular Matrix, |A| = 0)';
          else {
            const adj = [C00, C10, C20, C01, C11, C21, C02, C12, C22];
            invText = fmtMat(adj.map(x => x / det), 3);
          }
        }
        box.textContent = `Determinant |A| = ${Number(det.toFixed(4))}\nRank = ${rank}\n\nTranspose Aᵀ:\n${fmtMat(trans, n)}\n\nInverse A⁻¹:\n${invText}`;
        box.classList.remove('hidden');
        addHistory('Matrix Calculator', `${n}x${n} |A|=${det}, Rank=${rank}`);
      };
      renderMatGrid();
      break;

    // 18. NUMBER SYSTEM CONVERTER
    case 'numsys':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Decimal (Base 10)</label><input type="text" id="nsDec" value="10" oninput="convNum('dec')" /></div>
          <div><label>Binary (Base 2)</label><input type="text" id="nsBin" value="1010" oninput="convNum('bin')" /></div>
          <div><label>Octal (Base 8)</label><input type="text" id="nsOct" value="12" oninput="convNum('oct')" /></div>
          <div><label>Hexadecimal (Base 16)</label><input type="text" id="nsHex" value="A" oninput="convNum('hex')" /></div>
        </div>`;
      window.convNum = (src) => {
        const map = { dec: [10, 'nsDec'], bin: [2, 'nsBin'], oct: [8, 'nsOct'], hex: [16, 'nsHex'] };
        const raw = document.getElementById(map[src][1]).value.trim();
        const num = parseInt(raw, map[src][0]);
        if (isNaN(num)) return;
        if (src !== 'dec') document.getElementById('nsDec').value = num.toString(10);
        if (src !== 'bin') document.getElementById('nsBin').value = num.toString(2);
        if (src !== 'oct') document.getElementById('nsOct').value = num.toString(8);
        if (src !== 'hex') document.getElementById('nsHex').value = num.toString(16).toUpperCase();
      };
      break;

    // 19. QUADRATIC & LINEAR SOLVER (Distinguishes Parallel vs Coincident Lines)
    case 'equation':
      toolView.innerHTML = `
        <div class="card-box">
          <div class="tab-bar">
            <button class="tab-btn active" id="tabQuad" onclick="switchEqTab('quad')">Quadratic (ax²+bx+c)</button>
            <button class="tab-btn" id="tabLin" onclick="switchEqTab('lin')">2-Var Linear (x, y)</button>
          </div>
          <div id="quadPane">
            <label>ax² + bx + c = 0</label>
            <div class="row-3">
              <input type="number" id="eqA" value="1" placeholder="a" oninput="calcQuad()" />
              <input type="number" id="eqB" value="-5" placeholder="b" oninput="calcQuad()" />
              <input type="number" id="eqC" value="6" placeholder="c" oninput="calcQuad()" />
            </div>
          </div>
          <div id="linPane" class="hidden" style="display:flex;flex-direction:column;gap:8px;">
            <label>Eq 1: a₁x + b₁y = c₁</label>
            <div class="row-3">
              <input type="number" id="lA1" value="2" placeholder="a₁" oninput="calcLin()" />
              <input type="number" id="lB1" value="3" placeholder="b₁" oninput="calcLin()" />
              <input type="number" id="lC1" value="13" placeholder="c₁" oninput="calcLin()" />
            </div>
            <label>Eq 2: a₂x + b₂y = c₂</label>
            <div class="row-3">
              <input type="number" id="lA2" value="1" placeholder="a₂" oninput="calcLin()" />
              <input type="number" id="lB2" value="-1" placeholder="b₂" oninput="calcLin()" />
              <input type="number" id="lC2" value="-1" placeholder="c₂" oninput="calcLin()" />
            </div>
          </div>
          <div id="eqRes" class="result-box"></div>
        </div>`;
      window.switchEqTab = (t) => {
        document.getElementById('tabQuad').classList.toggle('active', t === 'quad');
        document.getElementById('tabLin').classList.toggle('active', t === 'lin');
        document.getElementById('quadPane').classList.toggle('hidden', t !== 'quad');
        document.getElementById('linPane').classList.toggle('hidden', t !== 'lin');
        t === 'quad' ? calcQuad() : calcLin();
      };
      window.calcQuad = () => {
        const a = parseFloat(document.getElementById('eqA').value) || 0;
        const b = parseFloat(document.getElementById('eqB').value) || 0;
        const c = parseFloat(document.getElementById('eqC').value) || 0;
        if (a === 0) { document.getElementById('eqRes').textContent = 'Coefficient "a" cannot be 0'; return; }
        const D = b * b - 4 * a * c;
        if (D >= 0) {
          const r1 = (-b + Math.sqrt(D)) / (2 * a), r2 = (-b - Math.sqrt(D)) / (2 * a);
          document.getElementById('eqRes').textContent = `Discriminant (D) = ${D}\nRoot 1 (x₁) = ${Number(r1.toFixed(4))}\nRoot 2 (x₂) = ${Number(r2.toFixed(4))}`;
        } else {
          const real = (-b / (2 * a)).toFixed(3), imag = (Math.sqrt(-D) / (2 * a)).toFixed(3);
          document.getElementById('eqRes').textContent = `Complex Roots (D = ${D}):\nx₁ = ${real} + ${imag}i\nx₂ = ${real} - ${imag}i`;
        }
      };
      window.calcLin = () => {
        const a1 = parseFloat(document.getElementById('lA1').value) || 0, b1 = parseFloat(document.getElementById('lB1').value) || 0, c1 = parseFloat(document.getElementById('lC1').value) || 0;
        const a2 = parseFloat(document.getElementById('lA2').value) || 0, b2 = parseFloat(document.getElementById('lB2').value) || 0, c2 = parseFloat(document.getElementById('lC2').value) || 0;
        const det = a1 * b2 - a2 * b1;
        if (det === 0) {
          const isCoincident = (a1 * c2 === a2 * c1) && (b1 * c2 === b2 * c1);
          document.getElementById('eqRes').textContent = isCoincident
            ? 'Infinite Solutions (Coincident / Overlapping lines)'
            : 'No Solution (Parallel lines)';
        } else {
          const x = (c1 * b2 - c2 * b1) / det;
          const y = (a1 * c2 - a2 * c1) / det;
          document.getElementById('eqRes').textContent = `Unique Solution:\nx = ${Number(x.toFixed(4))}\ny = ${Number(y.toFixed(4))}`;
        }
      };
      calcQuad();
      break;

    // 20. AGE CALCULATOR (With Future Date Check)
    case 'age':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Date of Birth</label><input type="date" id="dobIn" value="2005-01-01" onchange="calcAge()" /></div>
          <div id="ageRes" class="result-box"></div>
        </div>`;
      window.calcAge = () => {
        const dob = new Date(document.getElementById('dobIn').value);
        const now = new Date();
        if (isNaN(dob)) return;
        if (dob > now) {
          document.getElementById('ageRes').textContent = '⚠️ Date of Birth cannot be in the future.';
          return;
        }
        let years = now.getFullYear() - dob.getFullYear();
        let months = now.getMonth() - dob.getMonth();
        let days = now.getDate() - dob.getDate();
        if (days < 0) {
          months--;
          days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        }
        if (months < 0) {
          years--;
          months += 12;
        }
        let nextBday = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
        if (nextBday < now) nextBday.setFullYear(now.getFullYear() + 1);
        const daysToBday = Math.ceil((nextBday - now) / (1000 * 60 * 60 * 24));
        document.getElementById('ageRes').textContent = `Exact Age:\n${years} Years, ${months} Months, ${days} Days\n\nNext Birthday in: ${daysToBday} days`;
      };
      calcAge();
      break;

    // 21. SIP & FD CALCULATOR
    case 'sip':
      toolView.innerHTML = `
        <div class="card-box">
          <div class="tab-bar">
            <button class="tab-btn active" id="tabSip" onclick="switchInvTab('sip')">Monthly SIP</button>
            <button class="tab-btn" id="tabFd" onclick="switchInvTab('fd')">Fixed Deposit (FD)</button>
          </div>
          <div><label id="invAmtLbl">Monthly SIP Amount (₹)</label><input type="number" id="sipAmt" value="2000" oninput="calcInv()" /></div>
          <div class="row-2">
            <div><label>Interest / Return (% p.a.)</label><input type="number" id="sipRate" value="12" step="0.1" oninput="calcInv()" /></div>
            <div><label>Duration (Years)</label><input type="number" id="sipYr" value="10" oninput="calcInv()" /></div>
          </div>
          <div id="sipRes" class="result-box"></div>
        </div>`;
      window.invMode = 'sip';
      window.switchInvTab = (m) => {
        window.invMode = m;
        document.getElementById('tabSip').classList.toggle('active', m === 'sip');
        document.getElementById('tabFd').classList.toggle('active', m === 'fd');
        document.getElementById('invAmtLbl').textContent = m === 'sip' ? 'Monthly SIP Amount (₹)' : 'Total FD Deposit (₹)';
        calcInv();
      };
      window.calcInv = () => {
        const P = parseFloat(document.getElementById('sipAmt').value) || 0;
        const rAnnual = parseFloat(document.getElementById('sipRate').value) || 0;
        const yrs = parseFloat(document.getElementById('sipYr').value) || 1;
        let inv = 0, fv = 0;
        if (window.invMode === 'sip') {
          const i = rAnnual / 12 / 100;
          const n = yrs * 12;
          inv = P * n;
          fv = i === 0 ? inv : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
        } else {
          inv = P;
          fv = P * Math.pow(1 + (rAnnual / 100) / 4, 4 * yrs);
        }
        document.getElementById('sipRes').textContent = `Invested Amount: ₹${Math.round(inv).toLocaleString('en-IN')}\nEst. Interest/Returns: ₹${Math.round(fv - inv).toLocaleString('en-IN')}\nMaturity Value: ₹${Math.round(fv).toLocaleString('en-IN')}`;
      };
      calcInv();
      break;

    // 22. FUEL COST CALCULATOR
    case 'fuel':
      toolView.innerHTML = `
        <div class="card-box">
          <div><label>Trip Distance (km)</label><input type="number" id="fDist" value="100" oninput="calcFuel()" /></div>
          <div class="row-2">
            <div><label>Mileage (km/L)</label><input type="number" id="fMil" value="45" oninput="calcFuel()" /></div>
            <div><label>Fuel Price (₹/L)</label><input type="number" id="fPrice" value="106" oninput="calcFuel()" /></div>
          </div>
          <div id="fRes" class="result-box"></div>
        </div>`;
      window.calcFuel = () => {
        const d = parseFloat(document.getElementById('fDist').value) || 0;
        const m = Math.max(1, parseFloat(document.getElementById('fMil').value) || 1);
        const p = parseFloat(document.getElementById('fPrice').value) || 0;
        const liters = d / m;
        document.getElementById('fRes').textContent = `Fuel Needed: ${liters.toFixed(2)} Liters\nTotal Fuel Cost: ₹${(liters * p).toFixed(2)}`;
      };
      calcFuel();
      break;
  }
}

renderHome();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
