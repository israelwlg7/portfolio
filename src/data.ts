// Tudo o que aparece no site fica aqui. Mudou telefone, projeto ou curso? Edite só este arquivo.
export const CONTATO = {
  whatsapp: '5592994108026',
  whatsappTexto: '(92) 99410-8026',
  email: 'israelshalon02@gmail.com',
  linkedin: 'https://www.linkedin.com/in/israel-shalon-71b457431/',
  github: 'https://github.com/israelwlg7',
}
export const zap = (msg: string) => `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(msg)}`

export const TRABALHOS = [
  {
    id: 'livro',
    video: true,
    nome: 'Desvendando os Mistérios de Israel',
    tipo: 'Página de venda de e-book',
    texto:
      'O Tabernáculo se monta em 3D conforme a pessoa rola a página, e o livro abre na tela. O preço acompanha sozinho o que está na plataforma de pagamento.',
    feito: ['React', 'Three.js', 'TypeScript'],
    link: 'https://livro-israel.vercel.app',
    dominio: 'livro-israel.vercel.app',
  },
  {
    id: 'estacionamento',
    video: false,
    nome: 'Vaga Conectada',
    tipo: 'Sistema de estacionamento, feito em equipe de seis',
    texto:
      'Mapa de vagas por setor, entrada e saída de veículos, cálculo da tarifa, registro de ocorrências e chat entre motorista e operador.',
    feito: ['Python', 'Django', 'JavaScript'],
    link: 'https://sistema-estacionamento-web.vercel.app',
    dominio: 'sistema-estacionamento-web.vercel.app',
  },
  {
    id: 'adoradores',
    video: true,
    nome: 'Projeto Adoradores',
    tipo: 'Site de movimento jovem de igreja',
    texto:
      'Uma casa na internet para o movimento de adoração da IPPM Amazonas: manifesto, galeria de fotos e os próximos encontros, com cenas que se formam na rolagem.',
    feito: ['React', 'Three.js', 'TypeScript'],
    link: 'https://projeto-adoradores.vercel.app',
    dominio: 'projeto-adoradores.vercel.app',
  },
]

const gh = (r: string) => `${CONTATO.github}/${r}`
export const SISTEMAS = [
  { nome: 'Mural de Vagas', texto: 'Publica vagas de emprego e estágio, com tipo de contrato, modalidade e nível.', link: gh('mural-vagas-django') },
  { nome: 'Controle de Estoque', texto: 'Produtos, categorias, quantidade e preço em um painel só.', link: gh('controle-estoque-django') },
  { nome: 'Gerenciador de Chamados', texto: 'Abre e acompanha pedidos de suporte técnico.', link: gh('gerenciador-chamados-django') },
  { nome: 'Mercadinho', texto: 'Catálogo de produtos com estoque e preço para mercado de bairro.', link: gh('mercadinho-django') },
  { nome: 'Cadastro de Usuários', texto: 'Cadastro e gestão de usuários com banco de dados.', link: gh('sistema-cadastro-django') },
]

export const PASSOS = [
  { nome: 'Conversa', texto: 'Você me conta o que faz e quem precisa te encontrar. Pode ser por áudio.' },
  { nome: 'Rascunho', texto: 'Desenho a página só com linhas. Você muda o que quiser antes de eu programar.' },
  { nome: 'Cor, letra e 3D', texto: 'O site ganha a cara do seu projeto, com movimento e cenas em 3D.' },
  { nome: 'No ar', texto: 'Testo no computador e no celular, publico e te mando o link.' },
]

export const CURSOS = [
  { nome: 'Programação Python', onde: 'SENAC', horas: 156 },
  { nome: 'HTML e CSS, criação de websites', onde: 'SENAC', horas: 36 },
  { nome: 'Python básico', onde: 'Fundação Bradesco', horas: 18 },
  { nome: 'Cloud Web Application Builder', onde: 'AWS Academy', horas: 12, link: 'https://www.credly.com/go/hypFBK0G' },
  { nome: 'Python', onde: 'Santander Open Academy', horas: 8 },
  { nome: 'Deep Learning com Python', onde: 'Ocean Brasil', horas: 6 },
  { nome: 'Front-end com React', onde: 'Ocean Brasil e Samsung', horas: 4 },
]

export const PEDIDOS = [
  { nome: 'Página de venda', msg: 'Oi, Israel! Vi seu portfólio e quero uma página para vender meu produto.' },
  { nome: 'Site para igreja ou evento', msg: 'Oi, Israel! Vi seu portfólio e quero um site para minha igreja ou evento.' },
  { nome: 'Site para meu negócio', msg: 'Oi, Israel! Vi seu portfólio e quero um site para o meu negócio.' },
  { nome: 'Sistema sob medida', msg: 'Oi, Israel! Vi seu portfólio e preciso de um sistema para organizar meu trabalho.' },
  { nome: 'Vaga ou estágio', msg: 'Oi, Israel! Vi seu portfólio e quero conversar sobre uma oportunidade.' },
]
