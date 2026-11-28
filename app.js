// =========================================================================
// APPLICATION STATE & PERSISTENCE (LocalStorage + PWA Android Ready)
// =========================================================================

const STORAGE_KEY = 'previdenciario_pwa_state_v1';

const DEFAULT_STATE = {
  completedModules: [],
  selectedSegurado: `empregado`,
  benefitFilter: `all`,
  recallMode: false,
  srsIndex: 0,
  srsFilter: `all`,
  srsProgress: {},
  quizSource: `all`,
  quizTopic: `all`,
  quizIndex: 0,
  quizAnswers: {}
};

let appState = Object.assign({}, DEFAULT_STATE);
let transitionChartInstance = null;
let pensionChartInstance = null;
let deferredInstallPrompt = null;
let swWaitingWorker = null;
let resetArmTimer = null;

function getThemeColor(token) {
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
}

function setStatusMessage(msg) {
  const statusEl = document.getElementById('global-status');
  if (statusEl) statusEl.textContent = msg;
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

async function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        appState = Object.assign({}, DEFAULT_STATE, parsed);
        return;
      }
    }
  } catch (err) {
    // Fallback if storage is unavailable
  }

  if (window.notebookAppApi && typeof window.notebookAppApi.getAppState === 'function') {
    try {
      const saved = await window.notebookAppApi.getAppState();
      if (saved && typeof saved === 'object') {
        appState = Object.assign({}, DEFAULT_STATE, saved);
      }
    } catch (err) {
      // Ignore outside host
    }
  }
}

async function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    // Storage quota or private mode
  }

  if (window.notebookAppApi && typeof window.notebookAppApi.setAppState === 'function') {
    try {
      await window.notebookAppApi.setAppState(appState);
    } catch (err) {
      // Ignore outside host
    }
  }
}

function updateGlobalKPIs() {
  const doneCount = appState.completedModules.length;
  const kpiModules = document.getElementById('kpi-modules');
  if (kpiModules) kpiModules.textContent = `${doneCount} / 6`;

  const modIds = ['mod-1', 'mod-2', 'mod-3', 'mod-4', 'mod-5', 'mod-6'];
  modIds.forEach((id, idx) => {
    const nav = document.getElementById(`nav-${id}`);
    const btn = document.getElementById(`btn-done-${id}`);
    const isDone = appState.completedModules.includes(id);
    if (nav) nav.classList.toggle('is-done', isDone);
    if (btn) {
      btn.textContent = isDone ? `Bloco 0${idx + 1} Dominado (Desmarcar)` : `Marcar Bloco 0${idx + 1} como Dominado`;
      btn.classList.toggle('btn-active', isDone);
      btn.classList.toggle('btn-secondary', !isDone);
    }
  });

  const answeredIds = Object.keys(appState.quizAnswers);
  let correctCount = 0;
  answeredIds.forEach(qId => {
    const q = QUIZ_BANK.find(item => item.id === qId);
    if (q && appState.quizAnswers[qId] === q.answer) correctCount++;
  });
  const kpiQuiz = document.getElementById('kpi-quiz');
  const kpiAcc = document.getElementById('kpi-accuracy');
  if (kpiQuiz) kpiQuiz.textContent = `${answeredIds.length} / ${QUIZ_BANK.length}`;
  if (kpiAcc) {
    if (answeredIds.length === 0) {
      kpiAcc.textContent = `Precisão: —`;
    } else {
      const pct = Math.round((correctCount / answeredIds.length) * 100);
      kpiAcc.textContent = `Precisão: ${pct}% (${correctCount} acertos)`;
    }
  }

  const srsKeys = Object.keys(appState.srsProgress);
  let mastered = 0;
  srsKeys.forEach(k => {
    if (appState.srsProgress[k] && appState.srsProgress[k].box >= 3) mastered++;
  });
  const pending = SRS_DECK.length - mastered;
  const kpiSrs = document.getElementById('kpi-srs');
  const kpiSrsMastered = document.getElementById('kpi-srs-mastered');
  if (kpiSrs) kpiSrs.textContent = `${pending} em revisão`;
  if (kpiSrsMastered) kpiSrsMastered.textContent = `${mastered} de ${SRS_DECK.length} consolidados`;
}

function toggleModuleDone(modId) {
  const idx = appState.completedModules.indexOf(modId);
  if (idx === -1) {
    appState.completedModules.push(modId);
  } else {
    appState.completedModules.splice(idx, 1);
  }
  updateGlobalKPIs();
  persistState();
}

function disarmResetButton(btn) {
  if (!btn) return;
  btn.dataset.armed = 'false';
  btn.innerHTML = `<i data-lucide="rotate-ccw" aria-hidden="true" style="width:16px;height:16px;"></i><span>Reiniciar Progresso</span>`;
  refreshIcons();
}

function handleResetProgress(btn) {
  if (!btn) return;
  if (btn.dataset.armed !== 'true') {
    btn.dataset.armed = 'true';
    btn.innerHTML = `<i data-lucide="alert-triangle" aria-hidden="true" style="width:16px;height:16px;"></i><span>Toque novamente para confirmar</span>`;
    refreshIcons();
    clearTimeout(resetArmTimer);
    resetArmTimer = setTimeout(() => disarmResetButton(btn), 5000);
    return;
  }

  clearTimeout(resetArmTimer);
  disarmResetButton(btn);
  appState = Object.assign({}, DEFAULT_STATE, {
    completedModules: [],
    srsProgress: {},
    quizAnswers: {}
  });
  renderSeguradoExplorer();
  renderBenefitsMatrix();
  renderFlashcard();
  renderQuizQuestion();
  updateGlobalKPIs();
  persistState();
  setStatusMessage(`Progresso reiniciado. Pronto para novo ciclo de estudo.`);
}

