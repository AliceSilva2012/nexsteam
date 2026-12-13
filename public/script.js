// Ponte entre o front-end e o back-end, este script é responsável por carregar os dados do catálogo de filmes, gerenciar a lista de favoritos do usuário e atualizar a interface do usuário conforme necessário.
let todasAsSecoes = [];
let mostrandoTraducao = false;
let minhaLista = [];
let filtroAtual = 'todos';
let termoBusca = '';
let itemModalAtual = null;
let itemDestaque = null;

async function carregarCatalogo() {
    const [resCatalogo, resFavoritos] = await Promise.all([
        fetch('/api/filmes'),
        fetch('/api/favoritos')
    ]);

    todasAsSecoes = await resCatalogo.json();
    minhaLista = await resFavoritos.json();

    escolherDestaque();
    atualizarTela();
    configurarMenuSidebar();
    configurarModal();
    configurarBusca();
}

function normalizarTexto(texto) {
    return texto
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function escolherDestaque() {
    const todosItens = todasAsSecoes.flatMap(s => s.itens);
    const unicos = Array.from(new Map(todosItens.map(item => [item.id, item])).values());
    const comTrailer = unicos.filter(item => item.trailerId);
    const base = comTrailer.length > 0 ? comTrailer : unicos;

    if (base.length > 0) { // Isso serve pra garantir que o item sorteado não seja o mesmo do destaque atual, se houver mais de um item disponível
        let sorteado = base[Math.floor(Math.random() * base.length)]; 
        if (base.length > 1 && itemDestaque && sorteado.id === itemDestaque.id) {
            sorteado = base.find(item => item.id !== itemDestaque.id) || sorteado;
        }
        itemDestaque = sorteado; //SSOOOORRRRRRRRRRRRTEEIIIOOO
    }
}

function atualizarBannerHero() {
    const banner = document.getElementById('banner-hero');

    if (filtroAtual !== 'todos' || termoBusca.trim() !== '' || !itemDestaque) {
        banner.classList.add('oculto');
        return;
    }

    document.getElementById('hero-titulo').textContent = itemDestaque.titulo;
    document.getElementById('hero-sinopse').textContent = itemDestaque.sinopse;
    document.getElementById('hero-img').src = itemDestaque.imagem;
    document.getElementById('hero-img').alt = itemDestaque.titulo;

    document.getElementById('hero-btn-trailer').onclick = () => abrirModal(itemDestaque);

    const btnLista = document.getElementById('hero-btn-lista');
    const estaSalvo = minhaLista.some(fav => fav.id === itemDestaque.id);
    btnLista.textContent = estaSalvo ? '✓ Na Lista' : '+ Minha Lista';
    btnLista.classList.toggle('salvo', estaSalvo);
    btnLista.onclick = () => alternarFavorito(itemDestaque);

    document.getElementById('hero-btn-trocar').onclick = () => {
        escolherDestaque();
        atualizarBannerHero();
    };

    banner.classList.remove('oculto');
}

function atualizarTela() {
    atualizarBannerHero();

    const buscaNormalizada = normalizarTexto(termoBusca.trim());

    if (buscaNormalizada !== '') {
        const todosItens = todasAsSecoes.flatMap(s => s.itens);
        const unicos = Array.from(new Map(todosItens.map(item => [item.id, item])).values());
        const encontrados = unicos.filter(item =>
            normalizarTexto(item.titulo).includes(buscaNormalizada)
        );

        renderizarSecoes([{
            secao: `Resultados para "${termoBusca.trim()}" (${encontrados.length})`,
            itens: encontrados
        }], true);
    } else if (filtroAtual === 'todos') {
        renderizarSecoes(todasAsSecoes);
    } else if (filtroAtual === 'minha-lista') {
        renderizarSecoes([{ secao: 'Salvos na Minha Lista', itens: minhaLista }]);
    } else {
        const filtradas = todasAsSecoes.filter(s => s.secao === filtroAtual);
        renderizarSecoes(filtradas);
    }

    if (itemModalAtual) {
        atualizarBotaoModal();
    }
}

function renderizarSecoes(listaSecoes, ehBusca = false) {
    const container = document.getElementById('catalogo');
    container.innerHTML = '';

    listaSecoes.forEach(grupo => {
        const secao = document.createElement('section');
        secao.className = 'secao-categoria';

        secao.innerHTML = `
            <h2>${grupo.secao}</h2>
            <div class="fileira-cards"></div>
        `;

        const fileira = secao.querySelector('.fileira-cards');

        if (grupo.itens.length === 0) {
            fileira.innerHTML = ehBusca
                ? '<p style="color: #a3a3a3;">Nenhum título encontrado com esse nome.</p>'
                : '<p style="color: #a3a3a3;">Nenhum título salvo ainda. Clica em "+ Minha Lista" em qualquer card!</p>';
        } else {
            grupo.itens.forEach(item => {
                const estaSalvo = minhaLista.some(fav => fav.id === item.id);

                const card = document.createElement('div');
                card.className = 'card';

                card.innerHTML = `
                    <img src="${item.imagem}" alt="${item.titulo}">
                    <div class="card-info">
                        <h3>${item.titulo}</h3>
                        <button class="btn-lista ${estaSalvo ? 'salvo' : ''}">
                            ${estaSalvo ? '✓ Na Lista' : '+ Minha Lista'}
                        </button>
                    </div>
                `;

                const capaImg = card.querySelector('img');
                capaImg.addEventListener('click', () => abrirModal(item));

                const botaoLista = card.querySelector('.btn-lista');
                botaoLista.addEventListener('click', () => alternarFavorito(item));

                fileira.appendChild(card);
            });
        }

        container.appendChild(secao);
    });
}

function configurarBusca() {
    const campoBusca = document.getElementById('campo-busca');
    const btnLimpar = document.getElementById('btn-limpar-busca');

    campoBusca.addEventListener('input', () => {
        termoBusca = campoBusca.value;
        btnLimpar.classList.toggle('oculto', termoBusca.trim() === '');
        atualizarTela();
    });

    btnLimpar.addEventListener('click', () => {
        campoBusca.value = '';
        termoBusca = '';
        btnLimpar.classList.add('oculto');
        campoBusca.focus();
        atualizarTela();
    });
}

function abrirModal(item) {
    itemModalAtual = item;
    mostrandoTraducao = false;

    const modal = document.getElementById('modal-detalhes');
    const player = document.getElementById('modal-player');
    const titulo = document.getElementById('modal-titulo');
    const sinopse = document.getElementById('modal-sinopse');
    const btnTraduzir = document.getElementById('modal-btn-traduzir');

    titulo.textContent = item.titulo;
    sinopse.textContent = item.sinopse || 'Sinopse indisponível no momento.';
    btnTraduzir.textContent = 'Traduzir Sinopse';
    btnTraduzir.disabled = false;

    if (item.trailerId) {
        player.innerHTML = `
            <iframe 
                src="https://www.youtube.com/embed/${item.trailerId}?autoplay=1" 
                allow="autoplay; encrypted-media" 
                allowfullscreen>
            </iframe>
        `;
    } else {
        const buscaYoutube = `https://www.youtube.com/results?search_query=${encodeURIComponent(item.titulo + ' trailer')}`;
        player.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <p style="color: #a3a3a3; margin-bottom: 12px;">Trailer direto não cadastrado para este título.</p>
                <a href="${buscaYoutube}" target="_blank" style="background: #e50914; color: #fff; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: bold;">
                    Buscar Trailer no YouTube
                </a>
            </div>
        `;
    }

    atualizarBotaoModal();
    modal.classList.remove('oculto');
}

async function alternarTraducaoSinopse() {
    if (!itemModalAtual) return;

    const sinopseEl = document.getElementById('modal-sinopse');
    const btnTraduzir = document.getElementById('modal-btn-traduzir');

    if (mostrandoTraducao) {
        sinopseEl.textContent = itemModalAtual.sinopse;
        btnTraduzir.textContent = 'Traduzir Sinopse';
        mostrandoTraducao = false;
        return;
    }

    if (itemModalAtual.sinopsePt) {
        sinopseEl.textContent = itemModalAtual.sinopsePt;
        btnTraduzir.textContent = 'Ver Original (Inglês)';
        mostrandoTraducao = true;
        return;
    }

    btnTraduzir.textContent = 'Traduzindo...';
    btnTraduzir.disabled = true;

    try {
        const resposta = await fetch('/api/traduzir', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texto: itemModalAtual.sinopse })
        });
        const dados = await resposta.json();

        itemModalAtual.sinopsePt = dados.traducao;
        sinopseEl.textContent = dados.traducao;
        btnTraduzir.textContent = 'Ver Original (Inglês)';
        mostrandoTraducao = true;
    } catch {
        btnTraduzir.textContent = 'Erro ao traduzir';
    } finally {
        btnTraduzir.disabled = false;
    }
}

function fecharModal() {
    const modal = document.getElementById('modal-detalhes');
    const player = document.getElementById('modal-player');

    modal.classList.add('oculto');
    player.innerHTML = '';
    itemModalAtual = null;
}

function atualizarBotaoModal() {
    const btnModal = document.getElementById('modal-btn-lista');
    const estaSalvo = minhaLista.some(fav => fav.id === itemModalAtual.id);

    btnModal.textContent = estaSalvo ? '✓ Na Lista' : '+ Minha Lista';
    btnModal.classList.toggle('salvo', estaSalvo);
}

function configurarModal() {
    const modal = document.getElementById('modal-detalhes');
    const btnFechar = document.getElementById('fechar-modal');
    const btnModalLista = document.getElementById('modal-btn-lista');
    const btnTraduzir = document.getElementById('modal-btn-traduzir');

    btnFechar.addEventListener('click', fecharModal);

    modal.addEventListener('click', (evento) => {
        if (evento.target === modal) fecharModal();
    });

    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape' && !modal.classList.contains('oculto')) {
            fecharModal();
        }
    });

    btnModalLista.addEventListener('click', () => {
        if (itemModalAtual) {
            alternarFavorito(itemModalAtual);
        }
    });

    btnTraduzir.addEventListener('click', alternarTraducaoSinopse);
}

async function alternarFavorito(item) {
    const estaSalvo = minhaLista.some(fav => fav.id === item.id);

    if (estaSalvo) {
        const res = await fetch(`/api/favoritos/${item.id}`, { method: 'DELETE' });
        minhaLista = await res.json();
    } else {
        const res = await fetch('/api/favoritos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        minhaLista = await res.json();
    }

    atualizarTela();
}

function configurarMenuSidebar() {
    const botoesMenu = document.querySelectorAll('.menu-item');
    const tituloPagina = document.getElementById('titulo-pagina');
    const campoBusca = document.getElementById('campo-busca');
    const btnLimpar = document.getElementById('btn-limpar-busca');

    botoesMenu.forEach(botao => {
        botao.addEventListener('click', () => {
            botoesMenu.forEach(b => b.classList.remove('ativo'));
            botao.classList.add('ativo');

            filtroAtual = botao.dataset.filtro;
            tituloPagina.textContent = botao.textContent;

            campoBusca.value = '';
            termoBusca = '';
            btnLimpar.classList.add('oculto');

            atualizarTela();
        });
    });
}

carregarCatalogo();