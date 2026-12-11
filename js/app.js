// o que o usuário escolheu na tela
const estado = {
    ano: 2023,
    abaAtiva: "aba-brasil",
    redeBrasil: "Total",
    redeEstados: "Total",
    redeMunicipios: "Pública",
    ufsSelecionadas: ["PE", "SP", "CE"],
    etapaRanking: "AI",
    textoBusca: "",
    ufBuscaCidade: "PE",
    cidades: [
        { uf: "PE", codigo: "2611606" },
        { uf: "CE", codigo: "2312908" },
        { uf: "SP", codigo: "3550308" },
    ],
};

// máximo de cards na comparação
const MAXIMO_COMPARACAO = 4;
const CHAVE_ARMAZENAMENTO = "ideb-cidades-comparadas";

// elementos do HTML
const elementos = {
    selectAno: document.getElementById("select-ano"),
    abas: document.querySelectorAll(".aba"),
    secoes: document.querySelectorAll(".secao"),
    avisoGeral: document.getElementById("aviso-geral"),
    selectRedeBrasil: document.getElementById("select-rede-brasil"),
    cardsBrasil: document.getElementById("cards-brasil"),
    resumoEstados: document.getElementById("resumo-estados"),
    selectRedeEstados: document.getElementById("select-rede-estados"),
    chipsUf: document.getElementById("chips-uf"),
    cardsEstados: document.getElementById("cards-estados"),
    botoesEtapaRanking: document.getElementById("botoes-etapa-ranking"),
    buscaRanking: document.getElementById("busca-ranking"),
    corpoRanking: document.getElementById("corpo-ranking"),
    selectRedeMunicipios: document.getElementById("select-rede-municipios"),
    formMunicipio: document.getElementById("form-municipio"),
    selectUfMunicipio: document.getElementById("select-uf-municipio"),
    inputMunicipio: document.getElementById("input-municipio"),
    listaMunicipios: document.getElementById("lista-municipios"),
    mensagemMunicipio: document.getElementById("mensagem-municipio"),
    cardsMunicipios: document.getElementById("cards-municipios"),
};

// só os 27 estados (sem Brasil e regiões)
function listarEstados(dados) {
    return dados.lugares.filter((lugar) => lugar.tipo === "uf");
}

// mensagens de carregando e de erro
function mensagemCarregando(texto) {
    return `<div class="mensagem carregando"><span class="girando"></span>${texto}</div>`;
}
function mensagemErro(texto) {
    return `<div class="mensagem erro">${texto}</div>`;
}

// maior nota de cada etapa (etiqueta "maior")
function calcularMaiores(listaDeDadosDaRede) {
    const maiores = {};
    ETAPAS.forEach((etapa) => {
        const notas = listaDeDadosDaRede
            .map((dados) => (dados ? idebNoAno(dados[etapa.sigla], estado.ano) : null))
            .filter((nota) => nota !== null);
        maiores[etapa.sigla] = notas.length > 1 ? Math.max(...notas) : null;
    });
    return maiores;
}

// ---------- aba Panorama Brasil ----------
async function renderizarBrasil() {
    const dados = await buscarEstados();
    const brasil = dados.lugares.find((lugar) => lugar.id === "BR");
    const dadosDaRede = brasil.redes[estado.redeBrasil];

    elementos.cardsBrasil.innerHTML = ETAPAS
        .map((etapa) => criarCardEtapa(etapa, dadosDaRede?.[etapa.sigla], estado.ano))
        .join("");

    const estados = listarEstados(dados);
    elementos.resumoEstados.innerHTML = ETAPAS.map((etapa) => {
        const resumo = { atingiram: 0, total: 0, melhor: null, pior: null };
        estados.forEach((uf) => {
            const indicadores = uf.redes[estado.redeBrasil]?.[etapa.sigla];
            const ideb = idebNoAno(indicadores, estado.ano);
            const meta = metaNoAno(indicadores, estado.ano).valor;
            if (ideb === null) {
                return;
            }
            if (meta !== null) {
                resumo.total++;
                if (ideb >= meta) {
                    resumo.atingiram++;
                }
            }
            const item = { nome: uf.nome, ideb };
            if (!resumo.melhor || ideb > resumo.melhor.ideb) resumo.melhor = item;
            if (!resumo.pior || ideb < resumo.pior.ideb) resumo.pior = item;
        });
        return criarCardResumo(etapa, resumo);
    }).join("");
}

