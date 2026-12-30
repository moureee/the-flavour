const $ = id => document.getElementById(id);
const modal = new bootstrap.Modal($("detailModal"));
let category = "All";
let savedOnly = false;
let expanded = false;
let saved = [];

try {
  saved = JSON.parse(localStorage.getItem("the-flavour-saved") || "[]");
  if (!Array.isArray(saved)) saved = [];
} catch {
  saved = [];
}

function recipeCard(recipe, compact = false) {
  const isSaved = saved.includes(recipe.id);
  return `<div class="col"><article class="recipe-card ${compact ? "compact" : ""}">
    <div class="recipe-image">
      <img src="assets/images/${recipe.image}.webp" alt="${recipe.title}" loading="lazy">
      <button class="favorite" type="button" data-save="${recipe.id}" aria-pressed="${isSaved}" aria-label="${isSaved ? "Remove" : "Save"} ${recipe.title}">${isSaved ? "♥" : "♡"}</button>
    </div>
    <div class="recipe-body">
      <h3 class="mb-0"><button class="recipe-title" type="button" data-recipe="${recipe.id}">${recipe.title}</button></h3>
      <div class="recipe-meta"><span>◷ ${recipe.time} Minutes</span><span>♨ ${recipe.category}</span></div>
    </div>
  </article></div>`;
}

function renderCategories() {
  $("categoryGrid").innerHTML = categories.map(item => {
    return `<div class="col"><button type="button" class="category-card ${category === item.name ? "active" : ""}" data-category="${item.name}" aria-pressed="${category === item.name}"><img src="assets/images/${item.image}.webp" alt="" loading="lazy"><strong>${item.name}</strong></button></div>`;
  }).join("");
}

function renderFilters() {
  const filters = ["All", ...categories.map(item => item.name)];
  $("filterBar").innerHTML = filters.map(name => `<button type="button" class="filter-pill ${!savedOnly && category === name ? "active" : ""}" data-category="${name}" aria-pressed="${!savedOnly && category === name}">${name}</button>`).join("") + `<button type="button" class="filter-pill ${savedOnly ? "active" : ""}" data-saved-filter aria-pressed="${savedOnly}">♡ Saved</button>`;
}

function renderRecipes() {
  const query = $("recipeSearch").value.trim().toLowerCase();
  const defaultView = !query && !savedOnly && category === "All" && !expanded && $("sortRecipes").value === "featured";
  let results = recipes.filter(recipe => {
    const matchesCategory = category === "All" || recipe.group === category;
    const matchesSaved = !savedOnly || saved.includes(recipe.id);
    return matchesCategory && matchesSaved && [recipe.title,recipe.category,recipe.group].join(" ").toLowerCase().includes(query);
  });
  const sort = $("sortRecipes").value;
  if (sort === "quickest") results.sort((a,b) => a.time - b.time);
  if (sort === "name") results.sort((a,b) => a.title.localeCompare(b.title));
  const visible = defaultView ? results.filter(recipe=>recipe.section==="main") : results;
  const cards = visible.map(recipe=>recipeCard(recipe));
  if (defaultView) cards.splice(5,0,`<div class="col"><aside class="health-card"><h3>Don't forget to eat<br>healthy food</h3><img src="assets/images/healthy-plate.webp" alt="Fresh healthy meal"><span>The Flavour</span></aside></div>`);
  $("recipeGrid").innerHTML = cards.join("");
  $("resultCount").textContent = `Showing ${visible.length} of ${results.length} recipe${results.length === 1 ? "" : "s"}`;
  $("emptyState").classList.toggle("d-none", results.length > 0);
  $("loadMore").classList.toggle("d-none", visible.length === results.length);
  $("savedCount").textContent = saved.length;
  renderFilters();
  renderCategories();
  $("recommendationGrid").innerHTML = recipes.filter(recipe=>recipe.section==="more").map(recipe=>recipeCard(recipe,true)).join("");
}

function chooseCategory(name, scroll = false) {
  category = name;
  savedOnly = false;
  expanded = false;
  $("recipeSearch").value = "";
  $("sortRecipes").value = "featured";
  renderRecipes();
  if (scroll) $("recipes").scrollIntoView();
}

