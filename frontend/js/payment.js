document.getElementById("paymentForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const tokenId = document.getElementById("tokenId").value;
  const amount = document.getElementById("amount").value;
  const receiver = document.getElementById("receiver").value;

  const res = await fetch("http://127.0.0.1:5000/api/pay", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tokenId, amount, receiver })
  });

  const json = await res.json();

  if (json.success) {
    window.location.href = "success.html";
  } else {
    document.getElementById("paymentResult").innerHTML =
      `<span style="color:red">${json.message}</span>`;
  }
});
