document.addEventListener("DOMContentLoaded", () => {
    // Elementos DOM
    const gameGrid = document.getElementById("game-grid");
    const loadingIndicator = document.getElementById("loading-indicator");
    const paginationControls = document.getElementById("pagination-controls");
    const loadMoreBtn = document.getElementById("load-more-btn");
    const searchForm = document.getElementById("search-form");
    
    // Modal Elements
    const modal = document.getElementById("game-modal");
    const modalContent = document.getElementById("modal-content");
    const modalCloseBtn = document.getElementById("modal-close-btn");
    
    // Estado
    const API_BASE_URL = "https://www.cheapshark.com/api/1.0";
    let state = { page: 0, store: "1", sort: "SalePrice", deals: [] };

    // --- API ---
    async function fetchData(url) {
        loadingIndicator.classList.remove("hidden");
        try {
            const res = await fetch(url);
            return await res.json();
        } catch (e) { return []; } 
        finally { loadingIndicator.classList.add("hidden"); }
    }

    async function loadStores() {
        const stores = await fetchData(`${API_BASE_URL}/stores`);
        if(stores) {
            const select = document.getElementById("store-filter");
            select.innerHTML = stores.filter(s => s.isActive).map(s => `<option value="${s.storeID}">${s.storeName}</option>`).join("");
            select.value = "1";
        }
    }

    async function loadDeals(append = false) {
        if(!append) { state.page = 0; state.deals = []; gameGrid.innerHTML = ""; }
        
        const url = `${API_BASE_URL}/deals?storeID=${state.store}&sortBy=${state.sort}&pageNumber=${state.page}&pageSize=12`;
        const data = await fetchData(url);
        
        if(data.length > 0) {
            state.deals = [...state.deals, ...data];
            renderGrid(data);
            paginationControls.classList.remove("hidden");
        } else {
            paginationControls.classList.add("hidden");
        }
    }

    // --- RENDER ---
    function renderGrid(items) {
        items.forEach(item => {
            const div = document.createElement("div");
            div.className = "bg-zinc-800 rounded-lg shadow-lg overflow-hidden hover:scale-[1.03] transition-transform";
            div.innerHTML = `
                <img src="${item.thumb}" class="w-full h-40 object-cover">
                <div class="p-4">
                    <h3 class="text-lg font-semibold truncate">${item.title}</h3>
                    <div class="flex justify-between mt-2">
                        <span class="text-zinc-500 line-through">$${item.normalPrice}</span>
                        <span class="text-green-400 font-bold text-xl">$${item.salePrice}</span>
                    </div>
                    <button class="mt-3 w-full bg-teal-600 text-white py-2 rounded hover:bg-teal-700 transition"
                        onclick="openGameModal('${item.dealID}', '${item.title}', '${item.thumb}', '${item.normalPrice}', '${item.salePrice}')">
                        Ver Detalle
                    </button>
                </div>`;
            gameGrid.appendChild(div);
        });
    }

    // --- MODAL ---
    window.openGameModal = (dealID, title, img, normal, sale) => {
        document.getElementById("modal-title").textContent = title;
        document.getElementById("modal-img").src = img;
        document.getElementById("modal-normal-price").textContent = `$${normal}`;
        document.getElementById("modal-sale-price").textContent = `$${sale}`;
        document.getElementById("modal-store-link").href = `https://www.cheapshark.com/redirect?dealID=${dealID}`;
        
        modal.classList.remove("hidden");
        setTimeout(() => {
            modalContent.classList.remove("scale-95", "opacity-0");
            modalContent.classList.add("scale-100", "opacity-100");
        }, 50);
    };

    modalCloseBtn.addEventListener("click", () => {
        modalContent.classList.add("scale-95", "opacity-0");
        setTimeout(() => modal.classList.add("hidden"), 200);
    });

    // --- LISTENERS ---
    document.getElementById("store-filter").addEventListener("change", (e) => {
        state.store = e.target.value;
        loadDeals(false);
    });

    document.getElementById("sort-filter").addEventListener("change", (e) => {
        state.sort = e.target.value;
        loadDeals(false);
    });

    loadMoreBtn.addEventListener("click", () => {
        state.page++;
        loadDeals(true);
    });

    searchForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const q = document.getElementById("search-input").value;
        if(!q) return loadDeals(false);
        
        paginationControls.classList.add("hidden");
        gameGrid.innerHTML = "";
        const data = await fetchData(`${API_BASE_URL}/games?title=${q}&limit=20`);
        
        // Adaptar formato de búsqueda a formato deal
        const adapted = data.map(g => ({
            title: g.external,
            thumb: g.thumb,
            normalPrice: "---",
            salePrice: g.cheapest,
            dealID: g.cheapestDealID
        }));
        renderGrid(adapted);
    });

    // Inicio
    loadStores();
    loadDeals();
});