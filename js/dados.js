/* ============================================================
   CATAVENTO PARA EMPRESAS: textos, kits e regras da loja.
   Os produtos do fornecedor ficam em js/produtos.js.
   ============================================================ */
const LOJA = {
  whatsapp: "",            // só números, com 55 e DDD. Ex.: "5571999999999". Vazio: o WhatsApp pergunta para quem enviar.
  site: "https://claude.ai/artifact/WQUwR1QNNVaXi4NHkjiGnY",   // endereço do site, usado no link que abre o pedido na área da equipe
  minimo: 10,              // pedido mínimo por presente
  prototipo: false         // true mostra o aviso de protótipo no topo
};

/* Categorias da vitrine, na ordem das abas */
const CATEGORIAS = [
  ["kits", "Kits"],
  ["bolsas", "Bolsas & Mochilas"],
  ["termicas", "Canecas, copos e garrafas térmicas"],
  ["pastas", "Pasta para Notebook"],
  ["acessorios", "Agendas, blocos e acessórios"]
];

const ALCOOL = "Bebida alcoólica: venda só para maiores de 18 anos. Beba com moderação.";

/* Kits da Catavento. base: "tampa", "ima", "sacola" ou "livre" (sem embalagem, para malas grandes). tam: 0 pequena, 1 média, 2 grande, 3 extra grande (sacola: 1 ou 2; livre: 2).
   troca: outra peça que o cliente pode escolher no lugar do item n.
   itens: "id", "id:cor" ou "id:cor:logo" (logo: ver LOGO_PROD). A carta entra sozinha em todos, por cima de tudo. cod: uma letra ou número, sem repetir e sem mudar depois de publicar. */
const KITS = [
  { id:"chegada", cod:"c", nome:"Chegada", fundo:"#e3d3bb", frase:"Café, copo e caderno para o primeiro dia.", uso:"Novos funcionários e novos clientes",
    base:"tampa", cor:"marinho", tam:2, itens:["cafe:especial","copo-280:verde","caderno"], troca:{ n:1, com:"caneca", nome:"Copo ou caneca?" } },
  { id:"boa-mesa", cod:"m", nome:"Boa Mesa", fundo:"#e6c9bb", frase:"Tábua, vinho e o saca-rolhas para abrir na hora.", uso:"Clientes, sócios e parceiros",
    base:"sacola", tam:1, itens:["queijo","vinho-tinto:casillero","vinho-2"], nota:ALCOOL },
  { id:"jornada", cod:"j", nome:"Jornada", fundo:"#c3d1de", frase:"Mochila com o que levar no primeiro dia.", uso:"Onboarding e equipes que viajam",
    base:"livre", tam:2, itens:["mochila:azul:2","garrafa-bicolor:azul","caderno"] },
  { id:"pausa", cod:"p", nome:"Pausa", fundo:"#cfd8c4", frase:"Para lembrar a equipe de respirar.", uso:"Dia da Mulher e datas de cuidado com a equipe",
    base:"tampa", cor:"offwhite", tam:0, itens:["saches:camomila","caneca","infusor"], troca:{ n:1, com:"copo-280:branco", nome:"Caneca ou copo?" } },
  { id:"embarque", cod:"e", nome:"Embarque", fundo:"#bfd6dc", frase:"Mala de mão resolvida.", uso:"Viagens de premiação, convenções e equipe comercial",
    base:"livre", tam:2, itens:["bolsa-viagem:branco:2","viagem:cinza","necessaire:azulclaro","garrafa-bambu:cinzaclaro"] },
  { id:"brinde", cod:"b", nome:"Brinde", fundo:"#ead9a8", frase:"Do verbo brindar.", uso:"Contrato fechado, meta batida, aniversário da empresa",
    base:"tampa", cor:"marinho", tam:2, itens:["espumante:chandon","tacas"], nota:ALCOOL + " Também dá para escolher a garrafa sem álcool." },
  { id:"domingo", cod:"d", nome:"Domingo", fundo:"#dccfae", frase:"Sai do escritório direto para a churrasqueira.", uso:"Dia dos Pais, metas batidas e confraternização",
    base:"tampa", cor:"preto", tam:3, itens:["churrasco","garrafa-canudo:preto"] },
  { id:"mesa-nova", cod:"n", nome:"Mesa Nova", fundo:"#d3d8de", frase:"Para quem trocou de cargo, de sala ou de cidade.", uso:"Promoções, novos líderes e trabalho remoto",
    base:"sacola", tam:1, itens:["pasta-13:cinza:2","garrafa-trava:preto","caderno"] },
  { id:"fim-de-ano", cod:"f", nome:"Fim de Ano", fundo:"#d9c3b4", frase:"A edição principal do ano, em quantidade limitada.", uso:"Fechamento do ano com equipe e clientes",
    base:"tampa", cor:"verde", tam:2, itens:["vinho-tinto:casillero","vinho","tacas-vinho"], nota:ALCOOL,
    aviso:"Pedidos a partir de agosto", mensagem:"Oi! Quero ser avisado quando abrirem os pedidos do presente Fim de Ano da Catavento." }
];