// ---------- aba Comparar estados ----------
async function renderizarEstados() {
    const dados = await buscarEstados();
    const estados = listarEstados(dados);

    elementos.chipsUf.innerHTML = estados
        .map((uf) => {
            const ativo = estado.ufsSelecionadas.includes(uf.id) ? "ativo" : "";
            return `<button class="chip ${ativo}" data-uf="${uf.id}" title="${uf.nome}">${uf.id}</button>`;
        })
        .join("");

    const selecionados = estado.ufsSelecionadas
        .map((sigla) => estados.find((uf) => uf.id === sigla))
        .filter(Boolean);
    const maiores = calcularMaiores(selecionados.map((uf) => uf.redes[estado.redeEstados]));

    elementos.cardsEstados.innerHTML = selecionados.length === 0
        ? '<p class="vazio">Nenhum estado escolhido. Clique nas siglas acima.</p>'
        : selecionados.map((uf) => criarCardComparacao({
            titulo: uf.nome,
            subtitulo: `${uf.id} · rede ${estado.redeEstados.toLowerCase()}`,
            dadosDaRede: uf.redes[estado.redeEstados],
            ano: estado.ano,
            maiores,
            idRemover: uf.id,
        })).join("");

    renderizarRanking(estados);
}

// ranking dos estados com busca
function renderizarRanking(estados) {
    elementos.botoesEtapaRanking.innerHTML = ETAPAS.map((etapa) => {
        const ativo = etapa.sigla === estado.etapaRanking ? "ativo" : "";
        return `<button class="${ativo}" data-etapa="${etapa.sigla}">${etapa.nome}</button>`;
    }).join("");

    const linhas = estados.map((uf) => {
        const indicadores = uf.redes[estado.redeEstados]?.[estado.etapaRanking];
        return {
            sigla: uf.id,
            nome: uf.nome,
            ideb: idebNoAno(indicadores, estado.ano),
            meta: metaNoAno(indicadores, estado.ano).valor,
        };
    });

    linhas.sort((a, b) => (b.ideb ?? -1) - (a.ideb ?? -1));

    let posicao = 0;
    linhas.forEach((linha) => {
        if (linha.ideb !== null) {
            posicao++;
            linha.posicao = posicao;
        }
    });

    const busca = normalizarTexto(estado.textoBusca);
    const filtradas = linhas.filter((linha) =>
        normalizarTexto(linha.nome).includes(busca) || normalizarTexto(linha.sigla).includes(busca)
    );

    elementos.corpoRanking.innerHTML = filtradas.length === 0
        ? '<tr><td colspan="7" class="vazio">Nenhum estado encontrado.</td></tr>'
        : filtradas.map(criarLinhaRanking).join("");
}

// ---------- aba Comparar cidades ----------
async function renderizarMunicipios() {
    if (estado.cidades.length === 0) {
        elementos.cardsMunicipios.innerHTML = '<p class="vazio">Nenhuma cidade na comparação. Busque uma cidade acima.</p>';
        return;
    }

    const precisaBaixar = estado.cidades.some((cidade) => !cacheMunicipios[cidade.uf]);
    if (precisaBaixar) {
        elementos.cardsMunicipios.innerHTML = mensagemCarregando("Carregando cidades...");
    }

    try {
        const cidades = await Promise.all(estado.cidades.map(async (cidade) => {
            const dadosUf = await buscarMunicipios(cidade.uf);
            const municipio = dadosUf.municipios.find((m) => m.codigo === cidade.codigo);
            return { ...cidade, municipio };
        }));

        const maiores = calcularMaiores(cidades.map((c) => c.municipio?.redes[estado.redeMunicipios]));

        elementos.cardsMunicipios.innerHTML = cidades.map((cidade, indice) => criarCardComparacao({
            titulo: cidade.municipio ? cidade.municipio.nome : "Cidade não encontrada",
            subtitulo: `${cidade.uf} · rede ${estado.redeMunicipios.toLowerCase()}`,
            dadosDaRede: cidade.municipio?.redes[estado.redeMunicipios],
            ano: estado.ano,
            maiores,
            idRemover: indice,
        })).join("");
    } catch (erro) {
        elementos.cardsMunicipios.innerHTML = mensagemErro(erro.message);
    }
}

