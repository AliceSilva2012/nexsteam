process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; //ignora erro de certificado SSL local no mac

const express = require('express'); //importa o express
const fs = require('fs'); //módulo nativo do Node para ler e gravar arquivos: o fs (File System)
const path = require('path'); //ajuda a montar caminhos de arquivos sem erro: o path (Path System), que serve pra montar caminhos de arquivos e rodar lisinho, independente do sistema operacional
const app = express(); //cria o servidor

const pastaPublic = path.join(__dirname, 'public');
app.use(express.static(pastaPublic)); //entrega automaticamente os arquivos da pasta public
app.use(express.json({ limit: '5mb' })); //permite que o servidor receba dados em JSON do front-end (com limite maior para foto de perfil)

app.get('/', (req, res) => {
    res.sendFile(path.join(pastaPublic, 'index.html'));
});

const ARQUIVO_FAVORITOS = process.env.VERCEL
    ? path.join('/tmp', 'favoritos.json')
    : path.join(__dirname, 'favoritos.json');

const ARQUIVO_PERFIL = process.env.VERCEL
    ? path.join('/tmp', 'perfil.json')
    : path.join(__dirname, 'perfil.json');

const PERFIL_PADRAO = {
    nick: 'Visitante',
    avatarTipo: 'inicial',
    avatarValor: '?'
};

// Funções auxiliares do "banco de dados" em JSON (não é nada relacionado a SQL, é um arquivo JSON local)
function lerFavoritos() {
    try {
        if (!fs.existsSync(ARQUIVO_FAVORITOS)) {
            fs.writeFileSync(ARQUIVO_FAVORITOS, '[]', 'utf-8');
        }
        const conteudo = fs.readFileSync(ARQUIVO_FAVORITOS, 'utf-8');
        return JSON.parse(conteudo);
    } catch {
        return [];
    }
}

function salvarFavoritos(lista) {
    try {
        fs.writeFileSync(ARQUIVO_FAVORITOS, JSON.stringify(lista, null, 2), 'utf-8');
    } catch (erro) {
        console.warn('Aviso ao salvar favoritos:', erro.message);
    }
}

function lerPerfil() {
    try {
        if (!fs.existsSync(ARQUIVO_PERFIL)) {
            fs.writeFileSync(ARQUIVO_PERFIL, JSON.stringify(PERFIL_PADRAO, null, 2), 'utf-8');
        }
        const conteudo = fs.readFileSync(ARQUIVO_PERFIL, 'utf-8');
        return JSON.parse(conteudo);
    } catch {
        return PERFIL_PADRAO;
    }
}

function salvarPerfil(perfil) {
    try {
        fs.writeFileSync(ARQUIVO_PERFIL, JSON.stringify(perfil, null, 2), 'utf-8');
    } catch (erro) {
        console.warn('Aviso ao salvar perfil:', erro.message);
    }
}

let cacheCatalogo = null;

const listaDeFilmes = new Set([
    'Sing (2016 American film)',
    'The Fantastic Four: First Steps',
    'Spider-Man: Brand New Day',
    'The Secret Life of Pets',
    'Bee Movie',
    'Rio (2011 film)',
    'Thunderbolts*',
    'Rio 2',
    'Spider-Man: Across the Spider-Verse',
    'The Nut Job',
    'The Nut Job 2: Nutty by Nature',
    'Home Alone',
    'Avengers: Infinity War',
    'Iron Man 3',
    'Guardians of the Galaxy (film)',
    'Captain America: The First Avenger',
    'Captain America: The Winter Soldier',
    'Black Widow (2021 film)',
    'Despicable Me (film)',
    'Despicable Me 2',
    'Despicable Me 3',
    'Despicable Me 4',
    'Minions (film)',
    'Spider-Man (2002 film)',
    'Spider-Man 2',
    'Spider-Man 3',
    'The Amazing Spider-Man (film)',
    'The Amazing Spider-Man 2',
    'Spider-Man: Homecoming',
    'Spider-Man: No Way Home',
    'The Book of Life (2014 film)',
    'Hotel Transylvania (film)',
    'Hotel Transylvania 2',
    'Hotel Transylvania 3: Summer Vacation',
    'Hotel Transylvania: Transformania',
    'Spy × Family Code: White',
    'Wreck-It Ralph',
    'The Incredibles',
    'Incredibles 2',
    'Toy Story',
    'Toy Story 2',
    'Toy Story 3',
    'Toy Story 5',
    'Moana (2016 film)',
    'Monsters, Inc.',
    'Cruella (film)',
    'Iron Man 2',
    'The Avengers (2012 film)'
]);