async function exportStudyNotes() {
  const lines = [
    `CADERNO DE REVISÃO — DIREITO PREVIDENCIÁRIO`,
    `Data de exportação: ${new Date().toLocaleDateString('pt-BR')}`,
    `Blocos dominados: ${appState.completedModules.length}/6`,
    `Questões respondidas: ${Object.keys(appState.quizAnswers).length}/${QUIZ_BANK.length}`,
    ``,
    `=== QUESTÕES PARA REVISAR (ERRADAS OU PENDENTES) ===`
  ];
  QUIZ_BANK.forEach(q => {
    const ans = appState.quizAnswers[q.id];
    if (ans === undefined || ans !== q.answer) {
      lines.push(`\n[${q.examLabel}] ${q.stem}`);
      lines.push(`Gabarito: ${q.options[q.answer]}`);
      lines.push(`Fundamento: ${q.explanation}`);
    }
  });
  const content = lines.join(`\n`);
  const filename = 'caderno_revisao_previdenciario.txt';

  if (window.notebookAppApi && typeof window.notebookAppApi.triggerFileDownload === 'function') {
    window.notebookAppApi.triggerFileDownload({
      content,
      contentType: 'text/plain',
      encoding: 'UTF-8',
      filename
    });
    setStatusMessage(`Caderno de revisão exportado (${lines.length} linhas).`);
    return;
  }

  // Standard browser / Android PWA Blob download
  try {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setStatusMessage(`Caderno de revisão baixado (${filename}).`);
  } catch (err) {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Caderno de Revisão — Direito Previdenciário',
          text: content.slice(0, 4000)
        });
        setStatusMessage(`Caderno compartilhado.`);
        return;
      } catch (shareErr) {
        // User cancelled share
      }
    }
    setStatusMessage(`Não foi possível baixar o arquivo neste dispositivo.`);
  }
}

// =========================================================================
// MODULE 01: SEGURADOS & CASO 2 (ANA)
// =========================================================================
function renderSeguradoExplorer() {
  const listEl = document.getElementById('segurado-buttons');
  const detailEl = document.getElementById('segurado-detail');
  if (!listEl || !detailEl) return;

  listEl.innerHTML = SEGURADOS_DATA.map(seg => {
    const isSel = seg.id === appState.selectedSegurado;
    return `
      <button type="button" role="tab" aria-selected="${isSel ? 'true' : 'false'}" class="segurado-btn ${isSel ? 'is-selected' : ''}" onclick="selectSegurado('${seg.id}')">
        <span>${seg.name}</span>
        <span class="tag">${seg.badge}</span>
      </button>
    `;
  }).join('');

  const active = SEGURADOS_DATA.find(s => s.id === appState.selectedSegurado) || SEGURADOS_DATA[0];
  detailEl.innerHTML = `
    <div class="figure-label">${active.badge}</div>
    <h3 class="subhead" style="margin-bottom: var(--space-md);">${active.name}</h3>
    <div style="display:grid; gap: var(--space-sm);">
      <div><strong>Carência no Salário-Maternidade:</strong> ${active.maternidade}</div>
      <div><strong>Direito ao Salário-Família:</strong> ${active.salarioFamilia}</div>
      <div><strong>Incapacidade / Afastamento:</strong> ${active.custeio15}</div>
      <div><strong>Período de Graça:</strong> ${active.grace}</div>
      <div style="margin-top: var(--space-xs); padding: var(--space-sm) var(--space-md); background: var(--tag-warm-bg); border-radius: var(--rounded); color: var(--tertiary);">
        <strong>Pegadinha de Prova:</strong> ${active.trap}
      </div>
    </div>
  `;
}

function selectSegurado(id) {
  appState.selectedSegurado = id;
  renderSeguradoExplorer();
  persistState();
}

function updateGraceSimulator() {
  const baseEl = document.getElementById('grace-base');
  const c120El = document.getElementById('grace-120');
  const unempEl = document.getElementById('grace-unemp');
  const timelineEl = document.getElementById('grace-timeline');
  if (!baseEl || !c120El || !unempEl || !timelineEl) return;

  const base = parseInt(baseEl.value, 10) || 12;
  const add120 = base === 12 ? (parseInt(c120El.value, 10) || 0) : 0;
  const addUnemp = base === 12 ? (parseInt(unempEl.value, 10) || 0) : 0;
  const totalMonths = base + add120 + addUnemp;

  const endYear = 2026 + Math.floor((2 + totalMonths) / 12);
  const endMonthIdx = (2 + totalMonths) % 12;
  const monthNames = [`Jan`, `Fev`, `Mar`, `Abr`, `Mai`, `Jun`, `Jul`, `Ago`, `Set`, `Out`, `Nov`, `Dez`];
  const endDateLabel = `${monthNames[endMonthIdx]}/${endYear}`;

  timelineEl.innerHTML = `
    <div class="timeline-node">
      <div class="figure-label">Marco 01</div>
      <strong>31/03/2026</strong>
      <div style="font-size:0.88rem; color:var(--on-surface-variant);">Rescisão após 4 anos de CLT</div>
    </div>
    <div class="timeline-node is-highlight">
      <div class="figure-label">Marco 02 · Fato Gerador</div>
      <strong>Agosto/2026 (Mês 5)</strong>
      <div style="font-size:0.88rem; color:var(--positive); font-weight:600;">Parto dentro do período de graça</div>
    </div>
    <div class="timeline-node">
      <div class="figure-label">Prazo Total Simulado</div>
      <strong>${totalMonths} meses</strong>
      <div style="font-size:0.88rem; color:var(--on-surface-variant);">Término previsto: ${endDateLabel} (+ prorrogação até dia 15 do mês seguinte)</div>
    </div>
  `;
}

