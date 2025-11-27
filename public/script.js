let currentPage = 1;
let limit = 15;
let totalPages = 1;

async function loadRecipes(page = 1) {
  currentPage = page;
  const res = await fetch(`/api/recipes?page=${page}&limit=${limit}`);
  const json = await res.json();
  totalPages = json.total_pages;
  renderTable(json.data);
  renderSmartPagination(page, totalPages);
}

function renderStars(rating) {
  if (!rating) return "—";
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  let stars = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= full) stars += "★";
    else if (hasHalf && i === full + 1) stars += "★";
    else stars += "☆";
  }
  return `<span style="color:#f39c12; font-size:1.4em">${stars}</span>`;
}

function renderTable(recipes) {
  const tbody = document.querySelector("#recipes-table tbody");
  if (recipes.length === 0) {
    document.getElementById("table-container").innerHTML =
      '<div class="empty">No recipes found<br><small>Nice to Have :)</small></div>';
    document.getElementById("pagination").innerHTML = "";
    return;
  }

  tbody.innerHTML = recipes
    .map(
      (r) => `
    <tr onclick="openDrawer('${r._id}')">
      <td title="${r.title}">${
        r.title.length > 35 ? r.title.slice(0, 32) + "..." : r.title
      }</td>
      <td>${r.cuisine || "—"}</td>
      <td>${renderStars(r.rating)}</td>
      <td>${r.total_time || "—"} min</td>
      <td>${r.serves || "—"}</td>
    </tr>
  `
    )
    .join("");
}

async function openDrawer(id) {
  const res = await fetch(`/api/recipes/search?_id=${id}`);
  const json = await res.json();
  const r = json.data[0];

  document.getElementById("drawer-title").textContent = r.title;
  document.getElementById("drawer-desc").textContent =
    r.description || "No description available.";

  document.querySelector("#drawer-time span").textContent = `${
    r.total_time || "—"
  } min`;
  document.getElementById("prep").textContent = r.prep_time || "—";
  document.getElementById("cook").textContent = r.cook_time || "—";

  const nut = r.nutrients || {};
  document.getElementById("nutrition-table").innerHTML = `
    <tr><td>Calories</td><td>${nut.calories || "—"}</td></tr>
    <tr><td>Carbs</td><td>${nut.carbohydrateContent || "—"}</td></tr>
    <tr><td>Protein</td><td>${nut.proteinContent || "—"}</td></tr>
    <tr><td>Fat</td><td>${nut.fatContent || "—"}</td></tr>
    <tr><td>Sugar</td><td>${nut.sugarContent || "—"}</td></tr>
  `;

  document.querySelector("#drawer-time .expand").onclick = () => {
    document.getElementById("expanded-time").style.display = "block";
    document.querySelector("#drawer-time .expand").style.display = "none";
  };

  document.getElementById("drawer").classList.add("open");
}

function closeDrawer() {
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("expanded-time").style.display = "none";
  document.querySelector("#drawer-time .expand").style.display = "inline";
}

function renderSmartPagination(current, total) {
  const container = document.getElementById("pagination");
  container.innerHTML = "";

  const prev = document.createElement("button");
  prev.textContent = "Previous";
  prev.disabled = current === 1;
  prev.onclick = () => loadRecipes(current - 1);
  container.appendChild(prev);

  let start = Math.max(1, current - 4);
  let end = Math.min(total, start + 8);
  if (end - start + 1 < 9) start = Math.max(1, end - 8);

  if (start > 1) {
    addPageBtn(1);
    if (start > 2) addDots();
  }

  for (let i = start; i <= end; i++) addPageBtn(i);

  if (end < total) {
    if (end < total - 1) addDots();
    addPageBtn(total);
  }

  const next = document.createElement("button");
  next.textContent = "Next";
  next.disabled = current === total;
  next.onclick = () => loadRecipes(current + 1);
  container.appendChild(next);

  function addPageBtn(page) {
    const btn = document.createElement("button");
    btn.textContent = page;
    if (page === current) btn.classList.add("active");
    btn.onclick = () => loadRecipes(page);
    container.appendChild(btn);
  }

  function addDots() {
    const dots = document.createElement("span");
    dots.textContent = "...";
    container.appendChild(dots);
  }
}

document.querySelectorAll(".filter-input").forEach((inp) => {
  inp.addEventListener("input", debounce(applyFilters, 400));
});

function applyFilters() {
  const params = new URLSearchParams();
  document.querySelectorAll(".filter-input").forEach((inp) => {
    if (inp.value.trim()) params.set(inp.dataset.field, inp.value.trim());
  });
  fetch("/api/recipes/search?" + params)
    .then((r) => r.json())
    .then((json) => {
      renderTable(json.data);
      document.getElementById("pagination").innerHTML = "";
    });
}

function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

document.getElementById("limit-select").addEventListener("change", (e) => {
  limit = parseInt(e.target.value);
  loadRecipes(1);
});

loadRecipes();
