let products = [];
let cart = JSON.parse(localStorage.getItem('audiophile_cart')) || [];

const SHIPPING_COST = 50;
const VAT_RATE = 0.2;

document.addEventListener('DOMContentLoaded', async () => {
  await loadProducts();
  console.log('Products loaded:', products.length);
  initializePage();
  setupEventListeners();
  renderCart();

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('cart-modal-backdrop')) {
      document.querySelector('.cart-modal').classList.remove('active');
    }
    if (e.target.classList.contains('success-modal')) {
      document.querySelector('.success-modal').classList.remove('active');
    }
  });
});

async function loadProducts() {
  try {
    const response = await fetch('./data.json');
    products = await response.json();
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

function initializePage() {
  const page = document.body.getAttribute('data-page');
  
  switch (page) {
    case 'home':
      renderHome();
      break;
    case 'headphones':
    case 'speakers':
    case 'earphones':
      renderCategory(page);
      break;
    case 'product':
      renderProductDetail();
      break;
    case 'checkout':
      renderCheckout();
      break;
  }
}

function setupEventListeners() {
  const cartIcon = document.querySelector('.cart-icon');
  const cartModal = document.querySelector('.cart-modal');
  
  if (cartIcon) {
    cartIcon.addEventListener('click', (e) => {
      e.stopPropagation();
      cartModal.classList.toggle('active');
    });
  }

  document.addEventListener('click', (e) => {
    if (cartModal && !e.target.closest('.cart-modal') && !e.target.closest('.cart-icon')) {
      cartModal.classList.remove('active');
    }
  });

  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      mobileNav.classList.toggle('active');
    });

    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        mobileNav.classList.remove('active');
      });
    });
  }

  const removeAllBtn = document.querySelector('.cart-remove-all');
  if (removeAllBtn) {
    removeAllBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to remove all items from your cart?')) {
        cart = [];
        saveCart();
        renderCart();
      }
    });
  }

  const paymentRadios = document.querySelectorAll('input[name="payment"]');
  paymentRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const emoneyFields = document.getElementById('emoney-fields');
      const codNote = document.getElementById('cod-note');
      if (e.target.value === 'emoney') {
        if (emoneyFields) emoneyFields.style.display = 'block';
        if (codNote) codNote.style.display = 'none';
      } else {
        if (emoneyFields) emoneyFields.style.display = 'none';
        if (codNote) codNote.style.display = 'block';
      }
    });
  });

  const checkoutForm = document.querySelector('.checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('.success-modal') && !e.target.closest('.success-content')) {
      document.querySelector('.success-modal').classList.remove('active');
    }
  });
}

function renderHome() {
  const categoriesContainer = document.querySelector('.categories');
  const showcasesContainer = document.querySelector('.showcases .container');
}

function renderCategory(category) {
  const categoryProducts = products.filter(p => p.category === category);
  const container = document.querySelector('.category-products');
  
  container.innerHTML = categoryProducts.map((product, index) => `
    <div class="category-product ${index % 2 === 1 ? 'reversed' : ''}">
      <div class="category-product-image">
        <img src="${product.image.desktop}" alt="${product.name}">
      </div>
      <div class="category-product-content">
        ${product.new ? '<span class="new-tag">New product</span>' : ''}
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <p style="font-weight: 600; margin-top: var(--space-lg);">$${product.price.toLocaleString()}</p>
        <a href="product.html?slug=${product.slug}" class="btn btn-primary" style="margin-top: var(--space-lg);">See product</a>
      </div>
    </div>
  `).join('');
}

