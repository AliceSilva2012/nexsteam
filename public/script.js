// Ponte entre o front-end e o back-end, este script é responsável por carregar os dados do catálogo de filmes, gerenciar a lista de favoritos do usuário e atualizar a interface do usuário conforme necessário.
let todasAsSecoes = [];
let mostrandoTraducao = false;
let minhaLista = [];
let filtroAtual = 'todos';
let termoBusca = '';
let itemModalAtual = null;
let itemDestaque = null;

// Estado do Perfil (começa como Visitante)
let perfilAtual = {
    nick: 'Visitante',
    avatarTipo: 'inicial',
    avatarValor: '?'
};
let rascunhoPerfil = { ...perfilAtual };
let avisoVisitanteDispensado = false;

// Exibe os esqueletos pulsantes no Banner Hero e nas fileiras enquanto /api/filmes carrega
function renderizarSkeletons() {
    const banner = document.getElementById('banner-hero');
    const container = document.getElementById('catalogo');

    banner.classList.remove('oculto');
    banner.innerHTML = `
        <div class="hero-conteudo hero-skeleton">
            <div class="skeleton-bloco skeleton-tag"></div>
            <div class="skeleton-bloco skeleton-titulo-hero"></div>
            <div class="skeleton-bloco skeleton-linha"></div>
            <div class="skeleton-bloco skeleton-linha"></div>
            <div class="skeleton-bloco skeleton-linha curta"></div>
            <div class="skeleton-botoes-hero">
                <div class="skeleton-bloco skeleton-btn-hero"></div>
                <div class="skeleton-bloco skeleton-btn-hero"></div>
                <div class="skeleton-bloco skeleton-btn-hero"></div>
            </div>
        </div>
        <div class="hero-poster">
            <div class="skeleton-bloco skeleton-poster-hero"></div>
        </div>
    `;

    container.innerHTML = '';
    for (let s = 0; s < 3; s++) {
        const secao = document.createElement('section');
        secao.className = 'secao-categoria';
        secao.innerHTML = `
            <div class="skeleton-bloco skeleton-titulo-secao"></div>
            <div class="fileira-cards"></div>
        `;

        const fileira = secao.querySelector('.fileira-cards');
        for (let c = 0; c < 7; c++) {
            const card = document.createElement('div');
            card.className = 'card card-skeleton';
            card.innerHTML = `
                <div class="skeleton-bloco skeleton-capa"></div>
                <div class="card-info">
                    <div class="skeleton-bloco skeleton-titulo-card"></div>
                    <div class="skeleton-bloco skeleton-btn-card"></div>
                </div>
            `;
            fileira.appendChild(card);
        }

        container.appendChild(secao);
    }
}

async function carregarCatalogo() {
    renderizarSkeletons();
    await carregarPerfil();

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
    configurarModalPerfil();
    configurarBusca();
}

async function carregarPerfil() {
    const salvoLocal = localStorage.getItem('nexsteam_perfil');
    if (salvoLocal) {
        try {
            perfilAtual = JSON.parse(salvoLocal);
            aplicarPerfilNaInterface();
            return;
        } catch {
            // Se falhar o parse local, busca do servidor
        }
    }

    try {
        const res = await fetch('/api/perfil');
        if (res.ok) {
            perfilAtual = await res.json();
        }
    } catch {
        // Mantém o perfil Visitante padrão
    }

    aplicarPerfilNaInterface();
}

function renderizarAvatarElemento(elemento, perfil) {
    if (perfil.avatarTipo === 'emoji' && perfil.avatarValor) {
        elemento.textContent = perfil.avatarValor;
    } else {
        const inicial = perfil.nick === 'Visitante'
            ? '?'
            : (perfil.nick.trim().charAt(0).toUpperCase() || '?');
        elemento.textContent = inicial;
    }
}

function aplicarPerfilNaInterface() {
    const sidebarAvatar = document.getElementById('sidebar-avatar');
    const sidebarNick = document.getElementById('sidebar-nick');
    const sidebarStatus = document.getElementById('sidebar-status');
    const avisoVisitante = document.getElementById('aviso-visitante');
    const btnMenuLista = document.querySelector('.menu-item[data-filtro="minha-lista"]');

    const ehVisitante = perfilAtual.nick.trim().toLowerCase() === 'visitante';

    sidebarNick.textContent = perfilAtual.nick;
    sidebarStatus.textContent = ehVisitante ? 'Clique para personalizar' : 'Editar perfil';
    renderizarAvatarElemento(sidebarAvatar, perfilAtual);

    if (ehVisitante && !avisoVisitanteDispensado) {
        avisoVisitante.classList.remove('oculto');
    } else {
        avisoVisitante.classList.add('oculto');
    }

    const nomeLista = ehVisitante ? 'Minha Lista' : `Lista de ${perfilAtual.nick}`;
    if (btnMenuLista) {
        btnMenuLista.textContent = nomeLista;
        if (filtroAtual === 'minha-lista') {
            document.getElementById('titulo-pagina').textContent = nomeLista;
        }
    }
}

function atualizarPreviewModalPerfil() {
    const previewAvatar = document.getElementById('preview-avatar');
    renderizarAvatarElemento(previewAvatar, rascunhoPerfil);

    document.querySelectorAll('.opcao-avatar').forEach(btn => {
        const mesmoTipo = btn.dataset.tipo === rascunhoPerfil.avatarTipo;
        const mesmoValor = btn.dataset.tipo === 'inicial' || btn.dataset.valor === rascunhoPerfil.avatarValor;
        btn.classList.toggle('selecionado', mesmoTipo && mesmoValor);
    });
}

