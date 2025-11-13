document.addEventListener("DOMContentLoaded", () => {
  if (typeof players === "undefined" || players.length === 0) {
    console.error("⚠️ 無法載入球員資料（請確認 playersData.js 是否正確引入）");
    return;
  }

  const listWrapper = document.querySelector(".player-list-wrapper");
  const listContainer = document.getElementById("player-list");
  const topArrow = document.querySelector(".scroll-arrow.top");
  const bottomArrow = document.querySelector(".scroll-arrow.bottom");

  const bgImg = document.getElementById("player-bg");
  const headImg = document.getElementById("player-head");
  const nameEl = document.getElementById("player-name");
  const infoEl = document.getElementById("player-info");
  const abilityContainer = document.getElementById("ability-container");
  const overlay = document.getElementById("ability-overlay");
  const infoBar = document.querySelector(".player-info-bar");

  const indicator = document.createElement("div");
  indicator.classList.add("indicator");
  infoBar.appendChild(indicator);

  // 狀態控制
  let hoverTimer = null;
  let isHoveringList = false;
  let mode = "idle"; // idle / list / ability

  // -------------------------
  // 建立球員名單
  // -------------------------
  players.forEach((p, i) => {
    const item = document.createElement("div");
    item.className = "player-item";
    item.innerHTML = `
      <img src="${p.head}" alt="${p.name}">
      <span>${p.name}</span>
    `;
    item.addEventListener("click", () => loadPlayer(i, item));
    listContainer.appendChild(item);
  });

  function loadPlayer(index, itemNode) {
    const p = players[index];
    document.querySelectorAll(".player-item").forEach(el => el.classList.remove("active"));
    if (itemNode) itemNode.classList.add("active");

    bgImg.src = p.bg;
    headImg.src = p.head;
    nameEl.textContent = p.name;
    infoEl.textContent = p.info || "";

    abilityContainer.innerHTML = "";
    p.abilities.forEach(a => {
      const bar = document.createElement("div");
      bar.className = "ability-bar mb-3";
      bar.innerHTML = `
        <span>${a.label}</span>
        <div class="bar">
          <div class="fill" data-score="${a.value}"></div>
          <div class="score">0</div>
        </div>
      `;
      abilityContainer.appendChild(bar);
    });
    resetBars();
  }

  loadPlayer(0, listContainer.firstChild);

  // -------------------------
  // 能力表
  // -------------------------
  infoBar.addEventListener("mouseenter", () => {
    switchMode("ability");
    overlay.classList.add("active");
    indicator.classList.add("active");
    animateBars();
  });

  infoBar.addEventListener("mouseleave", () => {
    overlay.classList.remove("active");
    indicator.classList.remove("active");
    switchMode("idle");
    resetBars();
  });

  // -------------------------
  // 滑鼠控制右側名單
  // -------------------------
  document.body.addEventListener("mousemove", (e) => {
    const distance = window.innerWidth - e.clientX;
    if (mode === "ability") return;

    if (distance < 100) {
      clearTimeout(hoverTimer);
      switchMode("list");
    } else if (distance > 200) {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => switchMode("idle"), 10);
    }
  });

  listWrapper.addEventListener("mouseenter", () => {
    if (mode !== "ability") isHoveringList = true;
  });

  listWrapper.addEventListener("mouseleave", () => {
    if (mode !== "ability") {
      isHoveringList = false;
      hoverTimer = setTimeout(() => switchMode("idle"), 500);
    }
  });

  // -------------------------
  // 模式切換
  // -------------------------
  function switchMode(newMode) {
    if (mode === newMode) return;
    mode = newMode;

    if (newMode === "ability") {
      listWrapper.classList.add("hidden");
      listWrapper.classList.remove("visible");
      listWrapper.style.pointerEvents = "none";
    } else if (newMode === "list") {
      listWrapper.classList.add("visible");
      listWrapper.classList.remove("hidden");
      listWrapper.style.pointerEvents = "auto";
    } else {
      // idle
      listWrapper.classList.remove("visible");
      listWrapper.classList.remove("hidden");
      listWrapper.style.pointerEvents = "auto";
    }
  }

  // -------------------------
  // 能力條動畫
  // -------------------------
  function animateBars() {
    const fills = abilityContainer.querySelectorAll(".fill");
    const scores = abilityContainer.querySelectorAll(".score");

    fills.forEach((fill, i) => {
      const target = parseInt(fill.dataset.score || "0", 10);
      const scoreEl = scores[i];
      fill.style.transition = "none";
      fill.style.width = "0%";
      scoreEl.textContent = "0";

      setTimeout(() => {
        fill.style.transition = "width 1.5s ease";
        fill.style.width = `${target}%`;

        let current = 0;
        const step = Math.max(1, Math.ceil(target / 40));
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          scoreEl.textContent = current;
        }, 25);
      }, 150 + i * 150);
    });
  }

  function resetBars() {
    abilityContainer.querySelectorAll(".fill").forEach(f => f.style.width = "0%");
    abilityContainer.querySelectorAll(".score").forEach(s => s.textContent = "0");
  }

  // -------------------------
  // 上下箭頭控制
  // -------------------------
  function updateScrollArrows() {
    const el = listContainer;
    const canScroll = el.scrollHeight > el.clientHeight + 2;
    topArrow.classList.toggle("visible", canScroll && el.scrollTop > 10);
    bottomArrow.classList.toggle("visible", canScroll && (el.scrollTop + el.clientHeight < el.scrollHeight - 10));
  }

  listContainer.addEventListener("scroll", updateScrollArrows);
  window.addEventListener("resize", updateScrollArrows);
  updateScrollArrows();
});