function renderCaseQuestions(containerId, items, prefix) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = items.map((item, idx) => `
    <div class="case-item">
      <button type="button" class="case-prompt" aria-expanded="false" aria-controls="ans-${prefix}-${idx}" onclick="toggleCaseAnswer('${prefix}-${idx}', this)">
        <span>${item.q}</span>
        <span class="tag tag-slate">Revelar Resposta</span>
      </button>
      <div class="case-answer" id="ans-${prefix}-${idx}">
        <p>${item.a}</p>
      </div>
    </div>
  `).join('');
}

function toggleCaseAnswer(key, btn) {
  const ans = document.getElementById(`ans-${key}`);
  if (!ans) return;
  const isOpen = ans.classList.toggle('is-open');
  if (btn) {
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    const tag = btn.querySelector('.tag');
    if (tag) tag.textContent = isOpen ? `Ocultar Resposta` : `Revelar Resposta`;
  }
}

// =========================================================================
// MODULE 02: EC 103/2019 TRANSITION CALCULATOR
// =========================================================================
function loadTransitionPreset(preset) {
  const sex = document.getElementById('tr-sex');
  const age = document.getElementById('tr-age');
  const contrib = document.getElementById('tr-contrib');
  const c2019 = document.getElementById('tr-contrib2019');
  if (!sex || !age || !contrib || !c2019) return;

  if (preset === 'jurema') {
    sex.value = 'F';
    age.value = 58;
    contrib.value = 30;
    c2019.value = 23;
  } else if (preset === 'homem2026') {
    sex.value = 'M';
    age.value = 60;
    contrib.value = 35;
    c2019.value = 28;
  } else if (preset === 'pedagio50') {
    sex.value = 'M';
    age.value = 57;
    contrib.value = 36;
    c2019.value = 33.5;
  }
  updateTransitionCalculator();
}

function updateTransitionCalculator() {
  const sexEl = document.getElementById('tr-sex');
  const ageEl = document.getElementById('tr-age');
  const contribEl = document.getElementById('tr-contrib');
  const c2019El = document.getElementById('tr-contrib2019');
  const tbody = document.getElementById('transition-tbody');
  const insightEl = document.getElementById('transition-insight');
  if (!sexEl || !ageEl || !contribEl || !c2019El || !tbody || !insightEl) return;

  const sex = sexEl.value;
  const age2026 = Math.min(85, Math.max(30, parseFloat(ageEl.value) || 58));
  const contrib2026 = Math.min(55, Math.max(0, parseFloat(contribEl.value) || 30));
  const contrib2019 = Math.min(50, Math.max(0, parseFloat(c2019El.value) || 23));

  const minContrib = sex === 'M' ? 35 : 30;
  const ptsTarget2026 = sex === 'M' ? 103 : 93;
  const ptsCap = sex === 'M' ? 105 : 100;
  const ageProg2026 = sex === 'M' ? 64.5 : 59.5;
  const ageProgCap = sex === 'M' ? 65 : 62;
  const ped50Min2019 = sex === 'M' ? 33 : 28;
  const ped100Age = sex === 'M' ? 60 : 57;

  // 1. Pontos
  let yearPontos = null;
  let agePontos = null;
  for (let y = 0; y <= 30; y++) {
    const curAge = age2026 + y;
    const curContrib = contrib2026 + y;
    const reqPts = Math.min(ptsCap, ptsTarget2026 + y);
    if (curContrib >= minContrib && (curAge + curContrib) >= reqPts) {
      yearPontos = 2026 + y;
      agePontos = +curAge.toFixed(1);
      break;
    }
  }

  // 2. Idade Progressiva
  let yearIdadeProg = null;
  let ageIdadeProg = null;
  for (let y = 0; y <= 30; y++) {
    const curAge = age2026 + y;
    const curContrib = contrib2026 + y;
    const reqAge = Math.min(ageProgCap, ageProg2026 + y * 0.5);
    if (curContrib >= minContrib && curAge >= reqAge) {
      yearIdadeProg = 2026 + y;
      ageIdadeProg = +curAge.toFixed(1);
      break;
    }
  }

  // 3. Pedágio 50%
  const eligiblePed50 = contrib2019 > ped50Min2019;
  let yearPed50 = null;
  let agePed50 = null;
  if (eligiblePed50) {
    const falta2019 = Math.max(0, minContrib - contrib2019);
    const totalNeeded = minContrib + falta2019 * 0.5;
    const remYears = Math.max(0, totalNeeded - contrib2026);
    yearPed50 = Math.ceil(2026 + remYears);
    agePed50 = +(age2026 + remYears).toFixed(1);
  }

  // 4. Pedágio 100%
  const falta100 = Math.max(0, minContrib - contrib2019);
  const totalNeeded100 = minContrib + falta100;
  const remContrib100 = Math.max(0, totalNeeded100 - contrib2026);
  const remAge100 = Math.max(0, ped100Age - age2026);
  const wait100 = Math.max(remContrib100, remAge100);
  const yearPed100 = Math.ceil(2026 + wait100);
  const agePed100 = +(age2026 + wait100).toFixed(1);

  const baseRmiPct = (c) => {
    const excess = Math.max(0, Math.floor(c - (sex === 'M' ? 20 : 15)));
    return `${60 + excess * 2}% da média`;
  };

  const rows = [
    {
      name: `Pontos (Art. 15)`,
      req2026: `${ptsTarget2026} pts + ${minContrib}a contrib.`,
      year: yearPontos || '—',
      ageAt: agePontos,
      rmi: yearPontos ? `${baseRmiPct(contrib2026 + (yearPontos - 2026))}` : `Não atingido no horizonte`
    },
    {
      name: `Idade Progressiva (Art. 16)`,
      req2026: `${ageProg2026}a + ${minContrib}a contrib.`,
      year: yearIdadeProg || '—',
      ageAt: ageIdadeProg,
      rmi: yearIdadeProg ? `${baseRmiPct(contrib2026 + (yearIdadeProg - 2026))}` : `Não atingido no horizonte`
    },
    {
      name: `Pedágio 50% (Art. 17)`,
      req2026: `Exige >${ped50Min2019}a em 13/11/2019`,
      year: eligiblePed50 ? yearPed50 : `Inelegível`,
      ageAt: eligiblePed50 ? agePed50 : null,
      rmi: eligiblePed50 ? `100% média × Fator Prev.` : `Faltavam >2 anos em 2019`
    },
    {
      name: `Pedágio 100% (Art. 20)`,
      req2026: `${ped100Age}a fixos + dobro do que faltava`,
      year: yearPed100,
      ageAt: agePed100,
      rmi: `100% da média integral (sem redutor)`
    }
  ];

  tbody.innerHTML = rows.map(r => `
    <tr>
      <td><strong>${r.name}</strong></td>
      <td>${r.req2026}</td>
      <td class="num"><strong>${r.year}</strong>${r.ageAt ? ` (${r.ageAt}a)` : ``}</td>
      <td>${r.rmi}</td>
    </tr>
  `).join('');

  const validYears = rows.filter(r => typeof r.year === 'number');
  validYears.sort((a, b) => a.year - b.year);
  const fastest = validYears[0];
  if (fastest) {
    insightEl.innerHTML = `
      <strong>Diagnóstico Estratégico:</strong> A regra mais rápida para este perfil é <strong>${fastest.name}</strong> em <strong>${fastest.year}</strong> (${fastest.ageAt} anos), com renda de <strong>${fastest.rmi}</strong>. Observe que em 2026 o segurado soma <strong>${(age2026 + contrib2026).toFixed(1)} pontos</strong>.
    `;
  } else {
    insightEl.innerHTML = `
      <strong>Diagnóstico Estratégico:</strong> Ajuste a idade ou o tempo de contribuição para simular a elegibilidade no horizonte de 30 anos.
    `;
  }

  const canvas = document.getElementById('transition-chart');
  if (!canvas || typeof Chart === 'undefined') return;
  const dataYears = rows.map(r => typeof r.year === 'number' ? r.year : null);
  const colors = [
    getThemeColor('--data-1'),
    getThemeColor('--data-2'),
    getThemeColor('--data-3'),
    getThemeColor('--data-4')
  ];

  if (transitionChartInstance) transitionChartInstance.destroy();
  transitionChartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.name.split(' (')[0]),
      datasets: [{
        label: 'Ano de Elegibilidade',
        data: dataYears,
        backgroundColor: colors,
        borderRadius: 2
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          min: 2025,
          suggestedMax: 2036,
          ticks: { stepSize: 1 },
          grid: { color: getThemeColor('--outline-variant') }
        },
        y: {
          grid: { display: false }
        }
      }
    }
  });
}

