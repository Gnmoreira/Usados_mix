let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
let editandoID = null;

// =============================
// CARREGAR PONTOS
// =============================
async function carregarPontos() {
    const res = await fetch("/api/pontos");
    const pontos = await res.json();

    const select = document.getElementById("selectPonto");
    select.innerHTML = `<option value="">Selecione...</option>`;

    pontos.forEach(p => {
        select.innerHTML += `<option value="${p.nome}">${p.nome}</option>`;
    });
}
carregarPontos();


// =============================
// RENDERIZAR ITENS DO CARRINHO
// =============================
function renderCarrinho() {
    const lista = document.getElementById("listaCarrinho");

    if (carrinho.length === 0) {
        lista.innerHTML = "Seu carrinho está vazio.";
        atualizarResumo();
        return;
    }

    lista.innerHTML = "";

    carrinho.forEach((item, index) => {
        lista.innerHTML += `
            <div class="item-carrinho">
                <img src="${item.imagem || '/img/placeholder.png'}">
                <div>
                    <strong>${item.nome}</strong><br>
                    R$ ${Number(item.preco).toFixed(2)}
                </div>
                <button onclick="removerItem(${index})" class="btn-remove">Remover</button>
            </div>
        `;
    });

    atualizarResumo();
}
renderCarrinho();


// =============================
// REMOVER ITEM DO CARRINHO
// =============================
function removerItem(i) {
    carrinho.splice(i, 1);
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
    renderCarrinho();
}


// =============================
// CALCULAR TOTAL
// =============================
function atualizarResumo() {
    const subtotal = carrinho.reduce((s, i) => s + Number(i.preco), 0);
    const taxa = 5;

    document.getElementById("qtdItens").innerText = carrinho.length;
    document.getElementById("subtotal").innerText = subtotal.toFixed(2);
    document.getElementById("taxa").innerText = taxa.toFixed(2);
    document.getElementById("total").innerText = (subtotal + taxa).toFixed(2);
}


// =============================
// FINALIZAR / ATUALIZAR PEDIDO
// =============================
document.getElementById("btnFinalizar").addEventListener("click", async () => {

    const ponto = document.getElementById("selectPonto").value;
    if (!ponto) return alert("Selecione um ponto!");

    const total = document.getElementById("total").innerText;
    const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
    const itens = carrinho;

    if (itens.length === 0)
        return alert("Seu carrinho está vazio!");

    const pedido = {
        nome: `Pedido - ${new Date().toLocaleDateString()}`,
        ponto,
        total,
        data: new Date().toLocaleDateString(),
        itens
    };

    // EDITAR
    if (editandoID) {
        await fetch(`/api/pedidos/${editandoID}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pedido)
        });
        alert("Pedido atualizado com sucesso!");
        editandoID = null;

    } else {
        // NOVO
        await fetch(`/api/pedidos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pedido)
        });
        alert("Pedido salvo com sucesso!");
    }

    localStorage.removeItem("carrinho");
    carrinho = [];

    renderCarrinho();
    carregarPedidosSalvos();
});


// =============================
// CARREGAR PEDIDOS SALVOS
// =============================
async function carregarPedidosSalvos() {
    const res = await fetch("/api/pedidos");
    const pedidos = await res.json();

    const tabela = document.getElementById("tabelaPedidos");
    tabela.innerHTML = "";

    pedidos.forEach(p => {
        tabela.innerHTML += `
            <tr>
                <td>${p.id}</td>
                <td>${p.nome}</td>
                <td>${p.ponto}</td>
                <td>R$ ${p.total}</td>
                <td>${p.data}</td>
                <td>
                    <button onclick="editarPedido(${p.id})" class="btn-edit">Editar</button>
                    <button onclick="excluirPedido(${p.id})" class="btn-del">Excluir</button>
                </td>
            </tr>
        `;
    });
}
carregarPedidosSalvos();


// =============================
// EDITAR PEDIDO
// =============================
async function editarPedido(id) {
    const res = await fetch("/api/pedidos");
    const pedidos = await res.json();

    const pedido = pedidos.find(p => p.id === id);
    if (!pedido) return;

    editandoID = id;

    // carregar itens no carrinho
    carrinho = pedido.itens || [];
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
    renderCarrinho();

    // preencher o ponto
    document.getElementById("selectPonto").value = pedido.ponto;

    alert("Agora você pode alterar os itens e salvar novamente.");
}


// =============================
// EXCLUIR PEDIDO
// =============================
async function excluirPedido(id) {
    if (!confirm("Deseja excluir este pedido?")) return;

    await fetch(`/api/pedidos/${id}`, { method: "DELETE" });

    carregarPedidosSalvos();
}
