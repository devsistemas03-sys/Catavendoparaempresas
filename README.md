# Catavento para Empresas

Site de presentes corporativos: vitrine, montador de kit, carrinho e pedido pelo WhatsApp com fatura em PDF.
HTML, CSS e JavaScript puros. Não precisa instalar nada nem compilar para publicar.

## Ver no computador

    python3 -m http.server 8000

Depois abra http://localhost:8000.

## Onde mudar cada coisa

| Arquivo | O que tem |
| --- | --- |
| `js/dados.js` | Número do WhatsApp, endereço do site, pedido mínimo, kits, caixas e formas de pagamento |
| `js/precos.js` | Preços no Pix e no cartão |
| `js/produtos.js` | Produtos, cores e posição do logo |
| `js/dentro.js` | Fotos e detalhes de cada produto |
| `js/cena.js` | Montagem das caixas, da sacola e das malas |
| `js/pedido.js` | Código do pedido e mensagem do WhatsApp |
| `js/fatura.js` | Fatura em PDF |
| `js/site.js` | Funcionamento das telas |
| `css/site.css` | Visual |
| `index.src.html` | Textos e estrutura da página |

O `index.html` é gerado. Depois de editar o `index.src.html`, rode:

    python3 ferramentas/montar.py

## Antes de publicar em endereço próprio

Em `js/dados.js`:

1. Preencha `whatsapp` com 55, DDD e número, só com dígitos.
2. Troque `site` pelo endereço novo. Ele é usado no link da fatura que vai na mensagem do pedido.