const titulosExibicao = {
    'Sing (2016 American film)': 'Sing - Quem Canta Seus Males Espanta',
    'The Fantastic Four: First Steps': 'Quarteto Fantástico: Primeiros Passos',
    'Spider-Man: Brand New Day': 'Homem-Aranha: Um Novo Dia',
    'The Secret Life of Pets': 'Pets: A Vida Secreta dos Bichos',
    'Rio (2011 film)': 'Rio',
    'Spider-Man: Across the Spider-Verse': 'Homem-Aranha: Através do Aranhaverso',
    'The Nut Job': 'O Que Será de Nozes',
    'The Nut Job 2: Nutty by Nature': 'O Que Será de Nozes 2',
    'Home Alone': 'Esqueceram de Mim',
    'Avengers: Infinity War': 'Vingadores: Guerra Infinita',
    'Iron Man 3': 'Homem de Ferro 3',
    'Guardians of the Galaxy (film)': 'Guardiões da Galáxia',
    'Captain America: The First Avenger': 'Capitão América: O Primeiro Vingador',
    'Captain America: The Winter Soldier': 'Capitão América 2: O Soldado Invernal',
    'Black Widow (2021 film)': 'Viúva Negra',
    'Despicable Me (film)': 'Meu Malvado Favorito',
    'Despicable Me 2': 'Meu Malvado Favorito 2',
    'Despicable Me 3': 'Meu Malvado Favorito 3',
    'Despicable Me 4': 'Meu Malvado Favorito 4',
    'Minions (film)': 'Minions',
    'Spider-Man (2002 film)': 'Homem-Aranha',
    'Spider-Man 2': 'Homem-Aranha 2',
    'Spider-Man 3': 'Homem-Aranha 3',
    'The Amazing Spider-Man (film)': 'O Espetacular Homem-Aranha',
    'The Amazing Spider-Man 2': 'O Espetacular Homem-Aranha 2',
    'Spider-Man: Homecoming': 'Homem-Aranha: De Volta ao Lar',
    'Spider-Man: No Way Home': 'Homem-Aranha: Sem Volta Para Casa',
    'The Book of Life (2014 film)': 'Festa no Céu',
    'Hotel Transylvania (film)': 'Hotel Transilvânia',
    'Hotel Transylvania 2': 'Hotel Transilvânia 2',
    'Hotel Transylvania 3: Summer Vacation': 'Hotel Transilvânia 3: Férias Monstruosas',
    'Hotel Transylvania: Transformania': 'Hotel Transilvânia: Transformonstrão',
    'Sugar Rush': 'Esquadrão de Confeiteiros',
    'The Powerpuff Girls': 'As Meninas Superpoderosas',
    'Dragon Ball': 'Dragon Ball (Clássico)',
    'Dragon Ball Z': 'Dragon Ball Z',
    'Dr. Stone': 'Dr. STONE',
    'Spy × Family Code: White': 'Spy x Family Código: Branco',
    'Wreck-It Ralph': 'Detona Ralph',
    'The Incredibles': 'Os Incríveis',
    'Incredibles 2': 'Os Incríveis 2',
    'Toy Story 5': 'Toy Story 5',
    'Moana (2016 film)': 'Moana: Um Mar de Aventuras',
    'Monsters, Inc.': 'Monstros S.A.',
    'Cruella (film)': 'Cruella',
    'Iron Man 2': 'Homem de Ferro 2',
    'The Avengers (2012 film)': 'Os Vingadores',
    'Moon Knight': 'Cavaleiro da Lua',
    'Bake Off Brasil: Mão na Massa': 'Bake Off Brasil: Mão na Massa',
    'Sam & Cat': 'Sam & Cat',
    'Everybody Hates Chris': 'Todo Mundo Odeia o Chris'
};

