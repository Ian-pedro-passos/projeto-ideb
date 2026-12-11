// pasta com os dados em JSON
const URL_BASE_API = "api";

// guarda o que já foi baixado
let cacheEstados = null;
const cacheMunicipios = {};

// faz o fetch e devolve o JSON
async function buscarJSON(url) {
    const resposta = await fetch(url);
    if (!resposta.ok) {
        throw new Error(`Não foi possível carregar ${url} (erro ${resposta.status}).`);
    }
    return resposta.json();
}

// Brasil, regiões e estados
async function buscarEstados() {
    if (cacheEstados === null) {
        cacheEstados = await buscarJSON(`${URL_BASE_API}/ufs.json`);
    }
    return cacheEstados;
}

// cidades de um estado (ex: PE)
async function buscarMunicipios(uf) {
    if (!cacheMunicipios[uf]) {
        cacheMunicipios[uf] = await buscarJSON(`${URL_BASE_API}/municipios/${uf}.json`);
    }
    return cacheMunicipios[uf];
}
