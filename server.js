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

// IDs dos trailers oficiais no YouTube para abrir no Modal
const trailersYoutube = {
    'Haikyu!!': 'JOGp2c7-cKc',
    'Pokémon': '1roy4o4tqQM',
    'Frieren: Beyond Journey\'s End': 'Iwr1aLEDpe4',
    'Spy x Family': 'ofXigq9aIpo',
    'Spy × Family Code: White': 'm5TxWbtQfbU',
    'Vinland Saga': 'f8JrZ7Q_p-8',
    'My Hero Academia': 'EPVkcwyLQQ8',
    'Dragon Ball': 'y_09375-42g',
    'Dragon Ball Z': 'sxufB6DxXk0',
    'Dr. Stone': 'KnEMDD2-5sU',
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
    'The Avengers (2012 film)': 'eOrNdBpGMv8',
    'Iron Man 2': 'BoohRoVA9WQ',
    'Iron Man 3': 'Ke1Y3P9D0Bc',
    'Guardians of the Galaxy (film)': 'd96cjJhvlMA',
    'Captain America: The First Avenger': 'JerVrbLldXw',
    'Captain America: The Winter Soldier': '7SlILk2WMTI',
    'Black Widow (2021 film)': 'Fp9pNPdNwjI',
    'Despicable Me (film)': 'zzCZ1W_CUoI',
    'Despicable Me 2': 'yM9sKpQouEw',
    'Despicable Me 3': '6DBi41reeF0',
    'Despicable Me 4': 'qQlr9-rF32A',
    'Minions (film)': 'eisKxhjBnZ0',
    'Spider-Man (2002 film)': 't06RUxPbp_c',
    'Spider-Man 2': '1s9Yln0YwCw',
    'Spider-Man 3': 'e5wUilOeOmg',
    'The Amazing Spider-Man (film)': '-tnxzJ0SSOw',
    'The Amazing Spider-Man 2': 'nbp3Ra3Yp74',
    'Spider-Man: Homecoming': 'rk-dF1lIbIg',
    'Spider-Man: No Way Home': 'JfVOs4VSpmA',
    'The Book of Life (2014 film)': '_i69CJc1BgE',
    'Hotel Transylvania (film)': 'q4RK3jY7AVk',
    'Hotel Transylvania 2': 'T3nqmGgnJe8',
    'Hotel Transylvania 3: Summer Vacation': 'Ku52zNnft8k',
    'Hotel Transylvania: Transformania': '7AP86CYeR30',
    'Wreck-It Ralph': '87E6N7ToCxs',
    'The Incredibles': '-UaGUnjUtDU',
    'Incredibles 2': 'i5qOzqD9Rms',
    'Toy Story': 'v-PjgYDrg70',
    'Toy Story 2': 'xNWSGRD5CzU',
    'Toy Story 3': 'JcpWXaA2qeg',
    'Toy Story 5': 'wmiIUN-7qhE',
    'Moana (2016 film)': 'LKFuXETZUsI',
    'Monsters, Inc.': 'CGbgaHoapFM',
    'Cruella (film)': 'gmRKv7n2If8',
    'Sugar Rush': '0a5B9_iK5hE',
    'The Powerpuff Girls': 'lu0W4v1243g',
    'The Chosen': 'K1-FoFj8Jbo',
    'Hawkeye': '5VYb3B1ETlk',
    'Ms. Marvel': 'm9EX0f6V11Y',
    'Moon Knight': 'x7Krla_UxRg',
    'Bake Off Brasil: Mão na Massa': 'r0y7b9h_q2M',
    'Sam & Cat': 'wJ64jF9Z08c',
    'Everybody Hates Chris': '8A3p0xZ7M_M',
    'SpongeBob SquarePants': 'a2cowVH03Xo',
    'Irmão do Jorel': '27fE74i9Q-o',
    'Ben 10': 'E-3165p4a3g'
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