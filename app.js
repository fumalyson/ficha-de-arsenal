/* ============================================================
   APP LOGIC v2 — FICHA DE ARSENAL (Deus da Guerra)
   ============================================================ */

(() => {
  const STORAGE_KEY = 'ficha_arsenal_deus_da_guerra_v2';

  let state = loadState();
  let activeCatalogTab = 'iniciais';
  let authMode = 'login';
  let acquiredCollapsed = false;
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

  function saveState(skipCloud = false) {
    if (!skipCloud) {
      state.localUpdatedAt = new Date().toISOString();
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
    if (!skipCloud && window.ArsenalCloud) {
      window.ArsenalCloud.schedulePush(state);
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
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function getEquippedItems() {
    return state.items.filter((i) => i.acquired && i.location === 'equipped');
  }

  function getAlgibeiraItems() {
    return state.items.filter((i) => i.acquired && i.location === 'algibeira');
  }

  function hasSpellBoost() {
    return getEquippedItems().some((i) => i.boostsSpells);
  }

  function getEffectiveStats() {
    let bonusForca = 0;
    let bonusHabilidade = 0;
    let bonusPvMax = 0;
    let bonusPmMax = 0;

    for (const item of getEquippedItems()) {
      bonusForca += Number(item.bonusForca) || 0;
      bonusHabilidade += Number(item.bonusHabilidade) || 0;
      bonusPvMax += Number(item.bonusPvMax) || 0;
      bonusPmMax += Number(item.bonusPmMax) || 0;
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
      habilidadeMod: bonusHabilidade,
      pvMaxTotal: (Number(state.pvMax) || 0) + bonusPvMax,
      pvMaxMod: bonusPvMax,
      pmMaxTotal: (Number(state.pmMax) || 0) + bonusPmMax,
      pmMaxMod: bonusPmMax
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
    renderSpells();
    renderInventory();
    renderAcquired();
    renderBonuses();
    renderRef();
    renderCatalog();
  }

  function renderVitals() {
    const eff = getEffectiveStats();

    $('inputPvMax').value = state.pvMax;
    $('inputPvCurrent').value = state.pvCurrent;
    $('displayPvMax').textContent = eff.pvMaxTotal;
    const pvTag = $('pvBonusTag');
    if (eff.pvMaxMod > 0) {
      pvTag.textContent = `+${eff.pvMaxMod} item`;
      pvTag.hidden = false;
    } else {
      pvTag.hidden = true;
    }
    const pvPct = eff.pvMaxTotal > 0 ? clamp((state.pvCurrent / eff.pvMaxTotal) * 100, 0, 100) : 0;
    $('pvBar').style.width = `${pvPct}%`;

    $('inputPmMax').value = state.pmMax;
    $('inputPmCurrent').value = state.pmCurrent;
    $('displayPmMax').textContent = eff.pmMaxTotal;
    const pmTag = $('pmBonusTag');
    if (eff.pmMaxMod > 0) {
      pmTag.textContent = `+${eff.pmMaxMod} item`;
      pmTag.hidden = false;
    } else {
      pmTag.hidden = true;
    }
    const pmPct = eff.pmMaxTotal > 0 ? clamp((state.pmCurrent / eff.pmMaxTotal) * 100, 0, 100) : 0;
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
      <li class="essential-item">
        <div class="essential-info">
          <div class="essential-name">${escapeHtml(eq.name)}</div>
          <div class="essential-note">${escapeHtml(eq.effect || '')}</div>
        </div>
        ${eq.actionLabel ? `<button type="button" class="essential-action-btn" data-essential-use="${escapeHtml(eq.key)}">${escapeHtml(eq.actionLabel)}</button>` : ''}
      </li>
    `).join('');
  }

  function renderSpells() {
    const boost = hasSpellBoost() ? 1 : 0;
    $('spellBoostBadge').hidden = !boost;

    const used = state.spellsUsedThisCombat || [];
    $('spellsList').innerHTML = DIVINE_SPELLS.map((sp) => {
      const val = sp.baseVal + boost;
      const desc = sp.effectBase.replace('{val}', val);
      const isUsed = sp.oncePerCombat && used.includes(sp.id);

      return `
        <div class="spell-row ${isUsed ? 'used-combat' : ''}">
          <div class="spell-top">
            <span class="spell-name">${escapeHtml(sp.name)}</span>
            <span class="tag tag-pm">${sp.pmCost} PM</span>
          </div>
          <div class="spell-effect">${escapeHtml(desc)}</div>
          <button type="button" class="spell-cast-btn" data-cast-spell="${escapeHtml(sp.id)}" ${isUsed ? 'disabled' : ''}>
            ${isUsed ? '✓ Usada neste combate' : `⚡ Conjurar (${sp.pmCost} PM)`}
          </button>
        </div>
      `;
    }).join('');
  }

  function buildItemTagsHtml(item) {
    const tags = [];
    if (item.pmCost > 0) tags.push(`<span class="tag tag-pm">${item.pmCost} PM</span>`);
    if (item.bonusForca) tags.push(`<span class="tag tag-bonus">${item.bonusForca > 0 ? '+' : ''}${item.bonusForca} For</span>`);
    if (item.bonusHabilidade) tags.push(`<span class="tag tag-bonus">${item.bonusHabilidade > 0 ? '+' : ''}${item.bonusHabilidade} Hab</span>`);
    if (item.bonusPvMax) tags.push(`<span class="tag tag-uses">+${item.bonusPvMax} PV Máx</span>`);
    if (item.bonusPmMax) tags.push(`<span class="tag tag-pm">+${item.bonusPmMax} PM Máx</span>`);
    return tags.join('');
  }

  function renderInventory() {
    const equipped = getEquippedItems();
    const algibeira = getAlgibeiraItems();

    const eqPill = $('equippedCount');
    eqPill.textContent = `${equipped.length} / ${MAX_EQUIPPED}`;
    eqPill.classList.toggle('over-limit', equipped.length > MAX_EQUIPPED);

    const algPill = $('algibeiraCount');
    algPill.textContent = `${algibeira.length} / ${MAX_ALGIBEIRA}`;
    algPill.classList.toggle('over-limit', algibeira.length > MAX_ALGIBEIRA);

    const eqContainer = $('equippedList');
    if (equipped.length === 0) {
      eqContainer.innerHTML = `<div class="empty-state">Nenhum item incorporado. Toque em <strong>Escolher Itens Iniciais (Covil)</strong> para montar sua ficha.</div>`;
    } else {
      eqContainer.innerHTML = equipped.map((item) => {
        const hasUse = item.pmCost > 0 || item.specialAction === 'pelego';
        const useLabel = item.specialAction === 'pelego' ? '💚 +2 PV / +2 PM' : `⚡ Usar (${item.pmCost} PM)`;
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
              ${hasUse ? `<button type="button" class="item-action-btn use-btn" data-item-action="use" data-item-id="${escapeHtml(item.id)}">${useLabel}</button>` : ''}
              <button type="button" class="item-action-btn" data-item-action="to-algibeira" data-item-id="${escapeHtml(item.id)}">🎒 Algibeira</button>
              <button type="button" class="item-action-btn" data-item-action="to-covil" data-item-id="${escapeHtml(item.id)}">🏰 Covil</button>
              <button type="button" class="item-action-btn" data-item-action="edit" data-item-id="${escapeHtml(item.id)}">✏️</button>
            </div>
          </div>
        `;
      }).join('');
    }

    const algContainer = $('algibeiraList');
    if (algibeira.length === 0) {
      algContainer.innerHTML = `<div class="empty-state">Algibeira vazia. Você pode guardar até 4 itens aqui.</div>`;
    } else {
      algContainer.innerHTML = algibeira.map((item) => `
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
            <button type="button" class="item-action-btn" data-item-action="to-covil" data-item-id="${escapeHtml(item.id)}">🏰 Covil</button>
            <button type="button" class="item-action-btn" data-item-action="edit" data-item-id="${escapeHtml(item.id)}">✏️</button>
          </div>
        </div>
      `).join('');
    }
  }

  function renderAcquired() {
    const acquiredItems = state.items.filter((i) => i.origin === 'adquirido');
    const unlockedCount = acquiredItems.filter((i) => i.acquired).length;
    $('acquiredCount').textContent = `${unlockedCount} / ${acquiredItems.length}`;

    const list = $('acquiredList');
    list.classList.toggle('collapsed', acquiredCollapsed);
    $('btnToggleAcquired').textContent = acquiredCollapsed ? 'Expandir' : 'Recolher';

    const locBadge = {
      equipped: '<span class="tag tag-bonus">⚔️ Equipado</span>',
      algibeira: '<span class="tag tag-pm">🎒 Algibeira</span>',
      covil: '<span class="tag tag-origin">🏰 No Covil</span>'
    };

    list.innerHTML = acquiredItems.map((item) => `
      <div class="acquired-row ${item.acquired ? 'is-acquired' : ''}">
        <label class="acquired-main">
          <input type="checkbox" class="acquired-checkbox" data-toggle-acquired="${escapeHtml(item.id)}" ${item.acquired ? 'checked' : ''} />
          <div class="acquired-info">
            <div class="item-name-line">
              <span class="item-name">${escapeHtml(item.name)}</span>
              ${item.acquired ? (locBadge[item.location] || '') : ''}
            </div>
            ${item.effect ? `<div class="item-effect">${escapeHtml(item.effect)}</div>` : ''}
          </div>
        </label>
        ${item.acquired ? `
          <div class="acquired-actions">
            ${item.location !== 'equipped' ? `<button type="button" class="item-action-btn primary" data-item-action="to-equipped" data-item-id="${escapeHtml(item.id)}">⚔️ Equipar</button>` : ''}
            ${item.location !== 'algibeira' ? `<button type="button" class="item-action-btn" data-item-action="to-algibeira" data-item-id="${escapeHtml(item.id)}">🎒 Algibeira</button>` : ''}
            ${item.location !== 'covil' ? `<button type="button" class="item-action-btn" data-item-action="to-covil" data-item-id="${escapeHtml(item.id)}">🏰 Covil</button>` : ''}
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  function renderCatalog() {
    const container = $('catalogList');
    const query = ($('catalogSearch').value || '').trim().toLowerCase();

    const filtered = state.items.filter((item) => {
      if (query && !item.name.toLowerCase().includes(query) && !(item.effect || '').toLowerCase().includes(query)) {
        return false;
      }
      if (activeCatalogTab === 'iniciais') {
        return item.origin === 'inicial';
      }
      return item.origin === 'adquirido' && item.acquired;
    });

    if (filtered.length === 0) {
      container.innerHTML = activeCatalogTab === 'adquiridos'
        ? `<div class="empty-state">Nenhum Item Adquirido marcado ainda. Marque a caixinha (☐) na seção <strong>Itens Adquiridos</strong> quando encontrar um no livro!</div>`
        : `<div class="empty-state">Nenhum item encontrado.</div>`;
      return;
    }

    const locLabels = {
      equipped: '⚔️ Equipado',
      algibeira: '🎒 Algibeira',
      covil: '🏰 Covil'
    };

    container.innerHTML = filtered.map((item) => `
      <div class="catalog-card">
        <div class="item-name-line">
          <span class="item-name">${escapeHtml(item.name)}</span>
          <span class="tag tag-origin">${locLabels[item.location] || ''}</span>
          ${buildItemTagsHtml(item)}
        </div>
        ${item.effect ? `<div class="item-effect">${escapeHtml(item.effect)}</div>` : ''}
        <div class="item-actions">
          ${item.location !== 'equipped' ? `<button type="button" class="item-action-btn primary" data-item-action="to-equipped" data-item-id="${escapeHtml(item.id)}">⚔️ Equipar</button>` : ''}
          ${item.location !== 'algibeira' ? `<button type="button" class="item-action-btn" data-item-action="to-algibeira" data-item-id="${escapeHtml(item.id)}">🎒 Algibeira</button>` : ''}
          ${item.location !== 'covil' ? `<button type="button" class="item-action-btn" data-item-action="to-covil" data-item-id="${escapeHtml(item.id)}">🏰 Covil</button>` : ''}
          <button type="button" class="item-action-btn" data-item-action="edit" data-item-id="${escapeHtml(item.id)}">✏️</button>
        </div>
      </div>
    `).join('');
  }

  function renderBonuses() {
    $('bonusCount').textContent = state.bonuses.length;
    const container = $('bonusList');

    if (state.bonuses.length === 0) {
      container.innerHTML = `<div class="empty-state">Nenhum bônus anotado.</div>`;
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

  function renderTacticsLegend() {
    $('tacticsLegend').innerHTML = TACTIC_ICONS.map((t) => `
      <div class="tactic-pill"><span>${t.icon}</span><span>${escapeHtml(t.label)}</span></div>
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

  // ---------- Spells & Combat Actions ----------
  function castSpell(spellId) {
    const sp = DIVINE_SPELLS.find((s) => s.id === spellId);
    if (!sp) return;

    if (state.pmCurrent < sp.pmCost) {
      showToast(`⚠️ PM insuficiente (precisa de ${sp.pmCost} PM).`);
      return;
    }

    const boost = hasSpellBoost() ? 1 : 0;
    const val = sp.baseVal + boost;
    state.pmCurrent -= sp.pmCost;

    if (sp.oncePerCombat) {
      if (!state.spellsUsedThisCombat) state.spellsUsedThisCombat = [];
      if (!state.spellsUsedThisCombat.includes(sp.id)) {
        state.spellsUsedThisCombat.push(sp.id);
      }
    }

    if (sp.kind === 'heal') {
      const eff = getEffectiveStats();
      state.pvCurrent = Math.min(eff.pvMaxTotal, state.pvCurrent + val);
      showToast(`✨ Cura conjurada! +${val} PV (-${sp.pmCost} PM)`);
    } else if (sp.kind === 'buff-forca') {
      state.bonuses.unshift({
        id: `bonus-spell-${Date.now()}`,
        name: `Força Divina (+${val} Força)`,
        type: 'temporario',
        attr: 'forca',
        value: val,
        active: true
      });
      showToast(`✨ Força Divina ativa! +${val} Força até o fim do combate.`);
    } else if (sp.kind === 'buff') {
      state.bonuses.unshift({
        id: `bonus-spell-${Date.now()}`,
        name: `Sangue de Ferro (-${val} dano recebido)`,
        type: 'temporario',
        attr: 'none',
        value: 0,
        active: true
      });
      showToast(`✨ Sangue de Ferro ativo! Dano reduzido em ${val}.`);
    } else if (sp.kind === 'damage') {
      saveState();
      renderAll();
      openModal('modalDice');
      performRoll(`2d6+${val}`, `Soco de Arsenal (2D+${val})`);
      showToast(`✨ Soco de Arsenal conjurado (-${sp.pmCost} PM)!`);
      return;
    }

    saveState();
    renderAll();
  }

  function endCombat() {
    state.spellsUsedThisCombat = [];
    const removedTemp = state.bonuses.filter((b) => b.type === 'temporario').length;
    state.bonuses = state.bonuses.filter((b) => b.type !== 'temporario');

    const hasPelego = getEquippedItems().some((i) => i.specialAction === 'pelego');
    const eff = getEffectiveStats();
    let msg = '🔄 Fim de combate: magias resetadas';
    if (removedTemp > 0) msg += ` e ${removedTemp} bônus temp. limpo(s)`;

    if (hasPelego) {
      state.pvCurrent = Math.min(eff.pvMaxTotal, state.pvCurrent + 2);
      state.pmCurrent = Math.min(eff.pmMaxTotal, state.pmCurrent + 2);
      msg += ' · Pelego (+2 PV / +2 PM)!';
    }

    saveState();
    renderAll();
    showToast(msg);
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
      if (item.location !== 'equipped' && getEquippedItems().length >= MAX_EQUIPPED) {
        showToast(`⚠️ Armadura cheia (máx. ${MAX_EQUIPPED} itens). Guarde ou mova um item antes.`);
        return;
      }
      item.acquired = true;
      item.location = 'equipped';
      showToast(`⚔️ ${item.name} incorporado à Armadura!`);
    } else if (action === 'to-algibeira') {
      if (item.location !== 'algibeira' && getAlgibeiraItems().length >= MAX_ALGIBEIRA) {
        showToast(`⚠️ Algibeira cheia (máx. ${MAX_ALGIBEIRA} itens). Mova um item antes.`);
        return;
      }
      item.acquired = true;
      item.location = 'algibeira';
      showToast(`🎒 ${item.name} guardado na Algibeira.`);
    } else if (action === 'to-covil') {
      item.location = 'covil';
      showToast(`🏰 ${item.name} movido para o Covil.`);
    } else if (action === 'use') {
      if (item.specialAction === 'pelego') {
        const eff = getEffectiveStats();
        state.pvCurrent = Math.min(eff.pvMaxTotal, state.pvCurrent + 2);
        state.pmCurrent = Math.min(eff.pmMaxTotal, state.pmCurrent + 2);
        showToast('💚 Pelego do Descanso: +2 PV e +2 PM!');
      } else if (item.pmCost > 0) {
        if (state.pmCurrent < item.pmCost) {
          showToast(`⚠️ PM insuficiente (precisa de ${item.pmCost} PM).`);
          return;
        }
        state.pmCurrent -= item.pmCost;
        showToast(`⚡ ${item.name} ativado (-${item.pmCost} PM)!`);
      }
    }

    saveState();
    renderAll();
  }

  function toggleAcquiredItem(id, checked) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;

    item.acquired = checked;
    if (checked) {
      if (getEquippedItems().length < MAX_EQUIPPED) {
        item.location = 'equipped';
        showToast(`☑️ ${item.name} adquirido e incorporado à Armadura!`);
      } else if (getAlgibeiraItems().length < MAX_ALGIBEIRA) {
        item.location = 'algibeira';
        showToast(`☑️ ${item.name} adquirido e guardado na Algibeira!`);
      } else {
        item.location = 'covil';
        showToast(`☑️ ${item.name} adquirido! (Inventário cheio — disponível no Covil)`);
      }
    } else {
      item.location = 'covil';
      showToast(`${item.name} desmarcado.`);
    }

    saveState();
    renderAll();
  }

  function openItemForm(item = null, defaultOrigin = 'inicial', defaultLocation = 'covil') {
    $('itemFormTitle').textContent = item ? 'Editar Item' : 'Novo Item';
    $('itemId').value = item ? item.id : '';
    $('itemName').value = item ? item.name : '';
    $('itemOrigin').value = item ? item.origin : defaultOrigin;
    $('itemLocation').value = item ? item.location : defaultLocation;
    $('itemPmCost').value = item && item.pmCost ? item.pmCost : '';
    $('itemBonusForca').value = item && item.bonusForca ? item.bonusForca : '';
    $('itemBonusHabilidade').value = item && item.bonusHabilidade ? item.bonusHabilidade : '';
    $('itemBonusPvMax').value = item && item.bonusPvMax ? item.bonusPvMax : '';
    $('itemBonusPmMax').value = item && item.bonusPmMax ? item.bonusPmMax : '';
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

  function performRoll(formula, customLabel = null) {
    const eff = getEffectiveStats();
    let count = 1;
    if (formula.startsWith('4d6')) count = 4;
    else if (formula.startsWith('2d6')) count = 2;

    const dice = Array.from({ length: count }, () => rollD6());
    let mod = 0;
    let modLabel = '';

    if (formula.includes('forca')) {
      mod = eff.forcaTotal;
      modLabel = ` + Força (${mod})`;
    } else if (formula.includes('habilidade')) {
      mod = eff.habilidadeTotal;
      modLabel = ` + Habilidade (${mod})`;
    } else if (formula.includes('+')) {
      const num = Number(formula.split('+')[1]);
      if (!Number.isNaN(num)) {
        mod = num;
        modLabel = ` + ${num}`;
      }
    }

    const sumDice = dice.reduce((a, b) => a + b, 0);
    const total = sumDice + mod;
    const diceStr = `[${dice.join(' + ')}]`;
    const detail = `${diceStr}${modLabel}`;

    $('diceTotal').textContent = total;
    $('diceDetail').textContent = customLabel ? `${customLabel}: ${detail}` : detail;

    const label = customLabel || formula.toUpperCase();
    diceHistoryList.unshift(`${label}: ${total} ${detail}`);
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

    // Rules modal
    $('btnRulesModal').addEventListener('click', () => openModal('modalRules'));

    // Vitals steppers
    document.querySelectorAll('.step-btn[data-stat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stat = btn.dataset.stat;
        const action = btn.dataset.action;
        const delta = Number(btn.dataset.delta || 0);
        const eff = getEffectiveStats();

        if (stat === 'pv') {
          state.pvCurrent = action === 'full'
            ? eff.pvMaxTotal
            : clamp(state.pvCurrent + delta, 0, Math.max(eff.pvMaxTotal, 999));
        } else if (stat === 'pm') {
          state.pmCurrent = action === 'full'
            ? eff.pmMaxTotal
            : clamp(state.pmCurrent + delta, 0, Math.max(eff.pmMaxTotal, 999));
        }
        saveState();
        renderVitals();
      });
    });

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
        state[attr] = clamp((Number(state[attr]) || 0) + Number(btn.dataset.delta || 0), 0, 99);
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

    document.querySelectorAll('.attr-roll-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        openModal('modalDice');
        performRoll(`2d6+${btn.dataset.rollAttr}`);
      });
    });

    // Essential Equipment action (Martelo dos Trovões)
    $('essentialList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-essential-use]');
      if (!btn) return;
      if (btn.dataset.essentialUse === 'martelo') {
        if (state.pmCurrent < 4) {
          showToast('⚠️ PM insuficiente (Martelo dos Trovões custa 4 PM).');
          return;
        }
        state.pmCurrent -= 4;
        saveState();
        renderVitals();
        openModal('modalDice');
        performRoll('4d6+forca', 'Martelo dos Trovões (4D + F)');
        showToast('⚡ Martelo dos Trovões ativado (-4 PM)!');
      }
    });

    // Spells
    $('spellsList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cast-spell]');
      if (!btn) return;
      castSpell(btn.dataset.castSpell);
    });
    $('btnEndCombat').addEventListener('click', endCombat);

    // Delegated item actions
    ['equippedList', 'algibeiraList', 'catalogList', 'acquiredList'].forEach((listId) => {
      $(listId).addEventListener('click', (e) => {
        const btn = e.target.closest('[data-item-action]');
        if (!btn) return;
        handleItemAction(btn.dataset.itemAction, btn.dataset.itemId);
      });
    });

    // Acquired checkboxes & collapse
    $('acquiredList').addEventListener('change', (e) => {
      const chk = e.target.closest('[data-toggle-acquired]');
      if (!chk) return;
      toggleAcquiredItem(chk.dataset.toggleAcquired, chk.checked);
    });
    $('btnToggleAcquired').addEventListener('click', () => {
      acquiredCollapsed = !acquiredCollapsed;
      renderAcquired();
    });
    $('btnAddAcquired').addEventListener('click', () => openItemForm(null, 'adquirido', 'covil'));

    // Open Catalog triggers
    ['btnOpenCatalog', 'btnChooseForEquipped', 'btnChooseForAlgibeira'].forEach((id) => {
      $(id).addEventListener('click', () => {
        renderCatalog();
        openModal('modalCatalog');
      });
    });

    $('btnQuickAddItem').addEventListener('click', () => openItemForm(null, 'inicial', 'equipped'));
    $('btnCatalogAddNew').addEventListener('click', () => {
      openItemForm(null, activeCatalogTab === 'adquiridos' ? 'adquirido' : 'inicial', 'covil');
    });

    // Catalog tabs & search
    document.querySelectorAll('.tab-btn[data-catalog-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn[data-catalog-tab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCatalogTab = btn.dataset.catalogTab;
        renderCatalog();
      });
    });
    $('catalogSearch').addEventListener('input', renderCatalog);

    // Item form submit & delete
    $('itemForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('itemId').value;
      const origin = $('itemOrigin').value;
      const location = $('itemLocation').value;
      const existing = state.items.find((i) => i.id === id);

      const payload = {
        ...(existing || {}),
        id: id || `item-${Date.now()}`,
        name: $('itemName').value.trim(),
        origin,
        acquired: origin === 'inicial' ? true : (existing ? existing.acquired : location !== 'covil'),
        location,
        pmCost: Number($('itemPmCost').value) || 0,
        bonusForca: Number($('itemBonusForca').value) || 0,
        bonusHabilidade: Number($('itemBonusHabilidade').value) || 0,
        bonusPvMax: Number($('itemBonusPvMax').value) || 0,
        bonusPmMax: Number($('itemBonusPmMax').value) || 0,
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
      state.bonuses = state.bonuses.filter((b) => b.id !== $('bonusId').value);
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
      if (!confirm('Iniciar Nova Jornada? PV e PM serão restaurados, bônus temporários removidos e a Ref. voltará para 1 (seus Itens Adquiridos marcados serão mantidos).')) {
        return;
      }
      const eff = getEffectiveStats();
      state.pvCurrent = eff.pvMaxTotal;
      state.pmCurrent = eff.pmMaxTotal;
      state.spellsUsedThisCombat = [];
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
          showToast('📥 Backup restaurado!');
        } catch {
          showToast('❌ Arquivo de backup inválido.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('btnFactoryReset').addEventListener('click', () => {
      if (!confirm('Tem certeza? Isso apagará todas as alterações e voltará a ficha ao estado inicial.')) return;
      state = createDefaultState();
      saveState();
      renderAll();
      closeModal('modalMenu');
      showToast('Ficha resetada.');
    });

    // Close modals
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
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Cloud Auth modal & events
    $('btnCloudAuth').addEventListener('click', () => {
      $('authMessage').hidden = true;
      openModal('modalAuth');
    });

    document.querySelectorAll('[data-auth-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        authMode = btn.dataset.authMode;
        document.querySelectorAll('[data-auth-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        $('btnAuthSubmit').textContent = authMode === 'signup' ? 'Criar Conta e Sincronizar' : 'Entrar e Sincronizar';
        $('authPassword').setAttribute('autocomplete', authMode === 'signup' ? 'new-password' : 'current-password');
        $('authMessage').hidden = true;
      });
    });

    $('authForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.ArsenalCloud) return;

      const email = $('authEmail').value.trim();
      const password = $('authPassword').value;
      const submitBtn = $('btnAuthSubmit');
      const msgEl = $('authMessage');

      submitBtn.disabled = true;
      submitBtn.textContent = 'Aguarde...';
      msgEl.hidden = true;

      const res = authMode === 'signup'
        ? await window.ArsenalCloud.signUp(email, password)
        : await window.ArsenalCloud.signIn(email, password);

      submitBtn.disabled = false;
      submitBtn.textContent = authMode === 'signup' ? 'Criar Conta e Sincronizar' : 'Entrar e Sincronizar';

      if (res.error) {
        msgEl.textContent = res.error;
        msgEl.className = 'auth-message error';
        msgEl.hidden = false;
        return;
      }

      if (res.needsConfirmation) {
        msgEl.textContent = 'Conta criada! Verifique seu e-mail para confirmar o cadastro e depois clique em Entrar.';
        msgEl.className = 'auth-message success';
        msgEl.hidden = false;
        return;
      }

      $('authPassword').value = '';
      closeModal('modalAuth');
    });

    $('btnSyncNow').addEventListener('click', async () => {
      if (!window.ArsenalCloud) return;
      await window.ArsenalCloud.pushToCloud(state);
      showToast('☁️ Ficha sincronizada agora!');
    });

    $('btnSignOut').addEventListener('click', async () => {
      if (!window.ArsenalCloud) return;
      await window.ArsenalCloud.signOut();
      closeModal('modalAuth');
    });
  }

  function updateCloudUI({ status, label, user, lastSyncedAt }) {
    const dot = $('cloudDot');
    const lbl = $('cloudLabel');
    dot.className = 'cloud-dot';

    if (status === 'synced') dot.classList.add('synced');
    else if (status === 'syncing') dot.classList.add('syncing');
    else if (status === 'error' || status === 'offline') dot.classList.add('error');

    lbl.textContent = label || 'Entrar';

    const loggedOutEl = $('authLoggedOut');
    const loggedInEl = $('authLoggedIn');
    if (user) {
      loggedOutEl.hidden = true;
      loggedInEl.hidden = false;
      $('authUserEmail').textContent = user.email || 'Usuário conectado';
      $('authSyncMeta').textContent = lastSyncedAt
        ? `Sincronizado às ${lastSyncedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
        : 'Sincronização automática ativa';
    } else {
      loggedOutEl.hidden = false;
      loggedInEl.hidden = true;
    }
  }

  // ---------- Init ----------
  renderTacticsLegend();
  bindEvents();
  renderAll();

  if (window.ArsenalCloud) {
    window.ArsenalCloud.init({
      getState: () => state,
      applyCloudState: (cloudData) => {
        state = { ...createDefaultState(), ...cloudData };
        saveState(true);
        renderAll();
      },
      onStatusChange: updateCloudUI,
      onToast: showToast
    });
  }
})();
