# Spotify Web 🎵🎧

<img width="1440" height="900" alt="image" src="https://github.com/user-attachments/assets/46cab77c-90d6-4ba2-9923-d50835a2e502" />

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![iTunes API](https://img.shields.io/badge/iTunes_API-FC3C44?style=for-the-badge&logo=apple-music&logoColor=white)
![Iconify](https://img.shields.io/badge/Iconify-1769AA?style=for-the-badge&logo=iconify&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini%20Pro-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Acessar_Player-1DB954?style=for-the-badge&logo=spotify&logoColor=white)](https://spotify-kappa-peach.vercel.app/)

> Uma recriação interativa e moderna da interface do Spotify desenvolvida em **JavaScript Vanilla**, integrando a **API do iTunes** para busca dinâmica em tempo real, player nos cards com pause e retomada, biblioteca de playlists, músicas curtidas e perfil customizável com persistência via `localStorage`.

---

## 💻 Sobre o Projeto

O projeto **Spotify Web** (`spotify`) foi desenvolvido para praticar manipulação avançada do DOM, consumo assíncrono de APIs REST, controle de mídia nativo no navegador e persistência de estado no cliente sem depender de back-end ou bancos de dados externos.

A aplicação recria a experiência visual e funcional do player oficial do Spotify, combinando faixas locais curadas, artistas populares e buscas em tempo real na **iTunes Search API** com capas em alta resolução (`600x600`), prévias de áudio de 30 segundos, gerenciamento de favoritos (**Músicas Curtidas**), criação de playlists personalizadas e perfil customizável em modo convidado salvo no `localStorage`.

---

## ⚙️ Funcionalidades

- **Player Interativo nos Cards (Play, Pause e Retomada):** Reprodução de prévias de áudio de 30 segundos com ícones vetoriais dinâmicos (`mdi:play` / `mdi:pause`), borda de destaque na faixa ativa, barra inferior sincronizada com o status da música e continuação exata do segundo onde o áudio foi pausado.
- **Músicas Curtidas & Biblioteca de Playlists:** Botão de coração (`❤️`) em cada card para favoritar ou remover faixas, contador dinâmico na sidebar e no cabeçalho mobile, criação de playlists personalizadas via modal e visualização dedicada com banner estilo Spotify.
- **Busca Dinâmica em Tempo Real & Filtro por Artista:** Pesquisa direta na **iTunes Search API** com *debounce* de `500ms` para otimizar requisições durante a digitação, além de busca automática ao clicar nos cards de artistas populares.
- **Carrossel Horizontal (Eixo X) & Design Responsivo:** Fileiras horizontais com rolagem suavizada (`::-webkit-scrollbar`) e adaptação completa para desktop, tablets e smartphones.
- **Perfil Personalizável sem Login (Modo Convidado):** A aplicação inicia diretamente em modo convidado para acesso imediato ao player e às playlists sem exigir cadastro, e-mail ou senha.
- **Avatar por Emoji & Nickname Local:** Modal interativo no cabeçalho permitindo definir um nome de exibição personalizado e escolher entre 12 avatares em **emoji** (evitando envio de imagens externas ou inadequadas), salvando tudo localmente via `localStorage`.

---

## 🏗️ Arquitetura

Por ser uma aplicação estática hospedada no **GitHub Pages**, toda a arquitetura opera diretamente no navegador em camadas bem definidas:

- **Interface & Estrutura (`index.html` e `styles.css`):** organiza o cabeçalho fixo com barra de busca e pílula de perfil, a sidebar retrátil da biblioteca (`Sua Biblioteca`), os grids principais, os modais interativos e o banner inferior de status de reprodução.
- **Lógica & Estado (`scripts.js`):** gerencia a instância global de áudio (`new Audio()`), sincroniza os estados visuais dos cards (`is-playing` / `is-paused`), consome a API do iTunes via `fetch` (`async/await`) e persiste perfil, curtidas e playlists na **Web Storage API** (`localStorage`).

---

## 🧠 Fluxo da Arquitetura

```mermaid
flowchart LR
    A[🎧 Usuário / Navegador] -->|Interação UI| B[💻 Front-End Vanilla JS]
    B <-->|Perfil, Curtidas & Playlists| C[(🗂️ localStorage)]
    B -->|Busca & Áudio 30s| D[iTunes Search API]
    D -->|Capas 600x600 & previewUrl| B
    B -->|Play / Pause / Resume| E[🔊 HTML5 Audio API]
    B -->|Ícones Vetoriais| F[🎨 Iconify CDN]
```

---

## 📸 Demonstração das Funcionalidades

### 1. Tela Inicial, Carrossel Horizontal & Player nos Cards
A página principal exibe **Músicas em alta** em carrossel horizontal e **Artistas populares**. Ao passar o mouse ou clicar em qualquer card, o botão verde do Spotify inicia a prévia de 30 segundos e alterna entre **Play** e **Pause**, retomando exatamente de onde parou.

<img width="1440" height="900" alt="image" src="https://github.com/user-attachments/assets/87d2fc26-9a37-4ace-be34-213ca83f4af4" />

### 2. Músicas Curtidas & Biblioteca de Playlists
Ao clicar no coração (`🤍` → `❤️`) em qualquer card local ou pesquisado, a faixa é salva instantaneamente na playlist **Músicas Curtidas**  na barra lateral esquerda (ou no contador rápido no celular), abrindo uma visão dedicada com banner e grade de faixas salvas.

<img width="1440" height="900" alt="image" src="https://github.com/user-attachments/assets/b088f886-2b42-4936-a07a-f3bb653ad394" />

### 3. Perfil Personalizável & Modo Visitante (Avatares em Emoji)
No canto superior direito, o usuário pode abrir o modal **Personalizar Perfil** para alterar seu nome de exibição e escolher seu avatar em **emoji**, mantendo todas as preferências salvas no navegador mesmo após recarregar a página.

> [!IMPORTANT]
> **Demonstração (Vercel / GitHub Pages):** As músicas curtidas, playlists criadas e preferências de perfil são armazenadas localmente no navegador via `localStorage` (sem banco de dados em nuvem). Por isso, os itens salvos ficam disponíveis apenas no dispositivo e navegador atual.

<img width="1440" height="429" alt="image" src="https://github.com/user-attachments/assets/eb7d0b50-4d70-4701-82b8-dced68913eeb" />

---

## 🛠️ Tecnologias Utilizadas

- **JavaScript (ES6+):**
  - Requisições assíncronas com `fetch`, `async/await` e codificação de parâmetros com `encodeURIComponent`.
  - Controle completo de reprodução de mídia com a API nativa `Audio()` (`play`, `pause`, `ended`).
  - Otimização de eventos de digitação com *debounce* (`setTimeout` / `clearTimeout`).
  - Persistência de preferências, favoritos e playlists no navegador via **Web Storage API** (`localStorage`).
- **HTML5 & CSS3:** Estrutura semântica, Flexbox, CSS Grid, gradientes lineares, modais sobrepostos e *media queries* responsivas.
- **API do iTunes & Iconify:** Consumo de metadados musicais, capas em alta resolução e ícones vetoriais modernos.
- **Git & GitHub Pages:** Versionamento de código e publicação contínua da aplicação.

---

## 🌎 Teste meu projeto no seu navegador!

- **🔗 Spotify Web:** [VEJA ESTE PROJETO NO SEU NAVEGADOR!](https://spotify-kappa-peach.vercel.app)

---

## 🚀 Como Executar o Projeto Localmente

Caso queira clonar o projeto e rodar o código diretamente na sua máquina, siga os passos abaixo:

### Pré-requisitos
- Um navegador web atualizado (Google Chrome, Microsoft Edge, Safari, Firefox, etc.).
- Extensão **Live Server** no VS Code (opcional, mas recomendada).
- [Git](https://git-scm.com) instalado na máquina.

### ☕ Passo a Passo

1. **Clone este repositório:**
   ```bash
   git clone https://github.com/AliceSilva2012/spotify.git
   ```

2. **Acesse a pasta do projeto:**
   ```bash
   cd spotify
   ```

3. **Execute a aplicação:**
   - Abra o arquivo `index.html` diretamente no seu navegador OU
   - No VS Code, clique com o botão direito no `index.html` e selecione **Open with Live Server**.

---

## 🤝 Desenvolvimento & Mentoria com IA

Este projeto foi desenvolvido com o auxílio do **Google Gemini Pro**, atuando como tutor técnico e *pair programmer* durante a implementação dos controles de áudio, persistência de playlists e perfil no `localStorage`, refatoração de código e responsividade.

---

## 📁 Estrutura de Arquivos

```text
spotify/
├── img/             # Capas locais de álbuns e fotos dos artistas
   └── example.png.  # Exemplo de png dentro da pasta de imagens
├── .gitignore
├── index.html       # Estrutura semântica, barra superior, sidebar e modais
├── README.md
├── scripts.js       # Lógica do player, busca na iTunes API, curtidas e perfil
└── styles.css       # Estilização responsiva, tema escuro e animações
```
