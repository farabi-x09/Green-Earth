const categorisContainer = document.getElementById("categorisContainer");
const treesContainer = document.getElementById("treesContainer");
const loadingSpinner = document.getElementById("loadingSpinner");
const allTreesbtn = document.getElementById("allTreesbtn");
const tree_details_modal = document.getElementById("tree_details_modal");
const cartContainer = document.getElementById("cartContainer");
const totalPriceElement = document.getElementById("totalPrice");

let cart = [];

// ১. ক্যাটাগরি লোড করা
async function loadCategoris() {
    const res = await fetch("https://openapi.programming-hero.com/api/categories");
    const data = await res.json();
    
    data.categories.forEach((category) => {
        const btn = document.createElement("button");
        btn.className = "btn btn-outline w-full category-btn";
        btn.textContent = category.category_name;
        btn.onclick = () => selectCategory(category.id, btn);
        categorisContainer.append(btn);
    });
}

// ২. ক্যাটাগরি ফিল্টার করা
async function selectCategory(categoryId, btn) {
    showLoading();
    // বাটন স্টাইল রিসেট
    document.querySelectorAll('.category-btn, #allTreesbtn').forEach(b => {
        b.classList.remove("btn-primary");
        b.classList.add("btn-outline");
    });
    btn.classList.add("btn-primary");
    btn.classList.remove("btn-outline");

    const res = await fetch(`https://openapi.programming-hero.com/api/category/${categoryId}`);
    const data = await res.json();
    displayTrees(data.plants);
    hideLoading();
}

// ৩. সব গাছ লোড করা
async function loadTrees() {
    showLoading();
    const res = await fetch("https://openapi.programming-hero.com/api/plants");
    const data = await res.json();
    displayTrees(data.plants);
    hideLoading();
}

function displayTrees(trees) {
    treesContainer.innerHTML = "";
    if(trees.length === 0) {
        treesContainer.innerHTML = `<p class="text-center col-span-full py-10 text-gray-400">No trees found in this category.</p>`;
        return;
    }

    trees.forEach((tree) => {
        const card = document.createElement("div");
        card.innerHTML = `
            <div class="card bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <figure class="px-4 pt-4">
                    <img src="${tree.image}" alt="${tree.name}" class="h-40 w-full object-cover rounded-xl">
                </figure>
                <div class="card-body p-5">
                    <h2 class="card-title text-lg cursor-pointer hover:text-green-500" onclick="openTreeModal(${tree.id})">${tree.name}</h2>
                    <div class="badge badge-ghost badge-sm">${tree.category}</div>
                    <div class="flex justify-between items-center mt-4">
                        <span class="font-bold text-xl text-green-600">$${tree.price}</span>
                        <button class="btn btn-sm btn-primary" onclick="addToCart(${tree.id}, '${tree.name}', ${tree.price})">Buy Now</button>
                    </div>
                </div>
            </div>`;
        treesContainer.appendChild(card);
    });
}

// ৪. কার্ট লজিক
function addToCart(id, name, price) {
    cart.push({ id, name, price });
    updateCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}

function updateCart() {
    cartContainer.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        cartContainer.innerHTML = `<p class="text-gray-400 text-center py-4">Your cart is empty</p>`;
    } else {
        cart.forEach((item, index) => {
            total += item.price;
            const div = document.createElement("div");
            div.className = "card card-body bg-gray-50 p-3 border border-gray-100";
            div.innerHTML = `
                <div class="flex justify-between items-center">
                    <div>
                        <h3 class="font-bold text-sm">${item.name}</h3>
                        <p class="text-green-600 font-semibold">$${item.price}</p>
                    </div>
                    <button class="btn btn-xs btn-circle btn-ghost text-error" onclick="removeFromCart(${index})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>`;
            cartContainer.appendChild(div);
        });
    }
    totalPriceElement.textContent = `$${total}`;
}

// ৫. মোডাল লজিক
async function openTreeModal(treeId) {
    const res = await fetch(`https://openapi.programming-hero.com/api/plant/${treeId}`);
    const data = await res.json();
    const plant = data.plants;

    document.getElementById("modalTitle").textContent = plant.name;
    document.getElementById("modalImage").src = plant.image;
    document.getElementById("modalCategory").textContent = plant.category;
    document.getElementById("modalPrice").textContent = plant.price;
    document.getElementById("modalDescription").textContent = plant.description;
    
    tree_details_modal.showModal();
}

// হেল্পার ফাংশন
function showLoading() { loadingSpinner.classList.remove("hidden"); treesContainer.innerHTML = ""; }
function hideLoading() { loadingSpinner.classList.add("hidden"); }

allTreesbtn.addEventListener("click", () => {
    document.querySelectorAll('.category-btn').forEach(b => b.classList.remove("btn-primary"));
    allTreesbtn.classList.add("btn-primary");
    loadTrees();
});

// ইনিশিয়াল কল
loadCategoris();
loadTrees();