// Cola aqui o link inteiro do YouTube (ou só o ID de 11 letras) de cada título; o que ficar vazio '' mostra o botão de buscar no YouTube dentro do modal
const trailersYoutube = {
    // --- FILMES ---
    'Sing (2016 American film)': 'IMvAtnq4q28',
    'The Fantastic Four: First Steps': 'CcSIvhDlYWw',
    'Spider-Man: Brand New Day': 'PlulyWs1kS4',
    'Spider-Man: Homecoming': 'ntE5Jmsol70',
    'Spider-Man: No Way Home': 'CyiiEJRZjSU',
    'Spider-Man (2002 film)': 't06RUxPbp_c',
    'Spider-Man 2': 'swi0wu35tB4',
    'Spider-Man 3': 'qSYy37c0q1Q',
    'The Amazing Spider-Man (film)': '6nzNdpJ3qMo',
    'The Amazing Spider-Man 2': 'PfUDLzyC1cM',
    'Spider-Man: Across the Spider-Verse': 'ME0QiRVsmVI',
    'Hotel Transylvania (film)': 'WtyiO4ZpbmM',
    'Hotel Transylvania 2': 'KCQF_AmayN0',
    'Hotel Transylvania 3: Summer Vacation': 'ADjK_GiY9EE',
    'Hotel Transylvania: Transformania': '',
    'The Book of Life (2014 film)': 'LUpkLYtz1OY',
    'The Secret Life of Pets': '9Ia6FKg_IUU',
    'Bee Movie': '_4CuTh-5So8',
    'Thunderbolts*': 'MaLy0D2FTDc',
    'Rio (2011 film)': 'd37-kpW5Koo',
    'Rio 2': '_QNrbbGpLrc',
    'The Nut Job': 'UhrvFjjCDyo',
    'The Nut Job 2: Nutty by Nature': 'N9RBk4kUD0c',
    'Home Alone': '1iZBw5Qybuo',
    'The Avengers (2012 film)': 'KeNEGtsCWEk',
    'Avengers: Infinity War': '4jGRyEa2jhE',
    'Iron Man 2': 'msxQMX9Nczk',
    'Iron Man 3': 'igfXmU1r_mc',
    'Guardians of the Galaxy (film)': '8VN_l57QWyQ',
    'Captain America: The First Avenger': '-006iHDHK34',
    'Captain America: The Winter Soldier': 't8uUxzKDy-8',
    'Black Widow (2021 film)': 'uNAxHLp7wv8',
    'Despicable Me (film)': 'JaL4yPd9GtI',
    'Despicable Me 2': 'rLFo-29judY',
    'Despicable Me 3': '9XEHAP9UGfY',
    'Despicable Me 4': 'seSIJf5mhPE',
    'Minions (film)': 'ly-GueGW3_s',
    'Wreck-It Ralph': 'MsoG4LnjhL0',
    'The Incredibles': 'ZQWrb5kMqIc',
    'Incredibles 2': '88iRZGS_uq0',
    'Toy Story': 'guuITAMh2eo',
    'Toy Story 2': 'yQyrGdtgBVA',
    'Toy Story 3': 'LC-ZG_Ovrlo',
    'Toy Story 5': '-YbiBclEEgo',
    'Moana (2016 film)': 'XL4Tf1Eohv8',
    'Monsters, Inc.': 'iRh2kF-1X2E',
    'Cruella (film)': 'p78Y5-zS3kY',

    'The Chosen': '2Y9Wc_waDNs',
    'Hawkeye': 'C-Wi9qu--0k',
    'Ms. Marvel': '9fhKtle7Ivg',
    'Sugar Rush': 'm18b2l5F4JI',
    'Moon Knight': 'DFa0evfX96s',
    'Bake Off Brasil: Mão na Massa': 'e1jOJ6HMnkk',
    'Sam & Cat': 'GZV0UPijpWs',
    'Everybody Hates Chris': 'mZEKZgb1b_U',

    'Dragon Ball': 'yXBw6YJB3uE&list=RDyXBw6YJB3uE&start_radio=1',
    'Dragon Ball Z': 'VuY0ABWfjSE&list=RDVuY0ABWfjSE&start_radio=1',
    'Dr. Stone': 'vHtZhVtEu04',
    'Vinland Saga': 'H3fS-bZ4e2E',
    'Spy x Family': '0CJr6AfE2rY',
    'Spy × Family Code: White': 'w-cBwyKiwoo',
    'Haikyu!!': 'FCGlYoG2Ew0',
    'Pokémon': 'nS0ico6na_U',
    'Frieren: Beyond Journey\'s End': 'eXjbk-4ljgc',
    'My Hero Academia': 'kUtQw_r7oFY',

    'The Powerpuff Girls': 'YvINnKvYWGg',
    'SpongeBob SquarePants': 'aHvFnTg1ecs',
    'Zig & Sharko': 'cm2QhdD1IB4',
    'Teen Titans Go!': 'ekEj2CaRqdA',
    'Irmão do Jorel': 'pHAOjvEpxrs',
    'Ben 10': 'sO2UJ7elDy0',
    'Totally Spies!': 'zn7ZkDbVJhk',
    'DC Super Hero Girls': 'VhMwb170IPA'
};