function showSaved() {
  category = "All";
  savedOnly = !savedOnly;
  expanded = false;
  $("recipeSearch").value = "";
  $("sortRecipes").value = "featured";
  renderRecipes();
  $("recipes").scrollIntoView();
}

function saveRecipe(id) {
  saved = saved.includes(id) ? saved.filter(item => item !== id) : [...saved,id];
  try { localStorage.setItem("the-flavour-saved",JSON.stringify(saved)); } catch {}
  renderRecipes();
}

function showRecipe(id) {
  const recipe = recipes.find(item => item.id === id);
  if (!recipe) return;
  $("detailTitle").textContent = recipe.title;
  $("detailBody").innerHTML = `<img class="detail-image" src="assets/images/${recipe.image}.webp" alt="${recipe.title}"><div class="detail-info"><span>◷ ${recipe.time} Minutes</span><span>♨ ${recipe.category}</span></div><button type="button" class="btn btn-outline-brand" data-save="${recipe.id}">♡ Save or remove recipe</button>`;
  modal.show();
}

function renderJournal() {
  $("journalGrid").innerHTML = articles.map((article,index) => `<div class="col"><article class="social-card"><div class="social-header"><div class="social-logo">F.</div><div><strong>The Flavour</strong><small>Tokyo, Japan</small></div><span class="ms-auto">⋯</span></div><button type="button" data-article="${index}" aria-label="View ${article.title}"><img src="assets/images/${article.image}.webp" alt="${article.title}" loading="lazy"></button><div class="social-body"><div class="social-icons">♡ &nbsp; ◯ &nbsp; ↗</div><strong>The Flavour</strong> ${article.caption}</div></article></div>`).join("");
}

function showArticle(index) {
  const article = articles[index];
  $("detailTitle").textContent = article.title;
  $("detailBody").innerHTML = `<img class="detail-image" src="assets/images/${article.image}.webp" alt="${article.title}"><p class="mt-3">${article.caption}</p>`;
  modal.show();
}

document.addEventListener("click",event=>{
  const save = event.target.closest("[data-save]");
  const recipe = event.target.closest("[data-recipe]");
  const filter = event.target.closest("[data-category]");
  const article = event.target.closest("[data-article]");
  if (save) {
    const id = save.dataset.save;
    saveRecipe(id);
    if (!save.closest(".modal")) document.querySelector(`[data-save="${id}"]`)?.focus({preventScroll:true});
  } else if (recipe) showRecipe(recipe.dataset.recipe);
  else if (filter) chooseCategory(filter.dataset.category,filter.classList.contains("category-card"));
  else if (event.target.closest("[data-saved-filter]")) showSaved();
  else if (article) showArticle(Number(article.dataset.article));
});

$("recipeSearch").addEventListener("input",renderRecipes);
$("sortRecipes").addEventListener("change",renderRecipes);
$("savedButton").addEventListener("click",showSaved);
$("allCategories").addEventListener("click",()=>chooseCategory("All",true));
$("exploreMore").addEventListener("click",()=>chooseCategory("All"));
$("resetFilters").addEventListener("click",()=>chooseCategory("All"));
$("loadMore").addEventListener("click",()=>{expanded=true;renderRecipes();});
$("galleryButton").addEventListener("click",()=>showArticle(0));
$("newsletterForm").addEventListener("submit",event=>{
  event.preventDefault();
  const email = $("email").value.trim();
  try {
    localStorage.setItem("the-flavour-newsletter",email);
    $("formMessage").textContent = "Thanks! Your email has been saved on this device (demo).";
  } catch {
    $("formMessage").textContent = "Thanks! This is a frontend demo; no email was sent.";
  }
  event.target.reset();
});

const navLinks = [...document.querySelectorAll(".navbar-nav a")];

function updateNavigation() {
  const hash = window.location.hash;
  const current = navLinks.find(link => link.getAttribute("href") === hash) || navLinks[0];
  navLinks.forEach(link => {
    const active = link === current;
    link.classList.toggle("active",active);
    if (active) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  });
}

navLinks.forEach(link=>link.addEventListener("click",()=>{
  if ($("navigation").classList.contains("show")) bootstrap.Collapse.getOrCreateInstance($("navigation"),{toggle:false}).hide();
}));

window.addEventListener("hashchange",updateNavigation);
updateNavigation();

renderRecipes();
renderJournal();