/* Opções do montador. Não mude a ordem depois de publicar: o código do pedido usa a posição. */
const CAIXAS = { tampa:"Caixa com tampa solta", ima:"Caixa com tampa de ímã" };
const CORES_CAIXA = [["marinho","Azul-marinho","#0b2f47"],["offwhite","Off-white","#ece6d8"],["nevoa","Azul névoa","#9db0c0"],["preto","Preto","#1c1d1f"],["vinho","Vinho","#5a1522"],["verde","Verde","#1d4030"],["kraft","Kraft","#b98f63"]];
const FITAS = [["Sem fita",""],["Branca","#f4f1ea"],["Azul-marinho","#0b2f47"],["Vinho","#7a1c2d"],["Dourada","#c39a4b"],["Verde","#2d6a4a"]];
const LOGO_LUGAR = ["Sem logo","Centro","Canto","Rodapé"];
const LOGO_TAM = ["Pequena","Média","Grande"];
const LOGO_COR = [["Branco","#ffffff"],["Azul-marinho","#002b43"],["Dourado","#c39a4b"],["Tom sobre tom",""],["Cores originais",""]];
/* Logo nos produtos: 0 = sem logo; 1 a 3 = primeira posição (pequeno, médio, grande); 4 a 6 = segunda posição */
const LOGO_PROD = ["Pequeno","Médio","Grande"];
const POSICOES = { garrafa:["Na horizontal","Na vertical"], outros:["No centro","No canto"] };
/* Tamanhos internos da caixa em cm (exemplo): nome, largura, profundidade. Todas têm cerca de 10 cm de altura. */
const TAMANHOS = [["Pequena",26,20],["Média",34,26],["Grande",46,35.2],["Extra grande",52,39.8]];
/* Não cabem em caixa nem na sacola: vão soltos, com a carta */
const GRANDES = ["mochila","bolsa-viagem"];
/* Arrumação feita à mão, com folga entre as peças: "produtos em ordem alfabética|tamanho" = centro x, centro y (cm) e se vai deitado */
const ARRANJOS = {
  "queijo,vinho-2,vinho-tinto|3":{ "vinho-tinto":[19.5,8.6,1], "vinho-2":[43.2,8.8,0], queijo:[26,26.6,0] },
  "churrasco,garrafa-canudo|3":{ churrasco:[21.2,19.9,0], "garrafa-canudo":[45.6,19.9,0] },
  "espumante,tacas|2":{ espumante:[23,7.4,1], tacas:[23,22.4,0] },
  "tacas-vinho,vinho,vinho-tinto|2":{ "vinho-tinto":[19,6.6,1], "tacas-vinho":[13.6,22,0], vinho:[36.2,21.6,0] }
};
/* Kits sem embalagem: largura da cena em cm e, para cada peça, centro x, distância do chão até o pé (cm) e escala. Do fundo para a frente. */
const SOLTOS = {
  "caderno,garrafa-bicolor,mochila":{ L:60, p:{ mochila:[30,5.6,1], caderno:[14.4,3,1], "garrafa-bicolor":[46.2,3,1], carta:[31.5,1.4,.95] } },
  "bolsa-viagem,garrafa-bambu,necessaire,viagem":{ L:70, p:{ "bolsa-viagem":[35,10.5,1], viagem:[13.6,3.4,.8], necessaire:[36.4,2.4,.86], "garrafa-bambu":[52.6,3.4,1], carta:[61.4,1.6,.88] } }
};
const MAX_ITENS = 6;
/* Sacola de papel, em cm (exemplo): nome, largura, profundidade, altura, máximo de itens */
const SACOLAS = [null,["Média",32,14,38,4],["Grande",45,20,50,6]];
/* Altura, largura e profundidade em cm dos produtos que só vão em sacola. Bolsas vazias vão dobradas. */
const VOLUME = { "mochila":[44,27.5,12], "bolsa-feltro":[28,37.5,8], "bolsa-viagem":[29,50,10], "termica-couro":[20,23,13], "termica-dupla":[19.5,21.5,13.5], "termica-expansivel":[26,25.5,12], "sacola-lona":[30.5,40,3],
  "termica-juta":[34,34,6], "termica-modular":[29,26.5,14],
  "viagem":[29.3,31.8,10], "pasta-15":[29,40,5], "pasta-13":[23.3,32.5,2.7], "pasta-feltro":[37.5,39.5,7.5], "garrafa-xicaras":[25.5,16,7.2], "drink":[27.5,17.3,12.1], "executivo-garrafa":[31.6,29.8,8], "executivo-copo":[27.7,32,9] };
/* Profundidade em cm do que não é redondo, para a conta da sacola */
const FUNDO = { churrasco:6, "churrasco-madeira":3, "executivo-bambu":3, "executivo-caderneta":2.2, vinho:5, "vinho-2":2.9, queijo:3, necessaire:8, cafe:7, saches:7, tacas:11, "tacas-vinho":9, infusor:4, caderno:1.5, agenda:2, "bloco-liso":1.2, "bloco-rec":1.2 };
/* Formas de pagamento que o cliente escolhe. A que começa com "Cartão" usa o preço do cartão. */
const PAGAMENTOS = ["Pix","Cartão em até 3x sem juros"];

/* Textos de partida da carta */
const CARTAS = {
  "Boas-vindas":"Que bom ter você aqui.\n\nPrimeiro dia tem nome novo para decorar, senha para criar e café para encontrar. O café a gente já resolveu.\n\nO resto a gente descobre junto.",
  "Novo cliente":"Obrigado por escolher trabalhar com a gente.\n\nDaqui para a frente, o seu projeto também é assunto da nossa mesa. Esta caixa é para a primeira conversa.\n\nConte com a nossa equipe.",
  "Conquista":"Deu certo, e teve muito trabalho seu nisso.\n\nAntes de abrir a próxima planilha, abra esta caixa. A meta nova pode esperar até amanhã.\n\nParabéns.",
  "Cuidado":"Hoje a reunião é com a xícara.\n\nSepare dez minutos, deixe o celular longe e aproveite a pausa. Você cuida de muita coisa por aqui. Hoje é a nossa vez.\n\nCom carinho."
};
