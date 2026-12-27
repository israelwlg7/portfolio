# Israel Shalon · Portfólio

Site no ar: **https://israel-shalon.vercel.app**

[![Abertura do portfólio: o nome Israel Shalon em 3D sobre o rio, ao pôr do sol](public/og.jpg)](https://israel-shalon.vercel.app)

Sou desenvolvedor em Manaus. O portfólio parte do encontro das águas: o Rio Negro representa os sistemas em Python e Django, o Solimões representa os sites. Conforme a página rola, a câmera desce para dentro do rio e as cenas se montam.

## O que tem na página

- **Abertura:** nome em 3D sobre a água, com reflexo.
- **Trabalhos:** notebook e celular em 3D mostrando três sites publicados.
- **Um site por dentro:** as etapas de um projeto, em camadas.
- **Sistemas em Django:** cinco maquetes 3D que se montam peça por peça.
- **Contato:** cada tipo de pedido traz um objeto 3D e monta a mensagem do WhatsApp.

## Feito com

React, TypeScript, Three.js, Tailwind CSS, Lenis e Vite. A água e a luz são shaders escritos para este site.

## Rodar no computador

Precisa do Node.js instalado.

```bash
npm install
npm run dev
```

Para gerar a versão final e testar com ela:

```bash
npm run build
npm run preview
```

## Onde fica cada coisa

| Arquivo | O que faz |
| --- | --- |
| `src/data.ts` | Textos, contatos, projetos e cursos |
| `src/mundo/Mundo.ts` | Cena 3D e movimento conforme a rolagem |
| `src/mundo/agua.ts` | Shader da água |
| `src/mundo/pecas.ts` | Letras, notebook, celular e peixes |
| `src/mundo/maquetes.ts` | Maquetes dos sistemas e objetos do contato |
| `vercel.json` | Cabeçalhos de segurança |

## Contato

[LinkedIn](https://www.linkedin.com/in/israel-shalon-71b457431/) · [GitHub](https://github.com/israelwlg7) · israelshalon02@gmail.com
