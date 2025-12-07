// ===============================
// GLOBAL NAVIGATION ENTRY POINT
// ===============================

window.onload = () => {
  const userId = localStorage.getItem("userId");

  if (userId) {
    loadDashboard();
  } else {
    loadLogin();
  }
};

// ===============================
// LOAD LOGIN PAGE
// ===============================
function loadLogin() {
  document.getElementById("content").innerHTML = `
    <h2>Login</h2>
    <form id="loginForm">
      <input type="email" id="loginEmail" placeholder="Email" required />
      <input type="password" id="loginPass" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
    <p>New user? <a href="#" id="goRegister">Register</a></p>
    <div id="authResult"></div>
  `;
}

// ===============================
// LOAD REGISTER PAGE
// ===============================
function loadRegister() {
  document.getElementById("content").innerHTML = `
    <h2>Register</h2>
    <form id="registerForm">
      <input type="text" id="regName" placeholder="Full Name" required />
      <input type="email" id="regEmail" placeholder="Email" required />
      <input type="password" id="regPass" placeholder="Password" required />
      <button type="submit">Register</button>
    </form>
    <p>Already have an account? <a href="#" id="goLogin">Login</a></p>
    <div id="authResult"></div>
  `;
}

// Switch between login/register
document.addEventListener("click", (e) => {
  if (e.target.id === "goRegister") loadRegister();
  if (e.target.id === "goLogin") loadLogin();
});

// ===============================
// LOGIN + REGISTER FORM HANDLING
// ===============================

document.addEventListener("submit", async (e) => {
  const resultDiv = document.getElementById("authResult");

  // LOGIN
  if (e.target.id === "loginForm") {
    e.preventDefault();

    const email = loginEmail.value;
    const password = loginPass.value;

    // backend call
    const res = await apiLogin({ email, password });

    if (res.success) {
      localStorage.setItem("userId", res.userId);
      loadDashboard();
    } else {
      resultDiv.innerHTML = `<p style="color:red">${res.message}</p>`;
    }
  }

  // REGISTER
  if (e.target.id === "registerForm") {
    e.preventDefault();

    const fullName = regName.value;
    const email = regEmail.value;
    const password = regPass.value;

    const res = await apiRegister({ fullName, email, password });

    if (res.success) {
      resultDiv.innerHTML = `<p style="color:green">Registration successful! Please login.</p>`;
      setTimeout(loadLogin, 1000);
    } else {
      resultDiv.innerHTML = `<p style="color:red">${res.message}</p>`;
    }
  }
});

// ===============================
// DASHBOARD (SHOW SAVED CARDS)
// ===============================

async function loadDashboard() {
  const userId = localStorage.getItem("userId");

  document.getElementById("content").innerHTML = `<h2>Loading your cards...</h2>`;

  const res = await apiGetCards(userId);

  if (!res.success || res.cards.length === 0) {
    document.getElementById("content").innerHTML = `
      <h2>No cards found</h2>
      <button id="addNewCard">Add New Card</button>
    `;
    return;
  }

  let html = `
    <h2>Your Cards</h2>
    <div class="card-list">
  `;

  res.cards.forEach((card) => {
    html += `
      <div class="card-item">
        <p>Card: **** **** **** ${card.last4}</p>
        <p>Expiry: ${card.expiryMonth}/${card.expiryYear}</p>
        <button class="useCard" data-card-id="${card.id}">Use This Card</button>
      </div>
    `;
  });

  html += `</div>`;
  document.getElementById("content").innerHTML = html;
}

// ===============================
// TOKENIZE CARD WHEN CLICKED
// ===============================
document.addEventListener("click", async (e) => {
  if (e.target.classList.contains("useCard")) {
    const cardId = e.target.dataset.cardId;
    const userId = localStorage.getItem("userId");

    const res = await apiTokenize({ userId, cardId });

    if (res.success) {
      localStorage.setItem("tokenId", res.tokenId);
      loadPayment();
    } else {
      alert("Tokenization failed");
    }
  }
});

// ===============================
// PAYMENT PAGE
// ===============================
function loadPayment() {
  const token = localStorage.getItem("tokenId");

  document.getElementById("content").innerHTML = `
    <h2>Make Payment</h2>
    <p>Token: <b>${token}</b></p>

    <form id="paymentForm">
      <input type="number" id="amount" placeholder="Amount" required />
      <input type="text" id="receiver" placeholder="Receiver" required />
      <button type="submit">Pay</button>
    </form>

    <div id="paymentResult"></div>
  `;
}

// PAYMENT HANDLER
document.addEventListener("submit", async (e) => {
  if (e.target.id === "paymentForm") {
    e.preventDefault();

    const tokenId = localStorage.getItem("tokenId");
    const amount = document.getElementById("amount").value;
    const receiver = document.getElementById("receiver").value;

    const res = await apiMakePayment({ tokenId, amount, receiver });

    if (res.success) {
      loadPaymentSuccess(amount, receiver);
    } else {
      document.getElementById("paymentResult").innerHTML =
        `<p style="color:red">${res.message}</p>`;
    }
  }
});

// ===============================
// PAYMENT SUCCESS SCREEN
// ===============================
function loadPaymentSuccess(amount, receiver) {
  document.getElementById("content").innerHTML = `
    <div class="success-screen">
      <div class="tick">✔</div>
      <h2>Payment Successful!</h2>
      <p>₹${amount} paid to ${receiver}</p>
      <button onclick="loadDashboard()">Back to Dashboard</button>
    </div>
  `;
}
