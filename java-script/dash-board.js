
// ============================================================
// MELHORIA: camada de dados pronta para o backend.
// Hoje le do localStorage. Amanha, basta trocar o corpo
// destas funcoes por fetch("/api/alunos") etc. — o resto
// do codigo nao precisa de mudar.
// ============================================================
const API = {
    async obterAlunos() {
        // FUTURO BACKEND: return await fetch("/api/alunos").then(r => r.json());
        try {
            const dadosGuardados = localStorage.getItem("eduflow");
            if (!dadosGuardados) return [];
            const alunos = JSON.parse(dadosGuardados);
            return Array.isArray(alunos) ? alunos : [];
        } catch (erro) {
            console.error("Erro ao ler os alunos:", erro);
            return [];
        }
    },

    async eliminarAluno(id) {
        // FUTURO BACKEND: return await fetch("/api/alunos/" + id, { method: "DELETE" });
        const alunos = await this.obterAlunos();
        const restantes = alunos.filter(function (_, indice) {
            return indice !== id;
        });
        localStorage.setItem("eduflow", JSON.stringify(restantes));
    }
};

// ============================================================
// MELHORIA: navegacao entre seccoes do dashboard.
// O clique no menu mostra uma seccao e esconde as outras.
// ============================================================
const links = document.querySelectorAll(".menu-link");
const paginas = document.querySelectorAll(".pagina");

function mostrarPagina(id) {
    paginas.forEach(function (pagina) {
        pagina.classList.toggle("pagina--ativa", pagina.id === id);
    });
    links.forEach(function (link) {
        link.classList.toggle("ativo", link.getAttribute("href") === "#" + id);
    });
}

links.forEach(function (link) {
    link.addEventListener("click", function (evento) {
        if (link.id === "sair") return; // deixa o link Sair ir para o login
        evento.preventDefault();
        const id = link.getAttribute("href").replace("#", "");
        mostrarPagina(id);
        history.replaceState(null, "", link.getAttribute("href"));
        sidebar.classList.remove("aberto"); // fecha o menu no telemovel
    });
});

// Abre a pagina indicada no URL (ex: dashboard.html#alunos)
mostrarPagina(location.hash.replace("#", "") || "dashboard");

// ============================================================
// MELHORIA: menu lateral no telemovel (o botao ☰ ja existia
// no teu HTML mas nao tinha nenhuma acao)
// ============================================================
const menuToggle = document.querySelector(".menu-toggle");
const sidebar = document.querySelector(".sidebar");

menuToggle.addEventListener("click", function () {
    sidebar.classList.toggle("aberto");
});

// ============================================================
// 1. Selecionar os elementos do HTML  (teu codigo)
// ============================================================
const campoPesquisa = document.getElementById("pesquisar-aluno");
const listaAlunos = document.getElementById("lista-alunos");

// MELHORIA: etiqueta de estado reutilizavel (tabela de alunos
// e, no futuro, pagamentos/documentos)
function criarEtiquetaEstado(estado) {
    const etiqueta = document.createElement("span");
    etiqueta.textContent = estado;

    const estadoNormalizado = estado.toLowerCase();

    if (estadoNormalizado === "activo" || estadoNormalizado === "ativo") {
        etiqueta.className = "ativo";
    } else if (estadoNormalizado === "inativo") {
        etiqueta.className = "inativo";
    } else {
        etiqueta.className = "pendente";
    }

    return etiqueta;
}