const minhasSecoes = {
    'Filmes': [
        'Sing (2016 American film)',
        'The Fantastic Four: First Steps',
        'Spider-Man: Brand New Day',
        'Spider-Man: Homecoming',
        'Spider-Man: No Way Home',
        'Spider-Man (2002 film)',
        'Spider-Man 2',
        'Spider-Man 3',
        'The Amazing Spider-Man (film)',
        'The Amazing Spider-Man 2',
        'Spider-Man: Across the Spider-Verse',
        'Hotel Transylvania (film)',
        'Hotel Transylvania 2',
        'Hotel Transylvania 3: Summer Vacation',
        'Hotel Transylvania: Transformania',
        'The Book of Life (2014 film)',
        'The Secret Life of Pets',
        'Bee Movie',
        'Thunderbolts*',
        'Rio (2011 film)',
        'Rio 2',
        'The Nut Job',
        'The Nut Job 2: Nutty by Nature',
        'Home Alone',
        'The Avengers (2012 film)',
        'Avengers: Infinity War',
        'Iron Man 2',
        'Iron Man 3',
        'Guardians of the Galaxy (film)',
        'Captain America: The First Avenger',
        'Captain America: The Winter Soldier',
        'Black Widow (2021 film)',
        'Despicable Me (film)',
        'Despicable Me 2',
        'Despicable Me 3',
        'Despicable Me 4',
        'Minions (film)',
        'Wreck-It Ralph',
        'The Incredibles',
        'Incredibles 2',
        'Toy Story',
        'Toy Story 2',
        'Toy Story 3',
        'Toy Story 5',
        'Moana (2016 film)',
        'Monsters, Inc.',
        'Cruella (film)'
    ],
    'Séries': [
        'The Chosen',
        'Hawkeye',
        'Ms. Marvel',
        'Sugar Rush',
        'Moon Knight',
        'Bake Off Brasil: Mão na Massa',
        'Sam & Cat',
        'Everybody Hates Chris'
    ],
    'Animes': [
        'Dragon Ball',
        'Dragon Ball Z',
        'Dr. Stone',
        'Vinland Saga',
        'Spy x Family',
        'Spy × Family Code: White',
        'Haikyu!!',
        'Pokémon',
        'Frieren: Beyond Journey\'s End',
        'My Hero Academia'
    ],
    'Ação & Heróis': [
        'Spider-Man: Homecoming',
        'Spider-Man: No Way Home',
        'Spider-Man (2002 film)',
        'Spider-Man 2',
        'Spider-Man 3',
        'The Amazing Spider-Man (film)',
        'The Amazing Spider-Man 2',
        'Spider-Man: Across the Spider-Verse',
        'Hawkeye',
        'Black Widow (2021 film)',
        'Captain America: The Winter Soldier',
        'Captain America: The First Avenger',
        'Iron Man 2',
        'Iron Man 3',
        'The Avengers (2012 film)',
        'Avengers: Infinity War',
        'Guardians of the Galaxy (film)',
        'The Incredibles',
        'Incredibles 2',
        'Moon Knight'
    ],
    'Desenhos & Animações': [
        'The Powerpuff Girls',
        'SpongeBob SquarePants',
        'Zig & Sharko',
        'Teen Titans Go!',
        'Irmão do Jorel',
        'Ben 10',
        'Totally Spies!',
        'DC Super Hero Girls'
    ]
};

