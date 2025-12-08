// api.js

//const BASE_URL = "http://localhost:5000/api";
const BASE_URL = "https://tokenizationpaymentdemo.onrender.com/api";

async function apiLogin(data) {
  return await apiPost("/login", data);
}

async function apiRegister(data) {
  return await apiPost("/register", data);
}

async function apiPost(path, body) {
  try {
    const res = await fetch(BASE_URL + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return await res.json();
  } catch (err) {
    console.error("POST error:", err);
    return { success: false, message: "Server error" };
  }
}

// Attach to window so your HTML can access them
window.apiLogin = apiLogin;
window.apiRegister = apiRegister;
