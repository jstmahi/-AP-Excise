/* ═══════════════════════════════════════════════
   AP Excise Case Generator  –  app.js
   UI Logic + Preview + Auto-Correct
════════════════════════════════════════════════ */

// ── Tab Navigation ───────────────────────────────────────
const TAB_TITLES = {
  'tab-page1': 'Page 1: General Info',
  'tab-page2': 'Page 2: Seizures & Lab'
};

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const tabId = item.dataset.tab;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    document.getElementById(tabId).classList.add('active');
    document.getElementById('pageTitle').textContent = TAB_TITLES[tabId] || '';
    if (window.innerWidth <= 768) document.getElementById('sidebar').classList.remove('open');
  });
});

document.getElementById('burgerBtn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// PS Name custom field
document.getElementById('psName').addEventListener('change', function () {
  document.getElementById('customPsGroup').style.display =
    this.value === '__custom__' ? 'block' : 'none';
});

// ── Upload File Labels ───────────────────────────────────
[['fileFIR', 'nameFIR'], ['fileREL', 'nameREL'], ['fileConf', 'nameConf']].forEach(([inp, lbl]) => {
  document.getElementById(inp).addEventListener('change', function () {
    document.getElementById(lbl).textContent = this.files[0]?.name || 'No file selected';
  });
});



// ── Dynamic Staff and Accused Lists ──────────────────────
let staffCount = 0;
function addStaffArea() {
  staffCount++;
  const id = `staffArea_${staffCount}`;
  const div = document.createElement('div');
  div.className = 'dynamic-item form-group full-width';
  div.id = id;
  div.innerHTML = `
    <label style="display:flex; justify-content:space-between; align-items:center;">
      <span>Supporting Staff ${staffCount} Details <small>(Name, Rank, No, Role)</small></span>
      <div>
        <button type="button" class="btn btn-ghost btn-sm mic-btn" title="Click to dictate"><i class="fas fa-microphone"></i></button>
        ${staffCount > 1 ? `<button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('${id}').remove()" title="Remove"><i class="fas fa-trash"></i></button>` : ''}
      </div>
    </label>
    <textarea class="staff-details-input" rows="3" placeholder="e.g. PC 2924 assisted the IO..."></textarea>
  `;
  document.getElementById('staffListContainer').appendChild(div);
}
document.getElementById('btnAddStaff').addEventListener('click', () => addStaffArea());

let accusedCount = 0;
function addAccusedArea() {
  accusedCount++;
  const id = `accusedArea_${accusedCount}`;
  const div = document.createElement('div');
  div.className = 'dynamic-item form-group full-width';
  div.id = id;
  div.innerHTML = `
    <label style="display:flex; justify-content:space-between; align-items:center;">
      <span>Accused ${accusedCount} Details <small>(Name, Age, Father's Name, Caste, Cell No, Aadhar, Address)</small></span>
      <div>
        <button type="button" class="btn btn-ghost btn-sm mic-btn" title="Click to dictate"><i class="fas fa-microphone"></i></button>
        ${accusedCount > 1 ? `<button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('${id}').remove()" title="Remove"><i class="fas fa-trash"></i></button>` : ''}
      </div>
    </label>
    <textarea class="accused-details-input" rows="4" placeholder="e.g. K. Mahesh, age: 28 years..."></textarea>
  `;
  document.getElementById('accusedListContainer').appendChild(div);
}
document.getElementById('btnAddAccused').addEventListener('click', () => addAccusedArea());

// ── Dynamic Seizure List ─────────────────────────────────
let seizureCount = 0;
function addSeizure(data = {}) {
  seizureCount++;
  const id = `seizure_${seizureCount}`;
  const idx = seizureCount;
  const div = document.createElement('div');
  div.className = 'dynamic-item';
  div.id = id;
  div.innerHTML = `
    <div class="dynamic-item-header">
      <span class="item-badge">Item ${idx}</span>
      <button class="btn btn-danger btn-sm" onclick="document.getElementById('${id}').remove()">
        <i class="fas fa-trash"></i> Remove
      </button>
    </div>
    <div class="form-grid">
      <div class="form-group full-width">
        <label style="display:flex; justify-content:space-between; align-items:center;">
          Description of Seized Property
          <button type="button" class="btn btn-ghost btn-sm mic-btn" title="Click to dictate"><i class="fas fa-microphone"></i></button>
        </label>
        <textarea class="sz-desc" rows="2" placeholder="e.g. 09 bottles of SEA HORSES SELECT WHISKY brand each 180 ml">${data.desc || ''}</textarea>
      </div>
      <div class="form-group">
        <label>Quantity</label>
        <input type="number" class="sz-qty" placeholder="e.g. 9" value="${data.qty || ''}"/>
      </div>
      <div class="form-group">
        <label>MRP per Unit (₹)</label>
        <input type="number" class="sz-mrp" placeholder="e.g. 120" value="${data.mrp || ''}"/>
      </div>
      <div class="form-group">
        <label>Total Value (₹)</label>
        <input type="number" class="sz-total" placeholder="Auto-calculated" value="${data.total || ''}" readonly style="background-color: rgba(255, 255, 255, 0.05);"/>
      </div>
      <div class="form-group">
        <label>PS Property Reg. No.</label>
        <input type="text" class="sz-regno" placeholder="e.g. Nil or 01/2025" value="${data.regno || ''}"/>
      </div>
    </div>`;
  document.getElementById('seizureList').appendChild(div);

  const qtyInput = div.querySelector('.sz-qty');
  const mrpInput = div.querySelector('.sz-mrp');
  const totalInput = div.querySelector('.sz-total');

  const calcTotal = () => {
    const q = parseFloat(qtyInput.value) || 0;
    const m = parseFloat(mrpInput.value) || 0;
    if (q > 0 && m > 0) {
      totalInput.value = (q * m).toFixed(2);
    } else {
      totalInput.value = '';
    }
  };

  qtyInput.addEventListener('input', calcTotal);
  mrpInput.addEventListener('input', calcTotal);
}
document.getElementById('btnAddSeizure').addEventListener('click', () => addSeizure());

// Add one default row for each list
addStaffArea();
addAccusedArea();
addSeizure();

// ── Collect Form Data ────────────────────────────────────
function getPS() {
  const v = document.getElementById('psName').value;
  return v === '__custom__' ? document.getElementById('psNameCustom').value.trim() : v;
}

function collectData() {
  const accusedDetailsArray = [...document.querySelectorAll('.accused-details-input')].map(el => el.value.trim()).filter(v => v !== '');
  const accusedDetailsSingle = accusedDetailsArray.join('\n\n');
  
  const staffDetailsArray = [...document.querySelectorAll('.staff-details-input')].map(el => el.value.trim()).filter(v => v !== '');
  const staffDetailsSingle = staffDetailsArray.join('\n\n');

  const seizureItems = [...document.querySelectorAll('#seizureList .dynamic-item')].map(el => ({
    desc: el.querySelector('.sz-desc').value.trim(),
    qty: el.querySelector('.sz-qty').value.trim(),
    mrp: el.querySelector('.sz-mrp').value.trim(),
    total: el.querySelector('.sz-total').value.trim(),
    regno: el.querySelector('.sz-regno').value.trim()
  }));

  const occDateTime = document.getElementById('occDate').value;
  let oD = '', oT = '';
  if (occDateTime) {
    oD = occDateTime.substring(0, 10);
    oT = occDateTime.substring(11);
  }
  
  const infoDateTime = document.getElementById('infoDate').value;
  let iD = '', iT = '';
  if (infoDateTime) {
    iD = infoDateTime.substring(0, 10);
    iT = infoDateTime.substring(11);
  }

  return {
    ps: getPS(),
    dist: document.getElementById('dist').value.trim(),
    year: document.getElementById('firYear').value,
    firNo: document.getElementById('firNo').value.trim(),
    firDate: document.getElementById('firDate').value,
    gdVol: document.getElementById('gdVol').value.trim(),
    gdTime: document.getElementById('gdTime').value,
    courtName: document.getElementById('courtName').value.trim(),
    occDate: oD,
    occTime: oT,
    infoDate: iD,
    infoTime: iT,
    infoType: document.getElementById('infoType').value,
    beatNo: document.getElementById('beatNo').value.trim(),
    directionDist: document.getElementById('directionDist').value.trim(),
    placeAddress: document.getElementById('placeAddress').value.trim(),
    ioName: document.getElementById('ioName').value.trim(),
    ioDesig: document.getElementById('ioDesig').value.trim(),
    ioNo: document.getElementById('ioNo').value.trim(),
    ioPS: document.getElementById('ioPS').value.trim() || getPS(),
    staff: staffDetailsSingle,
    accused: accusedDetailsSingle,
    seizures: seizureItems,
    delayReason: document.getElementById('delayReason').value.trim(),
    firContent: document.getElementById('firContent').value.trim(),
    arrestDate: document.getElementById('arrestDate').value,
    bailDate: document.getElementById('bailDate').value,
    relSentDate: document.getElementById('relSentDate').value,
    relLocation: document.getElementById('relLocation').value.trim(),
    relRecvDate: document.getElementById('relRecvDate').value,
    relReportNo: document.getElementById('relReportNo').value.trim(),
    relReportDate: document.getElementById('relReportDate').value,
    relFindings: document.getElementById('relFindings').value.trim(),
    confPropDate: document.getElementById('confPropDate').value,
    confRecvDate: document.getElementById('confRecvDate').value,
    dcName: document.getElementById('dcName').value.trim(),
    dcRcNo: document.getElementById('dcRcNo').value.trim(),
    confOrderDate: document.getElementById('confOrderDate').value,
    chargeSheetDate: document.getElementById('chargeSheetDate').value,
    templateFileObj: document.getElementById('templateFile').files[0] || null,
    // uploaded file names (for enclosure list)
    fileFIR: document.getElementById('fileFIR').files[0]?.name || null,
    fileREL: document.getElementById('fileREL').files[0]?.name || null,
    fileConf: document.getElementById('fileConf').files[0]?.name || null
  };
}

// ── Helpers ──────────────────────────────────────────────
function fmt(dateStr) {
  if (!dateStr) return '________';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}
function dayName(dateStr) {
  if (!dateStr) return '________';
  return new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'long' });
}
function fmtTime(t) { return t || '________'; }

function accusedLine(a) {
  return a || '________';
}

function seizureSummary(s) {
  let t = s.desc || 'seized articles';
  if (s.qty) t += ` (Qty: ${s.qty})`;
  if (s.mrp) t += `, MRP ₹${s.mrp}/- each`;
  if (s.total) t += `, Total ₹${s.total}/-`;
  return t;
}

// ── Auto-Correct ─────────────────────────────────────────
const CORRECTIONS = {
  'subinspector': 'Sub-Inspector', 'si ': 'S.I. ', 's.i ': 'S.I. ',
  'policstation': 'Police Station', 'policestaion': 'Police Station',
  'honble': 'Hon\'ble', 'excise act': 'Excise Act', 'amendement': 'Amendment',
  'seised': 'seized', 'sieze': 'seize', 'siezed': 'seized', 'liqour': 'liquor',
  'liquour': 'liquor', 'mandel': 'Mandal', 'distirct': 'District', 'kadapa': 'Kadapa',
  'confiscataion': 'confiscation', 'confiscaiton': 'confiscation',
  'proccedings': 'proceedings', 'procedings': 'proceedings', 'chemicle': 'chemical',
  'examinor': 'Examiner', 'chargesheet': 'charge sheet', 'chargsheet': 'charge sheet',
  'witout': 'without', 'withouot': 'without', 'receieved': 'received',
  'recieved': 'received', 'forwared': 'forwarded', 'submited': 'submitted'
};

document.getElementById('btnAutoCorrect').addEventListener('click', () => {
  const fields = document.querySelectorAll('input[type="text"], textarea');
  let fixes = 0;
  fields.forEach(f => {
    let val = f.value;
    Object.entries(CORRECTIONS).forEach(([wrong, right]) => {
      const re = new RegExp(wrong, 'gi');
      if (re.test(val)) { val = val.replace(re, right); fixes++; }
    });
    // Capitalize first letter of sentences
    val = val.replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, pre, c) => pre + c.toUpperCase());
    f.value = val;
  });
  showToast(`✅ Auto-correct complete. ${fixes} correction(s) applied.`, 'success');
});

// ── Preview ───────────────────────────────────────────────
document.getElementById('btnPreview').addEventListener('click', openPreview);
document.getElementById('modalClose').addEventListener('click', closePreview);
document.getElementById('modalCloseBtn').addEventListener('click', closePreview);
document.getElementById('modalDownload').addEventListener('click', () => { closePreview(); triggerDownload(); });
document.getElementById('previewModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closePreview();
});

function openPreview() {
  const d = collectData();
  document.getElementById('previewContent').innerHTML = buildPreviewHTML(d);
  document.getElementById('previewModal').classList.add('open');
}
function closePreview() {
  document.getElementById('previewModal').classList.remove('open');
}

function buildPreviewHTML(d) {
  const fir = `${d.firNo}/${d.year}`;
  const sz0 = d.seizures && d.seizures.length > 0 ? d.seizures[0] : {};

  // Witness list rows
  const lwRows = `
    <tr><td colspan="3">${d.staff.replace(/\n/g, '<br>')}</td></tr>
    <tr><td><b>LW</b></td>
    <td>${d.ioName}<br>${d.ioDesig}<br>${d.ioPS}</td>
    <td>To speak to the facts of arrest of the accused, seizure of property, registration of case, forwarding sample to REL ${d.relLocation}, obtaining REL report, confiscation orders and filing charge sheet.</td></tr>`;

  const enclosures = [];
  if (d.fileFIR) enclosures.push('FIR Copy');
  if (d.fileREL) enclosures.push('REL Report');
  if (d.fileConf) enclosures.push('Confiscation Proceedings');

  return `<div class="preview-doc">
  <div style="background-color: #3b2a00; color: #ffca28; padding: 12px; margin-bottom: 20px; border-radius: 8px; border: 1px solid #ffca28; text-align: center; font-size: 0.9em;">
    <i class="fas fa-info-circle"></i> <b>Note:</b> This is only a data summary preview. The final downloaded .docx file will automatically include all 10+ pages of legal boilerplate, Telugu notices, and formatting based on your uploaded template.
  </div>
  <p class="centered"><b>FORM No. 82 &nbsp;&nbsp;&nbsp; FIRST INFORMATION REPORT</b><br>
  <small>APPM Order No. 470, 500. (Under Section 173 BNSS)</small></p>

  <table>
    <tr><td class="label">Dist:</td><td>${d.dist}</td>
        <td class="label">P.S:</td><td>${d.ps}</td>
        <td class="label">Year</td><td>${d.year}</td></tr>
    <tr><td class="label">FIR No:</td><td>${fir}</td>
        <td class="label">Date</td><td colspan="3">${fmt(d.firDate)}</td></tr>
  </table>

  <table>
    <tr><th colspan="2">2. Act &amp; Sections</th></tr>
    <tr><td>Act: BNS</td><td>Sections: —</td></tr>
    <tr><td colspan="2">Other Acts &amp; Sections: <b>34(A) AP Excise Act (Amendment Act-2020)</b></td></tr>
  </table>

  <table>
    <tr><th colspan="4">3. Occurrence of Offence</th></tr>
    <tr><td>Day: ${dayName(d.occDate)}</td><td>Date: ${fmt(d.occDate)}</td>
        <td>Time: ${fmtTime(d.occTime)}</td><td></td></tr>
  </table>

  <table>
    <tr><th colspan="2">Information Received at PS</th></tr>
    <tr><td>Date: ${fmt(d.infoDate)}</td><td>Time: ${fmtTime(d.infoTime)}</td></tr>
    <tr><td>GD Ref: Vol-${d.gdVol}</td><td>Time: ${fmtTime(d.gdTime)}</td></tr>
  </table>

  <table>
    <tr><th>4. Type of Information</th><td>${d.infoType}</td></tr>
    <tr><th>5. Place of Occurrence</th><td>${d.placeAddress}<br>
    Direction/Distance: ${d.directionDist} &nbsp; Beat No: ${d.beatNo}</td></tr>
  </table>

  <table>
    <tr><th colspan="2">6. Complainant / IO</th></tr>
    <tr><td class="label">Name:</td><td>${d.ioName}</td></tr>
    <tr><td class="label">Occupation:</td><td>${d.ioDesig}, ${d.ioPS}</td></tr>
    <tr><td class="label">Address:</td><td>${d.ioPS}, ${d.dist} district.</td></tr>
  </table>

  <table>
    <tr><th colspan="2">7. Accused Details</th></tr>
    <tr><td colspan="2">${d.accused}</td></tr>
  </table>

  <table>
    <tr><th>8. Delay in Reporting</th><td>${d.delayReason}</td></tr>
    <tr><th>9. Properties Seized</th><td>${d.seizures.map(seizureSummary).join('<br>')}</td></tr>
    <tr><th>12. FIR Content</th><td>${d.firContent}</td></tr>
  </table>

  <div class="section-break">Typed Charge Sheet — CR No. ${fir}</div>
  <p>On <b>${fmt(d.occDate)}</b> at <b>${fmtTime(d.occTime)}</b> hrs, ${d.ioDesig} ${d.ioName} of ${d.ioPS} 
  received credible information that the accused was illegally selling/possessing liquor at 
  ${d.placeAddress}. Thereupon went to the spot and caught the accused red-handed. 
  ${d.seizures.map(seizureSummary).join('; ')} were seized under the cover of police proceedings and the 
  case was registered U/s <b>34(a) AP Excise Amendment Act-2020</b>.</p>
  <br>
  <p>On <b>${fmt(d.relSentDate)}</b>, the sample was forwarded to Govt. Proh. &amp; Excise Laboratory, 
  ${d.relLocation} through the Sub-Divisional Police Officer for chemical analysis. On <b>${fmt(d.relRecvDate)}</b>, 
  the Excise lab report was obtained vide <b>C.E.No.${d.relReportNo} dt.${fmt(d.relReportDate)}</b>, confirming 
  that the samples are <b>${d.relFindings}</b>.</p>
  <br>
  <p>On <b>${fmt(d.confPropDate)}</b>, a proposal for confiscation was sent to the Deputy Commissioner of 
  Proh &amp; Excise, ${d.dist}. On <b>${fmt(d.confRecvDate)}</b>, confiscation proceedings vide 
  <b>RC.No: ${d.dcRcNo} Dt: ${fmt(d.confOrderDate)}</b> were received from DC ${d.dcName}, 
  confiscating the duty paid liquor to the State of Andhra Pradesh.</p>
  <br>
  <p>The accused by his acts has rendered himself liable to be punished U/s 34(a) A.P. Excise Amendment 
  Act – 2020. <b>"Hence the Charge".</b></p>
  <div class="sig-block">(${d.ioName})<br>${d.ioDesig},<br>${d.ps}<br>Date: ${fmt(d.chargeSheetDate)}</div>

  <div class="section-break">Memo of Evidence — CR No. ${fir}</div>
  <table>
    <tr><th>LW</th><th>Witness Details</th><th>Purpose</th></tr>
    ${lwRows}
  </table>
  <div class="sig-block">(${d.ioName})<br>${d.ioDesig}, ${d.ps}<br>Date: ${fmt(d.chargeSheetDate)}</div>



  ${enclosures.length ? `<br><p><b>Enclosures:</b> ${enclosures.map((e, i) => i + 1 + '. ' + e).join(' | ')}</p>` : ''}

  <div class="sig-block">(${d.ioName})<br>${d.ioDesig}, No: ${d.ioNo}<br>${d.ps}<br>Date: ${fmt(d.chargeSheetDate)}</div>
</div>`;
}

// ── Toast ─────────────────────────────────────────────────
function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  t.className = `toast show ${type}`;
  setTimeout(() => t.className = 'toast', 3500);
}

// ── Speech to Text (Microphone Feature) ────────────────────
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  
  let currentMicBtn = null;
  let currentTargetInput = null;

  recognition.onstart = () => {
    if (currentMicBtn) {
      currentMicBtn.classList.add('recording');
      currentMicBtn.innerHTML = '<i class="fas fa-microphone-slash" style="color:#ff4444;"></i>';
    }
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (currentTargetInput) {
      const isTextarea = currentTargetInput.tagName.toLowerCase() === 'textarea';
      if (currentTargetInput.value) {
        currentTargetInput.value += (isTextarea ? '\n' : ' ') + transcript;
      } else {
        currentTargetInput.value = transcript;
      }
    }
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error", event.error);
    showToast("Microphone error: " + event.error, "error");
  };

  recognition.onend = () => {
    if (currentMicBtn) {
      currentMicBtn.classList.remove('recording');
      currentMicBtn.innerHTML = '<i class="fas fa-microphone"></i>';
    }
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.mic-btn');
    if (btn) {
      const group = btn.closest('.form-group');
      if (group) {
        currentTargetInput = group.querySelector('input, textarea');
        currentMicBtn = btn;
        recognition.start();
      }
    }
  });
} else {
  console.warn("Speech recognition not supported in this browser.");
}

// ── Download button ───────────────────────────────────────
document.getElementById('btnDownload').addEventListener('click', triggerDownload);

async function triggerDownload() {
  showToast('⏳ Generating document…');
  try {
    await generateDocx(collectData());
    showToast('✅ Document downloaded successfully!', 'success');
  } catch (err) {
    console.error(err);
    showToast('❌ Generation failed: ' + err.message, 'error');
  }
}