function abrirModalPerfil() {
    rascunhoPerfil = { ...perfilAtual };
    const inputNick = document.getElementById('input-nick');
    inputNick.value = rascunhoPerfil.nick === 'Visitante' ? '' : rascunhoPerfil.nick;

    atualizarPreviewModalPerfil();
    document.getElementById('modal-perfil').classList.remove('oculto');
    inputNick.focus();
}

function fecharModalPerfil() {
    document.getElementById('modal-perfil').classList.add('oculto');
}

async function salvarNovoPerfil(novoPerfil) {
    perfilAtual = { ...novoPerfil };
    localStorage.setItem('nexsteam_perfil', JSON.stringify(perfilAtual));

    try {
        await fetch('/api/perfil', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(perfilAtual)
        });
    } catch {
        // Mesmo offline ou com serverless dormindo, já está salvo no localStorage
    }

    aplicarPerfilNaInterface();
    atualizarTela();
    fecharModalPerfil();
}

function configurarModalPerfil() {
    const modalPerfil = document.getElementById('modal-perfil');
    const btnAbrir = document.getElementById('btn-abrir-perfil');
    const btnAviso = document.getElementById('btn-aviso-personalizar');
    const btnFecharAviso = document.getElementById('btn-fechar-aviso');
    const btnFechar = document.getElementById('fechar-modal-perfil');
    const inputNick = document.getElementById('input-nick');
    const btnSalvar = document.getElementById('btn-salvar-perfil');
    const btnResetar = document.getElementById('btn-resetar-visitante');

    btnAbrir.addEventListener('click', abrirModalPerfil);
    btnAviso.addEventListener('click', abrirModalPerfil);

    btnFecharAviso.addEventListener('click', () => {
        avisoVisitanteDispensado = true;
        document.getElementById('aviso-visitante').classList.add('oculto');
    });

    btnFechar.addEventListener('click', fecharModalPerfil);
    modalPerfil.addEventListener('click', (evento) => {
        if (evento.target === modalPerfil) fecharModalPerfil();
    });

    inputNick.addEventListener('input', () => {
        rascunhoPerfil.nick = inputNick.value.trim() || 'Visitante';
        if (rascunhoPerfil.avatarTipo === 'inicial') {
            atualizarPreviewModalPerfil();
        }
    });

    document.querySelectorAll('.opcao-avatar').forEach(botao => {
        botao.addEventListener('click', () => {
            rascunhoPerfil.avatarTipo = botao.dataset.tipo;
            rascunhoPerfil.avatarValor = botao.dataset.valor;
            atualizarPreviewModalPerfil();
        });
    });

    btnSalvar.addEventListener('click', () => {
        const nickFinal = inputNick.value.trim() || 'Visitante';
        const perfilFinal = {
            nick: nickFinal,
            avatarTipo: rascunhoPerfil.avatarTipo,
            avatarValor: rascunhoPerfil.avatarTipo === 'inicial'
                ? (nickFinal === 'Visitante' ? '?' : nickFinal.charAt(0).toUpperCase())
                : rascunhoPerfil.avatarValor
        };
        salvarNovoPerfil(perfilFinal);
    });

    btnResetar.addEventListener('click', () => {
        avisoVisitanteDispensado = false;
        localStorage.removeItem('nexsteam_perfil');
        salvarNovoPerfil({
            nick: 'Visitante',
            avatarTipo: 'inicial',
            avatarValor: '?'
        });
    });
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

    if (base.length > 0) {
        let sorteado = base[Math.floor(Math.random() * base.length)];
        if (base.length > 1 && itemDestaque && sorteado.id === itemDestaque.id) {
            sorteado = base.find(item => item.id !== itemDestaque.id) || sorteado;
        }
        itemDestaque = sorteado;
    }
}

function atualizarBannerHero() {
    const banner = document.getElementById('banner-hero');

    if (filtroAtual !== 'todos' || termoBusca.trim() !== '' || !itemDestaque) {
        banner.classList.add('oculto');
        return;
    }

    banner.innerHTML = `
        <div class="hero-conteudo">
            <span class="hero-tag">EM DESTAQUE</span>
            <h2 id="hero-titulo"></h2>
            <p id="hero-sinopse"></p>
            <div class="hero-botoes">
                <button id="hero-btn-trailer" class="btn-hero-primario">▶ Assistir Trailer</button>
                <button id="hero-btn-lista" class="btn-hero-secundario">+ Minha Lista</button>
                <button id="hero-btn-trocar" class="btn-hero-secundario">↻ Outro Destaque</button>
            </div>
        </div>
        <div class="hero-poster">
            <img id="hero-img" src="" alt="Destaque">
        </div>
    `;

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
    const ehVisitante = perfilAtual.nick.trim().toLowerCase() === 'visitante';
    const tituloSecaoLista = ehVisitante ? 'Salvos na Minha Lista' : `Salvos na Lista de ${perfilAtual.nick}`;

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
        renderizarSecoes([{ secao: tituloSecaoLista, itens: minhaLista }]);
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
        if (evento.key === 'Escape') {
            if (!modal.classList.contains('oculto')) fecharModal();
            const modalPerfil = document.getElementById('modal-perfil');
            if (!modalPerfil.classList.contains('oculto')) fecharModalPerfil();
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