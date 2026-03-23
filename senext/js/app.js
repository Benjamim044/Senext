// senext/js/app.js

// 🔌 IMPORTANDO CONFIGURAÇÃO E FUNÇÕES DO MONGO
import { getLoggedUser } from "./config.js";
import { logout } from "./auth.js";

import {
  createPost,
  loadPosts,
  deletePost,
  toggleLike,
  toggleComments,
  addComment,
} from "./posts.js";

import { loadProfile } from "./profile.js";

// 🔐 VERIFICAR LOGIN (Substitui o onAuthStateChanged do Firebase)
const user = getLoggedUser();
if (!user && window.location.pathname.includes("index.html")) {
  // Se não tem usuário no localStorage, volta pro login
  window.location.href = "login.html";
}

// 🧭 NAVEGAÇÃO
function hideAll() {
  document.getElementById("feed").style.display = "none";
  document.getElementById("reels").style.display = "none";
  document.getElementById("profile").style.display = "none";
}

window.showFeed = function () {
  hideAll();
  document.getElementById("feed").style.display = "block";
  loadPosts(); // Carrega o feed geral
};

window.showReels = function () {
  hideAll();
  document.getElementById("reels").style.display = "block";
};

window.showProfile = function () {
  hideAll();
  document.getElementById("profile").style.display = "block";
  loadProfile(); // Carrega os dados do usuário do MongoDB
};

// 📝 CRIAR POST (MANDANDO PRO SERVIDOR)
window.createPostFromUI = async () => {
  const input = document.getElementById("postInput");
  const fileInput = document.getElementById("fileInput");
  const content = input.value;
  const file = fileInput.files[0];

  if (content.trim() !== "" || file) {
    await createPost(content, file);
    // ✨ Limpa a interface após postar
    input.value = "";
    fileInput.value = "";
  } else {
    alert("Escreva algo antes de postar no Senext!");
  }
};

// 🔗 FUNÇÕES GLOBAIS (Para os botões do HTML funcionarem)
window.deletePost = deletePost;
window.toggleLike = toggleLike;
window.toggleComments = toggleComments;
window.addComment = addComment;
window.logout = logout; // Agora o botão de sair funciona!

// 🚀 INICIAR
window.onload = () => {
  loadPosts();
};
