# Indicador de Qualidade da Educação (IDEB)

Site para comparar o **IDEB** (Índice de Desenvolvimento da Educação Básica) do Brasil, dos estados e
das cidades, mostrando com ícones **verde** e **vermelho** se a meta do MEC foi atingida.

**Acesse:** https://ian-pedro-passos.github.io/projeto-ideb/

Projeto Integrador, Tema 5: Indicador de Qualidade da Educação (INEP).

## O problema

O IDEB é a nota de 0 a 10 que mede a qualidade do ensino no Brasil (IDEB = nota do SAEB × taxa de
aprovação). O INEP publica os resultados em planilhas enormes, difíceis de ler para um cidadão comum.
Comparar a sua cidade com outra, ou saber se ela bateu a meta, não é simples.

## Funcionalidades

- **Panorama Brasil:** um card para cada etapa (Anos Iniciais, Anos Finais e Ensino Médio) com a nota,
  a meta, as notas do SAEB, a taxa de aprovação e um gráfico da evolução de 2005 a 2023. Mostra também
  quantos dos 27 estados atingiram a meta.
- **Comparar estados:** escolha até 4 estados e compare lado a lado. Inclui um ranking dos 27 estados
  com busca em tempo real.
- **Comparar cidades:** busca entre as 5.570 cidades do Brasil, com sugestões enquanto você digita.
  Compare até 4 cidades, mesmo de estados diferentes.
- **Filtros** de ano (2005 a 2023) e de rede de ensino (pública, estadual, municipal, privada).
- **Ícones verde/vermelho:** verde quando o IDEB é maior ou igual à meta, vermelho quando fica abaixo.
- Layout responsivo, funciona no celular.

## Tecnologias

- HTML5
- CSS3 (Flexbox, Grid, variáveis CSS)
- JavaScript no navegador (`fetch`, `async/await`, manipulação do DOM)

Nenhuma biblioteca ou framework: os gráficos são desenhados em SVG pelo próprio JavaScript.

## Dados

Os dados são **oficiais**, das planilhas de resultados do IDEB 2023 publicadas no
[portal de dados abertos do INEP](https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos).

Como o INEP disponibiliza os dados apenas em planilhas (sem uma API em JSON), elas foram convertidas
em arquivos JSON na pasta `api/`, que o site consome com `fetch`:

- `api/ufs.json`: Brasil, 5 regiões e 27 estados
- `api/municipios/XX.json`: as cidades de cada estado (um arquivo por UF)

As metas do MEC vão de 2007 a 2021 (1º ciclo). Para 2023, o site compara com a última meta oficial (2021).

## Estrutura

```
index.html          estrutura da página
css/estilo.css      visual
js/util.js          formatação e regra da meta
js/api.js           busca dos dados (fetch)
js/componentes.js   cards, barras e gráficos
js/app.js           estado da tela e eventos
api/                dados do IDEB em JSON
```

## Como rodar localmente

Abra a pasta no VS Code, clique com o botão direito no `index.html` e escolha **Open with Live Server**.
Abrir o arquivo com duplo clique não funciona, porque o navegador bloqueia o `fetch` de arquivos locais.

## Autor

Ian Pedro Passos de Santana · RA 22604905 · Turma UN
