// ==========================================
// 0. CATÁLOGO DE INSTITUIÇÕES
//    Amanhã acrescentas mais aqui. O HTML/JS não muda.
// ==========================================
const INSTITUICOES = {
  'escola-piloto': {
    nome: 'Escola Secundária Piloto',
    tipo: 'escola'
  },
  'centro-tecnico-piloto': {
    nome: 'DONIV KCALB',
    tipo: 'tecnico',
    cursos: ['Electricidade', 'Carpintaria', 'Informática', 'Mecânica', 'Serralharia'],
    horarios: ['Laboral (7h–15h)', 'Pós-laboral (17h–21h)', 'Fim de semana'],
    duracoes: ['3 meses', '6 meses', '1 ano']
  }
};

// ==========================================
// 1. CONTROLO DAS ETAPAS
// ==========================================
let etapa = 1;
const total = 5;

// ==========================================
// 2. ELEMENTOS PRINCIPAIS
// ==========================================
const form         = document.getElementById('formCadastro');
const btnProx      = document.getElementById('btnProx');
const btnVoltar    = document.getElementById('btnVoltar');
const resumo       = document.getElementById('resumo');
const instituicao  = document.getElementById('instituicao');

// ==========================================
// 3. DADOS DO ALUNO
// ==========================================
const nome      = document.getElementById('nome');
const apelido   = document.getElementById('apelido');
const nasc      = document.getElementById('nasc');
const sexo      = document.getElementById('sexo');
const natural   = document.getElementById('natural');
const bi        = document.getElementById('bi');
const nuit      = document.getElementById('nuit');
const classe    = document.getElementById('classe');
// NOVO: campos técnicos
const curso     = document.getElementById('curso');
const horario   = document.getElementById('horario');
const duracao   = document.getElementById('duracao');

// ==========================================
// 4. DADOS DO ENCARREGADO
// ==========================================
const encNome     = document.getElementById('encNome');
const parentesco  = document.getElementById('parentesco');
const encTel      = document.getElementById('encTel');
const encBi       = document.getElementById('encBi');
const maeNome     = document.getElementById('maeNome');

// ==========================================
// 5. PERCURSO ESCOLAR
// ==========================================
const jaEstudou      = document.getElementById('jaEstudou');
const campoAntigo    = document.getElementById('campoAntigo');
const classeAntiga   = document.getElementById('classeAntiga');
const turmaAntiga    = document.getElementById('turmaAntiga');
const ultimaEscola   = document.getElementById('ultimaEscola');
// NOVO: campos técnicos
const escolaridade   = document.getElementById('escolaridade');
const experiencia    = document.getElementById('experiencia');

// ==========================================
// 6. DOCUMENTOS
// ==========================================
const docBi          = document.getElementById('docBi');
const docCertidao    = document.getElementById('docCertidao');
const docFotos       = document.getElementById('docFotos');
const docCertificado = document.getElementById('docCertificado');

// ==========================================
// 7. OUTRAS INFORMAÇÕES
// ==========================================
const endereco = document.getElementById('endereco');
const saude    = document.getElementById('saude');
const confirmo = document.getElementById('confirmo');

// ==========================================
// 8. INSTITUIÇÃO — POPULAR, APLICAR TIPO, LER URL
// ==========================================

// 8.1. Popula o seletor com todas as instituições do catálogo
Object.entries(INSTITUICOES).forEach(([id, inst]) => {
  instituicao.append(new Option(inst.nome, id));
});//COLOCAR UM NOVO ID PRA UMA NOVA instituicao, cada uma com seus criterios

// 8.2. Aceita ?inst=centro-tecnico-piloto no URL
const params  = new URLSearchParams(location.search);
const instUrl = params.get('inst');
if (instUrl && INSTITUICOES[instUrl]) {
  instituicao.value = instUrl;
}

// 8.3. Preenche um <select> a partir de um array
function preencherSelect(select, opcoes, placeholder) {
  select.innerHTML = '';
  select.append(new Option(placeholder, ''));
  opcoes.forEach(o => select.append(new Option(o, o)));
}

