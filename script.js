// --- 1. BANCO DE DADOS ---
const productsDB = [
  {
    id: 1, name: "Ração Premium 15kg", price: 249.90, category: "Alimentos", desc: "Nutrição completa balanceada para cães adultos.", img: "https://placehold.co/400x400/png?text=Racao+Premium"
  },
  {
    id: 2, name: "Cama Ortopédica G", price: 189.90, category: "Conforto", desc: "Espuma de memória de alta densidade.", img: "https://placehold.co/400x400/png?text=Cama+Ortopedica"
  },
  {
    id: 3, name: "Alimentador Automático Smart", price: 450.00, category: "Acessórios", desc: "Controle as refeições pelo app via Wi-Fi. Programe horários, grave sua voz e monitore a alimentação do seu pet à distância.",
    img: "https://placehold.co/400x400/png?text=Alimentador+Smart"
  },
  {
    id: 4, name: "Arranhador Torre", price: 350.00, category: "Gatos", desc: "Torre de 1,5m com múltiplos níveis.", img: "https://placehold.co/400x400/png?text=Arranhador"
  },
  {
    id: 5, name: "Fonte de Água Elétrica", price: 159.00, category: "Acessórios", desc: "Mantém a água sempre fresca.", img: "https://placehold.co/400x400/png?text=Fonte+Agua"
  },
  {
    id: 6, name: "Peitoral Anti-Puxão", price: 95.00, category: "Passeio",
    desc: "Design ergonômico que desencoraja puxões sem machucar o cão. Faixas refletivas para segurança noturna e ajuste em 4 pontos.", img: "https://placehold.co/400x400/png?text=Peitoral"
  },
  {
    id: 7, name: "Bolsa de Transporte Aérea", price: 180.00, category: "Transporte", desc: "Aceita na maioria das companhias aéreas. Base rígida, ventilação 360º e material impermeável. Conforto total para viagens longas.",
    img: "https://placehold.co/400x400/png?text=Bolsa+Transporte"
  },
  {
    id: 8,
    name: "Tapete Higiênico Carvão (30un)",
    price: 65.50,
    category: "Higiene",
    desc: "Tecnologia de carvão ativado que neutraliza odores instantaneamente. Alta absorção e fitas adesivas para fixação no chão.",
    img: "https://placehold.co/400x400/png?text=Tapete+Higienico"
  }
];

// --- 2. GESTÃO DE ESTADO ---
let cart = JSON.parse(localStorage.getItem('petopia_cart')) || [];
let selectedService = null;
let currentModalProductId = null;

