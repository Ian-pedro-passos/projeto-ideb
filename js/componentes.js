// cores das linhas do gráfico
const CORES_ETAPAS = { AI: "var(--cor-ai)", AF: "var(--cor-af)", EM: "var(--cor-em)" };

// selo verde/vermelho
function criarSelo(avaliacao) {
    return `<span class="selo ${avaliacao.classe}" title="${avaliacao.texto}">${avaliacao.icone}</span>`;
}

// ---------- gráfico (SVG) ----------

// converte ano e nota em posição x/y
function criarEscalas(largura, altura, margem, minimo, maximo) {
    const larguraUtil = largura - margem.esq - margem.dir;
    const alturaUtil = altura - margem.topo - margem.base;
    return {
        x: (ano) => margem.esq + ((ano - ANOS_IDEB[0]) / (ANOS_IDEB[ANOS_IDEB.length - 1] - ANOS_IDEB[0])) * larguraUtil,
        y: (valor) => margem.topo + ((maximo - valor) / (maximo - minimo)) * alturaUtil,
    };
}

// monta a linha do gráfico
function criarCaminho(anos, valores, escalas) {
    let caminho = "";
    let canetaNoPapel = false;
    anos.forEach((ano, i) => {
        const valor = valores[i];
        if (valor === null || valor === undefined) {
            canetaNoPapel = false;
            return;
        }
        caminho += `${canetaNoPapel ? "L" : "M"}${escalas.x(ano).toFixed(1)} ${escalas.y(valor).toFixed(1)} `;
        canetaNoPapel = true;
    });
    return caminho.trim();
}

// menor e maior valor do eixo y
function calcularLimites(listasDeValores) {
    const todos = listasDeValores.flat().filter((v) => v !== null && v !== undefined);
    if (todos.length === 0) {
        return null;
    }
    let minimo = Math.floor(Math.min(...todos)) - 0.5;
    let maximo = Math.ceil(Math.max(...todos)) + 0.5;
    minimo = Math.max(0, minimo);
    maximo = Math.min(10, maximo);
    return { minimo, maximo };
}

// eixos e rótulos
function criarEixos(escalas, limites, largura, altura, margem, anoSelecionado) {
    return `
        <line class="grafico-ano-marcado" x1="${escalas.x(anoSelecionado)}" x2="${escalas.x(anoSelecionado)}" y1="${margem.topo}" y2="${altura - margem.base}"></line>
        <text class="grafico-rotulo" x="${margem.esq - 4}" y="${escalas.y(limites.maximo) + 4}" text-anchor="end">${formatarNota(limites.maximo)}</text>
        <text class="grafico-rotulo" x="${margem.esq - 4}" y="${escalas.y(limites.minimo)}" text-anchor="end">${formatarNota(limites.minimo)}</text>
        <text class="grafico-rotulo" x="${escalas.x(2005)}" y="${altura - 3}" text-anchor="start">2005</text>
        <text class="grafico-rotulo" x="${escalas.x(2023)}" y="${altura - 3}" text-anchor="end">2023</text>
        <line class="grafico-base" x1="${margem.esq}" x2="${largura - margem.dir}" y1="${altura - margem.base}" y2="${altura - margem.base}"></line>
    `;
}

// gráfico de uma etapa (IDEB + meta)
function criarGraficoEvolucao(indicadores, anoSelecionado) {
    const largura = 300;
    const altura = 110;
    const margem = { esq: 30, dir: 10, topo: 10, base: 20 };
    const limites = calcularLimites([indicadores.ideb, indicadores.metas]);
    if (!limites) {
        return '<p class="grafico-vazio">Sem histórico</p>';
    }
    const escalas = criarEscalas(largura, altura, margem, limites.minimo, limites.maximo);

    const caminhoIdeb = criarCaminho(ANOS_IDEB, indicadores.ideb, escalas);
    const caminhoMeta = criarCaminho(ANOS_META, indicadores.metas, escalas);

    const pontos = ANOS_IDEB.map((ano, i) => {
        const valor = indicadores.ideb[i];
        if (valor === null) {
            return "";
        }
        const classe = ano === anoSelecionado ? "grafico-ponto selecionado" : "grafico-ponto";
        return `<circle class="${classe}" cx="${escalas.x(ano)}" cy="${escalas.y(valor)}" r="${ano === anoSelecionado ? 4.5 : 3}"><title>${ano}: ${formatarNota(valor)}</title></circle>`;
    }).join("");

    return `
        <svg class="grafico" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Evolução do IDEB de 2005 a 2023">
            ${criarEixos(escalas, limites, largura, altura, margem, anoSelecionado)}
            <path class="grafico-meta" d="${caminhoMeta}"></path>
            <path class="grafico-linha" d="${caminhoIdeb}"></path>
            ${pontos}
        </svg>
        <div class="grafico-legenda">
            <span><i class="leg-linha"></i> IDEB</span>
            <span><i class="leg-meta"></i> Meta MEC</span>
        </div>
    `;
}

