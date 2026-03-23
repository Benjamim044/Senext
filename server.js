const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ☁️ NOVOS IMPORTS PARA IMAGENS
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

const app = express();
app.use(express.json());
app.use(cors());

// Conexão com MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/senext");

// -----------------------------------------------------------
// ☁️ CONFIGURAÇÃO CLOUDINARY
// -----------------------------------------------------------
cloudinary.config({
  cloud_name: "Senext",
  api_key: "736985296915687",
  api_secret: "M2Qs1HjtxCoA5EO86sZZ0cFcCy4",
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "senext_uploads",
    allowed_formats: ["jpg", "png", "jpeg"],
  },
});

const upload = multer({ storage: storage });

// -----------------------------------------------------------
// 🗄️ SCHEMAS (MODELOS DO BANCO)
// -----------------------------------------------------------

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  photo: { type: String, default: "assets/default-profile.png" },
});
const User = mongoose.model("User", UserSchema);

const PostSchema = new mongoose.Schema({
  content: String,
  image: String,
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Array de IDs de quem deu like
  comments: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      username: String,
      content: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});
const Post = mongoose.model("Post", PostSchema);

// -----------------------------------------------------------
// 🚀 ROTAS DE AUTENTICAÇÃO
// -----------------------------------------------------------

app.post("/api/register", async (req, res) => {
  try {
    const { email, password, username } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashedPassword, username });
    await user.save();
    res.status(201).json({ message: "Usuário Senext criado!" });
  } catch (err) {
    res.status(400).json({ error: "Erro ao criar usuário" });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Credenciais inválidas" });
  }
  const token = jwt.sign({ id: user._id }, "SENEXT_SECRET_KEY");
  res.json({
    token,
    user: { id: user._id, username: user.username, email: user.email },
  });
});

// -----------------------------------------------------------
// 📝 ROTAS DE POSTAGENS (POSTS)
// -----------------------------------------------------------

app.post("/api/posts", upload.single("image"), async (req, res) => {
  try {
    const { content, userId } = req.body;
    const imageUrl = req.file ? req.file.path : null;

    const newPost = new Post({
      content,
      image: imageUrl,
      author: userId,
    });

    await newPost.save();
    res.status(201).json(newPost);
  } catch (err) {
    res.status(500).json({ error: "Erro ao criar postagem" });
  }
});

app.get("/api/posts", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "username")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar posts" });
  }
});

// ❌ ROTA PARA EXCLUIR POST
app.delete("/api/posts/:id", async (req, res) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: "Post deletado com sucesso!" });
  } catch (err) {
    res.status(500).json({ error: "Erro ao deletar post" });
  }
});

// ❤️ ROTA PARA DAR/REMOVER LIKE (TOGGLE)
app.post("/api/posts/:id/like", async (req, res) => {
  try {
    const { userId } = req.body;
    const post = await Post.findById(req.params.id);

    if (post.likes.includes(userId)) {
      // Se já deu like, remove (pull)
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      // Se não deu, adiciona (push)
      post.likes.push(userId);
    }

    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: "Erro ao processar like" });
  }
});

// 💬 ROTA PARA ADICIONAR COMENTÁRIO
app.post("/api/posts/:id/comments", async (req, res) => {
  try {
    const { userId, content } = req.body;
    const user = await User.findById(userId); // Busca o nome do usuário pra salvar no comentário

    const post = await Post.findById(req.params.id);
    post.comments.push({
      userId,
      username: user.username,
      content,
    });

    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: "Erro ao comentar" });
  }
});

const path = require("path");

// Diz ao Express para entregar os arquivos da sua pasta atual (HTML, CSS, JS do front)
app.use(express.static(path.join(__dirname, "./")));

// Rota para abrir o login por padrão na raiz
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "login.html"));
});

app.listen(3000, () => console.log("Servidor Senext rodando na porta 3000"));