function renderProductDetail() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const product = products.find(p => p.slug === slug);
  
  if (!product) return;

  document.querySelector('.product-hero').innerHTML = `
    <div class="product-hero-image">
      <img src="${product.image.desktop}" alt="${product.name}">
    </div>
    <div class="product-hero-content">
      ${product.new ? '<span class="new-tag">New product</span>' : ''}
      <h1>${product.name}</h1>
      <p>${product.description}</p>
      <p class="product-price">$${product.price.toLocaleString()}</p>
      <div class="product-quantity">
        <div class="quantity-control">
          <button type="button" onclick="decreaseQuantity()">−</button>
          <span id="quantity">1</span>
          <button type="button" onclick="increaseQuantity()">+</button>
        </div>
        <button type="button" class="btn btn-primary btn-lg add-to-cart" onclick="addToCart('${product.id}', document.getElementById('quantity').textContent)">Add to cart</button>
      </div>
    </div>
  `;

  document.querySelector('.product-features').innerHTML = `
    <h2 style="grid-column: 1 / -1;">Features</h2>
    <div class="features-text">
      ${typeof product.features === 'string' 
        ? product.features.split('\n\n').map(f => `<p>${f}</p>`).join('')
        : product.features.map(f => `<p>${f}</p>`).join('')
      }
    </div>
    <div class="product-includes">
      <h3>In the box</h3>
      <ul class="includes-list">
        ${product.includes.map(item => `
          <li>
            <strong>${item.quantity}x</strong>
            <span>${item.item}</span>
          </li>
        `).join('')}
      </ul>
    </div>
  `;

  const galleryArray = product.gallery && typeof product.gallery === 'object' 
    ? Object.values(product.gallery)
    : [];
  
  document.querySelector('.product-gallery').innerHTML = galleryArray.map(img => `
    <div class="gallery-item">
      <img src="${img.desktop}" alt="Product gallery">
    </div>
  `).join('');

  const otherProducts = product.others || [];
  document.querySelector('.related-products-grid').innerHTML = otherProducts.map(other => {
    const relatedProduct = products.find(p => p.slug === other.slug);
    return relatedProduct ? `
      <div class="product-card">
        <div class="product-card-image">
          <img src="${relatedProduct.image.desktop}" alt="${relatedProduct.name}">
        </div>
        <h3>${relatedProduct.name}</h3>
        <a href="product.html?slug=${relatedProduct.slug}" class="btn btn-primary">See product</a>
      </div>
    ` : '';
  }).join('');
}

function increaseQuantity() {
  const qty = document.getElementById('quantity');
  qty.textContent = parseInt(qty.textContent) + 1;
}

function decreaseQuantity() {
  const qty = document.getElementById('quantity');
  if (parseInt(qty.textContent) > 1) {
    qty.textContent = parseInt(qty.textContent) - 1;
  }
}

function addToCart(productId, quantity) {
  console.log('addToCart called with:', productId, quantity);
  const product = products.find(p => p.id === parseInt(productId));
  console.log('Found product:', product);
  
  if (!product) {
    console.error('Product not found with id:', productId);
    return;
  }

  const cartItem = cart.find(item => item.id === productId);
  const qty = parseInt(quantity) || 1;

  if (cartItem) {
    cartItem.quantity += qty;
  } else {
    cart.push({
      id: productId,
      name: product.name,
      price: product.price,
      image: product.image.mobile,
      quantity: qty
    });
  }

  console.log('Cart updated:', cart);
  saveCart();
  renderCart();

  const qtyElement = document.getElementById('quantity');
  if (qtyElement) qtyElement.textContent = '1';

  const cartModal = document.querySelector('.cart-modal');
  if (cartModal) {
    cartModal.classList.add('active');
  }
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  renderCart();
}

function updateQuantity(productId, quantity) {
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.quantity = Math.max(1, parseInt(quantity));
    saveCart();
    renderCart();
  }
}

