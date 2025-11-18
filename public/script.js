document.addEventListener("DOMContentLoaded", () => {
    const gameGrid = document.getElementById("game-grid");
    const loadingIndicator = document.getElementById("loading-indicator");
    
    const API_BASE_URL = "https://www.cheapshark.com/api/1.0";

    // Función para obtener datos
    async function fetchData(url) {
        loadingIndicator.classList.remove("hidden");
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Error red');
            return await response.json();
        } catch (error) {
            console.error(error);
            return null;
        } finally {
            loadingIndicator.classList.add("hidden");
        }
    }

    // Renderizar tarjetas simples
    function renderDeals(deals) {
        gameGrid.innerHTML = "";
        deals.forEach(deal => {
            const card = document.createElement("div");
            card.className = "bg-zinc-800 rounded-lg shadow-lg overflow-hidden hover:scale-[1.03] transition-transform";
            card.innerHTML = `
                <img src="${deal.thumb}" class="w-full h-40 object-cover">
                <div class="p-4">
                    <h3 class="text-lg font-semibold truncate">${deal.title}</h3>
                    <p class="text-green-400 font-bold text-xl">$${deal.salePrice}</p>
                    <p class="text-zinc-500 line-through text-sm">$${deal.normalPrice}</p>
                    <button class="mt-3 w-full bg-teal-600 text-white py-2 rounded">Ver Detalle</button>
                </div>
            `;
            gameGrid.appendChild(card);
        });
    }

    // Carga inicial
    async function init() {
        const deals = await fetchData(`${API_BASE_URL}/deals?storeID=1&pageSize=12`);
        if (deals) renderDeals(deals);
    }

    init();
});