/* ============================================================
   APP LOGIC — FICHA DE ARSENAL (Deus da Guerra)
   ============================================================ */

(() => {
  const STORAGE_KEY = 'ficha_arsenal_deus_da_guerra_v1';

  let state = loadState();
  let activeCatalogTab = 'iniciais';
  let diceHistoryList = [];
  let toastTimer = null;

  // ---------- Persistence ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return { ...createDefaultState(), ...parsed };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(val, min, max) {
    const n = Number(val);
    if (Number.isNaN(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function getEffectiveStats() {
    let bonusForca = 0;
    let bonusHabilidade = 0;

    for (const item of state.items) {
      if (item.location === 'equipped') {
        bonusForca += Number(item.bonusForca) || 0;
        bonusHabilidade += Number(item.bonusHabilidade) || 0;
      }
    }

    for (const b of state.bonuses) {
      if (!b.active) continue;
      if (b.attr === 'forca') bonusForca += Number(b.value) || 0;
      if (b.attr === 'habilidade') bonusHabilidade += Number(b.value) || 0;
    }

    return {
      forcaTotal: (Number(state.forca) || 0) + bonusForca,
      forcaMod: bonusForca,
      habilidadeTotal: (Number(state.habilidade) || 0) + bonusHabilidade,
      habilidadeMod: bonusHabilidade
    };
  }

  // ---------- Theme ----------
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme || 'parchment');
    $('themeIcon').textContent = state.theme === 'forge' ? '☀️' : '🌙';
  }

  // ---------- Render All ----------
  function renderAll() {
    applyTheme();
    renderVitals();
    renderAttributes();
    renderEssential();
    renderInventory();
    renderBonuses();
    renderRef();
    renderCatalog();
  }

  function renderVitals() {
    $('inputPvMax').value = state.pvMax;
    $('inputPvCurrent').value = state.pvCurrent;
    $('displayPvMax').textContent = state.pvMax;
    const pvPct = state.pvMax > 0 ? clamp((state.pvCurrent / state.pvMax) * 100, 0, 100) : 0;
    $('pvBar').style.width = `${pvPct}%`;

    $('inputPmMax').value = state.pmMax;
    $('inputPmCurrent').value = state.pmCurrent;
    $('displayPmMax').textContent = state.pmMax;
    const pmPct = state.pmMax > 0 ? clamp((state.pmCurrent / state.pmMax) * 100, 0, 100) : 0;
    $('pmBar').style.width = `${pmPct}%`;
  }

  function renderAttributes() {
    $('inputForca').value = state.forca;
    $('inputHabilidade').value = state.habilidade;

    const eff = getEffectiveStats();
    const fEl = $('forcaEffective');
    if (eff.forcaMod !== 0) {
      const sign = eff.forcaMod > 0 ? '+' : '';
      fEl.textContent = `Total: ${eff.forcaTotal} (${sign}${eff.forcaMod})`;
      fEl.hidden = false;
    } else {
      fEl.hidden = true;
    }

    const hEl = $('habilidadeEffective');
    if (eff.habilidadeMod !== 0) {
      const sign = eff.habilidadeMod > 0 ? '+' : '';
      hEl.textContent = `Total: ${eff.habilidadeTotal} (${sign}${eff.habilidadeMod})`;
      hEl.hidden = false;
    } else {
      hEl.hidden = true;
    }
  }

  function renderEssential() {
    const list = $('essentialList');
    list.innerHTML = state.essential.map((eq) => `
      <li class="essential-item" data-essential-key="${escapeHtml(eq.key)}">
        <div class="essential-info">
          <div class="essential-name">${escapeHtml(eq.name)}</div>
          <div class="essential-note">${escapeHtml(eq.note || 'Toque para anotar detalhes')}</div>
        </div>
        <span class="essential-edit-icon" aria-hidden="true">✏️</span>
      </li>
    `).join('');
  }

  function buildItemTagsHtml(item) {
    const tags = [];
    if (item.pmCost > 0) {
      tags.push(`<span class="tag tag-pm">${item.pmCost} PM</span>`);
    }
    if (item.uses !== null && item.uses !== '' && item.uses !== undefined) {
      tags.push(`<span class="tag tag-uses">Usos: ${item.uses}</span>`);
    }
    if (item.bonusForca) {
      const s = item.bonusForca > 0 ? '+' : '';
      tags.push(`<span class="tag tag-bonus">${s}${item.bonusForca} For</span>`);
    }
    if (item.bonusHabilidade) {
      const s = item.bonusHabilidade > 0 ? '+' : '';
      tags.push(`<span class="tag tag-bonus">${s}${item.bonusHabilidade} Hab</span>`);
    }
    return tags.join('');
  }

  function renderInventory() {
    const equipped = state.items.filter((i) => i.location === 'equipped');
    const algibeira = state.items.filter((i) => i.location === 'algibeira');

    $('equippedCount').textContent = equipped.length;
    $('algibeiraCount').textContent = algibeira.length;

    const eqContainer = $('equippedList');
    if (equipped.length === 0) {
      eqContainer.innerHTML = `<div class="empty-state">Nenhum item extra equipado. Abra o <strong>Covil &amp; Catálogo</strong> ou toque em <strong>+ Equipar</strong>.</div>`;
    } else {
      eqContainer.innerHTML = equipped.map((item) => {
        const canUse = item.pmCost > 0 || (item.uses !== null && item.uses !== undefined);
        return `
          <div class="item-row">
            <div class="item-row-top">
              <div class="item-main">
                <div class="item-name-line">
                  <span class="item-name">${escapeHtml(item.name)}</span>
                  ${buildItemTagsHtml(item)}
                </div>
                ${item.effect ? `<div class="item-effect">${escapeHtml(item.effect)}</div>` : ''}
              </div>
            </div>
            <div class="item-actions">
              ${canUse ? `<button type="button" class="item-action-btn use-btn" data-item-action="use" data-item-id="${escapeHtml(item.id)}">⚡ Usar</button>` : ''}
              <button type="button" class="item-action-btn" data-item-action="to-algibeira" data-item-id="${escapeHtml(item.id)}">🎒 Algibeira</button>
              <button type="button" class="item-action-btn" data-item-action="to-covil" data-item-id="${escapeHtml(item.id)}">🏰 Covil</button>
              <button type="button" class="item-action-btn" data-item-action="edit" data-item-id="${escapeHtml(item.id)}">✏️ Editar</button>
            </div>
          </div>
        `;
      }).join('');
    }

    const algContainer = $('algibeiraList');
    if (algibeira.length === 0) {
      algContainer.innerHTML = `<div class="empty-state">Algibeira vazia. Guarde poções, relíquias ou itens do Covil aqui.</div>`;
    } else {
      algContainer.innerHTML = algibeira.map((item) => {
        const canUse = item.pmCost > 0 || (item.uses !== null && item.uses !== undefined);
        return `
          <div class="item-row">
            <div class="item-row-top">
              <div class="item-main">
                <div class="item-name-line">
                  <span class="item-name">${escapeHtml(item.name)}</span>
                  ${buildItemTagsHtml(item)}
                </div>
                ${item.effect ? `<div class="item-effect">${escapeHtml(item.effect)}</div>` : ''}
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="item-action-btn primary" data-item-action="to-equipped" data-item-id="${escapeHtml(item.id)}">⚔️ Equipar</button>
              ${canUse ? `<button type="button" class="item-action-btn use-btn" data-item-action="use" data-item-id="${escapeHtml(item.id)}">⚡ Usar</button>` : ''}
              <button type="button" class="item-action-btn" data-item-action="to-covil" data-item-id="${escapeHtml(item.id)}">🏰 Covil</button>
              <button type="button" class="item-action-btn" data-item-action="edit" data-item-id="${escapeHtml(item.id)}">✏️ Editar</button>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  function renderCatalog() {
    const container = $('catalogList');
    const query = ($('catalogSearch').value || '').trim().toLowerCase();

    const filtered = state.items.filter((item) => {
      if (query && !item.name.toLowerCase().includes(query) && !(item.effect || '').toLowerCase().includes(query)) {
        return false;
      }
      if (activeCatalogTab === 'iniciais') {
        return item.origin === 'inicial' && item.location !== 'locked';
      }
      if (activeCatalogTab === 'desbloqueaveis') {
        return item.origin === 'adquirido' || item.location === 'locked';
      }
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">Nenhum item encontrado nesta categoria. Toque em <strong>+ Novo</strong> para cadastrar itens do seu livro.</div>`;
      return;
    }

    const locLabels = {
      equipped: '⚔️ Equipado',
      algibeira: '🎒 Na Algibeira',
      covil: '🏰 No Covil',
      locked: '🔒 Bloqueado'
    };

    container.innerHTML = filtered.map((item) => {
      const isLocked = item.location === 'locked';
      return `
        <div class="catalog-card ${isLocked ? 'locked-card' : ''}">
          <div class="item-name-line">
            <span class="item-name">${escapeHtml(item.name)}</span>
            <span class="tag tag-origin">${locLabels[item.location] || ''}</span>
            ${buildItemTagsHtml(item)}
          </div>
          ${item.effect ? `<div class="item-effect">${escapeHtml(item.effect)}</div>` : ''}
          <div class="item-actions">
            ${isLocked ? `
              <button type="button" class="item-action-btn primary" data-item-action="unlock-algibeira" data-item-id="${escapeHtml(item.id)}">🔓 Adquirir (Algibeira)</button>
              <button type="button" class="item-action-btn" data-item-action="unlock-equipped" data-item-id="${escapeHtml(item.id)}">🔓 Adquirir &amp; Equipar</button>
            ` : `
              ${item.location !== 'equipped' ? `<button type="button" class="item-action-btn primary" data-item-action="to-equipped" data-item-id="${escapeHtml(item.id)}">⚔️ Equipar</button>` : ''}
              ${item.location !== 'algibeira' ? `<button type="button" class="item-action-btn" data-item-action="to-algibeira" data-item-id="${escapeHtml(item.id)}">🎒 Algibeira</button>` : ''}
              ${item.location !== 'covil' ? `<button type="button" class="item-action-btn" data-item-action="to-covil" data-item-id="${escapeHtml(item.id)}">🏰 Covil</button>` : ''}
              ${item.origin === 'adquirido' ? `<button type="button" class="item-action-btn" data-item-action="lock" data-item-id="${escapeHtml(item.id)}">🔒 Bloquear</button>` : ''}
            `}
            <button type="button" class="item-action-btn" data-item-action="edit" data-item-id="${escapeHtml(item.id)}">✏️</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderBonuses() {
    $('bonusCount').textContent = state.bonuses.length;
    const container = $('bonusList');

    if (state.bonuses.length === 0) {
      container.innerHTML = `<div class="empty-state">Nenhum bônus anotado. Registre aqui bênçãos, penalidades ou bônus permanentes de jornada.</div>`;
      return;
    }

    container.innerHTML = state.bonuses.map((b) => {
      const typeTag = b.type === 'permanente'
        ? `<span class="tag tag-perm">⭐ Permanente</span>`
        : `<span class="tag tag-temp">⏳ Temporário</span>`;
      const modTag = b.attr && b.attr !== 'none'
        ? `<span class="tag tag-bonus">${b.value > 0 ? '+' : ''}${b.value} ${b.attr === 'forca' ? 'For' : 'Hab'}</span>`
        : '';

      return `
        <div class="bonus-row ${b.active ? '' : 'inactive'}">
          <label class="bonus-left">
            <input type="checkbox" class="bonus-check" data-bonus-toggle="${escapeHtml(b.id)}" ${b.active ? 'checked' : ''} />
            <div class="bonus-text">
              <span class="bonus-name">${escapeHtml(b.name)}</span>
              <div class="item-name-line">${typeTag}${modTag}</div>
            </div>
          </label>
          <button type="button" class="item-action-btn" data-bonus-edit="${escapeHtml(b.id)}">✏️</button>
        </div>
      `;
    }).join('');
  }

  function renderRef() {
    $('topRefValue').textContent = state.refNumber || 1;
    $('inputRefNumber').value = state.refNumber || 1;
    $('inputNotes').value = state.notes || '';
    $('enemyName').value = state.enemyName || '';
    $('enemyHp').value = state.enemyHp ?? 20;

    const chips = $('refPathChips');
    const hist = state.refHistory || [];
    chips.innerHTML = hist.slice(-12).map((ref) => `
      <button type="button" class="ref-chip" data-jump-ref="${ref}">Ref. ${ref}</button>
    `).join('');
  }

  // ---------- Modal Control ----------
  function openModal(id) {
    $(id).hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    $(id).hidden = true;
    const anyOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some((m) => !m.hidden);
    if (!anyOpen) document.body.style.overflow = '';
  }

  // ---------- Item Actions ----------
  function handleItemAction(action, id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;

    if (action === 'edit') {
      openItemForm(item);
      return;
    }

    if (action === 'to-equipped') {
      item.location = 'equipped';
      showToast(`⚔️ ${item.name} equipado!`);
    } else if (action === 'to-algibeira') {
      item.location = 'algibeira';
      showToast(`🎒 ${item.name} guardado na Algibeira.`);
    } else if (action === 'to-covil') {
      item.location = 'covil';
      showToast(`🏰 ${item.name} movido para o Covil.`);
    } else if (action === 'unlock-algibeira') {
      item.location = 'algibeira';
      showToast(`🔓 ${item.name} adquirido e colocado na Algibeira!`);
    } else if (action === 'unlock-equipped') {
      item.location = 'equipped';
      showToast(`🔓 ${item.name} adquirido e equipado!`);
    } else if (action === 'lock') {
      item.location = 'locked';
      showToast(`🔒 ${item.name} marcado como bloqueado.`);
    } else if (action === 'use') {
      if (item.pmCost > 0) {
        if (state.pmCurrent < item.pmCost) {
          showToast(`⚠️ PM insuficiente (precisa de ${item.pmCost} PM).`);
          return;
        }
        state.pmCurrent -= item.pmCost;
      }
      if (item.uses !== null && item.uses !== undefined && item.uses !== '') {
        if (item.uses <= 0) {
          showToast(`⚠️ ${item.name} sem usos restantes!`);
          return;
        }
        item.uses -= 1;
      }
      const msgParts = [`⚡ Usou ${item.name}`];
      if (item.pmCost > 0) msgParts.push(`(-${item.pmCost} PM)`);
      if (item.uses !== null && item.uses !== undefined) msgParts.push(`(restam ${item.uses})`);
      showToast(msgParts.join(' '));
    }

    saveState();
    renderAll();
  }

  function openItemForm(item = null, defaultLocation = 'equipped') {
    $('itemFormTitle').textContent = item ? 'Editar Item' : 'Novo Item do Arsenal';
    $('itemId').value = item ? item.id : '';
    $('itemName').value = item ? item.name : '';
    $('itemLocation').value = item ? item.location : defaultLocation;
    $('itemOrigin').value = item ? item.origin : (defaultLocation === 'locked' ? 'adquirido' : 'inicial');
    $('itemPmCost').value = item && item.pmCost ? item.pmCost : '';
    $('itemUses').value = item && item.uses !== null && item.uses !== undefined ? item.uses : '';
    $('itemBonusForca').value = item && item.bonusForca ? item.bonusForca : '';
    $('itemBonusHabilidade').value = item && item.bonusHabilidade ? item.bonusHabilidade : '';
    $('itemEffect').value = item ? (item.effect || '') : '';
    $('btnDeleteItem').hidden = !item;
    openModal('modalItemForm');
    setTimeout(() => $('itemName').focus(), 80);
  }

  function openBonusForm(bonus = null) {
    $('bonusFormTitle').textContent = bonus ? 'Editar Bônus' : 'Novo Bônus';
    $('bonusId').value = bonus ? bonus.id : '';
    $('bonusName').value = bonus ? bonus.name : '';
    $('bonusType').value = bonus ? bonus.type : 'temporario';
    $('bonusAttr').value = bonus ? (bonus.attr || 'none') : 'none';
    $('bonusValue').value = bonus ? (bonus.value ?? 1) : 1;
    $('bonusValueWrap').hidden = $('bonusAttr').value === 'none';
    $('btnDeleteBonus').hidden = !bonus;
    openModal('modalBonusForm');
    setTimeout(() => $('bonusName').focus(), 80);
  }

  // ---------- Dice Roller ----------
  function rollD6() {
    return Math.floor(Math.random() * 6) + 1;
  }

  function performRoll(formula) {
    const eff = getEffectiveStats();
    let dice = [];
    let mod = 0;
    let modLabel = '';

    if (formula.startsWith('2d6')) {
      dice = [rollD6(), rollD6()];
    } else {
      dice = [rollD6()];
    }

    if (formula.includes('forca')) {
      mod = eff.forcaTotal;
      modLabel = ` + Força (${mod})`;
    } else if (formula.includes('habilidade')) {
      mod = eff.habilidadeTotal;
      modLabel = ` + Habilidade (${mod})`;
    }

    const sumDice = dice.reduce((a, b) => a + b, 0);
    const total = sumDice + mod;
    const diceStr = dice.length > 1 ? `[${dice.join(' + ')}]` : `[${dice[0]}]`;
    const detail = `${diceStr}${modLabel}`;

    $('diceTotal').textContent = total;
    $('diceDetail').textContent = detail;

    diceHistoryList.unshift(`${formula.toUpperCase()}: ${total} ${detail}`);
    diceHistoryList = diceHistoryList.slice(0, 6);
    $('diceHistory').innerHTML = diceHistoryList.map((h) => `<div>• ${escapeHtml(h)}</div>`).join('');
  }

  // ---------- Event Listeners ----------
  function bindEvents() {
    // Theme toggle
    $('btnThemeToggle').addEventListener('click', () => {
      state.theme = state.theme === 'forge' ? 'parchment' : 'forge';
      saveState();
      applyTheme();
    });

    // Vitals steppers
    document.querySelectorAll('.step-btn[data-stat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stat = btn.dataset.stat;
        const action = btn.dataset.action;
        const delta = Number(btn.dataset.delta || 0);

        if (stat === 'pv') {
          state.pvCurrent = action === 'full'
            ? state.pvMax
            : clamp(state.pvCurrent + delta, 0, Math.max(state.pvMax, 999));
        } else if (stat === 'pm') {
          state.pmCurrent = action === 'full'
            ? state.pmMax
            : clamp(state.pmCurrent + delta, 0, Math.max(state.pmMax, 999));
        }
        saveState();
        renderVitals();
      });
    });

    // Vitals direct inputs
    $('inputPvMax').addEventListener('change', (e) => {
      state.pvMax = clamp(e.target.value, 1, 999);
      saveState();
      renderVitals();
    });
    $('inputPvCurrent').addEventListener('change', (e) => {
      state.pvCurrent = clamp(e.target.value, 0, 999);
      saveState();
      renderVitals();
    });
    $('inputPmMax').addEventListener('change', (e) => {
      state.pmMax = clamp(e.target.value, 0, 999);
      saveState();
      renderVitals();
    });
    $('inputPmCurrent').addEventListener('change', (e) => {
      state.pmCurrent = clamp(e.target.value, 0, 999);
      saveState();
      renderVitals();
    });

    // Attributes steppers & direct inputs
    document.querySelectorAll('.attr-step').forEach((btn) => {
      btn.addEventListener('click', () => {
        const attr = btn.dataset.attr;
        const delta = Number(btn.dataset.delta || 0);
        state[attr] = clamp((Number(state[attr]) || 0) + delta, 0, 99);
        saveState();
        renderAttributes();
      });
    });

    $('inputForca').addEventListener('change', (e) => {
      state.forca = clamp(e.target.value, 0, 99);
      saveState();
      renderAttributes();
    });
    $('inputHabilidade').addEventListener('change', (e) => {
      state.habilidade = clamp(e.target.value, 0, 99);
      saveState();
      renderAttributes();
    });

    // Quick attribute roll buttons
    document.querySelectorAll('.attr-roll-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const attr = btn.dataset.rollAttr;
        openModal('modalDice');
        performRoll(`2d6+${attr}`);
      });
    });

    // Essential equipment notes
    $('essentialList').addEventListener('click', (e) => {
      const row = e.target.closest('.essential-item');
      if (!row) return;
      const eq = state.essential.find((x) => x.key === row.dataset.essentialKey);
      if (!eq) return;
      $('essentialKey').value = eq.key;
      $('essentialModalTitle').textContent = eq.name;
      $('essentialNotes').value = eq.note || '';
      openModal('modalEssential');
    });

    $('btnSaveEssential').addEventListener('click', () => {
      const key = $('essentialKey').value;
      const eq = state.essential.find((x) => x.key === key);
      if (eq) {
        eq.note = $('essentialNotes').value.trim();
        saveState();
        renderEssential();
        showToast('Equipamento essencial atualizado!');
      }
      closeModal('modalEssential');
    });

    // Delegated item actions (Equipped, Algibeira, Catalog)
    ['equippedList', 'algibeiraList', 'catalogList'].forEach((listId) => {
      $(listId).addEventListener('click', (e) => {
        const btn = e.target.closest('[data-item-action]');
        if (!btn) return;
        handleItemAction(btn.dataset.itemAction, btn.dataset.itemId);
      });
    });

    // Add Item buttons
    $('btnQuickAddItem').addEventListener('click', () => openItemForm(null, 'equipped'));
    $('btnCatalogAddNew').addEventListener('click', () => {
      const defLoc = activeCatalogTab === 'desbloqueaveis' ? 'locked' : 'covil';
      openItemForm(null, defLoc);
    });
    document.querySelectorAll('[data-add-location]').forEach((btn) => {
      btn.addEventListener('click', () => openItemForm(null, btn.dataset.addLocation));
    });

    // Item Form submit & delete
    $('itemForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('itemId').value;
      const usesRaw = $('itemUses').value;
      const payload = {
        id: id || `item-${Date.now()}`,
        name: $('itemName').value.trim(),
        location: $('itemLocation').value,
        origin: $('itemOrigin').value,
        pmCost: Number($('itemPmCost').value) || 0,
        uses: usesRaw === '' ? null : Number(usesRaw),
        bonusForca: Number($('itemBonusForca').value) || 0,
        bonusHabilidade: Number($('itemBonusHabilidade').value) || 0,
        effect: $('itemEffect').value.trim()
      };

      if (!payload.name) return;

      const idx = state.items.findIndex((i) => i.id === payload.id);
      if (idx >= 0) {
        state.items[idx] = payload;
        showToast(`✏️ ${payload.name} atualizado!`);
      } else {
        state.items.unshift(payload);
        showToast(`✨ ${payload.name} adicionado!`);
      }
      saveState();
      renderAll();
      closeModal('modalItemForm');
    });

    $('btnDeleteItem').addEventListener('click', () => {
      const id = $('itemId').value;
      const item = state.items.find((i) => i.id === id);
      if (!item) return;
      if (confirm(`Excluir "${item.name}" da ficha?`)) {
        state.items = state.items.filter((i) => i.id !== id);
        saveState();
        renderAll();
        closeModal('modalItemForm');
        showToast('Item removido.');
      }
    });

    // Catalog Modal
    $('btnOpenCatalog').addEventListener('click', () => {
      renderCatalog();
      openModal('modalCatalog');
    });
    $('dockCatalog').addEventListener('click', () => {
      renderCatalog();
      openModal('modalCatalog');
    });

    document.querySelectorAll('.tab-btn[data-catalog-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn[data-catalog-tab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCatalogTab = btn.dataset.catalogTab;
        renderCatalog();
      });
    });

    $('catalogSearch').addEventListener('input', renderCatalog);

    // Bonuses
    $('btnAddBonus').addEventListener('click', () => openBonusForm(null));
    $('bonusAttr').addEventListener('change', (e) => {
      $('bonusValueWrap').hidden = e.target.value === 'none';
    });

    $('bonusForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('bonusId').value;
      const attr = $('bonusAttr').value;
      const payload = {
        id: id || `bonus-${Date.now()}`,
        name: $('bonusName').value.trim(),
        type: $('bonusType').value,
        attr,
        value: attr === 'none' ? 0 : (Number($('bonusValue').value) || 0),
        active: true
      };
      if (!payload.name) return;

      const idx = state.bonuses.findIndex((b) => b.id === payload.id);
      if (idx >= 0) {
        payload.active = state.bonuses[idx].active;
        state.bonuses[idx] = payload;
      } else {
        state.bonuses.unshift(payload);
      }
      saveState();
      renderAll();
      closeModal('modalBonusForm');
      showToast('Bônus salvo!');
    });

    $('btnDeleteBonus').addEventListener('click', () => {
      const id = $('bonusId').value;
      state.bonuses = state.bonuses.filter((b) => b.id !== id);
      saveState();
      renderAll();
      closeModal('modalBonusForm');
      showToast('Bônus excluído.');
    });

    $('bonusList').addEventListener('change', (e) => {
      const chk = e.target.closest('[data-bonus-toggle]');
      if (!chk) return;
      const b = state.bonuses.find((x) => x.id === chk.dataset.bonusToggle);
      if (b) {
        b.active = chk.checked;
        saveState();
        renderAll();
      }
    });

    $('bonusList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bonus-edit]');
      if (!btn) return;
      const b = state.bonuses.find((x) => x.id === btn.dataset.bonusEdit);
      if (b) openBonusForm(b);
    });

    $('btnClearTempBonuses').addEventListener('click', () => {
      const count = state.bonuses.filter((b) => b.type === 'temporario').length;
      if (count === 0) {
        showToast('Nenhum bônus temporário para limpar.');
        return;
      }
      state.bonuses = state.bonuses.filter((b) => b.type !== 'temporario');
      saveState();
      renderAll();
      showToast(`${count} bônus temporário(s) removido(s).`);
    });

    // Dice & Enemy Tracker
    $('dockDice').addEventListener('click', () => openModal('modalDice'));
    document.querySelectorAll('.dice-btn[data-dice]').forEach((btn) => {
      btn.addEventListener('click', () => performRoll(btn.dataset.dice));
    });

    $('enemyName').addEventListener('input', (e) => {
      state.enemyName = e.target.value;
      saveState();
    });
    $('enemyHp').addEventListener('change', (e) => {
      state.enemyHp = clamp(e.target.value, 0, 999);
      saveState();
      renderRef();
    });
    document.querySelectorAll('[data-enemy-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.enemyHp = clamp((Number(state.enemyHp) || 0) + Number(btn.dataset.enemyDelta), 0, 999);
        saveState();
        renderRef();
      });
    });
    $('btnResetEnemy').addEventListener('click', () => {
      state.enemyName = '';
      state.enemyHp = 20;
      saveState();
      renderRef();
    });

    // Reference Bookmark & Notes
    $('btnRefQuick').addEventListener('click', () => openModal('modalRef'));
    $('dockRef').addEventListener('click', () => openModal('modalRef'));

    $('inputRefNumber').addEventListener('change', (e) => {
      state.refNumber = clamp(e.target.value, 1, 999);
      saveState();
      renderRef();
    });

    $('btnSaveRefHistory').addEventListener('click', () => {
      const ref = clamp($('inputRefNumber').value, 1, 999);
      state.refNumber = ref;
      if (!state.refHistory) state.refHistory = [];
      if (state.refHistory[state.refHistory.length - 1] !== ref) {
        state.refHistory.push(ref);
      }
      saveState();
      renderRef();
      showToast(`🔖 Referência ${ref} anotada!`);
    });

    $('refPathChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-jump-ref]');
      if (!chip) return;
      state.refNumber = Number(chip.dataset.jumpRef);
      saveState();
      renderRef();
      showToast(`Voltou para Ref. ${state.refNumber}`);
    });

    $('inputNotes').addEventListener('input', (e) => {
      state.notes = e.target.value;
      saveState();
    });

    // Options / Menu Modal
    $('btnMenuModal').addEventListener('click', () => openModal('modalMenu'));

    $('btnNewRun').addEventListener('click', () => {
      if (!confirm('Iniciar Nova Jornada? PV e PM serão restaurados, bônus temporários removidos e a Referência voltará para 1 (seus itens desbloqueados serão mantidos).')) {
        return;
      }
      state.pvCurrent = state.pvMax;
      state.pmCurrent = state.pmMax;
      state.bonuses = state.bonuses.filter((b) => b.type === 'permanente');
      state.refNumber = 1;
      state.refHistory = [1];
      saveState();
      renderAll();
      closeModal('modalMenu');
      showToast('⚔️ Nova Jornada iniciada!');
    });

    $('btnExportJson').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ficha-arsenal-ref${state.refNumber || 1}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('💾 Backup exportado!');
    });

    $('inputImportJson').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          state = { ...createDefaultState(), ...imported };
          saveState();
          renderAll();
          closeModal('modalMenu');
          showToast('📥 Backup restaurado com sucesso!');
        } catch {
          showToast('❌ Arquivo de backup inválido.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('btnFactoryReset').addEventListener('click', () => {
      if (!confirm('Tem certeza? Isso apagará todos os itens personalizados, anotações e progresso.')) return;
      state = createDefaultState();
      saveState();
      renderAll();
      closeModal('modalMenu');
      showToast('Ficha resetada para o padrão.');
    });

    // Close modals via X or backdrop tap
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Bottom dock scroll nav
    document.querySelectorAll('.dock-btn[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.dock-btn[data-nav]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const target = $(`section-${btn.dataset.nav}`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ---------- Init ----------
  bindEvents();
  renderAll();
})();