// gráfico com as 3 etapas
function criarGraficoEtapas(dadosDaRede, anoSelecionado) {
    const largura = 300;
    const altura = 110;
    const margem = { esq: 30, dir: 10, topo: 10, base: 20 };
    const series = ETAPAS.filter((e) => dadosDaRede[e.sigla]);
    const limites = calcularLimites(series.map((e) => dadosDaRede[e.sigla].ideb));
    if (!limites) {
        return '<p class="grafico-vazio">Sem histórico</p>';
    }
    const escalas = criarEscalas(largura, altura, margem, limites.minimo, limites.maximo);

    const linhas = series.map((e) => {
        const caminho = criarCaminho(ANOS_IDEB, dadosDaRede[e.sigla].ideb, escalas);
        return `<path class="grafico-serie" style="stroke:${CORES_ETAPAS[e.sigla]}" d="${caminho}"><title>${e.nome}</title></path>`;
    }).join("");

    const legenda = series.map((e) => `<span><i style="background:${CORES_ETAPAS[e.sigla]}"></i> ${e.nome}</span>`).join("");

    return `
        <svg class="grafico" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Evolução do IDEB por etapa">
            ${criarEixos(escalas, limites, largura, altura, margem, anoSelecionado)}
            ${linhas}
        </svg>
        <div class="grafico-legenda">${legenda}</div>
    `;
}

// ---------- cards ----------

// barra de 0 a 10 com a marca da meta
function criarBarra(ideb, meta, classe) {
    const largura = ideb === null ? 0 : ideb * 10;
    const marcaMeta = meta === null ? "" : `<i class="barra-meta" style="left:${meta * 10}%" title="Meta: ${formatarNota(meta)}"></i>`;
    return `<div class="barra"><span class="barra-valor ${classe}" style="width:${largura}%"></span>${marcaMeta}</div>`;
}

// card grande (aba Panorama Brasil)
function criarCardEtapa(etapa, indicadores, ano) {
    if (!indicadores) {
        return `
            <article class="card-etapa neutro">
                <header class="card-etapa-topo"><div><h3>${etapa.nome}</h3><span class="dica">${etapa.detalhe}</span></div></header>
                <p class="grafico-vazio">Sem dados para esta rede de ensino.</p>
            </article>`;
    }

    const ideb = idebNoAno(indicadores, ano);
    const meta = metaNoAno(indicadores, ano);
    const avaliacao = avaliarMeta(ideb, meta.valor);
    const textoMeta = meta.valor === null ? "sem meta" : `meta ${meta.anoMeta}: ${formatarNota(meta.valor)}`;

    const detalhes2023 = ano === 2023 ? `
        <dl class="detalhes">
            <div><dt>SAEB Matemática</dt><dd>${formatarNota(indicadores.saeb2023.mat)}</dd></div>
            <div><dt>SAEB Português</dt><dd>${formatarNota(indicadores.saeb2023.port)}</dd></div>
            <div><dt>Aprovação</dt><dd>${formatarPercentual(indicadores.aprovacao2023)}</dd></div>
        </dl>` : "";

    return `
        <article class="card-etapa ${avaliacao.classe}">
            <header class="card-etapa-topo">
                <div>
                    <h3>${etapa.nome}</h3>
                    <span class="dica">${etapa.detalhe}</span>
                </div>
                ${criarSelo(avaliacao)}
            </header>
            <div class="nota-grande">${formatarNota(ideb)}<small>/10</small></div>
            ${criarBarra(ideb, meta.valor, avaliacao.classe)}
            <p class="status ${avaliacao.classe}">
                ${avaliacao.texto}
                <span>${textoMeta}${avaliacao.diferenca !== null ? ` · ${formatarDiferenca(avaliacao.diferenca)}` : ""}</span>
            </p>
            ${detalhes2023}
            ${criarGraficoEvolucao(indicadores, ano)}
        </article>
    `;
}

// linha de cada etapa dentro do card de comparação
function criarLinhaEtapa(etapa, indicadores, ano, ehMaior) {
    const ideb = idebNoAno(indicadores, ano);
    const meta = metaNoAno(indicadores, ano);
    const avaliacao = avaliarMeta(ideb, meta.valor);
    const etiqueta = ehMaior ? '<span class="etiqueta-maior" title="Maior nota da comparação">maior</span>' : "";

    return `
        <div class="linha-etapa ${avaliacao.classe}">
            <div class="linha-etapa-nome">
                <strong>${etapa.nome}</strong>
                <small>${meta.valor === null ? "sem meta" : `meta ${formatarNota(meta.valor)}`}</small>
            </div>
            <div class="linha-etapa-nota">${formatarNota(ideb)}${etiqueta}</div>
            ${criarSelo(avaliacao)}
        </div>
    `;
}

