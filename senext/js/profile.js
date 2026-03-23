// senext/js/profile.js
import { API_URL, getLoggedUser } from "./config.js";

// 👤 CARREGAR DADOS DO PERFIL
export async function loadProfile() {
  const user = getLoggedUser();
  if (!user) return;

  // 1. Atualiza os textos básicos na tela
  const usernameEl = document.getElementById("profileUsername");
  const bioEl = document.getElementById("profileBio");
  const picEl = document.getElementById("profilePic");

  // Aqui você poderia fazer um fetch para buscar a Bio real do MongoDB
  // Mas por enquanto, vamos usar o que temos no localStorage
  usernameEl.innerText = `@${user.username}`;

  // 2. Buscar apenas os posts deste usuário no MongoDB
  await loadMyPosts(user.id);
}

// 📄 BUSCAR APENAS POSTS DO USUÁRIO LOGADO
async function loadMyPosts(userId) {
  const postsContainer = document.getElementById("postsContainer");
  // Se estivermos na aba perfil, vamos limpar o container de posts global
  // e mostrar apenas os "Meus Posts"

  try {
    const response = await fetch(`${API_URL}/posts`);
    const allPosts = await response.json();

    // Filtra para pegar só o que eu postei
    const myPosts = allPosts.filter((post) => post.author?._id === userId);

    // Se não tiver posts, avisa o usuário
    if (myPosts.length === 0) {
      postsContainer.innerHTML = `<p style="text-align:center; opacity:0.5; margin-top:20px;">Você ainda não postou nada no Senext.</p>`;
      return;
    }

    // Limpa e Renderiza (Igual ao posts.js, mas sem o campo de criar post)
    postsContainer.innerHTML = `<h3 style="color:var(--primary); margin-bottom:15px;">Minhas Publicações</h3>`;

    myPosts.forEach((post) => {
      const html = `
        <div class="card" style="border-style: dashed;"> 
          <p>${post.content || ""}</p>
          ${post.image ? `<img src="${post.image}" width="100%" style="border-radius: 8px; margin-top: 10px;">` : ""}
          <div class="actions">
            <span>❤️ ${post.likes?.length || 0}</span>
            <span onclick="deletePost('${post._id}')" style="color:#ff4444; cursor:pointer;">🗑️ Excluir</span>
          </div>
        </div>
      `;
      postsContainer.innerHTML += html;
    });
  } catch (error) {
    console.error("Erro ao carregar perfil:", error);
  }
}

// ✨ FUNÇÃO PARA EDITAR BIO (Dica extra para ganhar nota)
export async function updateBio(newBio) {
  const user = getLoggedUser();
  // Aqui você faria um fetch(PUT) para uma rota de usuário no server.js
  alert("Bio atualizada (Simulação)");
  document.getElementById("profileBio").innerText = newBio;
}
