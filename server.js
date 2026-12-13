process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; //ignora erro de certificado SSL local no mac

const express = require('express'); //importa o express
const fs = require('fs'); //módulo nativo do Node para ler e gravar arquivos: o fs (File System)
const path = require('path'); //ajuda a montar caminhos de arquivos sem erro: o path (Path System), que serve pra montar caminhos de arquivos e rodar lisinho, independente do sistema operacional
const app = express(); //cria o servidor

const pastaPublic = path.join(__dirname, 'public');
app.use(express.static(pastaPublic)); //entrega automaticamente os arquivos da pasta public
app.use(express.json()); //permite que o servidor receba dados em JSON do front-end

app.get('/', (req, res) => {
    res.sendFile(path.join(pastaPublic, 'index.html'));
});

const ARQUIVO_FAVORITOS = process.env.VERCEL
    ? path.join('/tmp', 'favoritos.json')
    : path.join(__dirname, 'favoritos.json');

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
    'The Nut Job 2: Nutty by Nature',
    'Home Alone',
    'Avengers: Infinity War',
    'Iron Man 3',
    'Guardians of the Galaxy (film)',
    'Captain America: The First Avenger',
    'Captain America: The Winter Soldier',
    'Black Widow (2021 film)',
    'Despicable Me 2',
    'Despicable Me 4',
    'Minions (film)'
]);

const titulosExibicao = {
    'Sing (2016 American film)': 'Sing - Quem Canta Seus Males Espanta',
    'The Fantastic Four: First Steps': 'Quarteto Fantástico: Primeiros Passos',
    'Spider-Man: Brand New Day': 'Homem-Aranha: Um Novo Dia',
    'The Secret Life of Pets': 'Pets: A Vida Secreta dos Bichos',
    'Rio (2011 film)': 'Rio',
    'Spider-Man: Across the Spider-Verse': 'Homem-Aranha: Através do Aranhaverso',
    'The Nut Job 2: Nutty by Nature': 'O Que Será de Nozes 2',
    'Home Alone': 'Esqueceram de Mim',
    'Avengers: Infinity War': 'Vingadores: Guerra Infinita',
    'Iron Man 3': 'Homem de Ferro 3',
    'Guardians of the Galaxy (film)': 'Guardiões da Galáxia',
    'Captain America: The First Avenger': 'Capitão América: O Primeiro Vingador',
    'Captain America: The Winter Soldier': 'Capitão América 2: O Soldado Invernal',
    'Black Widow (2021 film)': 'Viúva Negra',
    'Despicable Me 2': 'Meu Malvado Favorito 2',
    'Despicable Me 4': 'Meu Malvado Favorito 4',
    'Minions (film)': 'Minions'
};

// IDs dos trailers oficiais no YouTube para abrir no Modal
const trailersYoutube = {
    'Haikyu!!': 'JOGp2c7-cKc',
    'Pokémon': '1roy4o4tqQM',
    'Frieren: Beyond Journey\'s End': 'Iwr1aLEDpe4',
    'Spy x Family': 'ofXigq9aIpo',
    'My Hero Academia': 'EPVkcwyLQQ8',
    'Sing (2016 American film)': '9qPgK_u4vX8',
    'The Fantastic Four: First Steps': 'pAsmrKyMqaA',
    'The Secret Life of Pets': 'i-80SGWfEjM',
    'Bee Movie': 'VONRQMx78YI',
    'Thunderbolts*': 'v-94Snw-H4o',
    'Rio (2011 film)': 'P1GRO31ve5Q',
    'Rio 2': 'leJuOOezprM',
    'Spider-Man: Across the Spider-Verse': 'shW9i6k8cB0',
    'Home Alone': 'jEDaVHmw7r4',
    'Avengers: Infinity War': '6ZfuNTqbHE8',
    'Iron Man 3': 'Ke1Y3P9D0Bc',
    'Guardians of the Galaxy (film)': 'd96cjJhvlMA',
    'Captain America: The First Avenger': 'JerVrbLldXw',
    'Captain America: The Winter Soldier': '7SlILk2WMTI',
    'Black Widow (2021 film)': 'Fp9pNPdNwjI',
    'Despicable Me 2': 'yM9sKpQouEw',
    'Despicable Me 4': 'qQlr9-rF32A',
    'Minions (film)': 'eisKxhjBnZ0',
    'The Chosen': 'K1-FoFj8Jbo',
    'Hawkeye': '5VYb3B1ETlk',
    'Ms. Marvel': 'm9EX0f6V11Y',
    'SpongeBob SquarePants': 'a2cowVH03Xo',
    'Irmão do Jorel': '27fE74i9Q-o',
    'Ben 10': 'E-3165p4a3g'
};

const minhasSecoes = {
    'Filmes': [
        'Sing (2016 American film)',
        'The Fantastic Four: First Steps',
        'Spider-Man: Brand New Day',
        'The Secret Life of Pets',
        'Bee Movie',
        'Thunderbolts*',
        'Rio (2011 film)',
        'Rio 2',
        'Spider-Man: Across the Spider-Verse',
        'The Nut Job 2: Nutty by Nature',
        'Home Alone',
        'Avengers: Infinity War',
        'Iron Man 3',
        'Guardians of the Galaxy (film)',
        'Captain America: The First Avenger',
        'Captain America: The Winter Soldier',
        'Black Widow (2021 film)',
        'Despicable Me 2',
        'Despicable Me 4',
        'Minions (film)'
    ],
    'Séries': ['The Chosen', 'Hawkeye', 'Ms. Marvel'],
    'Animes': ['Haikyu!!', 'Pokémon', 'Frieren: Beyond Journey\'s End', 'Spy x Family', 'My Hero Academia'],
    'Ação & Heróis': [
        'Hawkeye',
        'Black Widow (2021 film)',
        'Captain America: The Winter Soldier',
        'Captain America: The First Avenger',
        'Iron Man 3',
        'Avengers: Infinity War',
        'Guardians of the Galaxy (film)',
        'Spider-Man: Across the Spider-Verse'
    ],
    'Desenhos & Animações': [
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

async function buscarTitulo(titulo) {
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
                titulo: titulosExibicao[titulo] || titulo,
                imagem: dados.thumbnail.source,
                sinopse: dados.extract || 'Sinopse indisponível no momento.',
                trailerId: trailersYoutube[titulo] || ''
            };
        } else {
            const resposta = await fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(titulo)}`); // API 2 do TVMaze, que serve pra pegar o resumo de uma série, incluindo a imagem de capa
            if (!resposta.ok) return null;
            const serie = await resposta.json();
            return {
                id: serie.id,
                titulo: titulosExibicao[titulo] || serie.name,
                imagem: serie.image ? serie.image.medium : '',
                sinopse: limparTagsHtml(serie.summary),
                trailerId: trailersYoutube[titulo] || ''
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