// Remove tags <p> e <b> que vêm no texto da sinopse do TVMaze
function limparTagsHtml(texto) {
    if (!texto) return 'Sinopse indisponível no momento.';
    return texto.replace(/<[^>]*>?/gm, '');
}

// Extrai os 11 caracteres do ID caso você cole o link inteiro do YouTube na lista manual
function extrairIdYoutube(linkOuId) {
    if (!linkOuId) return '';
    const match = linkOuId.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : linkOuId.trim();
}

// Busca a seção "Plot" (história do filme) na Wikipedia pra não mostrar só quem dirigiu e o elenco
async function buscarEnredoWiki(titulo) {
    try {
        const slug = encodeURIComponent(titulo.replace(/ /g, '_'));
        const headers = { 'User-Agent': 'NexSteamApp/1.0 (estudo)' };

        // Primeiro lista as seções do artigo pra descobrir o número da seção "Plot" ou "Premise"
        const resSecoes = await fetch(`https://en.wikipedia.org/w/api.php?action=parse&page=${slug}&prop=sections&format=json`, { headers });
        if (!resSecoes.ok) return '';
        const dadosSecoes = await resSecoes.json();

        const secoes = dadosSecoes.parse?.sections || [];
        const secaoPlot = secoes.find(s => ['plot', 'premise', 'synopsis', 'story'].includes(s.line.toLowerCase()));
        if (!secaoPlot) return ''; //se o filme ainda não lançou (tipo Toy Story 5) e não tem "Plot", devolve vazio pra usar o resumo normal

        // Puxa o texto limpo só daquela seção do enredo
        const resTexto = await fetch(`https://en.wikipedia.org/w/api.php?action=parse&page=${slug}&section=${secaoPlot.index}&prop=text&disableeditsection=1&format=json`, { headers });
        if (!resTexto.ok) return '';
        const dadosTexto = await resTexto.json();

        const html = dadosTexto.parse?.text?.['*'] || '';
        const paragrafos = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)]
            .map(m => m[1].replace(/<[^>]*>?/gm, '').replace(/\[\d+\]/g, '').trim())
            .filter(Boolean); //limpa tags HTML e aquelas referências tipo [1] [2] da Wikipedia

        if (paragrafos.length === 0) return '';
        return paragrafos.slice(0, 2).join(' '); //pega os 2 primeiros parágrafos da história pra sinopse ficar completa e direta
    } catch {
        return '';
    }
}

async function buscarTitulo(titulo) {
    const tituloPtBr = titulosExibicao[titulo] || titulo; //pega o nome traduzido em português primeiro (pra usar na capa)
    const trailerIdFinal = extrairIdYoutube(trailersYoutube[titulo]); //pega o link ou ID manual da lista trailersYoutube

    try {
        if (listaDeFilmes.has(titulo)) {
            const urlWiki = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titulo.replace(/ /g, '_'))}`; //API 1 do Wikepedia, que serve pra pegar o resumo de um filme ou série, incluindo a imagem de capa
            const resposta = await fetch(urlWiki, {
                headers: { 'User-Agent': 'NexSteamApp/1.0 (estudo)' }
            });
            if (!resposta.ok) return null;
            const dados = await resposta.json();
            if (!dados.thumbnail || !dados.thumbnail.source) return null;

            return {
                id: dados.pageid,
                titulo: tituloPtBr,
                imagem: dados.thumbnail.source,
                sinopse: dados.extract || 'Sinopse indisponível no momento.',
                trailerId: trailerIdFinal
            };
        } else {
            const resposta = await fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(titulo)}`); // API 2 do TVMaze, que serve pra pegar o resumo de uma série, incluindo a imagem de capa
            if (!resposta.ok) return null;
            const serie = await resposta.json();
            return {
                id: serie.id,
                titulo: tituloPtBr,
                imagem: serie.image ? serie.image.medium : '',
                sinopse: limparTagsHtml(serie.summary),
                trailerId: trailerIdFinal
            };
        }
    } catch {
        return null;
    }
}

