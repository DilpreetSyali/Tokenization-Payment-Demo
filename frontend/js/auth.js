document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const userId = document.getElementById("userId").value;

  localStorage.setItem("userId", userId);
  window.location.href = "dashboard.html";
});