function renderCart() {
  const cartCount = document.querySelector('.cart-count');
  const cartItems = document.querySelector('.cart-items');
  const cartSummaryValue = document.querySelector('.cart-summary-value');
  
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (itemCount > 0) {
    cartCount.style.display = 'flex';
    cartCount.textContent = itemCount;
  } else {
    cartCount.style.display = 'none';
  }

  if (cartItems) {
    if (cart.length === 0) {
      cartItems.innerHTML = '<div class="cart-empty">Your cart is empty</div>';
    } else {
      cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${item.price.toLocaleString()}</div>
          </div>
          <div class="cart-item-quantity">
            <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})">−</button>
            <span>${item.quantity}</span>
            <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
          </div>
          <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">Remove</button>
        </div>
      `).join('');
    }
  }

  if (cartSummaryValue) {
    cartSummaryValue.textContent = `$${total.toLocaleString()}`;
  }
  
  updateCheckoutSummary();
}

function clearCart() {
  if (confirm('Are you sure you want to remove all items from your cart?')) {
    cart = [];
    saveCart();
    renderCart();
  }
}

function saveCart() {
  localStorage.setItem('audiophile_cart', JSON.stringify(cart));
}

function renderCheckout() {
  updateCheckoutSummary();
}

function updateCheckoutSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + SHIPPING_COST + vat;

  if (document.querySelector('[data-subtotal]')) {
    document.querySelector('[data-subtotal]').textContent = `$${subtotal.toLocaleString()}`;
    document.querySelector('[data-shipping]').textContent = `$${SHIPPING_COST.toLocaleString()}`;
    document.querySelector('[data-vat]').textContent = `$${Math.round(vat).toLocaleString()}`;
    document.querySelector('[data-total]').textContent = `$${Math.round(total).toLocaleString()}`;
  }

  const summaryItems = document.querySelector('.summary-items');
  if (summaryItems) {
    summaryItems.innerHTML = cart.map(item => `
      <div class="summary-item">
        <div class="summary-item-info">
          <h4>${item.name}</h4>
          <p>$${item.price.toLocaleString()}</p>
        </div>
        <div style="font-weight: 600;">x${item.quantity}</div>
      </div>
    `).join('');
  }
}

function handleCheckoutSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const formData = new FormData(form);
  const errors = [];

  const requiredFields = ['name', 'email', 'phone', 'address', 'zipcode', 'city', 'country'];
  requiredFields.forEach(field => {
    const value = formData.get(field);
    if (!value || !value.trim()) {
      errors.push(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
    }
  });

  const email = formData.get('email');
  if (email && !email.includes('@')) {
    errors.push('Please enter a valid email address');
  }

  const paymentMethod = formData.get('payment');
  if (paymentMethod === 'emoney') {
    const emoneyNumber = formData.get('emoney-number');
    const emoneyPin = formData.get('emoney-pin');
    if (!emoneyNumber || !emoneyNumber.trim()) {
      errors.push('e-Money number is required');
    }
    if (!emoneyPin || !emoneyPin.trim()) {
      errors.push('e-Money PIN is required');
    }
  }

  if (errors.length > 0) {
    alert(errors.join('\n'));
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + SHIPPING_COST + vat;

  const successModal = document.querySelector('.success-modal');
  if (successModal) {
    const successTotal = successModal.querySelector('[data-success-total]');
    if (successTotal) {
      successTotal.textContent = `$${Math.round(total).toLocaleString()}`;
    }

    const successItems = successModal.querySelector('.success-items');
    if (successItems) {
      successItems.innerHTML = cart.slice(0, 1).map(item => `
        <div class="success-item">
          <div class="success-item-info">
            <h4>${item.name}</h4>
            <p>$${item.price.toLocaleString()}</p>
          </div>
          <div style="font-weight: 600;">x${item.quantity}</div>
        </div>
      `).join('');

      if (cart.length > 1) {
        const remaining = cart.length - 1;
        successItems.innerHTML += `<p style="text-align: center; color: var(--color-gray); margin-top: var(--space-md);">and ${remaining} other item${remaining > 1 ? 's' : ''}</p>`;
      }
    }

    successModal.classList.add('active');
  }

  cart = [];
  saveCart();
  renderCart();
  form.reset();
}
