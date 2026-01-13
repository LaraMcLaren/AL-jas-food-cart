// Cart State
let cart = [];
const WHATSAPP_NUMBER = '9345769395';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    updateCartUI();
    addFoodInteractions();
});

// Add to Cart
function addToCart(name, price, type) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
        existingItem.total = existingItem.quantity * existingItem.price;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1,
            total: price,
            type: type
        });
    }
    
    saveCart();
    updateCartUI();
    showAddAnimation();
    playAddSound();
}

// Remove from Cart
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
    showRemoveAnimation();
}

// Update Quantity
function updateQuantity(index, change) {
    const item = cart[index];
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(index);
        return;
    }
    
    item.total = item.quantity * item.price;
    saveCart();
    updateCartUI();
    showQuantityAnimation();
}

// Clear Cart
function clearCart() {
    if (cart.length === 0) return;
    
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveCart();
        updateCartUI();
        showClearAnimation();
    }
}

// Toggle Cart Sidebar
function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
    
    if (sidebar.classList.contains('active')) {
        updateCartUI();
    }
}

// Close Cart
function closeCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
}

// Update Cart UI
function updateCartUI() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartCount = document.getElementById('cartCount');
    
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    
    // Update total
    const total = cart.reduce((sum, item) => sum + item.total, 0);
    cartTotal.textContent = `${total} RS`;
    
    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <div class="empty-icon">🛒</div>
                <p>Your cart is empty</p>
            </div>
        `;
        return;
    }
    
    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item" data-index="${index}">
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>${item.price} RS each</p>
                <div class="item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>
            </div>
            <div class="item-price-cart">${item.total} RS</div>
        </div>
    `).join('');
}

// Show Payment Modal
function showPayment() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const modal = document.getElementById('paymentModal');
    const orderSummary = document.getElementById('orderSummary');
    
    // Generate QR Code
    generateQRCode();
    
    // Build order summary
    let summaryHTML = '<h4>Order Summary</h4>';
    cart.forEach(item => {
        summaryHTML += `
            <div class="order-item-summary">
                <span>${item.name} x${item.quantity}</span>
                <span>${item.total} RS</span>
            </div>
        `;
    });
    
    const total = cart.reduce((sum, item) => sum + item.total, 0);
    summaryHTML += `
        <div class="order-item-summary" style="margin-top: 15px; padding-top: 15px; border-top: 2px solid var(--primary-orange); font-weight: 700;">
            <span>Total</span>
            <span>${total} RS</span>
        </div>
    `;
    
    orderSummary.innerHTML = summaryHTML;
    modal.classList.add('active');
}

// Close Payment Modal
function closePayment() {
    const modal = document.getElementById('paymentModal');
    modal.classList.remove('active');
}