// =========================================================================
// MODULE 03: BENEFITS MATRIX, PENSION SIMULATOR, SF & AUX-RECLUSÃO
// =========================================================================
function filterBenefitsMatrix(filterKey, btn) {
  appState.benefitFilter = filterKey;
  const ids = ['flt-all', 'flt-nocarencia', 'flt-carencia', 'flt-baixarenda', 'flt-ec103'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('btn-active');
      el.classList.add('btn-secondary');
    }
  });
  if (btn) {
    btn.classList.remove('btn-secondary');
    btn.classList.add('btn-active');
  }
  renderBenefitsMatrix();
}

function toggleMatrixRecall() {
  appState.recallMode = !appState.recallMode;
  const btn = document.getElementById('btn-recall-matrix');
  if (btn) {
    btn.innerHTML = appState.recallMode
      ? `<i data-lucide="eye" aria-hidden="true" style="width:16px;height:16px;"></i><span>Sair do Modo Recuperação</span>`
      : `<i data-lucide="eye-off" aria-hidden="true" style="width:16px;height:16px;"></i><span>Modo Recuperação Ativa</span>`;
    btn.classList.toggle('btn-active', appState.recallMode);
    btn.classList.toggle('btn-gold', !appState.recallMode);
    refreshIcons();
  }
  renderBenefitsMatrix();
}

function revealCell(cell) {
  if (cell) cell.classList.remove('is-masked');
}

function renderBenefitsMatrix() {
  const tbody = document.getElementById('benefits-matrix-tbody');
  if (!tbody) return;
  const filtered = appState.benefitFilter === 'all'
    ? BENEFITS_MATRIX
    : BENEFITS_MATRIX.filter(b => b.tags.includes(appState.benefitFilter));

  const maskCls = appState.recallMode ? 'recall-cell is-masked' : '';
  tbody.innerHTML = filtered.map(b => `
    <tr>
      <td><strong>${b.name}</strong></td>
      <td>${b.beneficiaries}</td>
      <td class="${maskCls}" onclick="revealCell(this)">${b.carencia}</td>
      <td class="${maskCls}" onclick="revealCell(this)">${b.rmi}</td>
      <td class="${maskCls}" onclick="revealCell(this)">${b.critical}</td>
    </tr>
  `).join('');
}

function loadPensionPreset(preset) {
  const base = document.getElementById('pen-base');
  const deps = document.getElementById('pen-deps');
  const age = document.getElementById('pen-age');
  const union = document.getElementById('pen-union');
  if (!base || !deps || !age || !union) return;

  if (preset === 'caso1') {
    base.value = 3000;
    deps.value = 2;
    age.value = 34;
    union.value = 'ok';
  } else if (preset === 'gordura') {
    base.value = 3000;
    deps.value = 6;
    age.value = 46;
    union.value = 'ok';
  } else if (preset === 'acidente') {
    base.value = 2500;
    deps.value = 1;
    age.value = 21;
    union.value = 'accident';
  }
  updatePensionSimulator();
}

