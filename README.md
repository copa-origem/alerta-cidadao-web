<h1 align="center">Alerta Cidadão</h1>

<p align="center">
  Problemas da cidade no mapa, conferidos por quem usa.
</p>

<p align="center">
  <strong>Português</strong> · <a href="README.en.md">English</a> · <a href="https://alerta-cidadao.rafaelrangelalmeida.com/">Abrir o site</a> · <a href="https://github.com/copa-origem/alerta-cidadao-api">Código da API</a>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Socket.IO" src="https://img.shields.io/badge/Socket.IO-010101?logo=socketdotio&logoColor=white">
  <img alt="Firebase" src="https://img.shields.io/badge/Firebase-DD2C00?logo=firebase&logoColor=white">
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white">
</p>

![Mapa de Salvador no Alerta Cidadão, com quatro ocorrências marcadas](public/map.jpg)

Buraco, poste apagado, lixo acumulado: a pessoa marca no mapa, e outras confirmam ou desmentem. Quando três dizem que o problema não existe, o alerta some.

Este repositório é o site. As regras, os votos e os relatórios ficam na [API](https://github.com/copa-origem/alerta-cidadao-api).

## O que dá pra fazer

| Ação | Precisa entrar? |
|---|---|
| Ver as ocorrências no mapa | Não |
| Receber as mudanças do mapa ao vivo | Sim |
| Registrar um problema, com local e foto opcional | Sim |
| Confirmar ou desmentir uma ocorrência | Sim |
| Gerar um relatório em PDF, com filtros | Sim |

<p align="center">
  <img width="36%" alt="Tela inicial no celular" src="docs/home-mobile.png">
  &nbsp;&nbsp;
  <img width="36%" alt="Filtros do relatório no celular" src="docs/report-mobile.png">
</p>

## Arquitetura

```mermaid
flowchart LR
    U["Navegador"] -->|páginas| V["Next.js na Vercel"]
    U -->|login| F["Firebase Auth"]
    U -->|mapa| G["Google Maps"]
    U <-->|REST e WebSocket| A["API · NestJS"]
```

O navegador fala direto com a API. O login gera um token do Firebase, que vai junto em cada ação protegida e na conexão do WebSocket.

## Decisões que podiam ter sido outras

<details>
<summary><strong>O mapa muda sem recarregar</strong></summary>
<br>

A lista completa é buscada uma vez. Depois, cada problema criado ou removido chega sozinho por WebSocket, sem baixar tudo de novo.

</details>

<details>
<summary><strong>O relatório tem prazo</strong></summary>
<br>

O PDF é gerado em segundo plano e chega por WebSocket. Se nada chegar em 60 segundos, a tela avisa e libera uma nova tentativa. Sem conexão ao vivo, o pedido nem é enviado, porque a resposta não teria como voltar.

</details>

<details>
<summary><strong>O erro diz o que aconteceu</strong></summary>
<br>

Todas as chamadas passam por um só lugar, [`lib/api.ts`](lib/api.ts), que troca o código HTTP por uma frase útil. Um voto repetido vira "Você já votou nesse problema", e não um erro genérico.

</details>

## Como rodar

Você precisa de Node 24, um projeto no [Firebase](https://firebase.google.com) e uma chave do [Google Maps](https://developers.google.com/maps/documentation/javascript/get-api-key).

```bash
git clone https://github.com/copa-origem/alerta-cidadao-web.git
cd alerta-cidadao-web
npm install
```

Crie o `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
NEXT_PUBLIC_API_KEY=
NEXT_PUBLIC_AUTH_DOMAIN=
NEXT_PUBLIC_PROJECT_ID=
NEXT_PUBLIC_STORAGE_BUCKET=
NEXT_PUBLIC_MESSAGING_SENDER_ID=
NEXT_PUBLIC_APP_ID=
```

Fora as duas primeiras, todas vêm da configuração do app web no Firebase. Use o mesmo projeto do Firebase na API.

```bash
npm run dev -- -p 3001
```

O site abre em http://localhost:3001. A porta 3000 fica para a [API](https://github.com/copa-origem/alerta-cidadao-api#como-rodar).

| Comando | O que faz |
|---|---|
| `npm run typecheck` | Confere os tipos |
| `npm run build` | Gera a versão de produção |

## Equipe

- **Rafael Rangel** · [Portfólio](https://portifolio.rafaelrangelalmeida.com/#alerta) · [LinkedIn](https://www.linkedin.com/in/rafael-rangel1/) · [GitHub](https://github.com/Rafael19722)
- **Daniel Mendonça**
- **Rafhael Andrade**

Sugestões e pull requests são bem-vindos.