// Print Bill
function printBill() {
    const printWindow = window.open('', '_blank');
    const total = cart.reduce((sum, item) => sum + item.total, 0);
    const selectedShop = getSelectedShopLocation();
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Al-jas Food Cart - Bill</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 40px;
                    max-width: 500px;
                    margin: 0 auto;
                }
                .header {
                    text-align: center;
                    border-bottom: 3px solid #FF6B35;
                    padding-bottom: 20px;
                    margin-bottom: 30px;
                }
                .header h1 {
                    color: #FF6B35;
                    margin: 0;
                    font-size: 32px;
                }
                .header p {
                    color: #666;
                    margin: 5px 0;
                }
                .selected-shop {
                    background: #fff3e0;
                    padding: 15px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                    border-left: 4px solid #FF6B35;
                }
                .selected-shop h4 {
                    color: #FF6B35;
                    margin: 0 0 5px 0;
                }
                .shop-info {
                    margin-bottom: 30px;
                    padding: 15px;
                    background: #f5f5f5;
                    border-radius: 10px;
                }
                .shop-info h3 {
                    color: #FF6B35;
                    margin-top: 0;
                }
                .items {
                    margin-bottom: 30px;
                }
                .item-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 10px 0;
                    border-bottom: 1px solid #ddd;
                }
                .total {
                    display: flex;
                    justify-content: space-between;
                    font-size: 24px;
                    font-weight: bold;
                    color: #FF6B35;
                    padding: 20px 0;
                    border-top: 3px solid #FF6B35;
                    margin-top: 20px;
                }
                .footer {
                    text-align: center;
                    margin-top: 40px;
                    color: #666;
                    font-size: 14px;
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Al-jas Food Cart</h1>
                <p>The Taste Of Excitement</p>
                <p>📞 9345769395</p>
            </div>
            
            ${selectedShop ? `
            <div class="selected-shop">
                <h4>📍 Order Location:</h4>
                <p><strong>${selectedShop.name}</strong></p>
                <p>${selectedShop.address}</p>
            </div>
            ` : ''}
            
            <div class="shop-info">
                <h3>📍 Shop Locations:</h3>
                <p><strong>Shop 1:</strong> Ghandhi road near government school Panruti</p>
                <p><strong>Shop 2:</strong> Indira Gandhi road Peter England opposite Panruti</p>
            </div>
            
            <div class="items">
                <h3>Order Details:</h3>
                ${cart.map(item => `
                    <div class="item-row">
                        <span>${item.name} x${item.quantity}</span>
                        <span>${item.total} RS</span>
                    </div>
                `).join('')}
            </div>
            
            <div class="total">
                <span>Total:</span>
                <span>${total} RS</span>
            </div>
            
            <div class="footer">
                <p>Thank you for your order!</p>
                <p>Date: ${new Date().toLocaleString()}</p>
            </div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
    setTimeout(() => {
        printWindow.print();
    }, 250);
}

// Generate QR Code
function generateQRCode() {
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = ''; // Clear previous QR code
    
    const total = cart.reduce((sum, item) => sum + item.total, 0);
    
    // Create UPI payment string (you can update with your actual UPI ID)
    const upiId = '9345769395@paytm'; // Update this with your actual UPI ID
    const upiString = `upi://pay?pa=${upiId}&am=${total}&cu=INR&tn=Al-jas Food Cart Order`;
    
    // Generate QR code using QRCode.js
    try {
        if (typeof QRCode !== 'undefined') {
            new QRCode(qrContainer, {
                text: upiString,
                width: 200,
                height: 200,
                colorDark: '#000000',
                colorLight: '#FFFFFF',
                correctLevel: QRCode.CorrectLevel.H
            });
        } else {
            throw new Error('QRCode library not loaded');
        }
    } catch (error) {
        // Fallback if QRCode library not loaded
        qrContainer.innerHTML = `
            <div class="qr-code">
                <div style="font-size: 24px; margin-bottom: 10px;">📱</div>
                <div style="font-weight: 700; color: #FF6B35; margin-bottom: 5px;">Payment QR Code</div>
                <div style="font-size: 12px; color: #666;">UPI: ${upiId}</div>
                <div style="font-size: 14px; color: #333; margin-top: 10px;">Amount: ${total} RS</div>
                <p style="margin-top: 15px; font-size: 12px; color: #999;">Please scan with your payment app</p>
            </div>
        `;
    }
}

// Get Selected Shop Location
function getSelectedShopLocation() {
    const selectedShop = document.querySelector('input[name="shopLocation"]:checked');
    if (!selectedShop) return null;
    
    const shopData = {
        shop1: {
            name: 'Shop 1',
            address: 'Ghandhi road near government school Panruti'
        },
        shop2: {
            name: 'Shop 2',
            address: 'Indira Gandhi road Peter England opposite Panruti'
        }
    };
    
    return shopData[selectedShop.value] || shopData.shop1;
}