function getDurationByAge(age) {
  if (age < 22) return `3 anos`;
  if (age <= 27) return `6 anos`;
  if (age <= 30) return `10 anos`;
  if (age <= 41) return `15 anos`;
  if (age <= 44) return `20 anos`;
  return `Vitalícia`;
}

function updatePensionSimulator() {
  const baseEl = document.getElementById('pen-base');
  const depsEl = document.getElementById('pen-deps');
  const ageEl = document.getElementById('pen-age');
  const unionEl = document.getElementById('pen-union');
  const kpisEl = document.getElementById('pension-kpis');
  const durEl = document.getElementById('pension-duration-box');
  if (!baseEl || !depsEl || !ageEl || !unionEl || !kpisEl || !durEl) return;

  const base = Math.max(1621, parseFloat(baseEl.value) || 3000);
  const deps = Math.max(1, Math.min(8, parseInt(depsEl.value, 10) || 2));
  const age = Math.max(16, Math.min(100, parseInt(ageEl.value, 10) || 34));
  const union = unionEl.value;

  const rawPct = 50 + deps * 10;
  const effectivePct = Math.min(100, rawPct);
  const monthlyValue = (base * effectivePct) / 100;
  const perCapita = monthlyValue / deps;

  const durationText = union === 'short' ? `4 meses (regra restritiva)` : `${getDurationByAge(age)} (tabela etária)`;

  kpisEl.innerHTML = `
    <div class="figure-card">
      <div class="figure-label">Soma Teórica vs. Aplicada</div>
      <div class="value">${effectivePct}%</div>
      <div class="dossier-meta" style="margin-top:var(--space-xs);">Cálculo: 50% + (${deps} × 10%) = ${rawPct}%</div>
    </div>
    <div class="figure-card">
      <div class="figure-label">Valor Global da Pensão</div>
      <div class="value">R$ ${monthlyValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
      <div class="dossier-meta" style="margin-top:var(--space-xs);">Cota individual: R$ ${perCapita.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
    </div>
    <div class="figure-card">
      <div class="figure-label">Duração (Cônjuge/Companheiro)</div>
      <div class="value" style="font-size:1.55rem;">${durationText}</div>
      <div class="dossier-meta" style="margin-top:var(--space-xs);">Idade na data do óbito: ${age} anos</div>
    </div>
  `;

  if (union === 'short') {
    durEl.innerHTML = `
      <strong>Atenção à Regra dos 4 Meses:</strong> Como não foram preenchidas as 18 contribuições ou os 2 anos de casamento/união estável (e o óbito não foi acidentário), a pensão do cônjuge/companheiro cessa em <strong>4 meses</strong>.
    `;
  } else if (union === 'accident') {
    durEl.innerHTML = `
      <strong>Exceção Acidentária Aplicada (Q16):</strong> O óbito decorrente de acidente de qualquer natureza ou doença do trabalho <strong>afasta</strong> as exigências prévias de 18 contribuições e 2 anos de união, aplicando diretamente a tabela de idades (${durationText}).
    `;
  } else {
    durEl.innerHTML = `
      <strong>Regra das Cotas (EC 103/2019):</strong> ${rawPct > 100 ? `Como a soma teórica (${rawPct}%) supera 100%, há "gordura" matemática absorvendo as primeiras saídas de dependentes.` : `Não há redistribuição de cotas: cada dependente que completa 21 anos reduz o valor global em 10 pontos percentuais.`}
    `;
  }

  const labels = [];
  const series = [];
  for (let d = deps; d >= 1; d--) {
    labels.push(`${d} dep.`);
    series.push(Math.min(100, 50 + d * 10));
  }
  const canvas = document.getElementById('pension-chart');
  if (!canvas || typeof Chart === 'undefined') return;
  if (pensionChartInstance) pensionChartInstance.destroy();
  pensionChartInstance = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: '% da Base',
        data: series,
        borderColor: getThemeColor('--data-1'),
        backgroundColor: getThemeColor('--secondary-soft'),
        borderWidth: 2.5,
        pointRadius: 5,
        tension: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          min: 40,
          max: 110,
          ticks: { callback: v => `${v}%` },
          grid: { color: getThemeColor('--outline-variant') }
        },
        x: { grid: { display: false } }
      }
    }
  });
}

function updateSalarioFamilia() {
  const remEl = document.getElementById('sf-rem');
  const kidsEl = document.getElementById('sf-kids');
  const catEl = document.getElementById('sf-cat');
  const resEl = document.getElementById('sf-result');
  if (!remEl || !kidsEl || !catEl || !resEl) return;

  const rem = Math.max(0, parseFloat(remEl.value) || 0);
  const kids = Math.max(0, parseInt(kidsEl.value, 10) || 0);
  const cat = catEl.value;
  const teto = 1980.38;
  const cota = 67.54;

  if (cat === 'ci') {
    resEl.innerHTML = `<strong style="color:var(--error);">Indevido:</strong> Contribuinte individual, facultativo e segurado especial não fazem jus ao salário-família (rol taxativo do art. 65 da Lei 8.213/91).`;
    return;
  }
  if (rem > teto) {
    resEl.innerHTML = `<strong style="color:var(--error);">R$ 0,00 no mês (Sistema Tudo ou Nada):</strong> A remuneração de R$ ${rem.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} ultrapassou o teto de R$ 1.980,38. Se no mês seguinte retornar ao limite, o direito é retomado automaticamente.`;
    return;
  }
  const total = kids * cota;
  resEl.innerHTML = `<strong style="color:var(--positive);">Devido: R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong> (${kids} cota(s) de R$ 67,54). Carência zero. Lembrete: empregado doméstico dispensa atestado escolar e vacinação (basta certidão de nascimento).`;
}