// Rota do catálogo principal
app.get('/api/filmes', async (req, res) => {
    try {
        if (cacheCatalogo) {
            return res.json(cacheCatalogo);
        }

        const todosTitulosUnicos = [...new Set(Object.values(minhasSecoes).flat())];
        const resultadosUnicos = await Promise.all(todosTitulosUnicos.map(buscarTitulo));
        const mapaItens = new Map();

        todosTitulosUnicos.forEach((titulo, index) => {
            if (resultadosUnicos[index]) {
                mapaItens.set(titulo, resultadosUnicos[index]);
            }
        });

        const catalogoPorSecao = Object.entries(minhasSecoes).map(([nomeSecao, titulos]) => ({
            secao: nomeSecao,
            itens: titulos.map(t => mapaItens.get(t)).filter(Boolean)
        }));

        cacheCatalogo = catalogoPorSecao;
        res.json(catalogoPorSecao);
    } catch (erro) {
        console.error('Erro na API:', erro);
        res.status(500).json({ erro: 'Não foi possível carregar o catálogo' });
    }
});

// Rotas do "banco de dados" Minha Lista
app.get('/api/favoritos', (req, res) => {
    res.json(lerFavoritos());
});

app.post('/api/favoritos', (req, res) => {
    const novoItem = req.body;
    const favoritos = lerFavoritos();

    const jaExiste = favoritos.some(item => item.id === novoItem.id);
    if (!jaExiste) {
        favoritos.push(novoItem);
        salvarFavoritos(favoritos);
    }

    res.json(favoritos);
});

app.delete('/api/favoritos/:id', (req, res) => {
    const idParaRemover = Number(req.params.id);
    const favoritos = lerFavoritos().filter(item => item.id !== idParaRemover);
    salvarFavoritos(favoritos);
    res.json(favoritos);
});

// Rotas do Perfil do Usuário (Visitante ou Personalizado)
app.get('/api/perfil', (req, res) => {
    res.json(lerPerfil());
});

app.post('/api/perfil', (req, res) => {
    const { nick, avatarTipo, avatarValor } = req.body;
    const nickLimpo = (nick || '').trim().slice(0, 20) || 'Visitante';

    const novoPerfil = {
        nick: nickLimpo,
        avatarTipo: avatarTipo || 'inicial',
        avatarValor: avatarValor || (nickLimpo === 'Visitante' ? '?' : nickLimpo.charAt(0).toUpperCase())
    };

    salvarPerfil(novoPerfil);
    res.json(novoPerfil);
});

app.post('/api/traduzir', async (req, res) => { //tradutor de inglês pra português, usando a API MyMemory (pra traduzir as sinopses que a API do TVMaze retorna em inglês)
    try {
        const { texto } = req.body;
        if (!texto) return res.status(400).json({ erro: 'Texto vazio' });

        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto.slice(0, 500))}&langpair=en|pt-BR`;
        const resposta = await fetch(url);
        const dados = await resposta.json();

        const textoTraduzido = dados.responseData?.translatedText || texto;
        res.json({ traducao: textoTraduzido });
    } catch (erro) {
        console.error('Erro ao traduzir:', erro);
        res.status(500).json({ erro: 'Falha na tradução' });
    }
});

if (!process.env.VERCEL) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`BOOOOOOOOOORAA, TÁ RODANDO! Servidor online em http://localhost:${PORT}`);
    });
}

module.exports = app;