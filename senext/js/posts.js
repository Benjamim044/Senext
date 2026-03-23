// senext/js/posts.js
import { API_URL, getAuthToken, getLoggedUser } from "./config.js";

// 🔥 CRIAR POST (MANDANDO PARA O MONGODB + CLOUDINARY)
export async function createPost(content, file) {
  const user = getLoggedUser();
  if (!user) return alert("Usuário não logado!");
  if (!content && !file) return alert("Escreva algo ou envie um arquivo!");

  // Usamos FormData para enviar arquivo + texto no mesmo pacote
  const formData = new FormData();
  formData.append("content", content);
  formData.append("userId", user.id); // O ID que vem do MongoDB no Login
  if (file) {
    formData.append("image", file);
  }

  try {
    const response = await fetch(`${API_URL}/posts`, {
      method: "POST",
      body: formData, // Não precisa de Headers de JSON aqui
    });

    if (response.ok) {
      // Limpa o campo (opcional, já que loadPosts reseta o HTML)
      document.getElementById("postInput").value = "";
      loadPosts();
    }
  } catch (error) {
    console.error("Erro ao postar:", error);
  }
}

// 📄 LISTAR POSTS (BUSCANDO DO MONGODB)
export async function loadPosts() {
  const feed = document.getElementById("feed");
  const user = getLoggedUser();

  try {
    const response = await fetch(`${API_URL}/posts`);
    const posts = await response.json();

    // Mantém o formulário de postagem no topo
    const createPostDiv = document.querySelector(".create-post");
    feed.innerHTML = createPostDiv ? createPostDiv.outerHTML : "";

    posts.forEach((post) => {
      const liked = post.likes?.includes(user?.id);

      const html = `
        <div class="card">
          <h3>@${post.author?.username || "anônimo"}</h3>
          <p>${post.content || ""}</p>

          ${post.image ? `<img src="${post.image}" width="100%" style="border-radius: 8px; margin-top: 10px;">` : ""}

          <div class="actions">
            <span onclick="toggleLike('${post._id}', ${liked})">
              ${liked ? "❤️" : "🤍"} ${post.likes?.length || 0}
            </span>

            <span onclick="toggleComments('${post._id}')"> 💬 </span>

            ${
              user && post.author?._id === user.id
                ? `<span onclick="deletePost('${post._id}')" style="cursor:pointer"> 🗑️ </span>`
                : ""
            }
          </div>

          <div id="comments-${post._id}" class="comments" style="display:none;">
            <div id="list-${post._id}" class="comments-list"></div>
            <input type="text" id="input-${post._id}" placeholder="Comentar...">
            <button onclick="addComment('${post._id}')">Enviar</button>
          </div>
        </div>
      `;
      feed.innerHTML += html;
    });
  } catch (error) {
    console.error("Erro ao carregar posts:", error);
  }
}

// ❌ EXCLUIR POST
export async function deletePost(id) {
  if (!confirm("Deseja excluir este post?")) return;

  await fetch(`${API_URL}/posts/${id}`, { method: "DELETE" });
  loadPosts();
}

// ❤️ LIKE (LÓGICA SIMPLIFICADA NO MONGODB)
export async function toggleLike(postId, liked) {
  const user = getLoggedUser();
  if (!user) return alert("Logue para curtir!");

  await fetch(`${API_URL}/posts/${postId}/like`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: user.id }),
  });

  loadPosts();
}

// 💬 COMENTÁRIOS (LÓGICA SIMILAR AO LIKE)
export function toggleComments(id) {
  const div = document.getElementById(`comments-${id}`);
  div.style.display = div.style.display === "none" ? "block" : "none";
}

export async function addComment(postId) {
  const input = document.getElementById(`input-${postId}`);
  const user = getLoggedUser();
  if (!input.value || !user) return;

  await fetch(`${API_URL}/posts/${postId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: user.id, content: input.value }),
  });

  input.value = "";
  loadPosts(); // Para simplificar, recarregamos o post com o novo comentário
}