// ============================================================
// 2. Mostrar os alunos na tabela  (teu codigo + acoes)
// ============================================================
async function mostrarAlunos() {

    listaAlunos.textContent = "";

    const alunos = await API.obterAlunos();

    // MELHORIA: mensagem quando a tabela esta vazia
    if (alunos.length === 0) {
        const linha = document.createElement("tr");
        const celula = document.createElement("td");
        celula.colSpan = 6;
        celula.textContent = "Nenhum aluno cadastrado. As pre-inscricoes aparecerao aqui.";
        linha.append(celula);
        listaAlunos.append(linha);
        return;
    }

    alunos.forEach(function (dados, indice) {

        const linha = document.createElement("tr");

        const nome = `${dados.aluno.nome} ${dados.aluno.apelido}`.trim();
        const classe = dados.aluno.classePretendida || "—";
        const turma = dados.percurso.turmaAnterior || "—";
        const estado = dados.estado || "Pendente";

        const numero = document.createElement("td");
        numero.textContent = indice + 1;

        const celulaNome = document.createElement("td");
        celulaNome.textContent = nome;

        const celulaClasse = document.createElement("td");
        celulaClasse.textContent = classe;

        const celulaTurma = document.createElement("td");
        celulaTurma.textContent = turma;

        const celulaEstado = document.createElement("td");
        celulaEstado.append(criarEtiquetaEstado(estado));

        // MELHORIA: em vez de "—", botoes de acao com data-id.
        // O backend depois usa este id para GET/PUT/DELETE.
        const celulaAcoes = document.createElement("td");
        celulaAcoes.className = "acoes-tabela";

        const btnVisualizar = document.createElement("button");
        btnVisualizar.className = "btn-visualizar";
        btnVisualizar.title = "Visualizar";
        btnVisualizar.innerHTML = '<i class="fa-solid fa-eye"></i>';

        const btnEditar = document.createElement("button");
        btnEditar.className = "btn-editar";
        btnEditar.title = "Editar";
        btnEditar.innerHTML = '<i class="fa-solid fa-pen"></i>';

        const btnExcluir = document.createElement("button");
        btnExcluir.className = "btn-excluir";
        btnExcluir.title = "Excluir";
        btnExcluir.innerHTML = '<i class="fa-solid fa-trash"></i>';

        celulaAcoes.append(btnVisualizar, btnEditar, btnExcluir);

        linha.append(numero, celulaNome, celulaClasse, celulaTurma, celulaEstado, celulaAcoes);

        // MELHORIA: o id do aluno fica na linha — pronto para o backend
        linha.dataset.id = indice;

        listaAlunos.append(linha);
    });
}

// ============================================================
// MELHORIA: acoes da tabela (ver / editar / excluir).
// Hoje so o excluir funciona (remove do localStorage).
// Com backend, cada funcao faz fetch para o endpoint certo.
// ============================================================
listaAlunos.addEventListener("click", async function (evento) {

    const botao = evento.target.closest("button");
    if (!botao) return;

    const linha = botao.closest("tr");
    const id = Number(linha.dataset.id);
    const nomeAluno = linha.children[1].textContent;

    if (botao.classList.contains("btn-visualizar")) {
        // FUTURO BACKEND: abrir modal com dados de GET /api/alunos/:id
        alert("Ficha de: " + nomeAluno);
    }

    if (botao.classList.contains("btn-editar")) {
        // FUTURO BACKEND: abrir modal de edicao e fazer PUT /api/alunos/:id
        alert("Editar: " + nomeAluno);
    }

    if (botao.classList.contains("btn-excluir")) {
        const confirmou = confirm("Eliminar o aluno \"" + nomeAluno + "\"?");
        if (confirmou) {
            await API.eliminarAluno(id);
            mostrarAlunos(); // recarrega a tabela
        }
    }
});

// ============================================================
// 3. Pesquisa de alunos  (teu codigo)
// ============================================================
campoPesquisa.addEventListener("input", function() {

    const pesquisa = campoPesquisa.value.toLowerCase().trim();

    const linhas = listaAlunos.querySelectorAll("tr");

    linhas.forEach(function(linha) {

        const dadosAluno = linha.textContent.toLowerCase();

        if (dadosAluno.includes(pesquisa)) {
            linha.style.display = "";
        } else {
            linha.style.display = "none";
        }

    });

});

// ============================================================
// 4. Botoes "Adicionar" — por agora so preparam o caminho.
// Com backend, abrem o formulario de cadastro ou um modal.
// ============================================================
document.getElementById("adicionar-aluno").addEventListener("click", function () {
    window.location.href = "cadastro.html";
});

document.getElementById("adicionar-documento").addEventListener("click", function () {
    // MVP: ainda sem pagina de documentos. Quando existir, aponta para ela.
    alert("Modulo de documentos em construcao.");
});

// ============================================================
// 5. Executar quando a dashboard abrir  (teu codigo)
// ============================================================
mostrarAlunos();