function updateAuxilioReclusao() {
  const regEl = document.getElementById('ar-regime');
  const stEl = document.getElementById('ar-status');
  const resEl = document.getElementById('ar-result');
  if (!regEl || !stEl || !resEl) return;

  const reg = regEl.value;
  const st = stEl.value;

  if (reg === 'semiaberto') {
    resEl.innerHTML = `<strong style="color:var(--error);">Benefício Indevido:</strong> A EC nº 103/2019 restringiu o auxílio-reclusão exclusivamente ao <strong>regime fechado</strong>.`;
    return;
  }
  if (st === 'faccao') {
    resEl.innerHTML = `<strong style="color:var(--error);">Benefício Indevido (Lei Antifacção — Março/2026):</strong> Há vedação legal objetiva para prisões por integração a organização criminosa ultraviolenta, milícia privada ou grupo paramilitar (há crítica doutrinária pela intranscendência da pena, art. 5º, XLV, CF).`;
    return;
  }
  if (st === 'aposentado') {
    resEl.innerHTML = `<strong style="color:var(--error);">Benefício Bloqueado:</strong> A manutenção de remuneração ou percepção de aposentadoria/benefício ativo pelo segurado preso impede o pagamento do auxílio-reclusão.`;
    return;
  }
  if (st === 'desempregado') {
    resEl.innerHTML = `<strong style="color:var(--positive);">Benefício Devido (1 SM rateado):</strong> Pelo <strong>Tema 896/STJ</strong>, ausência de salários nos últimos 12 meses gera média R$ 0,00, enquadrando automaticamente como baixa renda (mantendo a exigência de 24 contribuições e qualidade de segurado).`;
    return;
  }
  resEl.innerHTML = `<strong style="color:var(--positive);">Benefício Devido (1 SM rateado):</strong> Presentes regime fechado, carência de 24 contribuições e média dos últimos 12 meses dentro do limite de baixa renda. Trabalho remunerado dentro do presídio não cancela o benefício.`;
}

// =========================================================================
// MODULE 04: BPC / LOAS CALCULATOR
// =========================================================================
function loadBpcPreset() {
  const m = document.getElementById('bpc-members');
  const w = document.getElementById('bpc-work');
  const e = document.getElementById('bpc-elder');
  const i = document.getElementById('bpc-intern');
  const a = document.getElementById('bpc-art20b');
  if (!m || !w || !e || !i || !a) return;
  m.value = 5;
  w.value = 1200;
  e.value = 1621;
  i.value = 800;
  a.value = 'no';
  updateBpcCalculator();
}

