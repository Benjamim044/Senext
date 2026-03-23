// senext/js/auth.js

const API_URL = "http://localhost:3000/api";

// 🔥 CADASTRO (Agora via MongoDB)
export async function register(email, password, username) {
  try {
    if (!email || !password || !username) return alert("Preencha tudo!");

    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, username }),
    });

    const data = await response.json();

    if (response.ok) {
      alert("Usuário Senext criado! Faça login.");
      window.location.href = "login.html";
    } else {
      alert(data.error);
    }
  } catch (error) {
    console.error("Erro no MongoDB:", error);
  }
}

// 🔑 LOGIN (Agora via MongoDB + JWT)
export async function login(email, password) {
  try {
    if (!email || !password) return alert("Preencha os campos!");

    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      // Guardamos o Token para saber que o usuário está logado
      localStorage.setItem("senext_token", data.token);
      localStorage.setItem("senext_user", JSON.stringify(data.user));
      window.location.href = "index.html";
    } else {
      alert(data.error);
    }
  } catch (error) {
    alert("Falha na conexão com o servidor.");
  }
}

// 🚪 LOGOUT
export function logout() {
  localStorage.removeItem("senext_token");
  localStorage.removeItem("senext_user");
  window.location.href = "login.html";
}
