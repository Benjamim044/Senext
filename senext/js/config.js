// 🚀 CONFIGURAÇÃO DA API SENEXT (Substitui o Firebase)

// Se estiver rodando localmente, use localhost.
// Se subir para algum servidor, mude para a URL do servidor.
export const API_URL = "http://localhost:3000/api";

// 🔐 FUNÇÃO AUXILIAR PARA PEGAR O TOKEN DO USUÁRIO LOGADO
export const getAuthToken = () => {
  return localStorage.getItem("senext_token");
};

// 👤 FUNÇÃO PARA PEGAR DADOS DO USUÁRIO LOGADO (Username, etc)
export const getLoggedUser = () => {
  const user = localStorage.getItem("senext_user");
  return user ? JSON.parse(user) : null;
};
