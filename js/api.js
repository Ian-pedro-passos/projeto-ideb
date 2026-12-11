const URL_BASE_API = "api";

let cacheEstados = null;
const cacheMunicipios = {};

async function buscarJSON(url) {
    const resposta = await fetch(url);
    if (!resposta.ok) {
        throw new Error(`Não foi possível carregar ${url} (erro ${resposta.status}).`);
    }
    return resposta.json();
}

async function buscarEstados() {
    if (cacheEstados === null) {
        cacheEstados = await buscarJSON(`${URL_BASE_API}/ufs.json`);
    }
    return cacheEstados;
}

async function buscarMunicipios(uf) {
    if (!cacheMunicipios[uf]) {
        cacheMunicipios[uf] = await buscarJSON(`${URL_BASE_API}/municipios/${uf}.json`);
    }
    return cacheMunicipios[uf];
}