// 8.4. Liga/desliga os campos conforme o tipo da instituição
function aplicarInstituicao() {
  const inst = INSTITUICOES[instituicao.value];
  if (!inst) return;

  document.body.dataset.tipo = inst.tipo;

  // Desativa tudo o que é do outro modo (o validarSecao já ignora disabled)
  document.querySelectorAll('.campo--escola input, .campo--escola select, .campo--escola textarea')
    .forEach(el => { el.disabled = (inst.tipo !== 'escola'); });

  document.querySelectorAll('.campo--tecnico input, .campo--tecnico select, .campo--tecnico textarea')
    .forEach(el => { el.disabled = (inst.tipo !== 'tecnico'); });

  // Se for técnico, preenche os selects com as opções daquela instituição
  if (inst.tipo === 'tecnico') {
    preencherSelect(curso,   inst.cursos,   'Escolher curso...');
    preencherSelect(horario, inst.horarios, 'Escolher horário...');
    preencherSelect(duracao, inst.duracoes, 'Escolher duração...');
  }
}

// 8.5. Reage à mudança de instituição
instituicao.addEventListener('change', aplicarInstituicao);

// ==========================================
// 9. PERCURSO ESCOLAR CONDICIONAL (modo escola)
// ==========================================
jaEstudou.addEventListener('change', () => {
  campoAntigo.classList.toggle(
    'bloco-condicional--visivel',
    jaEstudou.value === 'sim'
  );
});

// ==========================================
// 10. VALIDAR OS CAMPOS DE CADA ETAPA
// ==========================================
function validarSecao(secao) {
  const campos = secao.querySelectorAll('input, select, textarea');

  for (const campo of campos) {
    // Campos desativados não são validados
    if (campo.disabled) continue;

    // Campos dentro de blocos condicionais escondidos também não
    const blocoCond = campo.closest('.bloco-condicional');
    if (blocoCond && !blocoCond.classList.contains('bloco-condicional--visivel')) {
      continue;
    }

    if (!campo.checkValidity()) {
      campo.reportValidity();
      return false;
    }
  }
  return true;
}

// ==========================================
// 11. ATUALIZAR NAVEGAÇÃO E PROGRESSO
// ==========================================
function atualizarProgresso(n) {
  document.querySelectorAll('.seccao').forEach(s => s.classList.remove('seccao--ativa'));
  document.getElementById('s' + n).classList.add('seccao--ativa');

  document.querySelectorAll('.progresso__item').forEach((item, i) => {
    item.classList.toggle('progresso__item--ativo', i < n);
  });

  btnVoltar.style.display = (n === 1)     ? 'none'  : 'block';
  btnProx.style.display   = (n === total) ? 'none'  : 'block';

  if (n === total) atualizarResumo();
}

// ==========================================
// 12. CONSTRUIR O RESUMO (adapta-se ao tipo)
// ==========================================
function atualizarResumo() {
  resumo.textContent = '';

  const inst = INSTUICOES_LOOKUP();
  function INSTUICOES_LOOKUP() { return INSTITUICOES[instituicao.value]; }

  const titulo = document.createElement('strong');
  titulo.textContent = nome.value || '(sem nome)';

  const linhaCandidatura = document.createElement('p');
  if (inst.tipo === 'escola') {
    linhaCandidatura.textContent =
      `Instituição: ${inst.nome} | Classe pretendida: ${classe.value || '—'}`;
  } else {
    linhaCandidatura.textContent =
      `Instituição: ${inst.nome} | Curso: ${curso.value || '—'} | Horário: ${horario.value || '—'} | Duração: ${duracao.value || '—'}`;
  }

  const linhaContacto = document.createElement('p');
  linhaContacto.textContent =
    `Encarregado: ${encNome.value || '—'} | Telefone: ${encTel.value || '—'}`;

  resumo.append(titulo, linhaCandidatura, linhaContacto);
}

// ==========================================
// 13. BOTÃO PRÓXIMO
// ==========================================
btnProx.addEventListener('click', () => {
  const seccaoAtual = document.getElementById('s' + etapa);
  if (!validarSecao(seccaoAtual)) return;

  if (etapa < total) {
    etapa++;
    atualizarProgresso(etapa);
  }
});

// ==========================================
// 14. BOTÃO VOLTAR
// ==========================================
btnVoltar.addEventListener('click', () => {
  if (etapa > 1) {
    etapa--;
    atualizarProgresso(etapa);
  }
});