// Place Order via WhatsApp
function placeOrder() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + item.total, 0);
    const selectedShop = getSelectedShopLocation();
    
    // Build order message
    let message = '🍽️ *New Order from Al-jas Food Cart*\n\n';
    message += '━━━━━━━━━━━━━━━━━━━━\n\n';
    
    // Add shop location
    if (selectedShop) {
        message += `📍 *Order Location:*\n`;
        message += `${selectedShop.name}\n`;
        message += `${selectedShop.address}\n\n`;
    }
    
    // Payment status - Online Payment (since they're using Pay Now)
    message += `✅ *Payment Status:* Online Payment\n\n`;
    
    message += '*Order Details:*\n';
    message += '━━━━━━━━━━━━━━━━━━━━\n\n';
    
    cart.forEach((item, index) => {
        message += `${index + 1}. ${item.name}\n`;
        message += `   Quantity: ${item.quantity}\n`;
        message += `   Price: ${item.total} RS\n\n`;
    });
    
    message += '━━━━━━━━━━━━━━━━━━━━\n';
    message += `*Total: ${total} RS*\n\n`;
    message += `*Order Time:* ${new Date().toLocaleString()}\n\n`;
    message += 'Thank you! 🙏';
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/91${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    // Open WhatsApp
    window.open(whatsappURL, '_blank');
    
    // Show success animation
    showOrderPlacedAnimation();
    
    // Clear cart after order
    setTimeout(() => {
        if (confirm('Order placed! Clear cart?')) {
            clearCart();
            closePayment();
        }
    }, 1000);
}


// Save Cart to LocalStorage
function saveCart() {
    localStorage.setItem('aljasCart', JSON.stringify(cart));
}

