export async function addCardHandler(form, resultDiv) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cardNumber = form.cardNumber.value;
    const expiry = form.expiry.value;
    const cvv = form.cvv.value;

    const [month, year] = expiry.split("/");

    try {
      const res = await fetch("http://127.0.0.1:5000/api/tokenize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardNumber,
          expiryMonth: month,
          expiryYear: year,
          cvv,
          userId: "demo-user"
        })
      });
      const data = await res.json();
      if(data.success){
        resultDiv.innerHTML = `
          ✅ Token Generated: <b>${data.tokenId}</b><br>
          Expires At: ${new Date(data.expiresAt).toLocaleTimeString()}
        `;
      } else {
        resultDiv.innerHTML = `❌ Error: ${data.message}`;
      }
    } catch(err){
      resultDiv.innerHTML = `❌ Network Error`;
    }
  });
}