function updateBpcCalculator() {
  const mEl = document.getElementById('bpc-members');
  const wEl = document.getElementById('bpc-work');
  const eEl = document.getElementById('bpc-elder');
  const iEl = document.getElementById('bpc-intern');
  const aEl = document.getElementById('bpc-art20b');
  const kpisEl = document.getElementById('bpc-kpis');
  const anaEl = document.getElementById('bpc-analysis');
  if (!mEl || !wEl || !eEl || !iEl || !aEl || !kpisEl || !anaEl) return;

  const members = Math.max(1, parseInt(mEl.value, 10) || 1);
  const work = Math.max(0, parseFloat(wEl.value) || 0);
  const elder = Math.max(0, parseFloat(eEl.value) || 0);
  const intern = Math.max(0, parseFloat(iEl.value) || 0);
  const art20b = aEl.value === 'yes';

  const sm = 1621;
  const limit = art20b ? sm / 2 : sm / 4; // 810.50 vs 405.25

  const trapPerCapita = (work + elder + intern) / members;
  const elderExcluded = elder <= sm ? 0 : elder;
  const legalSum = work + elderExcluded;
  const legalPerCapita = legalSum / members;
  // Lei 13.982/2020 e Art. 20, § 3º, I da LOAS: renda mensal per capita igual ou inferior a 1/4 do SM
  const eligible = legalPerCapita <= limit;

  kpisEl.innerHTML = `
    <div class="figure-card">
      <div class="figure-label">Renda Per Capita Legal</div>
      <div class="value" style="color:${eligible ? 'var(--positive)' : 'var(--error)'};">R$ ${legalPerCapita.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="dossier-meta" style="margin-top:var(--space-xs);">Teto aplicável: R$ ${limit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
    </div>
    <div class="figure-card">
      <div class="figure-label">Armadilha (Soma Bruta Sem Exclusões)</div>
      <div class="value" style="color:var(--on-surface-variant);">R$ ${trapPerCapita.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="dossier-meta" style="margin-top:var(--space-xs);">Erro comum em prova</div>
    </div>
    <div class="figure-card">
      <div class="figure-label">Enquadramento Objetivo</div>
      <div class="value" style="font-size:1.55rem; color:${eligible ? 'var(--positive)' : 'var(--error)'};">${eligible ? 'Autoriza Concessão' : 'Acima do Teto Objetivo'}</div>
      <div class="dossier-meta" style="margin-top:var(--space-xs);">${eligible ? 'Miserabilidade atendida' : 'Cabe flexibilização judicial (STF)'}</div>
    </div>
  `;

  anaEl.innerHTML = `
    <strong>Memória de Cálculo (Art. 20, § 14 e § 9º da LOAS):</strong>
    A bolsa de estágio/aprendizagem (R$ ${intern.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) é excluída.
    ${elder <= sm ? `O benefício de até 1 SM de outro idoso/PCD (R$ ${elder.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) também é excluído.` : `Benefício acima de 1 SM entra no cômputo.`}
    Resta R$ ${legalSum.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} ÷ ${members} pessoas = <strong>R$ ${legalPerCapita.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>.
  `;
}

// =========================================================================
// MODULE 05: SPACED REPETITION DECK (SRS)
// =========================================================================
function getFilteredSrsCards() {
  return appState.srsFilter === 'all'
    ? SRS_DECK
    : SRS_DECK.filter(c => c.topic === appState.srsFilter);
}

function changeSrsFilter() {
  const sel = document.getElementById('srs-topic');
  if (!sel) return;
  appState.srsFilter = sel.value;
  appState.srsIndex = 0;
  renderFlashcard();
  persistState();
}

function renderFlashcard() {
  const cards = getFilteredSrsCards();
  if (cards.length === 0) return;
  if (appState.srsIndex >= cards.length) appState.srsIndex = 0;
  if (appState.srsIndex < 0) appState.srsIndex = cards.length - 1;

  const card = cards[appState.srsIndex];
  const prog = appState.srsProgress[card.id] || { box: 0, intervalText: `Novo cartão` };
  const topicLabels = { ec103: `EC 103/2019`, beneficios: `Benefícios RGPS`, juris: `Jurisprudência & BPC` };

  const tagEl = document.getElementById('srs-topic-tag');
  const metaEl = document.getElementById('srs-meta');
  const frontEl = document.getElementById('srs-front');
  const backTextEl = document.getElementById('srs-back-text');
  const actionsEl = document.getElementById('srs-actions');
  const backEl = document.getElementById('srs-back');
  const flipBtn = document.getElementById('btn-flip-srs');

  if (tagEl) tagEl.textContent = topicLabels[card.topic] || card.topic;
  if (metaEl) metaEl.textContent = `Cartão ${appState.srsIndex + 1} de ${cards.length} · ${prog.intervalText}`;
  if (frontEl) frontEl.textContent = card.front;
  if (backTextEl) backTextEl.textContent = card.back;
  if (backEl) backEl.classList.remove('is-visible');
  if (flipBtn) flipBtn.style.display = 'inline-flex';
  if (actionsEl) {
    actionsEl.innerHTML = `
      <button type="button" class="btn btn-secondary" onclick="rateFlashcard('${card.id}', 1, 'Revisar agora (1 min)')">Errei · 1 min</button>
      <button type="button" class="btn btn-secondary" onclick="rateFlashcard('${card.id}', 2, 'Revisão em 10 min')">Difícil · 10 min</button>
      <button type="button" class="btn btn-secondary" onclick="rateFlashcard('${card.id}', 3, 'Consolidado · 1 dia')">Bom · 1 dia</button>
      <button type="button" class="btn btn-gold" onclick="rateFlashcard('${card.id}', 4, 'Consolidado · 4 dias')">Fácil · 4 dias</button>
    `;
  }

  const summary = document.getElementById('srs-summary-line');
  if (summary) {
    const ratedCount = Object.keys(appState.srsProgress).length;
    summary.textContent = `${ratedCount} de ${SRS_DECK.length} cartões avaliados no seu ciclo de repetição espaçada.`;
  }
}

function flipFlashcard() {
  const back = document.getElementById('srs-back');
  const btn = document.getElementById('btn-flip-srs');
  if (back) back.classList.add('is-visible');
  if (btn) btn.style.display = 'none';
}

function rateFlashcard(cardId, boxScore, intervalText) {
  appState.srsProgress[cardId] = { box: boxScore, intervalText };
  updateGlobalKPIs();
  persistState();
  nextFlashcard();
}

function nextFlashcard() {
  const cards = getFilteredSrsCards();
  appState.srsIndex = (appState.srsIndex + 1) % cards.length;
  renderFlashcard();
  persistState();
}

function prevFlashcard() {
  const cards = getFilteredSrsCards();
  appState.srsIndex = (appState.srsIndex - 1 + cards.length) % cards.length;
  renderFlashcard();
  persistState();
}

// =========================================================================
// MODULE 06: QUIZ / OAB & REVISION BANK
// =========================================================================
function getFilteredQuiz() {
  return QUIZ_BANK.filter(q => {
    const src = appState.quizSource;
    const top = appState.quizTopic;

    if (src === 'oab' && q.source !== 'oab') return false;
    if (src === 'revisao' && q.source !== 'revisao') return false;
    if ((src === 'level1' || src === 'level2' || src === 'level3') && q.level !== src) return false;
    if (src === 'unanswered') {
      const prev = appState.quizAnswers[q.id];
      if (prev !== undefined && prev === q.answer) return false;
    }
    if (top !== 'all' && q.topic !== top) return false;
    return true;
  });
}

function filterQuizBank() {
  const srcEl = document.getElementById('quiz-source');
  const topEl = document.getElementById('quiz-topic');
  if (srcEl) appState.quizSource = srcEl.value;
  if (topEl) appState.quizTopic = topEl.value;
  appState.quizIndex = 0;
  renderQuizQuestion();
  persistState();
}

function renderQuizQuestion() {
  const container = document.getElementById('quiz-container');
  if (!container) return;

  const list = getFilteredQuiz();
  if (list.length === 0) {
    container.innerHTML = `
      <div class="aside-box">
        <strong>Nenhuma questão encontrada neste filtro.</strong>
        <p style="margin-top:var(--space-xs);">Você concluiu todas as questões deste recorte ou os filtros estão muito restritos. Selecione "Banco Completo (50 questões)" para continuar praticando.</p>
      </div>
    `;
    return;
  }

  if (appState.quizIndex >= list.length) appState.quizIndex = 0;
  if (appState.quizIndex < 0) appState.quizIndex = list.length - 1;

  const q = list[appState.quizIndex];
  const userAns = appState.quizAnswers[q.id];
  const hasAnswered = userAns !== undefined;
  const letters = [`A`, `B`, `C`, `D`, `E`];

  const optionsHtml = q.options.map((opt, idx) => {
    let cls = '';
    if (hasAnswered) {
      if (idx === q.answer) cls = 'is-correct';
      else if (idx === userAns) cls = 'is-wrong';
    }
    return `
      <button type="button" class="quiz-option ${cls}" onclick="answerQuizQuestion('${q.id}', ${idx})" ${hasAnswered ? 'disabled' : ''}>
        <span class="quiz-letter">${letters[idx]}</span>
        <span>${opt}</span>
      </button>
    `;
  }).join('');

  let feedbackHtml = '';
  if (hasAnswered) {
    const isRight = userAns === q.answer;
    feedbackHtml = `
      <div class="feedback-panel ${isRight ? 'is-correct' : 'is-wrong'}" role="status" aria-live="polite">
        <strong>${isRight ? 'Resposta Correta!' : `Alternativa Incorreta — Gabarito: ${letters[q.answer]}`}</strong>
        <p style="margin-top: var(--space-xs);">${q.explanation}</p>
        <div style="margin-top: var(--space-sm);">
          <button type="button" class="btn btn-secondary" onclick="retryQuizQuestion('${q.id}')">Refazer esta Questão</button>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="dossier-bar">
      <div class="dossier-left">
        <span class="dossier-pill">${q.examLabel}</span>
        <span class="dossier-meta">Questão ${appState.quizIndex + 1} de ${list.length}</span>
      </div>
      <span class="tag tag-slate">${q.level === 'level1' ? 'Nível 1 · Base' : q.level === 'level2' ? 'Nível 2 · Cálculos & Juris' : 'Nível 3 · OAB'}</span>
    </div>
    <p style="font-weight: 500; max-width: 78ch; margin-bottom: var(--space-md);">${q.stem}</p>
    <div style="display:grid; gap: var(--space-sm);">
      ${optionsHtml}
    </div>
    ${feedbackHtml}
  `;
}

function answerQuizQuestion(qId, optIdx) {
  appState.quizAnswers[qId] = optIdx;
  renderQuizQuestion();
  updateGlobalKPIs();
  persistState();
}

function retryQuizQuestion(qId) {
  delete appState.quizAnswers[qId];
  renderQuizQuestion();
  updateGlobalKPIs();
  persistState();
}

function nextQuestion() {
  const list = getFilteredQuiz();
  if (list.length === 0) return;
  appState.quizIndex = (appState.quizIndex + 1) % list.length;
  renderQuizQuestion();
  persistState();
}

function prevQuestion() {
  const list = getFilteredQuiz();
  if (list.length === 0) return;
  appState.quizIndex = (appState.quizIndex - 1 + list.length) % list.length;
  renderQuizQuestion();
  persistState();
}

// =========================================================================
// PWA ANDROID: INSTALL PROMPT, SERVICE WORKER & CONNECTIVITY
// =========================================================================
function updateOnlineStatus() {
  const pill = document.getElementById('net-status-pill');
  if (!pill) return;
  if (navigator.onLine) {
    pill.textContent = 'Offline Pronto · Online';
    pill.classList.remove('is-offline');
  } else {
    pill.textContent = 'Modo Offline Ativo';
    pill.classList.add('is-offline');
  }
}

function setupPwaInstall() {
  const installBtn = document.getElementById('btn-install-pwa');

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installBtn) installBtn.classList.remove('hidden');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.classList.add('hidden');
    setStatusMessage('Aplicativo instalado na tela inicial do Android!');
  });
}

