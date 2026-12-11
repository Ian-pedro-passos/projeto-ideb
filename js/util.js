// anos que têm IDEB (a prova é de 2 em 2 anos)
const ANOS_IDEB = [2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019, 2021, 2023];

// anos que têm meta do MEC
const ANOS_META = [2007, 2009, 2011, 2013, 2015, 2017, 2019, 2021];

// etapas de ensino
const ETAPAS = [
    { sigla: "AI", nome: "Anos Iniciais", detalhe: "1º ao 5º ano · Fundamental I" },
    { sigla: "AF", nome: "Anos Finais", detalhe: "6º ao 9º ano · Fundamental II" },
    { sigla: "EM", nome: "Ensino Médio", detalhe: "1ª à 3ª série" },
];

// ícones dos selos
const ICONES = {
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z"/></svg>',
    erro: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4Z"/></svg>',
    neutro: "–",
    fechar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4Z"/></svg>',
};

// formata a nota no padrão brasileiro (5.8 -> 5,8)
function formatarNota(valor) {
    if (valor === null || valor === undefined) {
        return "—";
    }
    return valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// diferença com sinal (+0,4 / -0,5)
function formatarDiferenca(valor) {
    if (valor === null || valor === undefined) {
        return "—";
    }
    const sinal = valor > 0 ? "+" : "";
    return sinal + formatarNota(valor);
}

// 0.972 -> 97,2%
function formatarPercentual(valor) {
    if (valor === null || valor === undefined) {
        return "—";
    }
    return (valor * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
}

// pega o IDEB de um ano
function idebNoAno(indicadores, ano) {
    if (!indicadores) {
        return null;
    }
    const posicao = ANOS_IDEB.indexOf(ano);
    return indicadores.ideb[posicao] ?? null;
}

// pega a meta do ano (para 2023 usa a de 2021, que foi a última)
function metaNoAno(indicadores, ano) {
    if (!indicadores || ano < ANOS_META[0]) {
        return { valor: null, anoMeta: null };
    }
    const anoMeta = Math.min(ano, ANOS_META[ANOS_META.length - 1]);
    const posicao = ANOS_META.indexOf(anoMeta);
    return { valor: indicadores.metas[posicao] ?? null, anoMeta };
}

// verifica se atingiu a meta: ok = verde, erro = vermelho
function avaliarMeta(ideb, meta) {
    if (ideb === null || meta === null) {
        return { classe: "neutro", icone: ICONES.neutro, texto: "Sem meta para comparar", diferenca: null };
    }
    const diferenca = Math.round((ideb - meta) * 10) / 10;
    if (ideb >= meta) {
        return { classe: "ok", icone: ICONES.ok, texto: "Atingiu a meta", diferenca };
    }
    return { classe: "erro", icone: ICONES.erro, texto: "Abaixo da meta", diferenca };
}

// tira acento e deixa minúsculo, para a busca
function normalizarTexto(texto) {
    return texto
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .trim();
}

// evita que texto dos dados vire HTML
function escaparHTML(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
