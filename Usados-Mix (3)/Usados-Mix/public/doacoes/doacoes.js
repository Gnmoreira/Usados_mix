let editandoID = null;
let imagemAtual = "";

const lista = document.getElementById("listaDoacoes");
const form = document.getElementById("formDoacao");

const idEdicao = document.getElementById("doacaoId");
const nome = document.getElementById("nome");
const categoria = document.getElementById("categoria");
const descricao = document.getElementById("descricao");
const pontoEntrega = document.getElementById("pontoEntrega");
const imagem = document.getElementById("imagem");

// ===================================
// Converter arquivo → Base64
// ===================================
function fileToBase64(file) {
    return new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
    });
}

// ===================================
// Carregar selects de categorias e pontos
// ===================================
async function carregarSelects() {
    const categoriasBD = await fetch("/api/categorias").then(r => r.json());
    const pontosBD = await fetch("/api/pontos").then(r => r.json());

    categoria.innerHTML =
        `<option value="">Selecione...</option>` +
        categoriasBD.map(c => `<option value="${c.nome}">${c.nome}</option>`).join("");

    pontoEntrega.innerHTML =
        `<option value="">Selecione...</option>` +
        pontosBD.map(p => `<option value="${p.nome}">${p.nome}</option>`).join("");
}

// ===================================
// Carregar lista de doações
// ===================================
async function carregarDoacoes() {
    const doacoes = await fetch("/api/doacoes").then(r => r.json());
    lista.innerHTML = "";

    doacoes.forEach(d => {
        lista.innerHTML += `
            <div class="card">
                <img src="${d.imagem || '/img/placeholder.png'}"
                     alt="${d.nome}" style="height:180px; object-fit:cover;">

                <h3>${d.nome}</h3>

                <p><strong>Descrição:</strong> ${d.descricao || 'Sem descrição'}</p>

                <p><strong>Categoria:</strong> ${d.categoria}</p>
                <p><strong>Ponto:</strong> ${d.pontoEntrega}</p>

                <button onclick="editar(${d.id})" class="btn-edit">Editar</button>
                <button onclick="excluir(${d.id})" class="btn-del">Excluir</button>
            </div>
        `;
    });
}

// ===================================
// EDITAR doação
// ===================================
async function editar(id) {
    const doacoes = await fetch("/api/doacoes").then(r => r.json());
    const item = doacoes.find(d => d.id === id);

    editandoID = id;

    idEdicao.value = item.id;
    nome.value = item.nome;
    categoria.value = item.categoria;
    descricao.value = item.descricao;
    pontoEntrega.value = item.pontoEntrega;

    imagemAtual = item.imagem; // mantém imagem existente

    alert("Agora você pode editar a doação selecionada.");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ===================================
// EXCLUIR
// ===================================
async function excluir(id) {
    if (!confirm("Excluir esta doação?")) return;

    await fetch(`/api/doacoes/${id}`, { method: "DELETE" });
    carregarDoacoes();
}

// ===================================
// SALVAR (POST ou PUT)
// ===================================
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let imgBase64 = imagemAtual;

    if (imagem.files.length > 0) {
        imgBase64 = await fileToBase64(imagem.files[0]);
    }

    const doacao = {
        nome: nome.value,
        categoria: categoria.value,
        descricao: descricao.value,
        pontoEntrega: pontoEntrega.value,
        imagem: imgBase64
    };

    if (editandoID) {
        await fetch(`/api/doacoes/${editandoID}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(doacao)
        });

        alert("Doação atualizada com sucesso!");
        editandoID = null;

    } else {
        await fetch(`/api/doacoes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(doacao)
        });

        alert("Doação cadastrada com sucesso!");
    }

    form.reset();
    imagemAtual = "";
    idEdicao.value = "";
    carregarDoacoes();
});

// ===================================
carregarSelects().then(() => carregarDoacoes());
