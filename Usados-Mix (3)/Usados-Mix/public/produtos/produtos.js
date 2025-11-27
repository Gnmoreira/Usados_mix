const form = document.getElementById("produtoForm");
const lista = document.getElementById("listaProdutos");
const categoriaSelect = document.getElementById("categoriaSelect");

let editandoID = null; // <-- para edição

// Converte imagem em Base64
function converterImagemBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

// Carrega categorias
async function carregarCategorias() {
  const res = await fetch("/api/categorias");
  const categorias = await res.json();

  categoriaSelect.innerHTML = '<option value="">Selecione a categoria</option>';

  categorias.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.nome;
    opt.textContent = c.nome;
    categoriaSelect.appendChild(opt);
  });
}

// Carrega produtos
async function carregarProdutos() {
  const res = await fetch("/api/produtos");
  const produtos = await res.json();
  lista.innerHTML = "";

  produtos.forEach((p) => {
    const div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
      <h3>${p.nome}</h3>
      <p><strong>R$ ${parseFloat(p.preco).toFixed(2).replace('.', ',')}</strong></p>
      <p><strong>Categoria:</strong> ${p.categoria}</p>
      <p>${p.descricao}</p>

      ${p.imagem ? `<img src="${p.imagem}" style="width:200px;border-radius:10px">`
                 : "<em>Sem imagem</em>"}

      <br><br>
      <button onclick="editarProduto(${p.id})">Editar</button>
      <button onclick="excluirProduto(${p.id})">Excluir</button>
    `;

    lista.appendChild(div);
  });
}

// ----------- EDITAR PRODUTO -----------
async function editarProduto(id) {
  const res = await fetch("/api/produtos");
  const produtos = await res.json();

  const p = produtos.find(x => x.id === id);
  if (!p) return;

  editandoID = id;

  document.getElementById("nome").value = p.nome;
  document.getElementById("preco").value = p.preco;
  document.getElementById("descricao").value = p.descricao;
  categoriaSelect.value = p.categoria;

  alert("Produto carregado para edição. Agora altere e clique em SALVAR.");
}

// ----------- SALVAR (NOVO OU EDITADO) -----------
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const imgFile = document.getElementById("imagem").files[0];
  let imagemBase64 = "";

  if (imgFile) {
    imagemBase64 = await converterImagemBase64(imgFile);
  }

  const produto = {
    nome: document.getElementById("nome").value,
    preco: document.getElementById("preco").value,
    descricao: document.getElementById("descricao").value,
    categoria: categoriaSelect.value,
  };

  if (imagemBase64) produto.imagem = imagemBase64;

  if (editandoID) {
    // PUT → atualizar
    await fetch(`/api/produtos/${editandoID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(produto)
    });

    alert("Produto atualizado com sucesso!");
    editandoID = null;

  } else {
    // POST → novo
    await fetch("/api/produtos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(produto)
    });
  }

  form.reset();
  carregarProdutos();
});

// Excluir produto
async function excluirProduto(id) {
  await fetch(`/api/produtos/${id}`, { method: "DELETE" });
  carregarProdutos();
}

// Inicialização
carregarCategorias();
carregarProdutos();
