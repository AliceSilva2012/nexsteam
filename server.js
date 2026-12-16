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

// Lista opcional: se quiser forçar algum link ou ID manual do YouTube, coloca aqui (o que não estiver aqui, o sistema busca dublado automático)
const trailersYoutube = {};

// Dicas opcionais pra ajudar a busca automática quando o nome é muito genérico (sem precisar caçar link)
const dicasBuscaTrailer = {
    'Ben 10': 'Ben 10 desenho clássico abertura português',
    'The Chosen': 'The Chosen série trailer oficial dublado',
    'Pokémon': 'Pokémon anime abertura português'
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

// Função inteligente que analisa os 10 primeiros resultados do YouTube, bloqueia fan-made e escolhe o trailer oficial dublado
async function buscarTrailerPtBr(tituloOriginal, nomeTitulo, ehFilme) {
    try {
        const consulta = dicasBuscaTrailer[tituloOriginal] || (
            ehFilme
                ? `${nomeTitulo} trailer oficial dublado`
                : `${nomeTitulo} trailer OR abertura oficial dublado`
        ); //adapta a pesquisa se for filme ou série/desenho (ou usa uma dica específica se tiver)

        const urlBusca = `https://www.youtube.com/results?search_query=${encodeURIComponent(consulta)}`;
        const resposta = await fetch(urlBusca, {
            headers: { 'User-Agent': 'Mozilla/5.0' } //finge que é um navegador normal pro YouTube não bloquear a busca
        });
        const html = await resposta.text(); //pega o código da página de resultados

        // Captura os pares de videoId e título dos primeiros resultados da página
        const regexVideos = /"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})".*?"title":\{"runs":\[\{"text":"(.*?)"\}/g;
        const candidatos = [];
        let match;

        while ((match = regexVideos.exec(html)) !== null && candidatos.length < 10) {
            const id = match[1];
            const tituloVideo = match[2].toLowerCase();

            // Ignora montagens de fãs, reacts e trailers falsos
            const palavrasBloqueadas = ['fan', 'concept', 'live action', 'paródia', 'parodia', 'react', 'análise', 'explicado'];
            if (palavrasBloqueadas.some(p => tituloVideo.includes(p))) continue;

            // Dá nota maior para vídeos oficiais e dublados
            let pontos = 0;
            if (tituloVideo.includes('oficial') || tituloVideo.includes('official')) pontos += 3;
            if (tituloVideo.includes('dublado') || tituloVideo.includes('pt-br') || tituloVideo.includes('português')) pontos += 3;
            if (tituloVideo.includes('trailer') || tituloVideo.includes('abertura')) pontos += 2;

            candidatos.push({ id, pontos });
        }

        // Ordena do melhor candidato pro menor e devolve o campeão
        candidatos.sort((a, b) => b.pontos - a.pontos);
        if (candidatos.length > 0) return candidatos[0].id;

        // Plano B: se tudo foi filtrado, pega o primeiro vídeo normal da página pra não ficar sem nada
        const fallback = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
        return fallback ? fallback[1] : '';
    } catch {
        return ''; //se der algum erro de rede, não quebra o catálogo
    }
}

async function buscarTitulo(titulo) {
    const tituloPtBr = titulosExibicao[titulo] || titulo; //pega o nome traduzido em português primeiro (pra usar na capa e na busca do trailer)
    const ehFilme = listaDeFilmes.has(titulo); //verifica se é filme ou série/desenho pra melhorar a busca do trailer
    const trailerIdFinal = extrairIdYoutube(trailersYoutube[titulo]) || await buscarTrailerPtBr(titulo, tituloPtBr, ehFilme); //se tiver link/ID fixo na lista usa ele, senão caça o trailer dublado inteligente no YouTube

    try {
        if (ehFilme) {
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