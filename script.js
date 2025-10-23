let recipes = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
const resultsContainer = document.getElementById("resultsContainer");
const noResults = document.getElementById("noResults");
const detailSidebar = document.getElementById("detailSidebar");

async function loadRecipes() {
  const res = await fetch("recipes.json");
  recipes = await res.json();
  displayResults(recipes);
}
loadRecipes();

// --- Display results ---
function displayResults(list) {
  resultsContainer.innerHTML = "";
  if (list.length === 0) {
    noResults.classList.remove("hidden");
    return;
  }
  noResults.classList.add("hidden");

  list.forEach(recipe => {
    const card = document.createElement("div");
    card.classList.add("recipe-card");
    card.dataset.id = recipe.id;

    const isFav = favorites.includes(recipe.id);
    card.innerHTML = `
      <img src="${recipe.image}" alt="${recipe.name}">
      <button class="favorite-btn ${isFav ? "active" : ""}" data-id="${recipe.id}">
        <i class="fa-${isFav ? "solid" : "regular"} fa-heart"></i>
      </button>
      <div class="recipe-info">
        <h3>${recipe.name}</h3>
        <p>${recipe.category}</p>
      </div>
    `;
    resultsContainer.appendChild(card);
  });
}

// --- Search ---
document.getElementById("searchForm").addEventListener("submit", e => {
  e.preventDefault();
  const query = document.getElementById("searchInput").value.toLowerCase();
  const filtered = recipes.filter(
    r =>
      r.name.toLowerCase().includes(query) ||
      r.category.toLowerCase().includes(query)
  );
  displayResults(filtered);
});

// --- Filter by category ---
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const cat = btn.dataset.category;
    const filtered = cat === "Alle" ? recipes : recipes.filter(r => r.category === cat);
    displayResults(filtered);
  });
});

// --- Show only favorites ---
document.getElementById("favoritesFilter").addEventListener("click", () => {
  const favRecipes = recipes.filter(r => favorites.includes(r.id));
  displayResults(favRecipes);
});

// --- Card click / favorites ---
resultsContainer.addEventListener("click", e => {
  const card = e.target.closest(".recipe-card");
  if (!card) return;

  const id = parseInt(card.dataset.id);
  if (e.target.closest(".favorite-btn")) {
    toggleFavorite(id);
    return;
  }
  showDetails(id);
});

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(f => f !== id);
  } else {
    favorites.push(id);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayResults(recipes);
  updateDetailFavorite(id);
}

// --- Show details in sidebar ---
function showDetails(id) {
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return;

  detailSidebar.classList.remove("hidden");
  document.getElementById("detailImage").src = recipe.image;
  document.getElementById("detailName").textContent = recipe.name;
  document.getElementById("detailCategory").textContent = recipe.category;
  document.getElementById("detailIngredients").innerHTML = recipe.ingredients
    .map(i => `<li>${i}</li>`)
    .join("");
  document.getElementById("detailInstructions").textContent = recipe.instructions;

  const detailFav = document.getElementById("detailFavoriteBtn");
  detailFav.dataset.id = id;
  const isFav = favorites.includes(id);
  detailFav.classList.toggle("active", isFav);
  detailFav.innerHTML = `<i class="fa-${isFav ? "solid" : "regular"} fa-heart"></i>`;
}

// --- Close sidebar ---
document.getElementById("closeDetail").addEventListener("click", () => {
  detailSidebar.classList.add("hidden");
});

// --- Toggle favorite inside details ---
document.getElementById("detailFavoriteBtn").addEventListener("click", e => {
  const id = parseInt(e.target.closest("button").dataset.id);
  toggleFavorite(id);
});

function updateDetailFavorite(id) {
  const detailFav = document.getElementById("detailFavoriteBtn");
  if (parseInt(detailFav.dataset.id) === id) {
    const isFav = favorites.includes(id);
    detailFav.classList.toggle("active", isFav);
    detailFav.innerHTML = `<i class="fa-${isFav ? "solid" : "regular"} fa-heart"></i>`;
  }
}