// --- 3. RENDERIZAÇÃO DA LOJA ---
function renderShop() {
  const container = document.getElementById('shop-area');
  container.innerHTML = productsDB.map(product => `
        <div class="product-card">
            <span class="tag">${product.category}</span>
            <img src="${product.img}" alt="${product.name}" class="product-img" onclick="openModal(${product.id})">
            <div class="product-info">
                <h4>${product.name}</h4>
                <span class="price">${formatPrice(product.price)}</span>
                <div class="btn-group">
                    <button class="btn-details" onclick="openModal(${product.id})">Detalhes</button>
                    <button class="btn-add-mini" onclick="addToCart(${product.id})">
                        <i class="fa-solid fa-cart-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
  updateCartIcon();
}

// --- 4. LÓGICA DO CARRINHO (NOVA) ---

// Adiciona item ou incrementa quantidade
function addToCart(id) {
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.qty++;
    showToast(`+1 unidade de "${existingItem.name}"`);
  } else {
    const product = productsDB.find(p => p.id === id);
    // Cria um novo objeto com quantidade inicial 1
    cart.push({ ...product, qty: 1 });
    showToast(`"${product.name}" adicionado!`);
  }

  saveCart();
  renderCartSidebar(); // Atualiza a visualização se a gaveta estiver aberta
}

// Remove item completamente
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCartSidebar();
}

// Altera quantidade (+1 ou -1)
function changeQty(id, change) {
  const item = cart.find(item => item.id === id);
  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    removeFromCart(id); // Se chegar a zero, remove
  } else {
    saveCart();
    renderCartSidebar();
  }
}

// Salva e Atualiza Ícone
function saveCart() {
  localStorage.setItem('petopia_cart', JSON.stringify(cart));
  updateCartIcon();
}

function updateCartIcon() {
  // Soma a quantidade total de itens, não apenas o número de linhas
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-count').innerText = totalQty;
}

// --- 5. RENDERIZAÇÃO DA GAVETA (SIDEBAR) ---
function renderCartSidebar() {
  const container = document.getElementById('cart-items-container');
  const totalElement = document.getElementById('cart-total-value');
  let totalValue = 0;

  if (cart.length === 0) {
    container.innerHTML = `<p style="text-align:center; color:#999; margin-top:50px;">Seu carrinho está vazio.</p>`;
    totalElement.innerText = "R$ 0,00";
    return;
  }

  container.innerHTML = cart.map(item => {
    const itemTotal = item.price * item.qty;
    totalValue += itemTotal;

    return `
        <div class="cart-item">
            <img src="${item.img}" alt="${item.name}">
            <div class="item-details">
                <div class="item-title">${item.name}</div>
                <div class="item-price">${formatPrice(item.price)}</div>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                </div>
            </div>
            <div class="btn-remove" onclick="removeFromCart(${item.id})">
                <i class="fa-solid fa-trash"></i>
            </div>
        </div>
        `;
  }).join('');

  totalElement.innerText = formatPrice(totalValue);
}

// Abre e Fecha a Gaveta
function toggleCartSidebar() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-overlay');

  // Se estiver fechado, abre e renderiza
  if (!sidebar.classList.contains('open')) {
    renderCartSidebar();
    sidebar.classList.add('open');
    overlay.classList.add('open');
  } else {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  }
}

// Atalho do ícone do header agora abre a gaveta
function toggleCart() {
  toggleCartSidebar();
}

function checkout() {
  if (cart.length === 0) {
    alert("Carrinho vazio!");
    return;
  }
  alert("Redirecionando para pagamento... (Demo)");
}

// Função extra para limpar (reset)
function clearCart() {
  if (confirm("Esvaziar tudo?")) {
    cart = [];
    saveCart();
    renderCartSidebar();
  }
}

// --- 6. FUNÇÕES DO MODAL ---
function openModal(id) {
  const product = productsDB.find(p => p.id === id);
  currentModalProductId = id;
  document.getElementById('m-img').src = product.img;
  document.getElementById('m-title').innerText = product.name;
  document.getElementById('m-price').innerText = formatPrice(product.price);
  document.getElementById('m-desc').innerText = product.desc;
  document.getElementById('product-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(event, force = false) {
  if (force || event.target.id === 'product-modal') {
    document.getElementById('product-modal').classList.remove('open');
    document.body.style.overflow = 'auto';
  }
}

function addToCartFromModal() {
  if (currentModalProductId) {
    addToCart(currentModalProductId);
    closeModal(null, true);
    toggleCartSidebar(); // Abre o carrinho automaticamente para confirmar
  }
}

// --- 7. NAVEGAÇÃO E UTILITÁRIOS ---
function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById('shop-area').classList.remove('active');
  document.getElementById('booking-area').classList.remove('active');

  if (tabName === 'shop') {
    document.getElementById('shop-area').classList.add('active');
    document.querySelector('.tab-btn:nth-child(1)').classList.add('active');
  } else {
    document.getElementById('booking-area').classList.add('active');
    document.querySelector('.tab-btn:nth-child(2)').classList.add('active');
  }
}

function selectService(element, serviceName) {
  document.querySelectorAll('.service-option').forEach(el => el.classList.remove('selected'));
  element.classList.add('selected');
  selectedService = serviceName;
}

function handleBooking(event) {
  event.preventDefault();
  if (!selectedService) {
    alert("Selecione um serviço!");
    return;
  }
  showToast(`Agendamento de ${selectedService} solicitado!`);
  event.target.reset();
  document.querySelectorAll('.service-option').forEach(el => el.classList.remove('selected'));
  selectedService = null;
}

function formatPrice(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-message').innerText = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Inicializa
window.onload = renderShop;