// card de comparação (estado ou cidade)
function criarCardComparacao(opcoes) {
    const { titulo, subtitulo, dadosDaRede, ano, maiores, idRemover } = opcoes;

    const botaoRemover = idRemover !== undefined
        ? `<button class="btn-remover" data-remover="${idRemover}" title="Remover da comparação" aria-label="Remover ${escaparHTML(titulo)}">${ICONES.fechar}</button>`
        : "";

    if (!dadosDaRede) {
        return `
            <article class="card-comparacao neutro">
                <header class="card-comparacao-topo"><div><h3>${escaparHTML(titulo)}</h3><span class="dica">${subtitulo}</span></div>${botaoRemover}</header>
                <p class="grafico-vazio">Sem dados para esta rede de ensino.</p>
            </article>`;
    }

    let atingidas = 0;
    let comMeta = 0;
    const linhas = ETAPAS.map((etapa) => {
        const indicadores = dadosDaRede[etapa.sigla];
        if (!indicadores) {
            return `
                <div class="linha-etapa neutro">
                    <div class="linha-etapa-nome"><strong>${etapa.nome}</strong><small>não avaliado</small></div>
                    <div class="linha-etapa-nota">—</div>
                    ${criarSelo(avaliarMeta(null, null))}
                </div>`;
        }
        const ideb = idebNoAno(indicadores, ano);
        const avaliacao = avaliarMeta(ideb, metaNoAno(indicadores, ano).valor);
        if (avaliacao.classe !== "neutro") {
            comMeta++;
            if (avaliacao.classe === "ok") {
                atingidas++;
            }
        }
        const ehMaior = ideb !== null && maiores && ideb === maiores[etapa.sigla];
        return criarLinhaEtapa(etapa, indicadores, ano, ehMaior);
    }).join("");

    let classeCard = "neutro";
    if (comMeta > 0) {
        classeCard = atingidas === comMeta ? "ok" : "erro";
    }
    const resumo = comMeta > 0 ? `${atingidas} de ${comMeta} metas atingidas` : "Sem metas neste ano";

    return `
        <article class="card-comparacao ${classeCard}">
            <header class="card-comparacao-topo">
                <div>
                    <h3>${escaparHTML(titulo)}</h3>
                    <span class="dica">${subtitulo}</span>
                </div>
                ${botaoRemover}
            </header>
            <p class="resumo-metas ${classeCard}">${resumo}</p>
            <div class="linhas-etapas">${linhas}</div>
            ${criarGraficoEtapas(dadosDaRede, ano)}
        </article>
    `;
}

// quantos estados atingiram a meta
function criarCardResumo(etapa, resumo) {
    if (resumo.total === 0) {
        return `
            <article class="card-resumo neutro">
                <h3>${etapa.nome}</h3>
                <p class="grafico-vazio">Sem metas para comparar neste ano/rede.</p>
            </article>`;
    }
    const porcentagem = Math.round((resumo.atingiram / resumo.total) * 100);
    return `
        <article class="card-resumo">
            <h3>${etapa.nome}</h3>
            <p class="resumo-numero"><strong>${resumo.atingiram}</strong> de ${resumo.total} estados atingiram a meta</p>
            <div class="barra barra-dupla">
                <span class="barra-valor ok" style="width:${porcentagem}%"></span>
                <span class="barra-valor erro" style="width:${100 - porcentagem}%"></span>
            </div>
            <ul class="destaques">
                <li><span>Maior IDEB</span><strong>${resumo.melhor.nome}</strong><em>${formatarNota(resumo.melhor.ideb)}</em></li>
                <li><span>Menor IDEB</span><strong>${resumo.pior.nome}</strong><em>${formatarNota(resumo.pior.ideb)}</em></li>
            </ul>
        </article>
    `;
}

// linha da tabela de ranking
function criarLinhaRanking(item) {
    const avaliacao = avaliarMeta(item.ideb, item.meta);
    return `
        <tr class="${avaliacao.classe}">
            <td class="posicao">${item.posicao ?? "—"}</td>
            <td><strong>${item.sigla}</strong> <span class="dica">${item.nome}</span></td>
            <td class="numero">${formatarNota(item.ideb)}</td>
            <td class="col-barra">${criarBarra(item.ideb, item.meta, avaliacao.classe)}</td>
            <td class="numero">${formatarNota(item.meta)}</td>
            <td class="numero diferenca ${avaliacao.classe}">${formatarDiferenca(avaliacao.diferenca)}</td>
            <td>${criarSelo(avaliacao)} <span class="status-curto">${avaliacao.texto}</span></td>
        </tr>
    `;
}