// Load Cart from LocalStorage
function loadCart() {
    const savedCart = localStorage.getItem('aljasCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Food-related Micro-interactions
function addFoodInteractions() {
    // Add hover effects to menu items
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach((item, index) => {
        // Add floating animation on hover
        item.addEventListener('mouseenter', function() {
            this.style.animation = 'floatItem 0.6s ease-out';
            // Add food particles effect
            createFoodParticles(this);
        });
        
        // Add click ripple effect with food emoji
        item.addEventListener('click', function(e) {
            const ripple = document.createElement('div');
            ripple.style.position = 'absolute';
            ripple.style.borderRadius = '50%';
            ripple.style.background = 'rgba(255, 107, 53, 0.5)';
            ripple.style.width = '20px';
            ripple.style.height = '20px';
            ripple.style.left = e.offsetX + 'px';
            ripple.style.top = e.offsetY + 'px';
            ripple.style.transform = 'translate(-50%, -50%)';
            ripple.style.animation = 'ripple 0.6s ease-out';
            ripple.style.pointerEvents = 'none';
            ripple.style.zIndex = '1000';
            
            this.appendChild(ripple);
            
            // Add food emoji animation
            const foodEmojis = ['🍔', '🍕', '🍟', '🌮', '🍗', '🥪', '🍜', '🍱'];
            const emoji = foodEmojis[Math.floor(Math.random() * foodEmojis.length)];
            createFloatingEmoji(this, emoji, e.offsetX, e.offsetY);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
        
        // Stagger animation on load
        item.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Add food-related animations to buttons
    const addButtons = document.querySelectorAll('.add-btn');
    addButtons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px) scale(1.05)';
            // Add sparkle effect
            createSparkles(this);
        });
        
        btn.addEventListener('click', function() {
            // Add bounce animation
            this.style.animation = 'buttonBounce 0.5s ease-out';
            setTimeout(() => {
                this.style.animation = '';
            }, 500);
        });
    });
    
    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes floatItem {
            0% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-8px) rotate(2deg); }
            100% { transform: translateY(0) rotate(0deg); }
        }
        
        @keyframes ripple {
            0% {
                width: 20px;
                height: 20px;
                opacity: 1;
            }
            100% {
                width: 200px;
                height: 200px;
                opacity: 0;
            }
        }
        
        @keyframes addPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        @keyframes removeSlide {
            0% { transform: translateX(0); opacity: 1; }
            100% { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes buttonBounce {
            0%, 100% { transform: translateY(0) scale(1); }
            50% { transform: translateY(-5px) scale(1.1); }
        }
        
        @keyframes floatEmoji {
            0% {
                transform: translateY(0) scale(1) rotate(0deg);
                opacity: 1;
            }
            100% {
                transform: translateY(-100px) scale(1.5) rotate(360deg);
                opacity: 0;
            }
        }
        
        @keyframes sparkle {
            0%, 100% {
                transform: scale(0) rotate(0deg);
                opacity: 0;
            }
            50% {
                transform: scale(1) rotate(180deg);
                opacity: 1;
            }
        }
        
        @keyframes foodParticle {
            0% {
                transform: translate(0, 0) scale(0);
                opacity: 1;
            }
            100% {
                transform: translate(var(--tx), var(--ty)) scale(1);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Create floating emoji animation
function createFloatingEmoji(parent, emoji, x, y) {
    const emojiEl = document.createElement('div');
    emojiEl.textContent = emoji;
    emojiEl.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        font-size: 24px;
        pointer-events: none;
        z-index: 1001;
        animation: floatEmoji 1s ease-out forwards;
    `;
    parent.appendChild(emojiEl);
    
    setTimeout(() => {
        emojiEl.remove();
    }, 1000);
}

// Create sparkle effect
function createSparkles(element) {
    for (let i = 0; i < 5; i++) {
        const sparkle = document.createElement('div');
        sparkle.textContent = '✨';
        sparkle.style.cssText = `
            position: absolute;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            font-size: 12px;
            pointer-events: none;
            z-index: 1002;
            animation: sparkle 0.8s ease-out forwards;
        `;
        element.style.position = 'relative';
        element.appendChild(sparkle);
        
        setTimeout(() => {
            sparkle.remove();
        }, 800);
    }
}

// Create food particles
function createFoodParticles(element) {
    const particles = ['🍕', '🍔', '🍟', '🌮', '🍗'];
    for (let i = 0; i < 3; i++) {
        const particle = document.createElement('div');
        particle.textContent = particles[Math.floor(Math.random() * particles.length)];
        const tx = (Math.random() - 0.5) * 100;
        const ty = (Math.random() - 0.5) * 100;
        particle.style.cssText = `
            position: absolute;
            left: ${50 + (Math.random() - 0.5) * 20}%;
            top: ${50 + (Math.random() - 0.5) * 20}%;
            font-size: 16px;
            pointer-events: none;
            z-index: 999;
            --tx: ${tx}px;
            --ty: ${ty}px;
            animation: foodParticle 1s ease-out forwards;
        `;
        element.style.position = 'relative';
        element.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 1000);
    }
}

// Animation Functions
function showAddAnimation() {
    const cartFab = document.querySelector('.cart-fab');
    cartFab.style.animation = 'addPulse 0.5s ease-out';
    setTimeout(() => {
        cartFab.style.animation = 'pulseFab 2s infinite';
    }, 500);
}

function showRemoveAnimation() {
    const cartItems = document.querySelectorAll('.cart-item');
    cartItems.forEach(item => {
        item.style.animation = 'slideInRight 0.4s ease-out';
    });
}

function showQuantityAnimation() {
    const quantityBtns = document.querySelectorAll('.quantity');
    quantityBtns.forEach(btn => {
        btn.style.transform = 'scale(1.2)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 200);
    });
}

function showClearAnimation() {
    const cartItems = document.getElementById('cartItems');
    cartItems.style.animation = 'fadeOut 0.5s ease-out';
    setTimeout(() => {
        cartItems.style.animation = '';
    }, 500);
}

function showOrderPlacedAnimation() {
    const modal = document.querySelector('.modal-content');
    modal.style.animation = 'bounce 0.6s ease-out';
    setTimeout(() => {
        modal.style.animation = '';
    }, 600);
}

// Play sound effect (optional)
function playAddSound() {
    // Create a subtle sound effect using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        // Sound not supported or blocked
    }
}

// Close modals when clicking overlay
document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
document.getElementById('paymentModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closePayment();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // ESC to close modals
    if (e.key === 'Escape') {
        closeCart();
        closePayment();
    }
    
    // C to open cart
    if (e.key === 'c' || e.key === 'C') {
        if (!document.getElementById('cartSidebar').classList.contains('active')) {
            toggleCart();
        }
    }
});

// Smooth scroll for menu sections
document.querySelectorAll('.menu-section').forEach(section => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.8s ease-out';
            }
        });
    }, { threshold: 0.1 });
    
    observer.observe(section);
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in';
        document.body.style.opacity = '1';
    }, 100);
});