// ==========================================
// 15. RECOLHER DADOS
// ==========================================
function recolherDados() {
  const instId = instituicao.value;
  const inst   = INSTITUICOES[instId];

  // Dados comuns ao aluno
  const aluno = {
    nome: nome.value.trim(),
    apelido: apelido.value.trim(),
    nascimento: nasc.value,
    sexo: sexo.value,
    naturalidade: natural.value.trim(),
    bi: bi.value.trim(),
    nuit: nuit.value.trim()
  };

  // O que se candidata — muda conforme o tipo
  const candidatura = (inst.tipo === 'escola')
    ? { tipo: 'classe', classePretendida: classe.value }
    : { tipo: 'curso', curso: curso.value, horario: horario.value, duracao: duracao.value };

  // Percurso — também muda
  const percurso = (inst.tipo === 'escola')
    ? {
        jaEstudou: jaEstudou.value,
        classeAnterior: jaEstudou.value === 'sim' ? classeAntiga.value : '',
        turmaAnterior:  jaEstudou.value === 'sim' ? turmaAntiga.value.trim() : '',
        ultimaEscola:   ultimaEscola.value.trim()
      }
    : {
        escolaridade:   escolaridade.value,
        experiencia:    experiencia.value.trim(),
        ultimaEscola:   ultimaEscola.value.trim()
      };

  return {
    id: Date.now(),

    // NOVO: objeto instituição
    instituicao: {
      id:   instId,
      nome: inst.nome,
      tipo: inst.tipo       // 'escola' | 'tecnico'
    },

    aluno,
    candidatura,            // NOVO: onde antes estava a classe dentro de aluno

    encarregado: {
      nome: encNome.value.trim(),
      parentesco: parentesco.value,
      telefone: encTel.value.trim(),
      bi: encBi.value.trim(),
      nomeMae: maeNome.value.trim()
    },

    percurso,

    documentos: {
      bi:          docBi.files.length > 0,
      certidao:    docCertidao.files.length > 0,
      fotografias: docFotos.files.length > 0,
      certificado: docCertificado.files.length > 0
    },

    outrasInformacoes: {
      endereco: endereco.value.trim(),
      saude:    saude.value.trim()
    },

    origem: 'Online',
    estado: 'Pendente',
    data: new Date().toLocaleString('pt-MZ')
  };
}

// ==========================================
// 16. ENVIAR PRÉ-MATRÍCULA
//    Valida TODAS as secções (importante porque o utilizador pode trocar
//    de instituição a meio e deixar uma secção anterior incompleta).
// ==========================================
form.addEventListener('submit', (e) => {
  e.preventDefault();

  for (let i = 1; i <= total; i++) {
    const s = document.getElementById('s' + i);
    if (!validarSecao(s)) {
      etapa = i;
      atualizarProgresso(etapa);
      return;
    }
  }

  const dados = recolherDados();

  let lista;
  try {
    lista = JSON.parse(localStorage.getItem('eduflow') || '[]');
    if (!Array.isArray(lista)) lista = [];
  } catch (erro) {
    alert('Não foi possível ler os registos guardados.');
    return;
  }

  lista.push(dados);

  try {
    localStorage.setItem('eduflow', JSON.stringify(lista));
  } catch (erro) {
    alert('Não foi possível guardar o cadastro neste navegador.');
    return;
  }

  alert('Pré-matrícula registada no protótipo!');
  window.location.href = 'dashboard.html';
});

// ==========================================
// 17. ESTADO INICIAL
// ==========================================
aplicarInstituicao();
atualizarProgresso(etapa);
```

---

Como testar rapidamente

1. Abre cadastro.html → aparece Escola Secundária Piloto e os campos de classe.
2. Muda para Centro Técnico Piloto → os campos de classe desaparecem, aparecem curso/horário/duração já populados.
3. No URL, cadastro.html?inst=centro-tecnico-piloto → começa logo em modo técnico (útil para o centro partilhar o link).
4. Preenche, avança até à etapa 5 → o resumo mostra o formato correto.
5. Submete → grava em localStorage.eduflow um objeto com instituicao.tipo, candidatura.tipo e percurso no formato certo.

O que o dashboard precisa de saber depois

No dash-board.js, ao listar cadastros:

```
const lista = JSON.parse(localStorage.getItem('eduflow') || '[]');
lista.forEach(d => {
  const alvo = d.candidatura.tipo === 'escola'
    ? d.candidatura.classePretendida          // "8ª Classe"
    : `${d.candidatura.curso} (${d.candidatura.duracao})`;  // "Electricidade (6 meses)"
  // usa d.instituicao.nome, alvo, d.aluno.nome, etc.
});