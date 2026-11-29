(() => {
  "use strict";

  const STORAGE_KEY = "lap_the_pit_christmas_edition_v1";
  const AUTH_SESSION_KEY = "lap_the_pit_auth_session_v1";

  const RANK_ORDER = ["Leader", "Co-leader", "Elder", "Member", "plešingr"];

  const DEFAULT_PANTS_ENCHANTS = [
    { id: "pe_1", name: "Protection", rarity: "common", desc: "Snižuje příchozí poškození." },
    { id: "pe_2", name: "Sweaty", rarity: "common", desc: "Více XP ze zabití hráčů." },
    { id: "pe_3", name: "Featherweight", rarity: "common", desc: "Menší knockback a vyšší mobilita." },
    { id: "pe_4", name: "Miraculous", rarity: "rare", desc: "Obnovuje srdíčka po střetu." },
    { id: "pe_5", name: "Not Gladiator", rarity: "rare", desc: "Silná redukce poškození při více hráčích." },
    { id: "pe_6", name: "Solitude", rarity: "rare", desc: "Zvýšená obrana v soubojích 1v1." },
    { id: "pe_7", name: "Royalty", rarity: "epic", desc: "Silné výhody v boji i ekonomice." },
    { id: "pe_8", name: "Singularity", rarity: "epic", desc: "Výbušný efekt při úderu." }
  ];

  const DEFAULT_SWORD_ENCHANTS = [
    { id: "se_1", name: "Sharp", rarity: "common", desc: "Zvýšené základní poškození mečem." },
    { id: "se_2", name: "Lifesteal", rarity: "common", desc: "Léčí při zásazích nepřátel." },
    { id: "se_3", name: "Punch", rarity: "common", desc: "Větší odhození soupeře." },
    { id: "se_4", name: "Combo: Heal", rarity: "rare", desc: "Každý třetí zásah přidá zdraví." },
    { id: "se_5", name: "Gamble", rarity: "rare", desc: "Riziko i vysoký bonusový zásah." },
    { id: "se_6", name: "Executioner", rarity: "epic", desc: "Extra poškození proti slabým cílům." },
    { id: "se_7", name: "Perun", rarity: "epic", desc: "Bleskový úder s plošným efektem." }
  ];

  function createDefaultState() {
    return {
      weekName: "Týden #1 • Vánoční EDICE LAP The Pit",
      lastUpdated: new Date().toLocaleString("cs-CZ"),
      totalChest: {
        current: 14500,
        target: 25000,
        label: "Vánoční bedna guildy"
      },
      objectives: [
        { id: "obj_1", title: "Nasbírané XP", unit: "XP", current: 18400, target: 30000, tier: 4 },
        { id: "obj_2", title: "Zabití v Pit", unit: "kills", current: 620, target: 1000, tier: 3 },
        { id: "obj_3", title: "Mystic dropy", unit: "ks", current: 14, target: 25, tier: 2 }
      ],
      players: [
        {
          id: "p_bowman",
          nick: "bowman",
          rank: "Leader",
          prestige: 24,
          contribution: 6400,
          weeklyGoal: 5000,
          deaths: 12,
          sigils: 19,
          showcasedPants: [],
          showcasedSwords: []
        },
        {
          id: "p_nikos",
          nick: "Nikos",
          rank: "Co-leader",
          prestige: 18,
          contribution: 4950,
          weeklyGoal: 4000,
          deaths: 19,
          sigils: 11,
          showcasedPants: [],
          showcasedSwords: []
        },
        {
          id: "p_kuba",
          nick: "KubaCZ",
          rank: "Elder",
          prestige: 12,
          contribution: 3150,
          weeklyGoal: 3000,
          deaths: 24,
          sigils: 6,
          showcasedPants: [],
          showcasedSwords: []
        },
        {
          id: "p_member1",
          nick: "Mrazik",
          rank: "Member",
          prestige: 7,
          contribution: 1850,
          weeklyGoal: 2000,
          deaths: 31,
          sigils: 3,
          showcasedPants: [],
          showcasedSwords: []
        },
        {
          id: "p_ples1",
          nick: "Plesoun",
          rank: "plešingr",
          prestige: 4,
          contribution: 920,
          weeklyGoal: 1500,
          deaths: 44,
          sigils: 1,
          showcasedPants: [],
          showcasedSwords: []
        }
      ],
      announcements: [],
      polls: [],
      history: [],
      pantsCatalog: DEFAULT_PANTS_ENCHANTS.slice(),
      swordCatalog: DEFAULT_SWORD_ENCHANTS.slice(),
      playerCollections: {}
    };
  }

  let state = loadState();
  let currentUser = loadSession();
  let activeTab = "overview";
  let selectedPlayerId = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        totalChest: { ...def.totalChest, ...(parsed.totalChest || {}) },
        objectives: Array.isArray(parsed.objectives) ? parsed.objectives : def.objectives,
        players: Array.isArray(parsed.players) ? parsed.players : def.players,
        announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
        polls: Array.isArray(parsed.polls) ? parsed.polls : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
        pantsCatalog: Array.isArray(parsed.pantsCatalog) && parsed.pantsCatalog.length ? parsed.pantsCatalog : def.pantsCatalog,
        swordCatalog: Array.isArray(parsed.swordCatalog) && parsed.swordCatalog.length ? parsed.swordCatalog : def.swordCatalog,
        playerCollections: parsed.playerCollections && typeof parsed.playerCollections === "object" ? parsed.playerCollections : {}
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState(touchTime = true) {
    if (touchTime) {
      state.lastUpdated = new Date().toLocaleString("cs-CZ");
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_KEY) || sessionStorage.getItem(AUTH_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(user, remember) {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem(AUTH_SESSION_KEY);
    if (!user) return;
    const serialized = JSON.stringify(user);
    if (remember) {
      localStorage.setItem(AUTH_SESSION_KEY, serialized);
    } else {
      sessionStorage.setItem(AUTH_SESSION_KEY, serialized);
    }
  }

  function showToast(msg) {
    let toast = document.getElementById("appToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "appToast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getRankBadgeClass(rank) {
    switch (String(rank || "").toLowerCase()) {
      case "leader":
        return "rank-leader";
      case "co-leader":
      case "co leader":
        return "rank-co-leader";
      case "elder":
        return "rank-elder";
      case "member":
        return "rank-member";
      case "plešingr":
      case "plesingr":
        return "rank-plesingr";
      default:
        return "rank-custom";
    }
  }

  function renderRankBadge(rank) {
    const safe = escapeHtml(rank || "Member");
    return `<span class="rank-badge ${getRankBadgeClass(rank)}">❖ ${safe}</span>`;
  }

  function getUserKey(userObj) {
    const raw = userObj?.username || userObj?.nick || "";
    return String(raw).trim().toLowerCase();
  }

  function ensurePlayerCollection(userKey) {
    if (!userKey) {
      return {
        pantsCreatedCount: 0,
        savedPants: [],
        activePants: null,
        swordsCreatedCount: 0,
        savedSwords: [],
        activeSword: null
      };
    }
    if (!state.playerCollections[userKey]) {
      state.playerCollections[userKey] = {
        pantsCreatedCount: 0,
        savedPants: [],
        activePants: null,
        swordsCreatedCount: 0,
        savedSwords: [],
        activeSword: null
      };
    }
    const col = state.playerCollections[userKey];
    col.savedPants = Array.isArray(col.savedPants) ? col.savedPants : [];
    col.savedSwords = Array.isArray(col.savedSwords) ? col.savedSwords : [];
    return col;
  }

  function findPlayerRecordForUser(userObj) {
    if (!userObj) return null;
    const key = getUserKey(userObj);
    return state.players.find((p) => String(p.nick || "").trim().toLowerCase() === key) || null;
  }

  function getCollectionByPlayerNick(nick) {
    const key = String(nick || "").trim().toLowerCase();
    return ensurePlayerCollection(key);
  }

  function isAdmin() {
    if (!currentUser) return false;
    const role = String(currentUser.role || "").toLowerCase();
    const key = getUserKey(currentUser);
    return role === "admin" || key === "bowman" || key === "admin";
  }

  function initSnowfall() {
    const layer = document.getElementById("snowfallLayer");
    if (!layer || layer.childElementCount > 0) return;
    const flakes = ["❄", "❅", "✦", "•"];
    for (let i = 0; i < 24; i++) {
      const span = document.createElement("span");
      span.className = "snowflake";
      span.textContent = flakes[i % flakes.length];
      span.style.left = `${Math.random() * 100}%`;
      span.style.fontSize = `${10 + Math.random() * 11}px`;
      span.style.animationDuration = `${9 + Math.random() * 12}s`;
      span.style.animationDelay = `${-Math.random() * 12}s`;
      layer.appendChild(span);
    }
  }

  function switchTab(tabName) {
    if (tabName === "admin" && !isAdmin()) {
      tabName = "overview";
    }
    activeTab = tabName;

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-content").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `tab-${tabName}`);
    });
    renderAll();
  }

  function renderAuthUI() {
    const pill = document.getElementById("authUserPill");
    const loginBtn = document.getElementById("openAuthBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const adminEls = document.querySelectorAll("[data-admin-only='true']");

    const adminActive = isAdmin();
    adminEls.forEach((el) => {
      if (el.classList.contains("nav-tab")) {
        el.classList.toggle("hidden", !adminActive);
      } else if (el.classList.contains("tab-content")) {
        if (!adminActive && el.classList.contains("active")) {
          switchTab("overview");
        }
      }
    });

    if (currentUser) {
      const displayName = currentUser.nick || currentUser.username;
      pill.classList.remove("hidden");
      loginBtn.classList.add("hidden");
      logoutBtn.classList.remove("hidden");
      document.getElementById("authUserName").textContent = displayName;
      document.getElementById("authUserAvatar").src = `https://mc-heads.net/avatar/${encodeURIComponent(displayName)}/24`;
      const roleTag = document.getElementById("authUserRole");
      roleTag.textContent = adminActive ? "ADMIN" : "ČLEN";
      roleTag.classList.toggle("admin", adminActive);
    } else {
      pill.classList.add("hidden");
      loginBtn.classList.remove("hidden");
      logoutBtn.classList.add("hidden");
    }

    const annGate = document.getElementById("announcementLoginGate");
    const annCreator = document.getElementById("announcementCreatorCard");
    if (annGate && annCreator) {
      annGate.classList.toggle("hidden", !!currentUser);
      annCreator.classList.toggle("hidden", !currentUser);
    }

    const pollGate = document.getElementById("pollLoginGate");
    const pollCreator = document.getElementById("pollCreatorCard");
    if (pollGate && pollCreator) {
      pollGate.classList.toggle("hidden", !!currentUser);
      pollCreator.classList.toggle("hidden", !currentUser);
    }

    const pantsGate = document.getElementById("pantsAuthGate");
    const pantsContent = document.getElementById("pantsAuthenticatedContent");
    if (pantsGate && pantsContent) {
      pantsGate.classList.toggle("hidden", !!currentUser);
      pantsContent.classList.toggle("hidden", !currentUser);
    }

    const swordsGate = document.getElementById("swordsAuthGate");
    const swordsContent = document.getElementById("swordsAuthenticatedContent");
    if (swordsGate && swordsContent) {
      swordsGate.classList.toggle("hidden", !!currentUser);
      swordsContent.classList.toggle("hidden", !currentUser);
    }

    const pantsAdminCard = document.getElementById("adminEnchantCreatorCard");
    if (pantsAdminCard) pantsAdminCard.classList.toggle("hidden", !adminActive);

    const swordsAdminCard = document.getElementById("adminSwordEnchantCreatorCard");
    if (swordsAdminCard) swordsAdminCard.classList.toggle("hidden", !adminActive);
  }

  function renderChestBanner(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    const cur = Number(state.totalChest.current) || 0;
    const tgt = Math.max(1, Number(state.totalChest.target) || 1);
    const pct = Math.min(100, Math.round((cur / tgt) * 100));
    el.innerHTML = `
      <div class="total-chest-top">
        <div>
          <div class="total-chest-title">🎁 ${escapeHtml(state.totalChest.label)}</div>
          <div class="total-chest-sub">Aktuální stav: <strong>${cur.toLocaleString("cs-CZ")}</strong> / ${tgt.toLocaleString("cs-CZ")}</div>
        </div>
        <div class="stat-pill">${pct}% splněno</div>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    `;
  }

  function renderOverview() {
    document.getElementById("weekSubtitle").textContent =
      `${state.weekName} • mc.survival-games.cz • Společné objectives a odměny guildy`;
    const updatedText = `🕒 Poslední aktualizace: ${state.lastUpdated || "—"}`;
    document.getElementById("overviewLastUpdated").textContent = updatedText;
    document.getElementById("objLastUpdated").textContent = updatedText;
    document.getElementById("adminLastUpdated").textContent = updatedText;

    renderChestBanner("totalChestBanner");
    renderChestBanner("objTotalChestBanner");

    const strip = document.getElementById("objectivesStrip");
    strip.innerHTML = state.objectives
      .map((o) => {
        const pct = Math.min(100, Math.round(((Number(o.current) || 0) / Math.max(1, Number(o.target) || 1)) * 100));
        return `
          <div class="obj-mini-card">
            <div class="card-header-row">
              <strong>${escapeHtml(o.title)}</strong>
              <span class="stat-pill">Tier ${escapeHtml(o.tier ?? 0)}</span>
            </div>
            <div class="player-sub">${Number(o.current || 0).toLocaleString("cs-CZ")} / ${Number(o.target || 0).toLocaleString("cs-CZ")} ${escapeHtml(o.unit || "")} (${pct}%)</div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const detailGrid = document.getElementById("objectivesDetailGrid");
    detailGrid.innerHTML = state.objectives
      .map((o) => {
        const pct = Math.min(100, Math.round(((Number(o.current) || 0) / Math.max(1, Number(o.target) || 1)) * 100));
        return `
          <div class="obj-detail-card">
            <div class="card-header-row">
              <h3>${escapeHtml(o.title)}</h3>
              <span class="stat-pill">Tier ${escapeHtml(o.tier ?? 0)}</span>
            </div>
            <p class="muted-text">${Number(o.current || 0).toLocaleString("cs-CZ")} / ${Number(o.target || 0).toLocaleString("cs-CZ")} ${escapeHtml(o.unit || "")}</p>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="player-sub mt-12">Splněno: <strong>${pct}%</strong></div>
          </div>
        `;
      })
      .join("");

    const sorted = state.players
      .slice()
      .sort((a, b) => (Number(b.contribution) || 0) - (Number(a.contribution) || 0));
    const totalContrib = Math.max(1, sorted.reduce((acc, p) => acc + (Number(p.contribution) || 0), 0));
    const medals = ["🥇", "🥈", "🥉"];

    document.getElementById("podiumGrid").innerHTML = sorted
      .slice(0, 3)
      .map((p, idx) => {
        const contrib = Number(p.contribution) || 0;
        const share = ((contrib / totalContrib) * 100).toFixed(1);
        return `
          <div class="podium-card rank-${idx + 1}">
            <div class="player-card-top">
              <img class="skin-head" src="https://mc-heads.net/avatar/${encodeURIComponent(p.nick)}/42" alt="${escapeHtml(p.nick)}" />
              <div>
                <div class="player-nick">${medals[idx] || "🏅"} ${escapeHtml(p.nick)}</div>
                <div class="player-sub">${renderRankBadge(p.rank)} • Prestige ${escapeHtml(p.prestige ?? 0)}</div>
              </div>
            </div>
            <div class="player-stats-mini">
              <div class="stat-box">
                <div class="stat-box-label">Příspěvek</div>
                <div class="stat-box-val">${contrib.toLocaleString("cs-CZ")}</div>
              </div>
              <div class="stat-box">
                <div class="stat-box-label">Podíl</div>
                <div class="stat-box-val">${share}%</div>
              </div>
              <div class="stat-box">
                <div class="stat-box-label">Sigils</div>
                <div class="stat-box-val">${Number(p.sigils || 0)}</div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderPlayers() {
    const query = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
    const rankFilter = document.getElementById("rankFilterSelect")?.value || "all";
    const sortBy = document.getElementById("sortSelect")?.value || "contribution";

    let list = state.players.slice();
    if (query) {
      list = list.filter((p) => String(p.nick || "").toLowerCase().includes(query) || String(p.rank || "").toLowerCase().includes(query));
    }
    if (rankFilter !== "all") {
      list = list.filter((p) => String(p.rank || "").toLowerCase() === rankFilter.toLowerCase());
    }

    if (sortBy === "prestige") {
      list.sort((a, b) => (Number(b.prestige) || 0) - (Number(a.prestige) || 0));
    } else if (sortBy === "rank") {
      list.sort((a, b) => {
        const ia = RANK_ORDER.indexOf(a.rank);
        const ib = RANK_ORDER.indexOf(b.rank);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    } else if (sortBy === "nick") {
      list.sort((a, b) => String(a.nick).localeCompare(String(b.nick), "cs"));
    } else {
      list.sort((a, b) => (Number(b.contribution) || 0) - (Number(a.contribution) || 0));
    }

    document.getElementById("playersCountSubtitle").textContent =
      `Zobrazeno ${list.length} z ${state.players.length} členů guildy • Kliknutím otevřeš profil a vystavené předměty`;

    const grid = document.getElementById("rosterGrid");
    if (!list.length) {
      grid.innerHTML = `<div class="card"><p class="muted-text">Žádný hráč neodpovídá filtru.</p></div>`;
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const col = getCollectionByPlayerNick(p.nick);
        const showcasedPantIds = Array.isArray(p.showcasedPants) ? p.showcasedPants.slice(0, 2) : [];
        const showcasedSwordIds = Array.isArray(p.showcasedSwords) ? p.showcasedSwords.slice(0, 2) : [];

        const pantsItems = showcasedPantIds
          .map((id) => col.savedPants.find((item) => item.id === id))
          .filter(Boolean);
        const swordItems = showcasedSwordIds
          .map((id) => col.savedSwords.find((item) => item.id === id))
          .filter(Boolean);

        const chipsHtml = [
          ...pantsItems.map(
            (item) =>
              `<span class="showcase-chip pant-chip">👖 ${escapeHtml(item.enchants.map((e) => e.name).join(" + "))}</span>`
          ),
          ...swordItems.map(
            (item) =>
              `<span class="showcase-chip sword-chip">⚔️ ${escapeHtml(item.enchants.map((e) => e.name).join(" + "))}</span>`
          )
        ].join("");

        return `
          <div class="player-card" data-rank="${escapeHtml(p.rank)}" data-player-id="${escapeHtml(p.id)}">
            <div class="player-card-top">
              <img class="skin-head" src="https://mc-heads.net/avatar/${encodeURIComponent(p.nick)}/42" alt="${escapeHtml(p.nick)}" />
              <div>
                <div class="player-nick">${escapeHtml(p.nick)}</div>
                <div class="player-sub">${renderRankBadge(p.rank)} • Prestige ${Number(p.prestige || 0)}</div>
              </div>
            </div>
            <div class="player-stats-mini">
              <div class="stat-box">
                <div class="stat-box-label">Příspěvek</div>
                <div class="stat-box-val">${Number(p.contribution || 0).toLocaleString("cs-CZ")}</div>
              </div>
              <div class="stat-box">
                <div class="stat-box-label">Cíl</div>
                <div class="stat-box-val">${Number(p.weeklyGoal || 0).toLocaleString("cs-CZ")}</div>
              </div>
              <div class="stat-box">
                <div class="stat-box-label">Sigils</div>
                <div class="stat-box-val">${Number(p.sigils || 0)}</div>
              </div>
            </div>
            <div class="player-showcase-box">
              <div class="player-showcase-label">✨ Vystaveno na profilu (${pantsItems.length}/2 pants • ${swordItems.length}/2 swords)</div>
              <div class="player-showcase-chips">
                ${chipsHtml || `<span class="player-sub">Zatím žádné vystavené kusy</span>`}
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function openPlayerModal(playerId) {
    const player = state.players.find((p) => p.id === playerId);
    if (!player) return;
    selectedPlayerId = playerId;

    const modal = document.getElementById("playerModal");
    document.getElementById("playerModalNick").textContent = player.nick;
    document.getElementById("playerModalMeta").innerHTML =
      `${renderRankBadge(player.rank)} • Prestige <strong>${Number(player.prestige || 0)}</strong>`;
    document.getElementById("playerModalAvatar").src =
      `https://mc-heads.net/avatar/${encodeURIComponent(player.nick)}/42`;

    const col = getCollectionByPlayerNick(player.nick);
    player.showcasedPants = Array.isArray(player.showcasedPants) ? player.showcasedPants.slice(0, 2) : [];
    player.showcasedSwords = Array.isArray(player.showcasedSwords) ? player.showcasedSwords.slice(0, 2) : [];

    const ownRecord = findPlayerRecordForUser(currentUser);
    const canEditThisProfile = !!currentUser && (isAdmin() || (ownRecord && ownRecord.id === player.id));

    const currentPantsObjs = player.showcasedPants
      .map((id) => col.savedPants.find((item) => item.id === id))
      .filter(Boolean);
    const currentSwordObjs = player.showcasedSwords
      .map((id) => col.savedSwords.find((item) => item.id === id))
      .filter(Boolean);

    const pantsPickerHtml = canEditThisProfile
      ? col.savedPants.length
        ? col.savedPants
            .map((item) => {
              const checked = player.showcasedPants.includes(item.id);
              const disabled = !checked && player.showcasedPants.length >= 2;
              return `
                <label class="checkbox-row showcase-chip pant-chip">
                  <input type="checkbox" class="showcase-pant-cb" data-item-id="${escapeHtml(item.id)}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""} />
                  <span>👖 ${escapeHtml(item.enchants.map((e) => e.name).join(" + "))}</span>
                </label>
              `;
            })
            .join("")
        : `<p class="muted-text">Tento hráč zatím nemá ve své sbírce žádné Tier 3 kalhoty.</p>`
      : "";

    const swordsPickerHtml = canEditThisProfile
      ? col.savedSwords.length
        ? col.savedSwords
            .map((item) => {
              const checked = player.showcasedSwords.includes(item.id);
              const disabled = !checked && player.showcasedSwords.length >= 2;
              return `
                <label class="checkbox-row showcase-chip sword-chip">
                  <input type="checkbox" class="showcase-sword-cb" data-item-id="${escapeHtml(item.id)}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""} />
                  <span>⚔️ ${escapeHtml(item.enchants.map((e) => e.name).join(" + "))}</span>
                </label>
              `;
            })
            .join("")
        : `<p class="muted-text">Tento hráč zatím nemá ve své sbírce žádné Tier 3 meče.</p>`
      : "";

    document.getElementById("playerModalBody").innerHTML = `
      <div class="player-stats-mini mb-16">
        <div class="stat-box">
          <div class="stat-box-label">Týdenní příspěvek</div>
          <div class="stat-box-val">${Number(player.contribution || 0).toLocaleString("cs-CZ")}</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-label">Týdenní cíl</div>
          <div class="stat-box-val">${Number(player.weeklyGoal || 0).toLocaleString("cs-CZ")}</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-label">Smrti / Sigils</div>
          <div class="stat-box-val">${Number(player.deaths || 0)} / ${Number(player.sigils || 0)}</div>
        </div>
      </div>

      <h4 class="mb-12">👖 Vystavené kalhoty na profilu (${currentPantsObjs.length}/2)</h4>
      <div class="player-showcase-chips mb-16">
        ${
          currentPantsObjs.length
            ? currentPantsObjs
                .map(
                  (item) =>
                    `<div class="enchant-card rarity-${escapeHtml(item.rarity || "common")}">
                      <strong>👖 ${escapeHtml(item.enchants.map((e) => e.name).join(" + "))}</strong>
                      <div class="player-sub mt-12">Tier 3 • Rarita: ${escapeHtml(item.rarity || "common")}</div>
                    </div>`
                )
                .join("")
            : `<p class="muted-text">Žádné vystavené kalhoty.</p>`
        }
      </div>

      <h4 class="mb-12">⚔️ Vystavené meče na profilu (${currentSwordObjs.length}/2)</h4>
      <div class="player-showcase-chips mb-16">
        ${
          currentSwordObjs.length
            ? currentSwordObjs
                .map(
                  (item) =>
                    `<div class="enchant-card rarity-${escapeHtml(item.rarity || "common")}">
                      <strong>⚔️ ${escapeHtml(item.enchants.map((e) => e.name).join(" + "))}</strong>
                      <div class="player-sub mt-12">Tier 3 • Rarita: ${escapeHtml(item.rarity || "common")}</div>
                    </div>`
                )
                .join("")
            : `<p class="muted-text">Žádné vystavené meče.</p>`
        }
      </div>

      ${
        canEditThisProfile
          ? `
            <div class="card mt-16">
              <h3>✨ Vybrat ze své sbírky na profil (max 2 pants + max 2 swords)</h3>
              <div class="player-sub mb-12">Vybrané kusy uvidí na tvém profilu v seznamu hráčů každý.</div>
              <div class="mb-12">
                <div class="player-showcase-label">Kalhoty ze sbírky (max 2):</div>
                <div class="player-showcase-chips">${pantsPickerHtml}</div>
              </div>
              <div class="mb-12">
                <div class="player-showcase-label">Meče ze sbírky (max 2):</div>
                <div class="player-showcase-chips">${swordsPickerHtml}</div>
              </div>
              <div class="actions-row">
                <button type="button" class="btn btn-green" id="saveProfileShowcaseBtn">💾 Uložit vystavení na profil</button>
              </div>
            </div>
          `
          : `<p class="player-sub">Pro úpravu vlastních vystavených kusů se přihlas pod svým účtem hráče.</p>`
      }
    `;

    modal.classList.add("open");

    const saveBtn = document.getElementById("saveProfileShowcaseBtn");
    if (saveBtn) {
      document.querySelectorAll(".showcase-pant-cb").forEach((cb) => {
        cb.addEventListener("change", () => {
          const checked = Array.from(document.querySelectorAll(".showcase-pant-cb:checked"));
          if (checked.length > 2) {
            cb.checked = false;
            showToast("Na profil můžeš dát maximálně 2 panty.");
            return;
          }
          document.querySelectorAll(".showcase-pant-cb:not(:checked)").forEach((other) => {
            other.disabled = checked.length >= 2;
          });
        });
      });

      document.querySelectorAll(".showcase-sword-cb").forEach((cb) => {
        cb.addEventListener("change", () => {
          const checked = Array.from(document.querySelectorAll(".showcase-sword-cb:checked"));
          if (checked.length > 2) {
            cb.checked = false;
            showToast("Na profil můžeš dát maximálně 2 meče.");
            return;
          }
          document.querySelectorAll(".showcase-sword-cb:not(:checked)").forEach((other) => {
            other.disabled = checked.length >= 2;
          });
        });
      });

      saveBtn.addEventListener("click", () => {
        const chosenPants = Array.from(document.querySelectorAll(".showcase-pant-cb:checked"))
          .map((el) => el.dataset.itemId)
          .slice(0, 2);
        const chosenSwords = Array.from(document.querySelectorAll(".showcase-sword-cb:checked"))
          .map((el) => el.dataset.itemId)
          .slice(0, 2);

        player.showcasedPants = chosenPants;
        player.showcasedSwords = chosenSwords;
        saveState(true);
        renderPlayers();
        openPlayerModal(player.id);
        showToast("Vystavené předměty na profilu uloženy!");
      });
    }
  }

  function closePlayerModal() {
    document.getElementById("playerModal")?.classList.remove("open");
    selectedPlayerId = null;
  }

  function pickRandomEnchant(catalog, existingNames = []) {
    const pool = catalog.filter((e) => !existingNames.includes(e.name));
    const source = pool.length ? pool : catalog;
    return source[Math.floor(Math.random() * source.length)];
  }

  function startEnchantItem(kind) {
    if (!currentUser) {
      openAuthModal();
      return;
    }
    const key = getUserKey(currentUser);
    const col = ensurePlayerCollection(key);
    const catalog = kind === "pants" ? state.pantsCatalog : state.swordCatalog;
    const first = pickRandomEnchant(catalog);
    const item = {
      id: `${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tier: 1,
      enchants: first ? [{ name: first.name, rarity: first.rarity || "common" }] : []
    };

    if (kind === "pants") {
      col.activePants = item;
      col.pantsCreatedCount = (Number(col.pantsCreatedCount) || 0) + 1;
      document.getElementById("pantsStatusBox").innerHTML =
        `Začal jsi enchantovat kalhoty na <strong>Tier 1</strong>. Můžeš vylepšovat až na <strong>Tier 3</strong>.`;
    } else {
      col.activeSword = item;
      col.swordsCreatedCount = (Number(col.swordsCreatedCount) || 0) + 1;
      document.getElementById("swordStatusBox").innerHTML =
        `Začal jsi enchantovat meč na <strong>Tier 1</strong>. Můžeš vylepšovat až na <strong>Tier 3</strong>.`;
    }

    saveState(false);
    renderEnchantTabs();
  }

  function upgradeActiveItem(kind) {
    if (!currentUser) return;
    const key = getUserKey(currentUser);
    const col = ensurePlayerCollection(key);
    const active = kind === "pants" ? col.activePants : col.activeSword;
    if (!active || active.tier >= 3) return;

    const catalog = kind === "pants" ? state.pantsCatalog : state.swordCatalog;
    const usedNames = active.enchants.map((e) => e.name);
    const nextEnchant = pickRandomEnchant(catalog, usedNames);
    active.tier += 1;
    if (nextEnchant) {
      active.enchants.push({ name: nextEnchant.name, rarity: nextEnchant.rarity || "common" });
    }

    saveState(false);
    renderEnchantTabs();
  }

  function saveActiveToCollection(kind) {
    if (!currentUser) return;
    const key = getUserKey(currentUser);
    const col = ensurePlayerCollection(key);
    const active = kind === "pants" ? col.activePants : col.activeSword;
    if (!active || active.tier < 3) return;

    const maxRarity = active.enchants.some((e) => e.rarity === "epic")
      ? "epic"
      : active.enchants.some((e) => e.rarity === "rare")
      ? "rare"
      : "common";

    const savedObj = {
      id: active.id,
      tier: 3,
      rarity: maxRarity,
      enchants: active.enchants.slice(),
      createdAt: new Date().toLocaleDateString("cs-CZ")
    };

    if (kind === "pants") {
      col.savedPants.unshift(savedObj);
      col.activePants = null;
      document.getElementById("pantsStatusBox").innerHTML =
        `🎉 Kalhoty Tier 3 přidány do tvé sbírky! Můžeš je teď vystavit na svůj profil v záložce <strong>Hráči</strong>.`;
      showToast("Tier 3 kalhoty přidány do sbírky!");
    } else {
      col.savedSwords.unshift(savedObj);
      col.activeSword = null;
      document.getElementById("swordStatusBox").innerHTML =
        `🎉 Meč Tier 3 přidán do tvé sbírky! Můžeš ho teď vystavit na svůj profil v záložce <strong>Hráči</strong>.`;
      showToast("Tier 3 meč přidán do sbírky!");
    }

    saveState(false);
    renderEnchantTabs();
    renderPlayers();
  }

  function renderWorkbench(containerId, activeObj, kind) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const noun = kind === "pants" ? "kalhoty" : "meč";
    if (!activeObj) {
      el.innerHTML = `
        <div class="card">
          <h3>Žádné aktivní ${noun} na stole</h3>
          <p class="muted-text">Klikni výše na tlačítko enchantování a poté postupně přidávej enchanty přes <strong>Tier 1 → Tier 2 → Tier 3</strong>.</p>
        </div>
      `;
      return;
    }

    const enchList = activeObj.enchants
      .map((e) => `<span class="showcase-chip">✦ ${escapeHtml(e.name)} <em>(${escapeHtml(e.rarity)})</em></span>`)
      .join("");

    el.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <h3>${kind === "pants" ? "👖" : "⚔️"} Rozpracované ${noun} — Tier ${activeObj.tier} / 3</h3>
          <span class="stat-pill">Tier ${activeObj.tier}</span>
        </div>
        <div class="player-showcase-chips mb-16">${enchList}</div>
        <div class="actions-row">
          ${
            activeObj.tier < 3
              ? `<button type="button" class="btn btn-gold" data-upgrade-kind="${kind}">⬆️ Vylepšit na Tier ${activeObj.tier + 1}</button>`
              : `<button type="button" class="btn btn-green" data-save-kind="${kind}">🏅 Uložit Tier 3 do sbírky</button>`
          }
        </div>
      </div>
    `;
  }

  function renderEnchantTabs() {
    if (!currentUser) return;
    const key = getUserKey(currentUser);
    const col = ensurePlayerCollection(key);

    document.getElementById("pantsStatsRow").innerHTML = `
      <span class="stat-pill">Vytvořené kalhoty: ${Number(col.pantsCreatedCount || 0)}</span>
      <span class="stat-pill">Ve sbírce T3: ${col.savedPants.length}</span>
    `;
    renderWorkbench("activePantsWorkbench", col.activePants, "pants");

    document.getElementById("enchantCatalogGrid").innerHTML = state.pantsCatalog
      .map(
        (e) => `
          <div class="enchant-card rarity-${escapeHtml(e.rarity || "common")}">
            <div class="card-header-row">
              <strong>✦ ${escapeHtml(e.name)}</strong>
              <span class="stat-pill">${escapeHtml(e.rarity || "common")}</span>
            </div>
            <p class="player-sub">${escapeHtml(e.desc || "")}</p>
          </div>
        `
      )
      .join("");

    document.getElementById("savedPantsGrid").innerHTML = col.savedPants.length
      ? col.savedPants
          .map(
            (item) => `
              <div class="saved-item-card rarity-${escapeHtml(item.rarity || "common")}">
                <div class="card-header-row">
                  <strong>👖 Tier 3 Pants</strong>
                  <span class="stat-pill">${escapeHtml(item.createdAt || "")}</span>
                </div>
                <div class="player-showcase-chips mt-12">
                  ${item.enchants.map((e) => `<span class="showcase-chip pant-chip">✦ ${escapeHtml(e.name)}</span>`).join("")}
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="card"><p class="muted-text">Ve sbírce zatím nemáš žádné Tier 3 kalhoty. Po dokončení Tier 3 je můžeš uložit do sbírky.</p></div>`;

    document.getElementById("swordsStatsRow").innerHTML = `
      <span class="stat-pill">Vytvořené meče: ${Number(col.swordsCreatedCount || 0)}</span>
      <span class="stat-pill">Ve sbírce T3: ${col.savedSwords.length}</span>
    `;
    renderWorkbench("activeSwordWorkbench", col.activeSword, "sword");

    document.getElementById("swordEnchantCatalogGrid").innerHTML = state.swordCatalog
      .map(
        (e) => `
          <div class="enchant-card rarity-${escapeHtml(e.rarity || "common")}">
            <div class="card-header-row">
              <strong>✦ ${escapeHtml(e.name)}</strong>
              <span class="stat-pill">${escapeHtml(e.rarity || "common")}</span>
            </div>
            <p class="player-sub">${escapeHtml(e.desc || "")}</p>
          </div>
        `
      )
      .join("");

    document.getElementById("savedSwordsGrid").innerHTML = col.savedSwords.length
      ? col.savedSwords
          .map(
            (item) => `
              <div class="saved-item-card rarity-${escapeHtml(item.rarity || "common")}">
                <div class="card-header-row">
                  <strong>⚔️ Tier 3 Sword</strong>
                  <span class="stat-pill">${escapeHtml(item.createdAt || "")}</span>
                </div>
                <div class="player-showcase-chips mt-12">
                  ${item.enchants.map((e) => `<span class="showcase-chip sword-chip">✦ ${escapeHtml(e.name)}</span>`).join("")}
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="card"><p class="muted-text">Ve sbírce zatím nemáš žádné Tier 3 meče. Po dokončení Tier 3 ho můžeš uložit do sbírky.</p></div>`;
  }

  function renderAnnouncements() {
    const listEl = document.getElementById("announcementsList");
    const pinnedSec = document.getElementById("pinnedAnnouncementsSection");
    const pinnedList = document.getElementById("pinnedAnnouncementsList");

    if (currentUser) {
      document.getElementById("annCreatorAuthorHint").textContent =
        `Přihlášen jako: ${currentUser.nick || currentUser.username}`;
    }

    const pinned = state.announcements.filter((a) => a.pinned);
    pinnedSec.classList.toggle("hidden", pinned.length === 0);
    pinnedList.innerHTML = pinned.map((a) => renderAnnouncementCard(a)).join("");

    listEl.innerHTML = state.announcements.length
      ? state.announcements.map((a) => renderAnnouncementCard(a)).join("")
      : `<div class="card"><p class="muted-text">Zatím nejsou zveřejněna žádná oznámení.</p></div>`;
  }

  function renderAnnouncementCard(a) {
    return `
      <div class="card">
        <div class="card-header-row">
          <strong>${a.pinned ? "📌 " : "📢 "}${escapeHtml(a.title)}</strong>
          <span class="stat-pill">${escapeHtml(a.date || "")} ${escapeHtml(a.time || "")}</span>
        </div>
        <p class="muted-text">${escapeHtml(a.desc || "")}</p>
        <div class="player-sub mt-12">Autor: <strong>${escapeHtml(a.author || "Člen")}</strong></div>
      </div>
    `;
  }

  function renderPolls() {
    const listEl = document.getElementById("pollsList");
    const pinnedSec = document.getElementById("pinnedPollsSection");
    const pinnedList = document.getElementById("pinnedPollsList");

    if (currentUser) {
      document.getElementById("pollCreatorAuthorHint").textContent =
        `Přihlášen jako: ${currentUser.nick || currentUser.username}`;
    }

    const pinned = state.polls.filter((p) => p.pinned);
    pinnedSec.classList.toggle("hidden", pinned.length === 0);
    pinnedList.innerHTML = pinned.map((p) => renderPollCard(p)).join("");

    listEl.innerHTML = state.polls.length
      ? state.polls.map((p) => renderPollCard(p)).join("")
      : `<div class="card"><p class="muted-text">Zatím nejsou vytvořeny žádné ankety.</p></div>`;
  }

  function renderPollCard(poll) {
    const yesCount = (poll.votesYes || []).length;
    const noCount = (poll.votesNo || []).length;
    const total = Math.max(1, yesCount + noCount);
    const yesPct = Math.round((yesCount / total) * 100);
    const uKey = getUserKey(currentUser);
    const votedYes = uKey && (poll.votesYes || []).includes(uKey);
    const votedNo = uKey && (poll.votesNo || []).includes(uKey);

    return `
      <div class="card">
        <div class="card-header-row">
          <strong>${poll.pinned ? "📌 " : "📊 "}${escapeHtml(poll.question)}</strong>
          <span class="stat-pill">Ano: ${yesCount} • Ne: ${noCount}</span>
        </div>
        ${poll.desc ? `<p class="muted-text mb-12">${escapeHtml(poll.desc)}</p>` : ""}
        <div class="progress-track mb-12">
          <div class="progress-fill" style="width:${yesPct}%"></div>
        </div>
        <div class="actions-row">
          <button type="button" class="btn btn-sm ${votedYes ? "btn-green" : "btn-dark"}" data-vote-poll="${escapeHtml(poll.id)}" data-vote-choice="yes">👍 Ano (${yesCount})</button>
          <button type="button" class="btn btn-sm ${votedNo ? "btn-red" : "btn-dark"}" data-vote-poll="${escapeHtml(poll.id)}" data-vote-choice="no">👎 Ne (${noCount})</button>
        </div>
      </div>
    `;
  }

  function renderHistory() {
    const el = document.getElementById("historyList");
    if (!state.history.length) {
      el.innerHTML = `<div class="card"><p class="muted-text">Zatím nebyl uzavřen žádný týden do historie.</p></div>`;
      return;
    }
    el.innerHTML = state.history
      .map(
        (h) => `
          <div class="card">
            <div class="card-header-row">
              <h3>📦 ${escapeHtml(h.weekName)}</h3>
              <span class="stat-pill">Uzavřeno: ${escapeHtml(h.closedAt)}</span>
            </div>
            <p class="muted-text">Celková bedna: ${Number(h.totalChest?.current || 0).toLocaleString("cs-CZ")} / ${Number(h.totalChest?.target || 0).toLocaleString("cs-CZ")}</p>
          </div>
        `
      )
      .join("");
  }

  function renderAdmin() {
    if (!isAdmin()) return;
    document.getElementById("adminWeekName").value = state.weekName || "";
    document.getElementById("adminTotalChestBox").innerHTML = `
      <div class="admin-inputs">
        <label>
          Aktuální stav bedny:
          <input type="number" id="adminChestCurrent" value="${Number(state.totalChest.current || 0)}" />
        </label>
        <label>
          Cíl bedny:
          <input type="number" id="adminChestTarget" value="${Number(state.totalChest.target || 25000)}" />
        </label>
        <button type="button" class="btn btn-green" id="saveChestBtn">💾 Uložit bednu</button>
      </div>
    `;

    document.getElementById("adminObjectivesList").innerHTML = state.objectives
      .map(
        (o) => `
          <div class="card">
            <div class="card-header-row">
              <strong>${escapeHtml(o.title)} (Tier ${Number(o.tier || 0)})</strong>
              <button type="button" class="btn btn-red btn-sm" data-delete-obj="${escapeHtml(o.id)}">🗑️ Smazat</button>
            </div>
            <div class="admin-inputs">
              <label>
                Aktuální hodnota:
                <input type="number" class="obj-cur-input" data-obj-id="${escapeHtml(o.id)}" value="${Number(o.current || 0)}" />
              </label>
              <label>
                Cíl:
                <input type="number" class="obj-tgt-input" data-obj-id="${escapeHtml(o.id)}" value="${Number(o.target || 0)}" />
              </label>
              <label>
                Tier:
                <input type="number" class="obj-tier-input" data-obj-id="${escapeHtml(o.id)}" value="${Number(o.tier || 0)}" />
              </label>
              <button type="button" class="btn btn-green btn-sm" data-save-obj="${escapeHtml(o.id)}">💾 Uložit</button>
            </div>
          </div>
        `
      )
      .join("");

    document.getElementById("adminPlayersList").innerHTML = state.players
      .map(
        (p) => `
          <div class="card">
            <div class="card-header-row">
              <div><strong>${escapeHtml(p.nick)}</strong> ${renderRankBadge(p.rank)}</div>
              <button type="button" class="btn btn-red btn-sm" data-delete-player="${escapeHtml(p.id)}">🗑️ Odebrat</button>
            </div>
            <div class="admin-inputs">
              <label>
                Rank:
                <select class="adm-p-rank" data-pid="${escapeHtml(p.id)}">
                  ${RANK_ORDER.map((r) => `<option value="${r}" ${p.rank === r ? "selected" : ""}>${r}</option>`).join("")}
                </select>
              </label>
              <label>
                Prestige:
                <input type="number" class="adm-p-prestige" data-pid="${escapeHtml(p.id)}" value="${Number(p.prestige || 0)}" />
              </label>
              <label>
                Příspěvek:
                <input type="number" class="adm-p-contrib" data-pid="${escapeHtml(p.id)}" value="${Number(p.contribution || 0)}" />
              </label>
              <label>
                Cíl:
                <input type="number" class="adm-p-goal" data-pid="${escapeHtml(p.id)}" value="${Number(p.weeklyGoal || 0)}" />
              </label>
              <button type="button" class="btn btn-green btn-sm" data-save-player="${escapeHtml(p.id)}">💾 Uložit</button>
            </div>
          </div>
        `
      )
      .join("");
  }

  function renderAll() {
    renderAuthUI();
    renderOverview();
    renderPlayers();
    renderAnnouncements();
    renderPolls();
    renderEnchantTabs();
    renderHistory();
    renderAdmin();
  }

  function openAuthModal() {
    document.getElementById("authFeedback").textContent = "";
    document.getElementById("authFeedback").className = "auth-feedback";
    document.getElementById("authModal").classList.add("open");
    document.getElementById("authUsername").focus();
  }

  function closeAuthModal() {
    document.getElementById("authModal").classList.remove("open");
  }

  function bindEvents() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("openAuthBtn")?.addEventListener("click", openAuthModal);
    document.querySelectorAll("[data-open-auth='true']").forEach((btn) => {
      btn.addEventListener("click", openAuthModal);
    });
    document.getElementById("closeAuthModalBtn")?.addEventListener("click", closeAuthModal);
    document.getElementById("cancelAuthBtn")?.addEventListener("click", closeAuthModal);
    document.getElementById("togglePasswordBtn")?.addEventListener("click", () => {
      const inp = document.getElementById("authPassword");
      inp.type = inp.type === "password" ? "text" : "password";
    });

    document.getElementById("authForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("authUsername").value.trim();
      const password = document.getElementById("authPassword").value;
      const remember = document.getElementById("authAutologinCheckbox").checked;
      const fb = document.getElementById("authFeedback");

      if (!username || !password) {
        fb.textContent = "Vyplň uživatelské jméno i heslo.";
        fb.className = "auth-feedback error";
        return;
      }

      const lower = username.toLowerCase();
      const matchedPlayer = state.players.find((p) => String(p.nick || "").toLowerCase() === lower);
      const role = lower === "bowman" || lower === "admin" ? "admin" : "member";

      currentUser = {
        username,
        nick: matchedPlayer ? matchedPlayer.nick : username,
        role
      };
      saveSession(currentUser, remember);
      closeAuthModal();
      renderAll();
      showToast(`Přihlášen jako ${currentUser.nick}!`);
    });

    document.getElementById("logoutBtn")?.addEventListener("click", () => {
      currentUser = null;
      saveSession(null, false);
      renderAll();
      showToast("Odhlášeno.");
    });

    const sortSelect = document.getElementById("sortSelect");
    if (sortSelect && sortSelect.options.length === 0) {
      sortSelect.innerHTML = `
        <option value="contribution">Řadit: Příspěvek</option>
        <option value="prestige">Řadit: Prestige</option>
        <option value="rank">Řadit: Rank</option>
        <option value="nick">Řadit: Nick A–Z</option>
      `;
    }

    document.getElementById("searchInput")?.addEventListener("input", renderPlayers);
    document.getElementById("rankFilterSelect")?.addEventListener("change", renderPlayers);
    document.getElementById("sortSelect")?.addEventListener("change", renderPlayers);

    document.getElementById("rosterGrid")?.addEventListener("click", (e) => {
      const card = e.target.closest(".player-card[data-player-id]");
      if (card) openPlayerModal(card.dataset.playerId);
    });
    document.getElementById("closePlayerModalBtn")?.addEventListener("click", closePlayerModal);
    document.getElementById("playerModal")?.addEventListener("click", (e) => {
      if (e.target.id === "playerModal") closePlayerModal();
    });
    document.getElementById("authModal")?.addEventListener("click", (e) => {
      if (e.target.id === "authModal") closeAuthModal();
    });

    document.getElementById("addAnnouncementBtn")?.addEventListener("click", () => {
      if (!currentUser) return;
      const title = document.getElementById("annTitle").value.trim();
      const date = document.getElementById("annDate").value;
      const time = document.getElementById("annTime").value;
      const desc = document.getElementById("annDesc").value.trim();
      const pinned = document.getElementById("annPinOnOverview").checked;
      if (!title) {
        showToast("Zadej název oznámení.");
        return;
      }
      state.announcements.unshift({
        id: `ann_${Date.now()}`,
        title,
        date,
        time,
        desc,
        pinned,
        author: currentUser.nick || currentUser.username
      });
      document.getElementById("annTitle").value = "";
      document.getElementById("annDesc").value = "";
      document.getElementById("annPinOnOverview").checked = false;
      saveState(true);
      renderAnnouncements();
      renderOverview();
      showToast("Oznámení zveřejněno!");
    });

    document.getElementById("addPollBtn")?.addEventListener("click", () => {
      if (!currentUser) return;
      const question = document.getElementById("pollQuestion").value.trim();
      const desc = document.getElementById("pollDesc").value.trim();
      const pinned = document.getElementById("pollPinOnOverview").checked;
      if (!question) {
        showToast("Zadej otázku ankety.");
        return;
      }
      state.polls.unshift({
        id: `poll_${Date.now()}`,
        question,
        desc,
        pinned,
        votesYes: [],
        votesNo: []
      });
      document.getElementById("pollQuestion").value = "";
      document.getElementById("pollDesc").value = "";
      document.getElementById("pollPinOnOverview").checked = false;
      saveState(true);
      renderPolls();
      renderOverview();
      showToast("Anketa vytvořena!");
    });

    document.addEventListener("click", (e) => {
      const voteBtn = e.target.closest("[data-vote-poll]");
      if (voteBtn) {
        if (!currentUser) {
          openAuthModal();
          return;
        }
        const pollId = voteBtn.dataset.votePoll;
        const choice = voteBtn.dataset.voteChoice;
        const poll = state.polls.find((p) => p.id === pollId);
        if (!poll) return;
        const uKey = getUserKey(currentUser);
        poll.votesYes = (poll.votesYes || []).filter((x) => x !== uKey);
        poll.votesNo = (poll.votesNo || []).filter((x) => x !== uKey);
        if (choice === "yes") poll.votesYes.push(uKey);
        if (choice === "no") poll.votesNo.push(uKey);
        saveState(true);
        renderPolls();
        renderOverview();
      }
    });

    document.getElementById("startEnchantPantsBtn")?.addEventListener("click", () => startEnchantItem("pants"));
    document.getElementById("resetCurrentPantsBtn")?.addEventListener("click", () => {
      if (!currentUser) return;
      const col = ensurePlayerCollection(getUserKey(currentUser));
      col.activePants = null;
      saveState(false);
      renderEnchantTabs();
      showToast("Rozpracované kalhoty zrušeny.");
    });

    document.getElementById("startEnchantSwordBtn")?.addEventListener("click", () => startEnchantItem("sword"));
    document.getElementById("resetCurrentSwordBtn")?.addEventListener("click", () => {
      if (!currentUser) return;
      const col = ensurePlayerCollection(getUserKey(currentUser));
      col.activeSword = null;
      saveState(false);
      renderEnchantTabs();
      showToast("Rozpracovaný meč zrušen.");
    });

    document.addEventListener("click", (e) => {
      const upgBtn = e.target.closest("[data-upgrade-kind]");
      if (upgBtn) upgradeActiveItem(upgBtn.dataset.upgradeKind);

      const saveBtn = e.target.closest("[data-save-kind]");
      if (saveBtn) saveActiveToCollection(saveBtn.dataset.saveKind);
    });

    document.getElementById("addCustomEnchantBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      const name = document.getElementById("newEnchantName").value.trim();
      const rarity = document.getElementById("newEnchantRarity").value;
      if (!name) return;
      state.pantsCatalog.push({ id: `pe_${Date.now()}`, name, rarity, desc: "Vlastní enchant guildy." });
      document.getElementById("newEnchantName").value = "";
      saveState(true);
      renderEnchantTabs();
      showToast("Enchant přidán do katalogu Pants.");
    });

    document.getElementById("resetEnchantsBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      state.pantsCatalog = DEFAULT_PANTS_ENCHANTS.slice();
      saveState(true);
      renderEnchantTabs();
      showToast("Katalog Pants obnoven.");
    });

    document.getElementById("addCustomSwordEnchantBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      const name = document.getElementById("newSwordEnchantName").value.trim();
      const rarity = document.getElementById("newSwordEnchantRarity").value;
      if (!name) return;
      state.swordCatalog.push({ id: `se_${Date.now()}`, name, rarity, desc: "Vlastní sword enchant guildy." });
      document.getElementById("newSwordEnchantName").value = "";
      saveState(true);
      renderEnchantTabs();
      showToast("Enchant přidán do katalogu Swords.");
    });

    document.getElementById("resetSwordEnchantsBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      state.swordCatalog = DEFAULT_SWORD_ENCHANTS.slice();
      saveState(true);
      renderEnchantTabs();
      showToast("Katalog Swords obnoven.");
    });

    document.getElementById("saveWeekNameBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      const val = document.getElementById("adminWeekName").value.trim();
      if (val) {
        state.weekName = val;
        saveState(true);
        renderAll();
        showToast("Název týdne uložen.");
      }
    });

    document.getElementById("markAllDoneBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      state.totalChest.current = state.totalChest.target;
      state.objectives.forEach((o) => {
        o.current = o.target;
      });
      saveState(true);
      renderAll();
      showToast("Vše označeno jako splněno!");
    });

    document.getElementById("closeWeekBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      state.history.unshift({
        weekName: state.weekName,
        closedAt: new Date().toLocaleString("cs-CZ"),
        totalChest: { ...state.totalChest }
      });
      saveState(true);
      renderAll();
      showToast("Týden uložen do historie.");
    });

    document.addEventListener("click", (e) => {
      if (!isAdmin()) return;
      if (e.target.id === "saveChestBtn") {
        state.totalChest.current = Number(document.getElementById("adminChestCurrent").value) || 0;
        state.totalChest.target = Math.max(1, Number(document.getElementById("adminChestTarget").value) || 1);
        saveState(true);
        renderAll();
        showToast("Bedna uložena.");
      }

      const saveObjBtn = e.target.closest("[data-save-obj]");
      if (saveObjBtn) {
        const oid = saveObjBtn.dataset.saveObj;
        const obj = state.objectives.find((o) => o.id === oid);
        if (obj) {
          obj.current = Number(document.querySelector(`.obj-cur-input[data-obj-id="${oid}"]`)?.value) || 0;
          obj.target = Math.max(1, Number(document.querySelector(`.obj-tgt-input[data-obj-id="${oid}"]`)?.value) || 1);
          obj.tier = Number(document.querySelector(`.obj-tier-input[data-obj-id="${oid}"]`)?.value) || 0;
          saveState(true);
          renderAll();
          showToast("Objective uloženo.");
        }
      }

      const delObjBtn = e.target.closest("[data-delete-obj]");
      if (delObjBtn) {
        state.objectives = state.objectives.filter((o) => o.id !== delObjBtn.dataset.deleteObj);
        saveState(true);
        renderAll();
        showToast("Objective smazáno.");
      }

      const savePlayerBtn = e.target.closest("[data-save-player]");
      if (savePlayerBtn) {
        const pid = savePlayerBtn.dataset.savePlayer;
        const pl = state.players.find((p) => p.id === pid);
        if (pl) {
          pl.rank = document.querySelector(`.adm-p-rank[data-pid="${pid}"]`)?.value || pl.rank;
          pl.prestige = Number(document.querySelector(`.adm-p-prestige[data-pid="${pid}"]`)?.value) || 0;
          pl.contribution = Number(document.querySelector(`.adm-p-contrib[data-pid="${pid}"]`)?.value) || 0;
          pl.weeklyGoal = Number(document.querySelector(`.adm-p-goal[data-pid="${pid}"]`)?.value) || 0;
          saveState(true);
          renderAll();
          showToast(`Hráč ${pl.nick} uložen.`);
        }
      }

      const delPlayerBtn = e.target.closest("[data-delete-player]");
      if (delPlayerBtn) {
        state.players = state.players.filter((p) => p.id !== delPlayerBtn.dataset.deletePlayer);
        saveState(true);
        renderAll();
        showToast("Hráč odebrán.");
      }
    });

    document.getElementById("addObjectiveBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      const title = document.getElementById("newObjTitle").value.trim();
      const unit = document.getElementById("newObjUnit").value.trim() || "bodů";
      const tier = Number(document.getElementById("newObjInitialTier").value) || 0;
      const target = Math.max(1, Number(document.getElementById("newObjInitialTarget").value) || 5000);
      if (!title) return;
      state.objectives.push({
        id: `obj_${Date.now()}`,
        title,
        unit,
        current: 0,
        target,
        tier
      });
      document.getElementById("newObjTitle").value = "";
      saveState(true);
      renderAll();
      showToast("Objective přidáno.");
    });

    document.getElementById("addPlayerBtn")?.addEventListener("click", () => {
      if (!isAdmin()) return;
      const nick = document.getElementById("newNick").value.trim();
      const rank = document.getElementById("newRank").value;
      const prestige = Number(document.getElementById("newPrestige").value) || 0;
      const weeklyGoal = Number(document.getElementById("newWeeklyGoal").value) || 1000;
      const deaths = Number(document.getElementById("newDeaths").value) || 0;
      const sigils = Number(document.getElementById("newSigils").value) || 0;
      if (!nick) return;
      state.players.push({
        id: `p_${Date.now()}`,
        nick,
        rank,
        prestige,
        contribution: 0,
        weeklyGoal,
        deaths,
        sigils,
        showcasedPants: [],
        showcasedSwords: []
      });
      ensurePlayerCollection(nick.toLowerCase());
      document.getElementById("newNick").value = "";
      saveState(true);
      renderAll();
      showToast(`Hráč ${nick} přidán.`);
    });

    document.getElementById("exportBackupBtn")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "lap-the-pit-vanoce-edice-zaloha.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("importBackupTriggerBtn")?.addEventListener("click", () => {
      document.getElementById("backupFileInput")?.click();
    });

    document.getElementById("backupFileInput")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          state = { ...createDefaultState(), ...parsed };
          saveState(false);
          renderAll();
          showToast("Záloha načtena.");
        } catch {
          showToast("Neplatný JSON soubor.");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("copyShareLinkBtn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(window.location.href);
      showToast("Odkaz zkopírován.");
    });

    document.getElementById("copyCredsBtn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText("Admin login: bowman");
      showToast("Přihlašovací info zkopírováno.");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSnowfall();
    bindEvents();
    renderAll();
  });
})();