async function triggerPwaInstall() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  if (choice && choice.outcome === 'accepted') {
    setStatusMessage('Instalação iniciada...');
  }
  deferredInstallPrompt = null;
  const installBtn = document.getElementById('btn-install-pwa');
  if (installBtn) installBtn.classList.add('hidden');
}

function applySwUpdate() {
  if (swWaitingWorker) {
    swWaitingWorker.postMessage({ type: 'SKIP_WAITING' });
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then((registration) => {
        const showUpdateBanner = (worker) => {
          swWaitingWorker = worker;
          const banner = document.getElementById('pwa-update-banner');
          if (banner) banner.classList.add('is-visible');
        };

        if (registration.waiting) {
          showUpdateBanner(registration.waiting);
        }

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(newWorker);
            }
          });
        });
      })
      .catch(() => {
        // Ignore if served from file:// protocol during local inspection
      });

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  });
}

function setupScrollBehavior() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-visible'));
  } else {
    const obs = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    els.forEach(el => obs.observe(el));
  }

  const topBtn = document.getElementById('btn-back-to-top');
  if (topBtn) {
    window.addEventListener('scroll', () => {
      topBtn.classList.toggle('is-visible', window.scrollY > 420);
    }, { passive: true });
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================================================================
// INITIALIZATION
// =========================================================================
async function initApp() {
  await loadState();

  const srsTopicEl = document.getElementById('srs-topic');
  if (srsTopicEl) srsTopicEl.value = appState.srsFilter || 'all';
  const qSrcEl = document.getElementById('quiz-source');
  if (qSrcEl) qSrcEl.value = appState.quizSource || 'all';
  const qTopEl = document.getElementById('quiz-topic');
  if (qTopEl) qTopEl.value = appState.quizTopic || 'all';

  renderSeguradoExplorer();
  updateGraceSimulator();
  renderCaseQuestions('case-2-questions', CASE_2_QUESTIONS, 'c2');
  renderCaseQuestions('case-1-questions', CASE_1_QUESTIONS, 'c1');
  updateTransitionCalculator();
  renderBenefitsMatrix();
  updatePensionSimulator();
  updateSalarioFamilia();
  updateAuxilioReclusao();
  updateBpcCalculator();
  renderFlashcard();
  renderQuizQuestion();
  updateGlobalKPIs();
  setupScrollBehavior();
  setupPwaInstall();
  updateOnlineStatus();

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  refreshIcons();
  registerServiceWorker();

  if (window.notebookAppApi && typeof window.notebookAppApi.notifyAppReady === 'function') {
    window.notebookAppApi.notifyAppReady();
  }
}

document.addEventListener('DOMContentLoaded', initApp);