// sugestões do campo de cidade
async function carregarSugestoesDeCidades() {
    elementos.inputMunicipio.value = "";
    elementos.inputMunicipio.placeholder = "Carregando cidades...";
    elementos.inputMunicipio.disabled = true;
    try {
        const dadosUf = await buscarMunicipios(estado.ufBuscaCidade);
        elementos.listaMunicipios.innerHTML = dadosUf.municipios
            .map((m) => `<option value="${escaparHTML(m.nome)}"></option>`)
            .join("");
        elementos.inputMunicipio.placeholder = `Digite uma das ${dadosUf.municipios.length} cidades de ${estado.ufBuscaCidade}...`;
    } catch (erro) {
        elementos.mensagemMunicipio.innerHTML = mensagemErro(erro.message);
    } finally {
        elementos.inputMunicipio.disabled = false;
    }
}

// botão Adicionar
async function adicionarCidade(evento) {
    evento.preventDefault();
    elementos.mensagemMunicipio.innerHTML = "";

    const digitado = normalizarTexto(elementos.inputMunicipio.value);
    if (digitado === "") {
        elementos.mensagemMunicipio.innerHTML = mensagemErro("Digite o nome de uma cidade.");
        return;
    }
    if (estado.cidades.length >= MAXIMO_COMPARACAO) {
        elementos.mensagemMunicipio.innerHTML = mensagemErro(`Máximo de ${MAXIMO_COMPARACAO} cidades. Remova uma para adicionar outra.`);
        return;
    }

    const dadosUf = await buscarMunicipios(estado.ufBuscaCidade);
    let encontrado = dadosUf.municipios.find((m) => normalizarTexto(m.nome) === digitado);
    if (!encontrado) {
        const parecidos = dadosUf.municipios.filter((m) => normalizarTexto(m.nome).startsWith(digitado));
        if (parecidos.length === 1) {
            encontrado = parecidos[0];
        }
    }
    if (!encontrado) {
        elementos.mensagemMunicipio.innerHTML = mensagemErro(`Cidade não encontrada em ${estado.ufBuscaCidade}. Escolha uma das sugestões.`);
        return;
    }

    const jaExiste = estado.cidades.some((c) => c.codigo === encontrado.codigo);
    if (jaExiste) {
        elementos.mensagemMunicipio.innerHTML = mensagemErro(`${encontrado.nome} já está na comparação.`);
        return;
    }

    estado.cidades.push({ uf: estado.ufBuscaCidade, codigo: encontrado.codigo });
    salvarCidades();
    elementos.inputMunicipio.value = "";
    renderizarMunicipios();
}

// salva as cidades no navegador (localStorage)
function salvarCidades() {
    try {
        localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(estado.cidades));
    } catch (erro) {
    }
}
function carregarCidadesSalvas() {
    try {
        const salvo = JSON.parse(localStorage.getItem(CHAVE_ARMAZENAMENTO));
        if (Array.isArray(salvo)) {
            estado.cidades = salvo.slice(0, MAXIMO_COMPARACAO);
        }
    } catch (erro) {
    }
}

// ---------- abas ----------
function trocarAba(idDaAba) {
    estado.abaAtiva = idDaAba;
    // clique nas abas
    elementos.abas.forEach((aba) => aba.classList.toggle("ativa", aba.dataset.aba === idDaAba));
    elementos.secoes.forEach((secao) => secao.classList.toggle("escondido", secao.id !== idDaAba));
}

// atualiza tudo (quando muda o ano)
function renderizarTudo() {
    renderizarBrasil();
    renderizarEstados();
    renderizarMunicipios();
}

