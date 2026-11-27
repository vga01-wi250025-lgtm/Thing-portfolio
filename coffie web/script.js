// Global State Variables
let quantity = 1;
let currentCoffee = "";
let currentPricePerItem = 0;
let totalOrders = 0;
let totalPayment = 0;

// Open Popup Functionality
function openOrder(coffee, price){
    currentCoffee = coffee;
    currentPricePerItem = price;
    quantity = 1; // Always reset to 1 on opening
    
    document.getElementById("coffeeName").innerText = coffee;
    document.getElementById("qty").innerText = quantity;
    updatePopupPrice();
    
    document.getElementById("orderPopup").style.display = "block";
    document.getElementById("overlay").style.display = "block";
}

// Plus Button
function plusQty(){
    quantity++;
    document.getElementById("qty").innerText = quantity;
    updatePopupPrice();
}

// Minus Button
function minusQty(){
    if(quantity > 1){
        quantity--;
        document.getElementById("qty").innerText = quantity;
        updatePopupPrice();
    }
}

// Update Price live inside popup
function updatePopupPrice() {
    let currentTotal = currentPricePerItem * quantity;
    document.getElementById("popupPrice").innerText = "¥" + currentTotal;
}

// Confirm Order Logic
function confirmOrder(){
    const totalPriceForThisOrder = currentPricePerItem * quantity;
    const ok = confirm(`Confirm Order:\n${quantity}x ${currentCoffee}\nTotal: ¥${totalPriceForThisOrder}`);
    
    if(ok){
        totalOrders += quantity;
        totalPayment += totalPriceForThisOrder;
        
        // Update values dynamically in My Page Dashboard
        document.getElementById("orderCount").innerText = totalOrders;
        document.getElementById("totalPayment").innerText = "¥" + totalPayment;
        
        alert("✅ Order Confirmed Successfully!");
    }
    closePopup();
}

// Close Popup
function closePopup(){
    document.getElementById("orderPopup").style.display = "none";
    document.getElementById("overlay").style.display = "none";
}

// Bottom Nav Active Class Changer
function changeActive(element) {
    let navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    element.classList.add('active');
}