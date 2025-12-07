// Correct backend URL
const BASE_URL = "http://localhost:5000/api";   

async function apiRegister(data) {
    return await apiPost("/register", data);
}

async function apiLogin(data) {
    return await apiPost("/login", data);
}

async function apiTokenizeCard(data) {
    return await apiPost("/tokenize-card", data);
}

async function apiGetCards(userId) {
    return await apiGet(`/cards/${userId}`);
}

async function apiTokenize(cardId, userId) {
    return await apiPost("/tokenize", { cardId, userId });
}

async function apiPay(data) {
    return await apiPost("/payment", data);
}

// ---- Helpers ----

async function apiGet(path) {
    try {
        const res = await fetch(BASE_URL + path);
        return await res.json();
    } catch (err) {
        console.error("GET error:", err);
        return { success: false, message: "Server error" };
    }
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
