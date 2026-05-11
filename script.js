// LUXEBITE ORDERING SYSTEM - Point of Sale (POS)
// Menu Data
const menuData = [
    {
        id: 1,
        name: "Neon Inferno Burger",
        price: 299,
        description: "Explosive spicy burger loaded with jalapeños and lava sauce."
    },
    {
        id: 2,
        name: "Galaxy Cheeseburger",
        price: 249,
        description: "Classic premium cheeseburger with Luxe signature sauce."
    },
    {
        id: 3,
        name: "Cyber Fries",
        price: 149,
        description: "Golden fries with cheese overload and bacon dust."
    },
    {
        id: 4,
        name: "Wagyu Blast Burger",
        price: 399,
        description: "Japanese wagyu beef with truffle aioli and caramelized onions."
    },
    {
        id: 5,
        name: "Quantum Shake",
        price: 169,
        description: "Creamy futuristic shake with berry fusion flavors."
    },
    {
        id: 6,
        name: "Astro Nuggets",
        price: 189,
        description: "Crunchy chicken nuggets paired with cosmic BBQ sauce."
    },
    {
        id: 7,
        name: "Midnight Steak Bowl",
        price: 359,
        description: "Rice bowl topped with grilled steak strips and garlic butter."
    },
    {
        id: 8,
        name: "Electric Chicken Burger",
        price: 269,
        description: "Crispy chicken fillet with spicy honey glaze."
    },
    {
        id: 9,
        name: "Plasma Pizza Slice",
        price: 199,
        description: "Cheesy pepperoni pizza with rich tomato fusion sauce."
    },
    {
        id: 10,
        name: "Dark Matter Sundae",
        price: 139,
        description: "Chocolate overload sundae with crushed cookies."
    }
];

// Cart Array
let cart = [];

// TAX RATE
const TAX_RATE = 0.12; // 12% tax

document.addEventListener('DOMContentLoaded', () => {
    loadMenuItems();
});

// Load Menu Items to Modal
function loadMenuItems() {
    const menuItemsList = document.getElementById('menuItemsList');
    menuItemsList.innerHTML = '';

    menuData.forEach(item => {
        const menuItemDiv = document.createElement('div');
        menuItemDiv.className = 'menu-item';
        menuItemDiv.onclick = () => addToCart(item);
        
        menuItemDiv.innerHTML = `
            <div class="menu-item-name">${item.name}</div>
            <div class="menu-item-desc">${item.description}</div>
            <div class="menu-item-price">₱${item.price}</div>
        `;
        
        menuItemsList.appendChild(menuItemDiv);
    });
}

// Add Item to Cart
function addToCart(item) {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...item,
            quantity: 1
        });
    }

    updateCart();
    showNotification(`${item.name} added to cart!`);
}

// Remove Item from Cart
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCart();
}

// Update Cart Display
function updateCart() {
    const cartItemsDiv = document.getElementById('cartItems');
    cartItemsDiv.innerHTML = '';

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<p style="color: #aaa; text-align: center; padding: 20px;">Cart is empty</p>';
    } else {
        cart.forEach(item => {
            const cartItemDiv = document.createElement('div');
            cartItemDiv.className = 'cart-item';
            const itemTotal = item.price * item.quantity;

            cartItemDiv.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-qty">Qty: <input type="number" value="${item.quantity}" min="1" max="99" onchange="updateQuantity(${item.id}, this.value)"></div>
                </div>
                <div class="cart-item-price">₱${itemTotal}</div>
                <button class="remove-item-btn" onclick="removeFromCart(${item.id})">Remove</button>
            `;

            cartItemsDiv.appendChild(cartItemDiv);
        });
    }

    updateCartSummary();
}

// Update Item Quantity
function updateQuantity(itemId, newQuantity) {
    const item = cart.find(cartItem => cartItem.id === itemId);
    if (item) {
        item.quantity = Math.max(1, parseInt(newQuantity) || 1);
        updateCart();
    }
}

// Calculate and Update Cart Summary
function updateCartSummary() {
    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });

    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;

    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('tax').textContent = tax.toFixed(2);
    document.getElementById('total').textContent = total.toFixed(2);
}

// Open Order Modal
function openOrderModal() {
    const modal = document.getElementById('orderModal');
    modal.classList.add('show');
    loadMenuItems();
}

// Close Order Modal
function closeOrderModal() {
    const modal = document.getElementById('orderModal');
    modal.classList.remove('show');
}

// Clear Cart
function clearCart() {
    if (cart.length === 0) {
        alert('Cart is already empty!');
        return;
    }

    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        updateCart();
        showNotification('Cart cleared!');
    }
}

// Checkout (Place Order)
function checkout() {
    if (cart.length === 0) {
        alert('Please add items to your cart first!');
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;

    let orderSummary = '=== ORDER SUMMARY ===\n\n';
    cart.forEach(item => {
        orderSummary += `${item.name} x${item.quantity} = ₱${item.price * item.quantity}\n`;
    });

    orderSummary += `\n------------------------\nSubtotal: ₱${subtotal.toFixed(2)}\nTax (12%): ₱${tax.toFixed(2)}\nTOTAL: ₱${total.toFixed(2)}\n------------------------\n\nThank you for ordering at LuxeBite!\n"Eat Beyond Reality"`;

    alert(orderSummary);

    // Reset cart after successful order
    cart = [];
    updateCart();
    closeOrderModal();
    showNotification('Order placed successfully! 🎉');
}

// Notification Function
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #00f7ff 0%, #00ccff 100%);
        color: black;
        padding: 15px 25px;
        border-radius: 10px;
        z-index: 3000;
        font-weight: bold;
        box-shadow: 0 0 20px #00f7ff;
        animation: slideIn 0.3s ease-in-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Scroll to Menu
function scrollToMenu() {
    const menuSection = document.getElementById('menu');
    menuSection.scrollIntoView({ behavior: 'smooth' });
}

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Close modal when clicking outside
window.onclick = (event) => {
    const modal = document.getElementById('orderModal');
    if (event.target === modal) {
        closeOrderModal();
    }
};
