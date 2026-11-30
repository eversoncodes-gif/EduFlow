// Login simples (demo). Quando houver backend, substituir por fetch("/api/login")
const form = document.getElementById("login-form");
const erro = document.getElementById("erro-login");

form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const senha = document.getElementById("password").value.trim();

    if (!nome || !senha) {
        erro.hidden = false;
        erro.textContent = "Preencha todos os campos.";
        return;
    }

    // Demo: qualquer utilizador/senha entra no dashboard.
    window.location.href = "dashboard.html";
});