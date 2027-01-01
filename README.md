# NexSteam 🎬🍿

<img width="1440" height="900" alt="image" src="https://github.com/user-attachments/assets/64ae8129-3c39-4dc9-9134-3fef971275ce" />

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![Wikipedia API](https://img.shields.io/badge/Wikipedia%20API-000000?style=for-the-badge&logo=wikipedia&logoColor=white)
![TVMaze API](https://img.shields.io/badge/TVMaze%20API-3C948B?style=for-the-badge&logo=tvtime&logoColor=white)
![MyMemory API](https://img.shields.io/badge/MyMemory%20API-4285F4?style=for-the-badge&logo=googletranslate&logoColor=white)
![YouTube Embed](https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini%20Pro-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

<p align="center">
  <a href="#-sobre-o-projeto">Sobre o projeto</a> ·
  <a href="#%EF%B8%8F-funcionalidades">Funcionalidades</a> ·
  <a href="#-fluxo-da-arquitetura">Arquitetura</a> ·
  <a href="#-endpoints-da-api-rest">Endpoints</a> ·
  <a href="#-demonstração-das-funcionalidades">Demonstração das funcionalidades</a> ·
  <a href="#-como-executar-o-projeto-localmente">Como Executar o projeto localmente</a> ·
  <a href="#-estrutura-de-arquivos">Estrutura</a> ·
  <a href="#-licença">Licença</a>
</p>

> Uma plataforma de streaming full-stack desenvolvida com **Node.js** e **Express.js**, integrando múltiplas APIs externas para montagem de catálogo dinâmico, player de trailers em modais, tradução de sinopses sob demanda, perfil personalizável, modo visitante e persistência de favoritos em JSON (`+ Minha lista`).

---

## 💻 Sobre o Projeto

O projeto **NexSteam** (`nexsteam`) foi desenvolvido para praticar arquitetura full-stack, consumo assíncrono de APIs REST e manipulação de arquivos no back-end sem depender de bancos de dados externos.

A aplicação reúne filmes, séries, desenhos, animes e animações em uma só interface inspirada em serviços de streaming modernos, combinando dados obtidos em tempo real da **Wikipedia REST API** e da **TVMaze API** com cache em memória no servidor, perfil local personalizável sem necessidade de cadastro, além de um sistema de **Minha Lista** salvo diretamente em disco (`favoritos.json`) por meio do módulo nativo `fs` do Node.js.

---

## 🌎 Teste meu projeto no seu navegador!

- **🔗 NexSteam:** [VEJA ESTE PROJETO NO SEU NAVEGADOR!](https://nexsteam.vercel.app)

> [!TIP]
> Quer rodar na sua máquina? Veja o passo a passo na seção [Como Executar o Projeto Localmente](#-como-executar-o-projeto-localmente) abaixo.

---

## ⚙️ Funcionalidades

- **Catálogo Dinâmico Multi-API:** Busca paralela (`Promise.all`) na **Wikipedia REST API** (para filmes) e na **TVMaze API** (para séries e animes), com tradução personalizada de títulos e cache em memória (`cacheCatalogo`) para carregamento instantâneo.
- **Banner Hero Dinâmico:** Destaque sorteado aleatoriamente no topo da página inicial com ações rápidas para assistir ao trailer, salvar na lista ou sortear outro título.
- **Modal de Detalhes + Player do YouTube:** Janela interativa exibindo a sinopse completa e o trailer oficial embutido via `iframe` (com fallback automático para busca no YouTube).
- **Tradução de Sinopse Sob Demanda:** Rota dedicada (`POST /api/traduzir`) integrada à **MyMemory Translation API** para traduzir sinopses para português sob demanda e alternar com o texto original em inglês.
- **Persistência da Minha Lista (CRUD em JSON):** Leitura, adição e remoção de favoritos (`GET`, `POST` e `DELETE /api/favoritos`) gravados localmente em `favoritos.json` via `fs`.
- **Busca em Tempo Real e Filtros:** Pesquisa instantânea ignorando maiúsculas, minúsculas e acentos (`normalize('NFD')`), integrada à navegação lateral por categorias.
- **Perfil Personalizável sem Login (Modo Convidado):** A aplicação abre diretamente em modo convidado para acesso imediato ao catálogo e à `+ Minha Lista` sem exigir cadastro, e-mail ou senha, exibindo um aviso discreto para personalizar o perfil.
- **Avatar por Emoji & Nickname Local:** Modal de edição de perfil permitindo escolher um nickname personalizado e selecionar entre avatares pré-definidos em **emoji** (evitando envio de imagens externas ou inadequadas), com estado salvo localmente no navegador (`localStorage`).

---

## 🏗️ Arquitetura

O projeto utiliza uma arquitetura dividida em duas camadas principais:

- **Front-end (`public/`):** responsável pela renderização dinâmica dos cards, banner hero, modal de detalhes, busca em tempo real, gerenciamento do perfil convidado (`localStorage`) e comunicação assíncrona com o back-end via Fetch API.
- **Back-end (`server.js`):** responsável por servir os arquivos estáticos, orquestrar as chamadas às APIs externas, gerenciar o cache do catálogo, traduzir sinopses e persistir os favoritos em `favoritos.json`.

---

## 🧠 Fluxo da Arquitetura

```mermaid
flowchart LR
    A[🎬 Usuário / Navegador] -->|Fetch API| B[💻 Front-End]
    B <-->|Perfil & Avatar Emoji| I[(🗂️ localStorage)]
    B -->|GET /api/filmes| C[⚙️ Servidor Express]
    C -->|Hit| D[(⚡ Cache em Memória)]
    C -->|Miss / Filmes| E[🌐 Wikipedia REST API]
    C -->|Miss / Séries e Animes| F[📺 TVMaze API]
    E & F --> D
    B -->|POST / DELETE /api/favoritos| C
    C <-->|Leitura / Escrita fs| G[(💾 favoritos.json)]
    B -->|POST /api/traduzir| C
    C -->|en -> pt-BR| H[🌍 MyMemory API]
```

---

## 🔌 Endpoints da API REST

O servidor Express expõe rotas dedicadas para abastecer o catálogo, gerenciar a persistência de favoritos e traduzir sinopses sob demanda:

| Método | Rota | Descrição | Corpo / Retorno |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/filmes` | Busca títulos na Wikipedia e TVMaze (com cache em memória) e retorna as seções organizadas. | `JSON` (Array de seções e itens) |
| `GET` | `/api/favoritos` | Lê e retorna todos os títulos salvos em `favoritos.json`. | `JSON` (Array de favoritos) |
| `POST` | `/api/favoritos` | Adiciona um novo título à `Minha Lista` e grava no disco via `fs`. | Body: `{ id, titulo, imagem, ... }` |
| `DELETE` | `/api/favoritos/:id` | Remove um título específico pelo `id` e atualiza o `favoritos.json`. | Params: `id` numérico |
| `POST` | `/api/traduzir` | Envia a sinopse em inglês para a MyMemory API e devolve a tradução em `pt-BR`. | Body: `{ texto }` → `{ traducao }` |

---

## 📸 Demonstração das Funcionalidades

### 1. Catálogo Dinâmico & Banner Hero
A tela inicial sorteia automaticamente um título com trailer oficial para o destaque principal (**Banner Hero**) e organiza filmes, séries e animes em fileiras horizontais consumidas da **Wikipedia REST API** e **TVMaze API**.

<img width="1208" height="399" alt="image" src="https://github.com/user-attachments/assets/81c7f760-9cc8-431c-b035-18f5c1822e5c" />

### 2. Modal de Detalhes, Trailer & Tradução Sob Demanda
Ao clicar na capa de qualquer card, um modal interativo exibe o player oficial do **YouTube** (`iframe`) e a sinopse completa. O botão **Traduzir Sinopse** consulta a rota `POST /api/traduzir` (integrada à **MyMemory API**) e faz cache da tradução na sessão para alternar instantaneamente entre inglês e português.

<img width="1439" height="768" alt="image" src="https://github.com/user-attachments/assets/ac81d228-b813-4164-ac50-dd5327312e74" />

### 3. Persistência da `+ Minha Lista` (CRUD em JSON)
O usuário pode adicionar ou remover títulos diretamente pelos cards, pelo Banner Hero ou por dentro do Modal. Cada alteração dispara `POST /api/favoritos` ou `DELETE /api/favoritos/:id`, sincronizando o estado visual (`+ Minha Lista` ↔ `✓ Na Lista`) e gravando os dados no arquivo local `favoritos.json` via módulo `fs`.

> [!IMPORTANT]
> **Demonstração (Vercel):** Os itens adicionados à lista são temporários, pois a hospedagem serverless não permite gravação permanente em arquivos JSON (diferente de executar o projeto localmente, que funciona sem limitações). 

<img width="1440" height="650" alt="image" src="https://github.com/user-attachments/assets/0c8d1fd8-24fe-4a69-9b7f-9e8f5608220d" />

### 4. Busca Instantânea & Filtros por Categoria
A barra de pesquisa no topo filtra todo o catálogo em tempo real enquanto o usuário digita, ignorando maiúsculas e acentos (`normalize('NFD')`), enquanto o menu lateral permite alternar entre **Início**, **Minha Lista**, **Animes**, **Filmes** e **Séries**.

<img width="1440" height="647" alt="image" src="https://github.com/user-attachments/assets/e3fc7ab9-0725-4244-8f4d-130746118333" />

### 5. Perfil Personalizável & Modo Visitante (Avatares em Emoji)
Para manter a experiência leve e segura sem necessidade de criar conta ou senha, o **NexSteam** inicia automaticamente como **Visitante** com um aviso interativo no topo. Ao clicar no perfil, o usuário pode definir seu **nickname** e escolher um **avatar em emoji**, mantendo o acesso completo à **Minha Lista** mesmo sem configurar um perfil.

<img width="1439" height="518" alt="image" src="https://github.com/user-attachments/assets/40082b8a-81d4-4bcb-840e-40f3d443d097" />

---


## 🚀 Como Executar o Projeto Localmente

Caso queira clonar o projeto e rodar o código diretamente na sua máquina, siga os passos abaixo:

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado (versão 18.x ou superior recomendada).
- [Git](https://git-scm.com) instalado na máquina.
- Um editor de código como o [VS Code](https://code.visualstudio.com/).

### ☕ Passo a Passo

1. **Clone este repositório:**
   ```bash
   git clone https://github.com/AliceSilva2012/nexsteam.git
   ```

2. **Acesse a pasta do projeto:**
   ```bash
   cd nexsteam
   ```

3. **Instale as dependências (Express):**
   ```bash
   npm install
   ```

4. **Execute o servidor: (Back-end)**
   ```bash
   node server.js
   ```

5. **Acesse no navegador:**
   O link HTTP abaixo serve apenas de exemplo (ou copie o link dado no terminal do seu editor de código):
   ```text
   http://localhost:3000
   ```

---

### 🧪 Como Testar os Endpoints (`curl`)

Com o servidor rodando localmente (`node server.js`), você pode testar as rotas diretamente pelo terminal sem precisar abrir o navegador:

<details>
<summary><b>⚡️ Ver comandos <code>curl</code> para testar a API</b></summary>

```bash
# 1. Listar o catálogo (Wikipedia + TVMaze)
curl http://localhost:3000/api/filmes

# 2. Listar todos os favoritos salvos
curl http://localhost:3000/api/favoritos

# 3. Adicionar um título à Minha Lista
curl -X POST http://localhost:3000/api/favoritos \
  -H "Content-Type: application/json" \
  -d '{"id": 1, "titulo": "Exemplo de Filme", "imagem": "https://exemplo.com/capa.jpg"}'

# 4. Remover um título pelo ID
curl -X DELETE http://localhost:3000/api/favoritos/1

# 5. Traduzir uma sinopse para português
curl -X POST http://localhost:3000/api/traduzir \
  -H "Content-Type: application/json" \
  -d '{"texto": "A young hero discovers his powers."}'
```

</details>

---

## 🛠️ Tecnologias Utilizadas

- **Node.js & Express.js:** Servidor HTTP, criação de rotas REST (`GET`, `POST`, `DELETE`), middlewares (`express.json` e `express.static`) e módulos nativos (`fs` e `path`).
- **JavaScript (ES6+):**
  - Requisições assíncronas com `fetch`, `async/await` e `Promise.all`.
  - Estruturas `Set` e `Map` para deduplicação e indexação rápida do catálogo.
  - Normalização de strings com Regex (`normalize('NFD')`) para busca sem acentos.
  - Manipulação dinâmica do DOM e controle de estado da interface.
  - Persistência de preferências de perfil no cliente via **Web Storage API** (`localStorage`).
- **HTML5 & CSS3:** Layout responsivo com Flexbox, degradês lineares (`linear-gradient`), animações (`@keyframes`) e tema escuro.
- **APIs Externas:** Wikipedia REST API, TVMaze API e MyMemory Translation API.
- **Git & GitHub:** Versionamento de código e organização do repositório.

| Categoria | Tecnologias |
|---|---|
| **Back-end** | Node.js, Express.js |
| **Front-end** | HTML5, CSS3, JavaScript (ES6+) |
| **APIs Externas** | Wikipedia REST API, TVMaze API, MyMemory API |
| **Persistência** | JSON, Node.js `fs`, `localStorage` |
| **Integração** | Fetch API, REST, YouTube Embed |
| **Versionamento & Deploy** | Git, GitHub, Vercel |

---

## 🤝 Desenvolvimento & Mentoria com IA

Este projeto foi desenvolvido com o auxílio do **Google Gemini Pro**, atuando como tutor técnico e *pair programmer* durante a construção da arquitetura full-stack, integração das APIs REST, depuração de código e configuração de deploy serverless na Vercel.

---

## 📁 Estrutura de Arquivos

```text
nexsteam/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── favoritos.json   # É gerado quando adiciona alguma coisa na sua lista, não precisa criar o arquivo na raiz do projeto. 
├── LICENSE
├── package.json
├── package-lock.json
├── README.md
├── server.js
├── vercel.json
└── .gitignore
```

---

## 📝 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

<div align="center">
  <p>Gostou? Deixa uma estrela no repositório! ⭐️</p>
</div>
