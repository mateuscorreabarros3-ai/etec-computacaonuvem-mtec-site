# 🍲 Cozinha Falada

Site de receitas simples, feito para pessoas idosas:

- **Letra grande** com ajuste de tamanho (botões A− e A+)
- **Modo de alto contraste** (fundo preto com letras brancas e amarelas)
- **Leitura em voz alta** da receita inteira ou de um passo só, com destaque no trecho que está sendo lido e controle de velocidade
- **Modo passo a passo**: um passo por vez, em letra bem grande, lido em voz alta automaticamente
- **Comandos de voz** no passo a passo: diga "próximo", "voltar", "repetir" ou "parar" (Chrome e Edge)
- A tela **não apaga** durante o passo a passo, nos navegadores que permitem
- Lista de ingredientes para ir marcando, busca por nome ou ingrediente e receitas favoritas
- As preferências ficam salvas no próprio navegador

É um **site estático** (só HTML, CSS e JavaScript, sem servidor e sem bibliotecas externas), pronto para o **GitHub Pages**.

## Estrutura

```
cozinha-falada/
├── index.html        → página principal
├── css/style.css     → aparência
├── js/receitas.js    → as receitas (edite aqui)
├── js/app.js         → funcionamento do site
├── .nojekyll         → avisa o GitHub Pages para publicar os arquivos como estão
└── README.md
```

## Como publicar no GitHub Pages

1. Crie um repositório novo no GitHub (por exemplo, `cozinha-falada`), público.
2. Envie todos os arquivos desta pasta para a raiz do repositório, mantendo as pastas `css` e `js`.
   Pelo site do GitHub: **Add file → Upload files** e arraste o conteúdo da pasta.
   O arquivo `.nojekyll` é oculto: se ele não aparecer, crie um arquivo vazio com esse nome pelo **Add file → Create new file**.
3. No repositório, vá em **Settings → Pages**.
4. Em **Source**, escolha **Deploy from a branch**, selecione a branch `main` e a pasta `/ (root)`. Clique em **Save**.
5. Depois de um ou dois minutos, o site fica disponível em
   `https://SEU-USUARIO.github.io/cozinha-falada/`.

Cada novo commit na branch `main` atualiza o site automaticamente.

## Como adicionar ou editar receitas

Abra `js/receitas.js`, copie um dos blocos `{ ... }`, cole no final da lista e troque os textos.
O `id` deve ser único, sem acentos nem espaços (ex.: `bolo-de-fuba`).
A `categoria` pode ser `doces`, `salgados` ou `sopas`.

Dica: escreva as medidas por extenso ("colher de sopa", "gramas"). Assim a leitura em voz alta fica mais natural.

## Formulário de contato

A página **Fale conosco** (`#/contato`) valida tudo em JavaScript antes de enviar:

- **Obrigatórios:** nome, e-mail, assunto e mensagem (telefone é opcional)
- **E-mail:** precisa estar no formato `nome@exemplo.com.br`, sem espaços
- **Telefone:** se preenchido, precisa ter DDD + número (10 ou 11 dígitos); a máscara `(11) 91234-5678` é aplicada sozinha
- **Mensagem:** entre 10 e 1000 letras, com contador
- Os erros aparecem em texto ao lado de cada campo e numa lista no topo, com links que levam até o campo
- Um campo invisível bloqueia robôs de spam

Como o site é estático, ele **não tem servidor para receber as mensagens**. Escolha um destino no início do `js/app.js`:

```js
const CONTATO = {
  endpoint: '', // serviço de formulários, ex.: 'https://formspree.io/f/SEU_CODIGO'
  email: ''     // ou um e-mail: abre o aplicativo de e-mail da pessoa com a mensagem pronta
};
```

- **endpoint** (recomendado): crie um formulário gratuito em um serviço como o [Formspree](https://formspree.io) e cole o endereço que ele fornecer. As mensagens chegam no seu e-mail.
- **email**: não precisa de cadastro, mas depende de a pessoa ter um aplicativo de e-mail configurado no aparelho.
- **Os dois vazios**: modo demonstração. O formulário valida, mas a mensagem não vai para lugar nenhum.

## Testar no computador

Basta abrir o `index.html` no navegador. A leitura em voz alta funciona assim.
Os **comandos de voz** usam o microfone e só funcionam com o site publicado em `https://` (como no GitHub Pages) ou em um servidor local, por exemplo:

```bash
python3 -m http.server 8000
# depois abra http://localhost:8000
```

## Compatibilidade

| Recurso | Chrome / Edge | Safari | Firefox |
|---|---|---|---|
| Leitura em voz alta | ✅ | ✅ | ✅ |
| Comandos de voz | ✅ | Parcial | ❌ (o botão não aparece) |
| Manter a tela acesa | ✅ | ✅ (versões recentes) | ✅ (versões recentes) |

A voz usada é a voz em português instalada no aparelho, então o som pode mudar entre celular e computador.