// ---------- eventos ----------
function registrarEventos() {
    // troca de ano
    elementos.selectAno.addEventListener("change", () => {
        estado.ano = Number(elementos.selectAno.value);
        renderizarTudo();
    });

    elementos.abas.forEach((aba) => {
        aba.addEventListener("click", () => trocarAba(aba.dataset.aba));
    });

    // troca de rede de ensino
    elementos.selectRedeBrasil.addEventListener("change", () => {
        estado.redeBrasil = elementos.selectRedeBrasil.value;
        renderizarBrasil();
    });
    elementos.selectRedeEstados.addEventListener("change", () => {
        estado.redeEstados = elementos.selectRedeEstados.value;
        renderizarEstados();
    });
    elementos.selectRedeMunicipios.addEventListener("change", () => {
        estado.redeMunicipios = elementos.selectRedeMunicipios.value;
        renderizarMunicipios();
    });

    // clique nas siglas dos estados
    elementos.chipsUf.addEventListener("click", (evento) => {
        const chip = evento.target.closest("[data-uf]");
        if (!chip) return;
        const sigla = chip.dataset.uf;
        if (estado.ufsSelecionadas.includes(sigla)) {
            estado.ufsSelecionadas = estado.ufsSelecionadas.filter((s) => s !== sigla);
        } else {
            if (estado.ufsSelecionadas.length >= MAXIMO_COMPARACAO) {
                estado.ufsSelecionadas.shift();
            }
            estado.ufsSelecionadas.push(sigla);
        }
        renderizarEstados();
    });

    elementos.cardsEstados.addEventListener("click", (evento) => {
        const botao = evento.target.closest("[data-remover]");
        if (!botao) return;
        estado.ufsSelecionadas = estado.ufsSelecionadas.filter((s) => s !== botao.dataset.remover);
        renderizarEstados();
    });

    elementos.botoesEtapaRanking.addEventListener("click", (evento) => {
        const botao = evento.target.closest("[data-etapa]");
        if (!botao) return;
        estado.etapaRanking = botao.dataset.etapa;
        buscarEstados().then((dados) => renderizarRanking(listarEstados(dados)));
    });

    // busca em tempo real
    elementos.buscaRanking.addEventListener("input", () => {
        estado.textoBusca = elementos.buscaRanking.value;
        buscarEstados().then((dados) => renderizarRanking(listarEstados(dados)));
    });

    // formulário de cidade
    elementos.selectUfMunicipio.addEventListener("change", () => {
        estado.ufBuscaCidade = elementos.selectUfMunicipio.value;
        elementos.mensagemMunicipio.innerHTML = "";
        carregarSugestoesDeCidades();
    });
    elementos.formMunicipio.addEventListener("submit", adicionarCidade);

    elementos.cardsMunicipios.addEventListener("click", (evento) => {
        const botao = evento.target.closest("[data-remover]");
        if (!botao) return;
        estado.cidades.splice(Number(botao.dataset.remover), 1);
        salvarCidades();
        renderizarMunicipios();
    });
}

// ---------- início ----------
async function iniciar() {
    if (location.protocol === "file:") {
        elementos.avisoGeral.innerHTML = "Abra o projeto pelo <strong>Live Server</strong> do VS Code (botão direito no index.html &gt; Open with Live Server). Aberto com duplo clique, o navegador bloqueia a leitura dos dados.";
        elementos.avisoGeral.classList.remove("escondido");
    }

    elementos.selectAno.innerHTML = [...ANOS_IDEB]
        .reverse()
        .map((ano) => `<option value="${ano}">${ano}</option>`)
        .join("");
    elementos.selectAno.value = String(estado.ano);

    carregarCidadesSalvas();
    registrarEventos();

    elementos.cardsBrasil.innerHTML = mensagemCarregando("Consultando dados do INEP...");

    try {
        const dados = await buscarEstados();

        elementos.selectUfMunicipio.innerHTML = listarEstados(dados)
            .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
            .map((uf) => `<option value="${uf.id}">${uf.nome}</option>`)
            .join("");
        elementos.selectUfMunicipio.value = estado.ufBuscaCidade;

        renderizarTudo();
        carregarSugestoesDeCidades();
    } catch (erro) {
        elementos.cardsBrasil.innerHTML = mensagemErro(`Erro ao carregar os dados: ${erro.message}`);
    }
}

iniciar();
