const express = require("express");
const session = require("express-session");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "visualizar"));
app.use(expressLayouts);
app.set("layout", "layouts/principal");

app.use("/publico", express.static(path.join(__dirname, "publico")));
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: "segredo-simples-da-atividade",
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 }
}));

const cursos = require("./dados/cursos");

const usuarioFixo = { login: "aluno", senha: "123456" };

function exigirAutenticacao(req, res, next) {
  if (req.session && req.session.autenticado) return next();
  return res.redirect("/login?next=" + encodeURIComponent(req.originalUrl));
}

function formatBRL(n) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

app.get("/", (req, res) => {
  res.render("inicio", {
    titulo: "Cursos Disponíveis",
    cursos,
    logado: !!(req.session && req.session.autenticado),
    formatBRL
  });
});

app.get("/login", (req, res) => {
  res.render("login", {
    titulo: "Entrar",
    erro: null,
    next: req.query.next || "/",
    logado: !!(req.session && req.session.autenticado)
  });
});

app.post("/login", (req, res) => {
  const { login, senha, next } = req.body;
  if (login === usuarioFixo.login && senha === usuarioFixo.senha) {
    req.session.autenticado = true;
    return res.redirect(next || "/");
  }
  return res.status(401).render("login", {
    titulo: "Entrar",
    erro: "Credenciais inválidas.",
    next: next || "/",
    logado: false
  });
});

app.post("/sair", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

app.get("/curso/:id", exigirAutenticacao, (req, res) => {
  const curso = cursos.find(c => String(c.id) === String(req.params.id));
  if (!curso) return res.status(404).send("Curso não encontrado.");
  res.render("curso", {
    titulo: curso.titulo,
    curso,
    logado: true,
    formatBRL
  });
});

// ===== Servidor =====
const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
