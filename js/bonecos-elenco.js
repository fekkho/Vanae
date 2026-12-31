// O ELENCO: todo mundo do jogo no estilo novo (heróis, moradores, crianças e o Encapuzado).
// O motor (letras, cores, animações) fica em js/bonecos.js. Aqui ficam só desenhos e a lista de gente.
//
// COMO MEXER EM ALGUÉM: ache o nome lá embaixo, em GENTE, e troque peças ou cores.
//   cabelo: curto, baguncado, penteado, careca, longo, comprido, coque, rabo, tranca, cacheado, chanel
//   elmo:   tricornio, lobo, bandana, sombreiro, palha, boina, touca, mago, capuz, capacete, crista, coroa, tiara, peludo, nenhum
//   barba:  cheia, curta, longa, bigode, cavanhaque, nenhuma
//   corpo:  camisa, colete, avental, nu, vestido, casaco, tabardo, manto, placa
//   saia:   longa, manto, curta, tabardo, casaco, avental, longaAvental, nenhuma
//   porte:  adulto, mulher, forte, crianca (e anao)
(() => {
  const B = window.VA.bonecos;
  const iguais = (m, ex) => ({ frente: m, lado: m, costas: m, ...ex });

  // ---------- peças ----------
  const pecas = {
    cabelo: {
      baguncado: {
        frente: ['..jHj.jHj.', '.jHHHjjHjJ', 'jHHjHHjjjJ', 'jHjjjjHjJJ', 'jjjSjjSjjJ'],
        lado: ['..jHjjHj..', '.jHHHjjjjJ', 'jHHHjjjjJJ', 'jHjjjjjjJJ', 'jjSjjjjjJJ'],
        costas: ['..jHj.jHj.', '.jHHHjjHjJ', 'jHHjjHjjjJ', 'jHjjjjjjJJ', 'jHjjHjjjJJ'],
      },
      penteado: {
        frente: ['...jjHj...', '.jHHHjjjJ.', 'jHHjjjjjjJ', 'jHSSSSSjjJ', 'jSSSSSSSJJ'],
        lado: ['...jHHj...', '.jHHHjjjJ.', 'jHHjjjjjJJ', 'jSjjjjjjJJ', 'SSSjjjjjJJ'],
        costas: ['...jHjj...', '.jHHjjjjJ.', 'jHHjjjjjjJ', 'jHjjjjjjJJ', 'jjjjjjjjJJ'],
      },
      comprido: { // homem de cabelo comprido, até o ombro
        frente: ['...jHjj...', '.jHHHjjjJ.', 'jHHjHjjjjJ', 'jHjjjHjjJJ', 'jjSjSSjSJJ'],
        lado: ['...jHHjj..', '.jHHHHjjJ.', 'jHHHjjjjJJ', 'jHHjjjjjJJ', 'jSjjjjjjJJ'],
        costas: ['...jHjj...', '.jHHHjjjJ.', 'jHHHjjjjjJ', 'jHHjjjjjJJ', 'jHjjHjjjJJ'],
        frenteMais: ['j........J', 'j........J', 'jj......jJ', 'jj......JJ', 'jj......JJ', 'jJ......JJ'],
        ladoMais: ['.......jJJ', '.......jJJ', '......jjJJ', '......jjJJ', '......jjJJ', '.......jJJ'],
        costasMais: ['jHjjHjjjJJ', 'jHjjHjjjJJ', 'jHjjjHjjJJ', 'jjjjjHjjJJ', '.jjHjjjJJ.', '.jJjjJjJJ.'],
      },
      longo: {
        dx: -1,
        frente: ['....jHHj....', '..jHHHHjjJ..', '.jHHjHHjjjJ.', '.jHjjjHHjjJ.', 'jjjSSSjHjJJJ'],
        lado: ['....jHHj....', '..jHHHHjjJ..', '.jHHHjHjjjJ.', '.jHHjjHjjjJ.', '.jSjjjHjjjJJ'],
        costas: ['....jHHj....', '..jHHHjjjJ..', '.jHHHjjjjjJ.', '.jHHjjHjjjJ.', 'jjHjjjHjjjJJ'],
        frenteMais: ['jj........JJ', 'jH........jJ', 'jH........jJ', 'jHj......jJJ', 'jHj......jJJ', 'jjj......JJJ', '.jj......JJ.', '..j......J..'],
        ladoMais: ['.......jjjJJ', '.......jHjJJ', '.......jHjjJ', '.......jHjjJ', '.......jHjJJ', '........jjJJ', '........jjJ.', '.........J..'],
        costasMais: ['jHHjjjHjjjJJ', 'jHjjjjHjjjJJ', 'jHjjHjjjjjJJ', 'jHjjHjjjjJJJ', 'jjjjHjjjjJJJ', '.jjjjjjHjJJ.', '.jJjjJjjJJ..', '...JjJjJ....'],
      },
      coque: {
        frente: ['...jHjJ...', '...jjJJ...', '.jHHHjjjJ.', 'jHHjjjjjjJ', 'jHjSSSSjjJ', 'jjSSSSSSJJ'],
        lado: ['......jHj.', '...jHHjJJ.', '.jHHHjjjJJ', 'jHHHjjjjJJ', 'jHjjjjjjJJ', 'jSSjjjjjJJ'],
        costas: ['...jHjJ...', '..jHjjJJ..', '.jHjJJjjJ.', 'jHHjjjjjjJ', 'jHjjjjjjJJ', 'jHjjHjjjJJ'],
      },
      rabo: {
        frente: ['...jHHj...', '.jHHHjjjJ.', 'jHHjHjjjjJ', 'jHjSSHjjjJ', 'jjSSSSjSJJ'],
        lado: ['...jHHjj..', '.jHHHHjjJ.', 'jHHHjjjjJJ', 'jHjjjjjjJJ', 'jSSjjjjjJJ'],
        costas: ['...jHjj...', '.jHHHjjjJ.', 'jHHjjjjjjJ', 'jHjjjjjjJJ', 'jHjjjjjjJJ'],
        ladoMais: ['.........yo.', '.........jHj', '..........jJ', '..........jJ', '..........jJ', '.........jJ.', '.........J..'],
        costasMais: ['....yyyo..', '...jHjjJ..', '...jHjjJ..', '...jHjJJ..', '...jHjJ...', '...jjjJ...', '....jJ....', '....J.....'],
      },
      tranca: {
        frente: ['...jHHj...', '.jHHHjjjJ.', 'jHHjHjjjjJ', 'jHjjSSHjjJ', 'jjSSSSSjJJ'],
        lado: ['...jHHjj..', '.jHHHHjjJ.', 'jHHHjjjjJJ', 'jHjjjjjjJJ', 'jSjjjjjjJJ'],
        costas: ['...jHjj...', '.jHHHjjjJ.', 'jHHjjjjjjJ', 'jHjjjjjjJJ', 'jHjjjjjjJJ'],
        frenteMais: ['j........J.', 'j........J.', '.........jJ', '........jHJ', '........jJ.', '........HjJ', '........jJ.', '........yo.', '.........J.'],
        ladoMais: ['', '', '........jJJ', '.......jHJ.', '.......jJ..', '.......HjJ.', '.......jJ..', '.......yo..'],
        costasMais: ['', '', '', '...jHjJ...', '....HJ....', '...jHjJ...', '....HJ....', '...jHjJ...', '....yo....', '....jJ....'],
      },
      cacheado: {
        dx: -1,
        frente: ['...jHjHjj...', '.jHjHHjHjjJ.', 'jHHjHjjHjjJJ', 'jHjHjjHjjjJJ', 'HjjjSjHjSjJJ'],
        lado: ['...jHjHjj...', '.jHjHHjHjjJ.', '.HHjHjjHjjJJ', '.HjHjjHjjjJJ', '.jHSjHjjHjJJ'],
        costas: ['...jHjHjj...', '.jHjHHjHjjJ.', 'jHHjHjjHjjJJ', 'jHjHjjHjjjJJ', 'HjjHjjHjjjJJ'],
        frenteMais: ['jH........jJ', 'Hj........JJ', 'jH........jJ', 'jHj......jJJ', 'Hjj......JjJ', '.jJ......JJ.'],
        ladoMais: ['......jHjjJJ', '......HjjHjJ', '.......jHjjJ', '.......jjHJJ', '.......HjjJJ', '........jJJ.'],
        costasMais: ['jHjHjjHjjjJJ', 'HjjjHjjHjjJJ', 'jHjHjjjjHjJJ', 'jjHjjHjjjJJJ', 'HjjjjjjHjjJJ', '.jJjjJjjJJJ.'],
      },
      chanel: {
        dx: -1,
        frente: ['....jHHj....', '..jHHHHjjJ..', '.jHHHHjjjjJ.', '.jHHjjjjjjJ.', 'jjHjjjjHjjJJ'],
        lado: ['....jHHj....', '..jHHHHjjJ..', '.jHHHjjjjjJ.', '.jHHjjjjjjJ.', '.jjjjjHjjjJJ'],
        costas: ['....jHHj....', '..jHHHjjjJ..', '.jHHHjjjjjJ.', '.jHHjjHjjjJ.', 'jjHjjjHjjjJJ'],
        frenteMais: ['jj........JJ', 'jH........jJ', 'jH........jJ', 'jHj......jJJ', '.jj......JJ.'],
        ladoMais: ['.......jjjJJ', '.......jHjJJ', '......jjHjjJ', '......jjHjJJ', '.......jjJJ.'],
        costasMais: ['jHHjjjHjjjJJ', 'jHjjjjHjjjJJ', 'jHjjHjjjjjJJ', 'jjjjHjjjjJJJ', '.jJjjjJjjJJ.'],
      },
    },

    rosto: {
      tapaolho: { // tapa-olho de pirata, no olho esquerdo dele: de perfil, só aparece de um lado
        outroLado: true,
        frente: ['JsqqS2222J', 'ss12S222sz', 'ss13SS2ssz', '.sSSszSSz.', '..sSRRsz..'],
        lado: ['2222SSjjJJ', '.222s2jjJJ', 'SS2SSS2jJk', '.sSSssJk.', '.sRSssz...'],
        costas: ['jHjjjjjjJJ', 'jjHjjHjjJk', '.jjHjjjJk.', '..jJjjJk..', '...zssz...'],
        piscaFrente: ['JsSSS2222J', 'ssqqS222sz', 'ss22SS2ssz', '.sSSszSSz.', '..sSRRsz..'],
        piscaLado: ['2222SSjjJJ', '.222s2jjJJ', 'SS2SSS2jJk', '.sSSssJk.', '.sRSssz...'],
      },
      mulher: { // cílios, sem sobrancelha pesada, boca menor
        frente: ['JsSSSSSSsJ', 'ss22SS22sz', 'ss13SS31sz', '.sSSszSSz.', '..sSRRsz..'],
        lado: ['.SSSSSjjJJ', '.S22SzjjJJ', 'SS31SSsjJk', '.sSSSssJk.', '.sRSssz...'],
        costas: ['jHjjjjjjJJ', 'jjHjjHjjJk', '.jjHjjjJk.', '..jJjjJk..', '...zssz...'],
        piscaFrente: ['JsSSSSSSsJ', 'ssSSSSSSsz', 'ss22SS22sz', '.sSSszSSz.', '..sSRRsz..'],
        piscaLado: ['.SSSSSjjJJ', '.SSSSzjjJJ', 'SS22SSsjJk', '.sSSSssJk.', '.sRSssz...'],
      },
      vulto: { // só dois olhos acesos no escuro do capuz
        frente: ['.ZZZZZZZZ.', 'ZZZZZZZZZZ', 'ZZ13ZZ31ZZ', '.Z33ZZ33Z.', '..ZZZZZZ..'],
        lado: ['.ZZZZZZZZ.', '.ZZZZZZZZ.', 'ZZ31ZZZZZ.', '.Z33ZZZZ..', '.ZZZZZZ...'],
        costas: ['..........', '..........', '..........', '..........', '...ZZZZ...'],
        piscaFrente: ['.ZZZZZZZZ.', 'ZZZZZZZZZZ', 'ZZZZZZZZZZ', '.Z33ZZ33Z.', '..ZZZZZZ..'],
        piscaLado: ['.ZZZZZZZZ.', '.ZZZZZZZZ.', 'ZZZZZZZZZ.', '.Z33ZZZZ..', '.ZZZZZZ...'],
      },
    },

    barba: {
      longa: {
        frente: ['p........q', 'pPPsSzpPpq', 'pPPPzzPPpq', 'pPpPRRppqq', '.pPPppppq.', '.pPPpppqq.', '..pPPppq..', '..pPpqq...', '...pPq....'],
        lado: ['', '...PPpq...', '.PPPPpqq..', '.pRRppqq..', '.PPpPpqq..', '.PPpppqq..', '..PPppq...', '..pPpq....', '...pq.....'],
      },
      bigode: {
        frente: ['', '..PPzzpq..', '.PP....pq.'],
        lado: ['', '.PPp......', 'P..p......'],
      },
      cavanhaque: {
        frente: ['', '..PpzzpP..', '..psRRsq..', '....pq....', '....pq....'],
        lado: ['', '.Pp.......', '.RSs......', '.Pp.......', '.p........'],
      },
    },

    // os que têm "esconde" cobrem o cabelo comprido
    elmo: {
      lobo: { // capuz de lobo do Ragnar: orelhas, olhos, focinho e dentes em cima da testa
        dx: -1, esconde: true, soDePe: true,
        frente: ['.AB......BC.', '.AyB....ByC.', '.AABBBBBBCC.', 'AABBBABBBBCC', 'ABYoBAABoYCD', 'AABBAABBBCCD', '.CBBBooBBCD.'],
        lado: ['......AB....', '.....AByC...', '..AABBBBCC..', '.AAYoBBBBCC.', 'oABBBBBBBCCD', 'BBBBBBBBBCCD', 'DDCCCBBBBCCD'],
        costas: ['.AB......BC.', '.ABB....BCC.', '.AABBBBBBCC.', 'AABBBBBBBBCC', 'AABBBCBBBBCD', 'AABBBCBBBCCD', 'AABBCBBBBCCD'],
        frenteMais: ['ABO.O..O.OCD', 'AB........CD', 'AAB......CCD', '.AB......CD.', '.AAB....CCD.', '..AB....CD..'],
        ladoMais: ['O.O..ABBBCCD', '.....ABBBCCD', '.....AABBCCD', '....AABBCCD.', '....ABBBCCD.', '...AABBCCD..'],
        costasMais: ['AABBBBBBBCCD', 'AABBBCBBBCCD', 'AABBBCBBBCCD', '.AABBCBBCCD.', '..ABBCBBCD..', '..AABBBCCD..'],
      },
      bandana: { // lenço de pirata com nó atrás
        frente: ['...AABB...', '.AABBBYBC.', 'AAYBBBBBCC', 'ABBBYBBYCD', 'DCCCCCCCDD'],
        lado: ['...AABB......', '.AABYBBCC....', 'AABBBBBBCC...', 'AYBBYBBBCDAB.', 'DCCCCCCCDD.BC'],
        costas: ['...AABB...', '.AABYBBCC.', 'AABBBBYBCC', 'AYBBBBBBCD', 'DCCCABCCDD'],
        ladoMais: ['..........B.C', '..........B..'], costasMais: ['....AC....', '...AB.C...', '...A..C...', '......C...'],
      },
      tricornio: {
        dx: -2,
        frente: ['....AABBCC....', '...AABBBBCC...', '.B.ABBBBBCC.D.', 'BAABBBYYBBCCCD', 'yBBBBByyBCCCCo', '..yyyyyyyyyo..'],
        lado: ['.....AABCC....', '....AABBBCC...', '..BAABBBBCCDD.', '.BAABBBBBCCCCD', 'yBBBBBBBBCCCCo', '.yyyyyyyyyyoo.'],
        costas: ['....AABBCC....', '...AABBBBCC...', '.B.ABBBBBCC.D.', 'BAABBBBBBBCCCD', 'yBBBBBBBBCCCCo', '.yyyyyyyyyyyo.'],
      },
      gorro: { // gorro de lã com pompom
        ...iguais(['....YY....', '...YYyy...', '...ABBC...', '..ABABBC..', '.AABABBCC.', 'ABAABABBCC', 'YYyYYyYYyy']),
      },
      palha: {
        dx: -2,
        ...iguais(['.....AABB.....', '....AABABC....', '....AABBBC....', '....yyyyyo....', '.AABBABBABCCD.', 'AABABBABBABCCD']),
      },
      sombreiro: { // chapéu mexicano (item Alpha Teste): serve em todo mundo e sai da cabeça na hora de dormir
        dx: -4, soDePe: true,
        ...iguais(['.......AABC.......', '......AABBCC......', '......ABBBBC......', '.....+#*#*#*+.....', 'A....=%=%=%=%....C', 'BA..AABBBBBBCC..CD', '*BAABBBBBBBBBBCCD*', '#*=#*=#*=#*=#*=#*=', '.DCCDDDDDDDDDDCCD.']),
      },
      boina: {
        dx: -1,
        frente: ['.........YY.', '...AABBC.Yy.', '.AABBBBBCyy.', 'AABBBBBBCCo.', 'DCCCCCCCCCDD', '.jjSSSSSSJJ.'],
        lado: ['.........YY.', '...AABBC.Yy.', '.AABBBBBCyy.', 'AABBBBBBCCo.', 'DCCCCCCCCCDD', '.jSSjjjjjJJ.'],
        costas: ['..YY........', '..yY.ABBC...', '..yyBBBBBCC.', '..oBBBBBBCCD', 'DCCCCCCCCCDD', '.jHjjHjjjJJ.'],
      },
      touca: {
        frente: ['..AAB.BC..', '.AABBABBC.', 'AABBBABBCC', 'ABBBBBBBCD', '.BBCBBCCD.', '.ABBBBBCC.', 'jjSSSSSSJJ'],
        lado: ['..AAB.BC..', '.AABBABBC.', 'AABBBABBCC', 'ABBBBBBBCD', '.BBCBBCCD.', '.ABBBBBCC.', 'jSSjjjjjJJ'],
        costas: ['..AAB.BC..', '.AABBABBC.', 'AABBBABBCC', 'ABBBBBBBCD', '.BBCBBCCD.', '.ABBBBBCC.', 'jHjjjjjjJJ'],
      },
      mago: {
        dx: -2,
        ...iguais(['.......ABC....', '......ABBCC...', '......ABBC....', '.....AABBC....', '.....ABYBC....', '....AABBBCC...', '....yyyyyyo...', '.AABBBBBBBCCD.', 'AABBBBBBBBCCCD']),
      },
      capuz: {
        dx: -1, esconde: true,
        frente: ['....AABC....', '..AABBBBCC..', '.AABBBBBBCC.', 'AABBBBBBBCCD', 'AABCDDDDCCCD'],
        lado: ['....AABBC...', '..AABBBBCC..', '.AABBBBBBCC.', '.ABBBBBBBCCD', '.ADDBBBBBCCD'],
        costas: ['....AABC....', '..AABBBBCC..', '.AABBBBBBCC.', 'AABBBBBBBCCD', 'AABBBBBBBCCD'],
        frenteMais: ['AB........CD', 'AB........CD', 'AAB......CCD', '.AAB....CCD.', '..AB....CD..', '...ABBCCD...'],
        ladoMais: ['.....ABBBCCD', '.....ABBBCCD', '.....AABBCCD', '....AABBCCD.', '....ABBBCCD.', '...AABBCCD..'],
        costasMais: ['AABBBBBBBCCD', 'AABBBCBBBCCD', 'AABBBCBBBCCD', '.AABBCBBCCD.', '..ABBCBBCD..', '..AABBBCCD..'],
      },
      capuzSolto: { // capuz com o cabelo aparecendo dos dois lados do rosto (Rubina)
        dx: -1, esconde: true,
        frente: ['....AABC....', '..AABBBBCC..', '.AABBBBBBCC.', 'AABBDDDDBCCD', 'AABjHjjjjCCD'],
        lado: ['....AABBC...', '..AABBBBCC..', '.AABBBBBBCC.', '.ADDBBBBBCCD', '.AjHjBBBBCCD'],
        costas: ['....AABC....', '..AABBBBCC..', '.AABBBBBBCC.', 'AABBBBBBBCCD', 'AABBBBBBBCCD'],
        frenteMais: ['ABj......jCD', 'ABj......jCD', 'AAH......JCD', '.AHj....jJD.', '..Hj....jJ..', '..Hj....jJ..', '..jj....JJ..', '...j....J...'],
        ladoMais: ['.....jBBBCCD', '.....jBBBCCD', '.....HjBBCCD', '....jHjBCCD.', '....jHjBCCD.', '....jjJBCD..', '....jjJ.....', '.....J......'],
        costasMais: ['AABBBBBBBCCD', 'AABBBCBBBCCD', 'AABBBCBBBCCD', '.AABBCBBCCD.', '..ABBCBBCD..', '..AABBBCCD..'],
      },
      capacete: { // chapéu de ferro da guarda
        dx: -1,
        ...iguais(['....AABC....', '..AABBBBCC..', '.AABBBBBBCC.', '.yyyyyyyyoo.', 'AABBBBBBCCCD', 'DDCCCCCCCCDD']),
      },
      crista: { // elmo imperial com penacho
        frente: ['....YyyO..', '...YyyoO..', '..AABBCC..', '.AABBBBCC.', 'AABBBBBCCD', 'yyyyyyyyoo'],
        lado: ['..YYyyyoO.', '.YyyyyooOO', '..AABBCC.O', '.AABBBBCC.', 'AABBBBBCCD', 'yyyyyyyyoo'],
        costas: ['....YyyO..', '....YyoO..', '..AAyoCC..', '.AABBBBCC.', 'AABBBBBCCD', 'yyyyyyyyoo'],
        frenteMais: ['AB......CD', 'A........D', 'AB......CD', '.B......C.'],
        ladoMais: ['....ABCC..', '....BBCC..', '...ABBCD..', '...BBCC...'],
        costasMais: ['AABBBBBCCD', 'AABBBBBCCD', '.ABBBBCCD.', '..CCCCDD..'],
      },
      coroa: {
        frente: ['.Y..Yy..y.', '.Yy.yy.yo.', '.YYy33yyo.', 'jyyyyyyyoJ', 'jHHjjjjjJJ', 'jHSSSSSSJJ'],
        lado: ['.Y..Yy..y.', '.Yy.yy.yo.', '.YY3yyyyo.', 'jyyyyyyyoJ', 'jHHjjjjjJJ', 'jSSjjjjjJJ'],
        costas: ['.Y..Yy..y.', '.Yy.yy.yo.', '.YYyyyyyo.', 'jyyyyyyyoJ', 'jHHjjjjjJJ', 'jHjjHjjjJJ'],
      },
      tiara: { // fita dourada; o cabelo comprido continua aparecendo
        dx: -1,
        frente: ['....jHHj....', '..jHHHHjjJ..', '.jHHjHHjjjJ.', '.jYyyYyyyoJ.', 'jjHSSSSSSjJJ'],
        lado: ['....jHHj....', '..jHHHHjjJ..', '.jHHHjHjjjJ.', '.YyyyyyyyoJ.', '.jSSjjHjjjJJ'],
        costas: ['....jHHj....', '..jHHHjjjJ..', '.jHHHjjjjjJ.', '.jyyyyyyyoJ.', 'jjHjjjHjjjJJ'],
      },
      flores: { // coroa de flores: cabelo por cima, folhas e quatro flores em volta
        dx: -1,
        frente: ['...jHHHjj...', '.AByHABjyAB.', '.BCoyBCyoBC.', 'jjHSSSSSSjJJ'],
        lado: ['...jHHHjj...', '.yAByHyAByJ.', '.oBCyyoBCoJ.', '.jSSjjHjjjJJ'],
        costas: ['...jHHHjj...', '.AByyABjyAB.', '.BCoyBCyoBC.', 'jjHjjjHjjjJJ'],
      },
      peludo: { // elmo de ferro com barra de pelo de urso
        dx: -1,
        frente: ['.....AC.....', '...AABBCC...', '..AABBBBCC..', '.AABBBBBBCD.', 'yYyyYyyYyyoO', 'oyyoyyoyyooO'],
        lado: ['.....AC.....', '...AABBCC...', '..AABBBBCC..', '.AABBBBBBCD.', 'yYyyYyyYyyoO', 'oyyoyyoyyooO'],
        costas: ['.....AC.....', '...AABBCC...', '..AABBBBCC..', '.AABBBBBBCD.', 'yYyyYyyYyyoO', 'oyyoyyoyyooO'],
      },
    },

    corpo: { // 8 de largura e 7 linhas; a quinta é o cinto
      couraca: { // peitoral com gola, pescoço à mostra e barra de malha
        frente: ['yTSsszuo', 'TTTttuuU', 'TTYyyouU', 'uTTttuUU', 'lLLyYLLl', 'eeffffhh', '.efefhh.'],
        lado: ['.YTtuU', 'TTttuU', 'TyttuU', '.TtuuU', 'yLLLLl', 'eeffhh', 'efefhh'],
        costas: ['yTTttuuo', 'TTttttuU', 'TtttttuU', 'uTtttuUU', 'lLLLLLLl', 'eeffffhh', '.efefhh.'],
      },
      camisa: {
        frente: ['tTSsszuu', 'TTtSzttu', 'TTtttttu', 'TtttttuU', 'lLLyYLLl', 'TTttttuU', 'TtttttuU'],
        lado: ['.TttuU', 'TTttuU', 'TTttuU', 'TtttuU', 'yLLLLl', 'TTttuU', 'TtttuU'],
        costas: ['tTTttttu', 'TTtttttu', 'TttttttU', 'TtttttuU', 'lLLLLLLl', 'TTttttuU', 'TtttttuU'],
      },
      colete: {
        frente: ['TteSzhuU', 'TtefhhuU', 'TtefhhuU', 'TteffhuU', 'lLLyYLLl', 'TtVvvwuU', 'VVvvvvwW'],
        lado: ['.eTtuU', 'eeTtuU', 'efTtuU', 'efTtuU', 'yLLLLl', 'vVTtuU', 'VVvvwW'],
        costas: ['tTTttttu', 'TTtttttu', 'TttttttU', 'TtttttuU', 'lLLLLLLl', 'TTttttuU', 'VVvvvvwW'],
      },
      avental: {
        frente: ['tTeSzhuu', 'TTeeefuU', 'TteeefuU', 'TeeeeffU', 'lLeeefLl', 'eeeeeffh', 'eeeeeffh'],
        lado: ['.eTtuU', 'eeTtuU', 'eeTtuU', 'eefTuU', 'eefLLl', 'eeefuU', 'eeefuU'],
        costas: ['tTettftu', 'TTtettfu', 'TttteftU', 'TttfttuU', 'lLLefLLl', 'TTefhtuU', 'TtettfuU'],
      },
      nu: { // peito nu com a correia de couro
        frente: ['LSSSSssz', 'SLLSsSsz', 'szLLzzsz', 'sSsLLszZ', 'lLLyYLLl', 'VVvvvvwW', 'VvvvvvwW'],
        lado: ['.SSssz', 'SSLLsz', 'SSsLLz', 'sSsszZ', 'yLLLLl', 'VVvvwW', 'VvvvwW'],
        costas: ['sSSSSssL', 'SSszsLLz', 'SsszLLsz', 'sSLLssz' + 'Z', 'lLLLLLLl', 'VVvvvvwW', 'VvvvvvwW'],
      },
      vestido: {
        frente: ['tTSsszuu', 'TTtSzttu', 'TTTttttU', 'uTTtttuU', 'lLLLLLLl', 'TTTttttu', 'TTtttttU'],
        lado: ['.TttuU', 'TTttuU', 'TTttuU', '.TttuU', 'lLLLLl', 'TTtttu', 'TTtttU'],
        costas: ['tTTttttu', 'TTTttttu', 'TTtttttU', 'uTTtttuU', 'lLLLLLLl', 'TTTttttu', 'TTtttttU'],
      },
      casaco: { // aberto na frente, com a camisa aparecendo
        frente: ['TTeSzhuU', 'yTtefuuo', 'TTtefuuU', 'yTtefuuo', 'lLLyYLLl', 'TTtvwuuU', 'TtUvwUuU'],
        lado: ['.eTtuU', 'eTTtuU', 'eTttuU', 'fTttuU', 'yLLLLl', 'vTttuU', 'vTttuU'],
        costas: ['tTTttttu', 'TTtttttu', 'TttttttU', 'TtttttuU', 'lLLLLLLl', 'TTtUttuU', 'TttUttuU'],
      },
      tabardo: { // túnica da guarda com a faixa no meio
        frente: ['uTTefttU', 'TTTeftuU', 'TTTeftuU', 'TTtefuuU', 'lLLyYLLl', 'TTtefuuU', 'TTtefuuU'],
        lado: ['.TttuU', 'TTttuU', 'TTttuU', 'TtttuU', 'yLLLLl', 'TTttuU', 'TtttuU'],
        costas: ['tTTttttu', 'TTtttttu', 'TttttttU', 'TtttttuU', 'lLLLLLLl', 'TTttttuU', 'TtttttuU'],
      },
      manto: { // roupa comprida com barrado
        frente: ['yYtSztyo', 'TTYtuyuU', 'TTtyotuU', 'TTtyotuU', 'lLLyYLLl', 'TTtyotuU', 'TTtyotuU'],
        lado: ['.yYtuU', 'yTttuU', 'yTttuU', 'yTttuU', 'yLLLLl', 'yTttuU', 'yTttuU'],
        costas: ['yYyyyyoo', 'TTtttttu', 'TttttttU', 'TtttttuU', 'lLLLLLLl', 'TTtTttuU', 'TttTttuU'],
      },
    },

    saia: { // 10 de largura de frente, 8 de lado; começa no quadril
      longa: {
        frente: ['.TTtTttuu.', '.TTtTttuU.', 'TTttTttuuU', 'TTttuTttuU', 'TtttuTttuU', 'uuuuuuuUUU'],
        lado: ['.TTttuU.', '.TTttuU.', 'TTtTtuU.', 'TTtTttuU', 'TtttuuuU', 'uuuuuUUU'],
        costas: ['.TTttTtuu.', '.TTttTtuU.', 'TTtTttTuuU', 'TTtTttTtuU', 'TttTttuuuU', 'uuuuuuuUUU'],
      },
      longaAvental: {
        frente: ['.TeeeeffU.', '.TeeeeffU.', 'TTeeeefhuU', 'TTeeeefhuU', 'TtfffhhhuU', 'uuuuuuuUUU'],
        lado: ['.eefTuU.', '.eefTuU.', 'eeffTuU.', 'eeffTtuU', 'ffhhuuuU', 'uuuuuUUU'],
        costas: ['.TTefhtuu.', '.TTefTtuU.', 'TTtettfuuU', 'TTtTttTtuU', 'TttTttuuuU', 'uuuuuuuUUU'],
      },
      manto: {
        frente: ['.TTtyotuU.', '.TTtyotuU.', 'TTttyotuuU', 'TTttyottuU', 'TtttyotuuU', 'yYyyyyyyoo'],
        lado: ['.yTttuU.', '.yTttuU.', 'yTttTuU.', 'yTttTtuU', 'yTttuuuU', 'YyyyyyoO'],
        costas: ['.TTttTtuU.', '.TTttTtuU.', 'TTtTttTuuU', 'TTtTttTtuU', 'TttTttuuuU', 'yYyyyyyyoo'],
      },
      curta: {
        frente: ['.TTttttuU.', '.TtttttuU.', '.uuuuuUUU.'],
        lado: ['.TTttuU.', '.TtttuU.', '.uuuUUU.'],
        costas: ['.TTttttuU.', '.TtttttuU.', '.uuuuuUUU.'],
      },
      tabardo: {
        frente: ['.TTtefuuU.', '.TTtefuuU.', '.yyyyyyoo.'],
        lado: ['.TTttuU.', '.TtttuU.', '.yyyyoo.'],
        costas: ['.TTttttuU.', '.TtttttuU.', '.yyyyyyoo.'],
      },
      casaco: {
        frente: ['.TtU..UuU.', '.TtU..UuU.', 'TTtU..UuuU', 'TttU..UuuU', 'uuuU..UUUU'],
        lado: ['..TttuU.', '..TttuU.', '..TttuuU', '..TttuuU', '..uuuUUU'],
        costas: ['.TTtUttuU.', '.TTtUttuU.', 'TTttUtttuU', 'TtttUttuuU', 'uuuuUuUUUU'],
      },
      avental: {
        frente: ['.eeeeeffh.', '.eeeeeffh.', '.eeeeeffh.', '.fffffhhh.'],
        lado: ['.eef....', '.eef....', '.eef....', '.ffh....'],
        costas: [],
      },
    },

    capa: {
      sol: { // capa branca da Celeste: barra dourada e um sol nas costas
        frente: ['', '', '', '', '', 'E........I', 'E........I', 'E........I', 'E........I', 'y........o'],
        lado: ['E..', 'EF.', 'EFI', 'EFI', 'EFI', 'EFI', 'EFI', 'EFI', 'EFI', 'Yyo'],
        costas: ['EEEFFFFI', 'EFFFFFII', 'EFFIFFII', 'EFFIFFII', 'EFFIFFII', 'EFyFFyFI', 'EFFYyFFI', 'EFFyoFFI', 'EFyFFyFI', 'YYyyyyoo'],
      },
      cla: { // capa do anão, com a marca do clã
        balanca: true, d: { frente: -2, costas: -1 },
        frente: ['', '', 'E............I', 'E............I', 'EF..........FI', 'EF..........FI', 'EFF........FFI', 'FFI........FII'],
        frenteMais: ['EEFYyFFI'], ladoMais: ['YEFF'],
        lado: ['E..', 'EF.', 'EFI.', 'EFI.', 'EFFI', 'EFIFI', 'EFIFI', '.III.'],
        costas: ['.EEFFFFFI.', 'EEFFFFFFII', 'EFFYyyoFFI', 'EFFyFFoFFI', 'EFFFyoFFFI', 'EFFFyoFFFI', 'EFIFFFFIFI', 'EFIFFFFIII', 'FII.FI.III'],
      },
      viagem: { // capa simples, para gente grande
        balanca: true, d: { frente: -2, lado: 0, costas: -2 },
        frente: ['', '', 'E............I', 'E............I', 'EF..........FI', 'EF..........FI', 'EF..........FI', 'EFF........FFI', 'EFF........FFI', 'EFF........FFI', 'EFI........FII', '.II........II.'],
        frenteMais: ['EEFYyFFI', '.E.oO.I.'], ladoMais: ['YEFF'],
        lado: ['EF....', 'EFI...', 'EFFI..', 'EFFI..', 'EFFFI.', 'EFIFI.', 'EFIFI.', 'EFIFFI', 'EFIFFI', 'FFIFII', '.IIII.'],
        costas: ['...EEFFFI...', '..EEFFFFFI..', '..EFFFFFFI..', '..EFFIFFFI..', '.EFFFIFFFFI.', '.EFIFIFFIFI.', '.EFIFFFFIFI.', 'EEFIFFFFIFFI', 'EFFIFFIFIFFI', 'EFIFFFIFFIFI', 'FFIFFIIFFIII', '.II.III.III.'],
      },
      viagemAnao: { // a mesma capa, no tamanho do anão
        balanca: true, d: { frente: -2, costas: -1 },
        frente: ['', '', 'E............I', 'E............I', 'EF..........FI', 'EF..........FI', 'EFF........FFI', 'FFI........FII'],
        frenteMais: ['EEFYyFFI'], ladoMais: ['YEFF'],
        lado: ['E..', 'EF.', 'EFI.', 'EFI.', 'EFFI', 'EFIFI', 'EFIFI', '.III.'],
        costas: ['.EEFFFFFI.', 'EEFFFFFFII', 'EFFFIFFFFI', 'EFFFIFFFFI', 'EFIFIFFIFI', 'EFIFFFFIFI', 'EFIFFFFIFI', 'EFIFFIFIII', 'FII.FI.III'],
      },
      curta: { // pele nos ombros e capa até a cintura
        frente: [],
        lado: ['EE.', 'EFI', 'EFI', 'EFI', 'EFI', 'FFI', '.I.'],
        costas: ['EEFEFFEI', 'EFFFFFFI', 'EFFIFFFI', 'EFFIFFII', 'EFFIFFII', 'FFIIFIII', '.I.II.I.'],
      },
    },
  };

  // ---------- portes ----------
  const A = B.PORTES.adulto;
  const portes = {
    forte: { ...A, // ombros largos e braços grossos
      be: 3, bd: 14,
      bracoE: ['aab', 'abb', 'Mmn', 'Mmn', 'Mmn', 'SSs', 'Ssz'], bracoD: ['abc', 'bcd', 'mmn', 'mnN', 'mnN', 'Sss', 'ssz'],
      ergueE: ['SSs', 'Ssz', 'Mmn', 'Mmn', 'abb', 'bcc', 'bcc'], ergueD: ['Sss', 'ssz', 'mmn', 'mnN', 'bcd', 'ccd', 'cdd'],
      bracoLado: ['aabc', 'abbc', 'Mmmn', 'Mmnn', 'Mmn.', 'SSs.', 'Ssz.'], bl: 8,
      segura: [11, 0, ['...abc', '...bcd', '.Mmmn.', 'SSmnN.', 'Ssz...']],
    },
    mulher: { ...A, // a mesma altura, ombros mais finos
      bx: 7, be: 5, bd: 13, cl: 7, bl: 9,
      colFrente: [0, 1, 3, 4, 6, 7],
      bracoE: ['ab', 'ab', 'Mm', 'Mn', 'Mn', 'Ss', 'sz'], bracoD: ['bc', 'cd', 'mn', 'mN', 'mN', 'Ss', 'sz'],
      bracoLado: ['ab.', 'abc', 'Mmn', 'Mmn', 'Mn.', 'Ss.', 'sz.'],
      pernaE: [7, ['VvW', 'VvW', 'VvW', 'XxG', 'XxG', 'XxG', 'ggG']], pernaD: [10, ['Vvw', 'Vvw', 'Vvw', 'Xxg', 'Xxg', 'Xxg', 'ggG']],
      segura: [11, 0, ['..bc', '..cd', '.Mmn', 'SSmN', 'Ssz.']],
    },
    crianca: {
      alto: 18, rosto: 5, corpo: 10, perna: 14, passo: 2, desce: 2,
      bx: 7, be: 5, bd: 13, cl: 7, bl: 9, sx: 6, sl: 7,
      colFrente: [0, 1, 3, 4, 6, 7], colLado: [0, 1, 2, 4, 5], linCorpo: [0, 1, 3, 4],
      saiaFrente: [0, 1, 2, 4, 5, 7, 8, 9], saiaLado: [0, 1, 2, 4, 5, 6], linSaia: [0, 3, 5],
      bracoE: ['ab', 'Mm', 'Mn', 'Ss'], bracoD: ['bc', 'mn', 'mN', 'sz'],
      ergueE: ['SS', 'Mm', 'Mn', 'ab'], ergueD: ['Ss', 'mn', 'mN', 'bc'],
      segura: [11, 0, ['..bc', '.Mmn', 'SSmN']],
      bracoLado: ['ab', 'Mn', 'Mn', 'Ss'], estica: [5, 1, ['..MMab', 'SSmmnc']],
      pernaE: [7, ['VvW', 'VvW', 'Xxg', 'ggG']], pernaD: [10, ['Vvw', 'Vvw', 'Xxg', 'ggG']], vao: 0,
      pernaLado: ['.Vvw', '.Vvw', '.Xxg', 'ggGG'],
    },
  };

  // ---------- cores que se repetem ----------
  const AZUL = '#2f6fc0', VERDE = '#3f8a4a', MEL = '#9a6a24', NOITE = '#3a3048';
  const olho = (iris, boca) => ['#ffffff', '#1c1626', iris, boca || '#a03c34'];
  const COURO = ['#8a5836', '#643c22', '#442614', '#2c170c'], ESCURO = ['#5a5266', '#403a4e', '#2c2738', '#1c1826'];
  const PELO_URSO = ['#a8805a', '#80583a', '#5c3c26', '#3c2618'], LA = ['#ffffff', '#e4dccc', '#bcb09c', '#8c806e'];
  const GRISALHO = ['#dcdce0', '#b0b0b8', '#84848e', '#5c5c68'], RUIVO2 = ['#e8803c', '#bc5626', '#8c3a18', '#5c240e'];
  const PELE = { rosada: ['#ffe0c4', '#f4bf9c', '#d08c6c', '#985a48'], dourada: ['#f0bc84', '#d09058', '#a4683c', '#704426'], negra: ['#8a5a3c', '#6c4430', '#4e3022', '#341e16'], cinza: ['#8a7aa0', '#6a5c80', '#4c4060', '#1c1628'], acinzentada: ['#aaa4a8', '#868087', '#605b66', '#38343f'] };

  // ---------- quem é quem ----------
  // ombro e barba, quando não aparecem nas cores, copiam a manga e o cabelo
  const p = (porte, pecas, cores) => ({ porte, corpo: 'camisa', cabelo: 'curto', ...(porte === 'mulher' ? { rosto: 'mulher' } : {}), ...pecas, cores: { ombro: cores.manga || cores.roupa, manga: cores.roupa, barba: cores.cabelo || 'castanho', bota: COURO, cinto: ['#6a4024', '#3e2414'], olhos: olho(MEL), ...cores } });
  const gente = {
    // heróis
    barbaro: p('forte', { elmo: 'peludo', cabelo: 'curto', barba: 'curta', corpo: 'nu', capa: 'curta' }, { pele: ['#f4bf90', '#d89a68', '#ac7046', '#784a30'], cabelo: 'loiro', elmo: ['#a2aac4', '#6c7494', '#4a506e', '#2f334c'], enfeite: PELO_URSO, ombro: PELO_URSO, manga: ['#f4bf90', '#d89a68', '#ac7046', '#784a30'], capa: PELO_URSO, calca: ['#6c7486', '#4e5568', '#383d4e', '#252836'], bota: ['#c09468', '#80583a', '#5c3c26', '#3c2618'], cinto: ['#8c3430', '#5c1e20'], roupa: '#7a5a3a', olhos: olho(AZUL) }),
    paladina: p('mulher', { elmo: 'tiara', cabelo: 'longo', corpo: 'couraca', capa: 'longa' }, { detalhe: ['#6a90d8', '#4668b0', '#304a86', '#1e3060'],  pele: PELE.rosada, cabelo: 'loiro', roupa: 'aco', ombro: ['#e4e8f4', '#a8b0cc', '#707898', '#484e6c'], manga: ['#5a7cc0', '#3e5a9c', '#2a3e74', '#1c2a50'], capa: ['#4a78c8', '#34589c', '#243e74', '#182a50'], calca: ['#4a5478', '#363e5c', '#282e46', '#1a1e30'], bota: ['#c4cbe0', '#8a92b0', '#5e6686', '#3c4260'], olhos: olho('#2f8fd0', '#b8483c') }),
    pirata: p('adulto', { elmo: 'tricornio', cabelo: 'comprido', barba: 'cavanhaque', corpo: 'casaco', saia: 'casaco' }, { pele: PELE.dourada, cabelo: 'preto', elmo: ['#5c5266', '#403848', '#2c2634', '#1a1620'], roupa: ['#c4443c', '#982c30', '#6c1c26', '#44101a'], detalhe: LA, calca: ['#6a5a4a', '#4c4036', '#362c26', '#221c18'], olhos: olho(VERDE) }),
    // Tryburg
    jack: p('adulto', { elmo: 'tricornio', cabelo: 'comprido', barba: 'cavanhaque', corpo: 'casaco', saia: 'casaco' }, { pele: PELE.dourada, cabelo: 'preto', elmo: ['#4a4456', '#322e3c', '#221e2a', '#14121a'], roupa: ['#6a6478', '#4a4558', '#332f40', '#201d2a'], detalhe: '#a83a3c', calca: ESCURO, bota: ESCURO, olhos: olho(VERDE) }),
    kreve: p('forte', { cabelo: 'careca', barba: 'curta', corpo: 'avental', saia: 'avental' }, { cabelo: 'castanho', roupa: '#4a7a44', detalhe: LA, calca: '#4a4450', olhos: olho(MEL) }),
    youssef: p('adulto', { cabelo: 'careca', barba: 'curta', corpo: 'avental', saia: 'avental' }, { pele: 'morena', cabelo: 'branco', roupa: '#9c3e38', detalhe: ['#f0e4cc', '#d4c4a4', '#a89878', '#786a50'], calca: '#5a4634' }),
    maria: p('mulher', { elmo: 'capuz', cabelo: 'longo', corpo: 'manto', saia: 'manto' }, { pele: PELE.rosada, cabelo: 'preto', elmo: '#6a3a8c', roupa: '#542e74', enfeite: ['#e0b0f0', '#b478d0', '#7c489c', '#4c2866'], bota: ESCURO, olhos: olho('#8a4ac0', '#a03058') }),
    giovanni: p('adulto', { cabelo: 'penteado', corpo: 'camisa' }, { cabelo: ['#7a4a30', '#54301e', '#3a2014', '#24120a'], roupa: '#3c6cb4', calca: '#6a5038', olhos: olho(AZUL) }),
    breno: p('forte', { cabelo: 'curto', barba: 'curta', corpo: 'camisa' }, { pele: 'morena', cabelo: 'preto', roupa: '#a83c30', calca: '#4e4638' }),
    leo: p('adulto', { cabelo: 'baguncado', corpo: 'colete' }, { pele: PELE.rosada, cabelo: 'ruivo', roupa: '#4a7c3c', manga: LA, detalhe: LA, calca: '#7a6244', olhos: olho(VERDE) }),
    guarda: p('adulto', { elmo: 'capacete', cabelo: 'curto', barba: 'bigode', corpo: 'tabardo', saia: 'tabardo' }, { cabelo: 'castanho', elmo: 'aco', enfeite: 'ouro', roupa: '#a03034', detalhe: '#e0b048', ombro: 'aco', manga: ['#9aa2bc', '#6e7694', '#4c5270', '#343a52'], calca: ESCURO }),
    aldeao1: p('mulher', { cabelo: 'tranca', corpo: 'vestido', saia: 'curta' }, { pele: PELE.rosada, cabelo: 'castanho', enfeite: '#c8445a', roupa: '#b05468', calca: '#5a4038', olhos: olho(VERDE) }), // Bruna, a caçadora
    aldeao2: p('adulto', { cabelo: 'curto', corpo: 'colete' }, { pele: 'escura', cabelo: 'preto', roupa: '#5a7038', manga: '#d8c8a0', detalhe: '#d8c8a0', calca: '#5a4a38' }),
    aldeao3: p('adulto', { cabelo: 'careca', barba: 'cheia', corpo: 'colete' }, { pele: PELE.rosada, cabelo: 'branco', roupa: '#4a6a80', manga: '#c8ccd4', detalhe: '#c8ccd4', calca: '#4a4a5c', olhos: olho('#5a7a9a') }),
    aldeao4: p('mulher', { cabelo: 'rabo', corpo: 'vestido', saia: 'longa' }, { cabelo: 'loiro', enfeite: '#4a9aa0', roupa: '#48909a', olhos: olho(AZUL) }), // Rosa
    // Riverwood
    laysa: p('mulher', { cabelo: 'cacheado', corpo: 'manto', saia: 'manto', capa: 'longa' }, { pele: 'morena', cabelo: 'preto', roupa: '#2c7a7c', enfeite: 'ouro', capa: ['#3c6484', '#2a4a68', '#1e354e', '#142436'], olhos: olho('#2fa0a0', '#a8443c') }),
    nana: p('mulher', { cabelo: 'coque', corpo: 'avental', saia: 'longaAvental' }, { pele: PELE.dourada, cabelo: 'branco', roupa: '#7a4c90', detalhe: LA, olhos: olho('#6a5a9a') }),
    pipo: p('crianca', { cabelo: 'baguncado', corpo: 'camisa' }, { pele: PELE.rosada, cabelo: 'castanho', roupa: '#d0a040', calca: '#6a5440', olhos: olho(MEL) }),
    // Lago Espelhado e Porto Cinza
    encapuzado: p('adulto', { elmo: 'capuz', rosto: 'vulto', corpo: 'manto', saia: 'manto', capa: 'longa' }, { pele: ['#4a3e66', '#352c4c', '#241e36', '#120e1e'], elmo: ['#7668a8', '#564884', '#3c3262', '#261f42'], roupa: ['#7668a8', '#564884', '#3c3262', '#261f42'], enfeite: ['#e0c8ff', '#a884e8', '#7454b0', '#4a3478'], capa: ['#6a5a9c', '#4c3e78', '#362c5a', '#221b3c'], bota: ESCURO, olhos: ['#ffffff', '#1c1626', '#c89cff', '#1c1626'] }),
    pai: p('adulto', { cabelo: 'curto', barba: 'cheia', corpo: 'manto', saia: 'manto', capa: 'longa' }, { cabelo: GRISALHO, roupa: '#443868', enfeite: ['#c8a8ff', '#8a6ac8', '#5c4490', '#3a2a60'], capa: ['#544680', '#3a2f5e', '#2a2246', '#1a152e'], bota: ESCURO, olhos: olho('#5a7a9a') }),
    bento: p('adulto', { elmo: 'palha', cabelo: 'careca', barba: 'longa', corpo: 'colete' }, { pele: 'morena', cabelo: 'branco', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#3a6a9a', roupa: '#c88c34', manga: LA, detalhe: LA, calca: '#3e6484', olhos: olho(AZUL) }),
    lia: p('mulher', { cabelo: 'tranca', corpo: 'avental', saia: 'longaAvental' }, { pele: PELE.dourada, cabelo: RUIVO2, enfeite: 'ouro', roupa: '#3c8a7c', detalhe: LA, olhos: olho(VERDE) }),
    vera: p('mulher', { cabelo: 'rabo', corpo: 'couraca', capa: 'longa' }, { detalhe: '#8c2c48',  pele: 'morena', cabelo: 'preto', enfeite: '#c8445a', roupa: ['#b4bedc', '#7c88ac', '#545e82', '#383f5c'], ombro: 'ouro', manga: '#8c2c48', capa: ['#b03c58', '#842842', '#5c1a30', '#3c1020'], calca: '#3c4464', bota: ESCURO }),
    imperial: p('adulto', { elmo: 'crista', cabelo: 'curto', corpo: 'tabardo', saia: 'tabardo', capa: 'longa' }, { cabelo: 'castanho', elmo: ['#b4bcd8', '#7e88a8', '#565e7e', '#383e5a'], enfeite: ['#e06070', '#b03448', '#7c2034', '#501222'], roupa: '#7a2844', detalhe: '#d8b048', ombro: 'aco', manga: ['#9aa2bc', '#6e7694', '#4c5270', '#343a52'], capa: ['#84304c', '#5e2038', '#421628', '#2c0e1a'], calca: '#3c4464', bota: ESCURO }),
    ivo: p('adulto', { cabelo: 'penteado', barba: 'bigode', corpo: 'colete' }, { pele: PELE.rosada, cabelo: RUIVO2, roupa: '#70509c', manga: '#e8d8b8', detalhe: '#e8d8b8', calca: '#463c5a', olhos: olho(VERDE) }),
    olga: p('mulher', { cabelo: 'coque', corpo: 'avental', saia: 'longaAvental' }, { pele: PELE.rosada, cabelo: 'branco', roupa: '#b84c5c', detalhe: LA, olhos: olho('#5a7a9a') }),
    mila: p('crianca', { cabelo: 'rabo', rosto: 'mulher', corpo: 'vestido', saia: 'longa' }, { pele: PELE.rosada, cabelo: 'loiro', enfeite: '#e05a78', roupa: '#4a8ac8', manga: LA, olhos: olho(AZUL) }),
    eloi: p('adulto', { cabelo: 'penteado', barba: 'curta', corpo: 'manto', saia: 'manto' }, { pele: PELE.negra, cabelo: 'branco', roupa: '#304a88', enfeite: 'ouro', bota: ESCURO }),
    nortenho1: p('adulto', { cabelo: 'comprido', barba: 'curta', corpo: 'camisa', saia: 'curta' }, { pele: PELE.rosada, cabelo: 'castanho', roupa: '#5a8070', ombro: LA, calca: '#4c4a5a', olhos: olho(VERDE) }),
    nortenho2: p('forte', { cabelo: 'baguncado', barba: 'cheia', corpo: 'camisa', saia: 'curta' }, { pele: 'morena', cabelo: 'preto', roupa: '#96604c', ombro: LA, calca: '#4a4656' }),
    nortenho3: p('adulto', { elmo: 'capuz', cabelo: 'curto', corpo: 'camisa', saia: 'curta' }, { pele: PELE.rosada, cabelo: GRISALHO, elmo: '#54689a', roupa: '#46588a', ombro: LA, calca: '#3a4460', olhos: olho(AZUL) }),
    aldric: p('adulto', { elmo: 'coroa', cabelo: 'comprido', barba: 'longa', corpo: 'manto', saia: 'manto', capa: 'longa' }, { pele: PELE.rosada, cabelo: 'branco', roupa: '#8c2c44', enfeite: 'ouro', ombro: LA, capa: ['#d85060', '#a83244', '#782030', '#4e1420'], bota: ESCURO, olhos: olho('#3a7ac8') }),
    ferreiro: p('forte', { cabelo: 'careca', barba: 'cheia', corpo: 'avental', saia: 'avental' }, { pele: 'morena', cabelo: 'preto', roupa: '#8a7a6a', manga: 'morena', detalhe: ['#a06c40', '#784c2a', '#54321c', '#362012'], calca: '#444054' }),
    crianca1: p('crianca', { cabelo: 'baguncado', corpo: 'camisa' }, { pele: PELE.rosada, cabelo: 'ruivo', roupa: '#d89a38', calca: '#54486a', olhos: olho(VERDE) }),
    crianca2: p('crianca', { cabelo: 'tranca', rosto: 'mulher', corpo: 'vestido', saia: 'longa' }, { pele: 'morena', cabelo: 'preto', enfeite: '#f0c048', roupa: '#d04c60' }),
    crianca3: p('crianca', { elmo: 'capuz', cabelo: 'curto', corpo: 'camisa' }, { pele: PELE.rosada, cabelo: 'loiro', elmo: '#46986c', roupa: '#3c8a62', calca: '#5a4840', olhos: olho(AZUL) }),
    mercador: p('adulto', { elmo: 'boina', cabelo: 'curto', barba: 'bigode', corpo: 'casaco', saia: 'casaco' }, { pele: PELE.dourada, cabelo: 'castanho', elmo: '#983050', enfeite: 'ouro', roupa: '#4c6296', detalhe: LA, calca: '#3c4460' }),
    pescadora: p('mulher', { elmo: 'palha', cabelo: 'tranca', corpo: 'camisa' }, { pele: 'morena', cabelo: 'preto', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#c8445a', roupa: '#d8a83c', calca: '#42688c', bota: ['#5a7a94', '#40586e', '#2c3e50', '#1c2836'] }),
    menestrel: p('adulto', { elmo: 'boina', cabelo: 'comprido', corpo: 'colete', capa: 'longa' }, { pele: PELE.rosada, cabelo: ['#c07040', '#904a28', '#643018', '#40200e'], elmo: '#3c9468', enfeite: ['#ffffff', '#f0d060', '#c89030', '#8a5c1c'], roupa: '#3c8a62', manga: '#f0d070', detalhe: '#f0d070', capa: ['#a83c58', '#7e2842', '#581a2e', '#38101e'], calca: '#7c2c48', olhos: olho(VERDE) }),
    dama: p('mulher', { cabelo: 'coque', corpo: 'vestido', saia: 'longa', capa: 'curta' }, { pele: PELE.rosada, cabelo: ['#9c4a40', '#702e2e', '#4c1c20', '#301014'], roupa: '#5a7ac8', capa: LA, ombro: LA, olhos: olho(AZUL, '#c04050') }),
    // comércio de Tryburg e de Riverwood
    padeira: p('mulher', { elmo: 'touca', cabelo: 'curto', corpo: 'avental', saia: 'longaAvental' }, { pele: 'morena', cabelo: 'castanho', elmo: LA, roupa: '#d08a4c', detalhe: LA, olhos: olho(MEL) }), // Dona Rute
    boticaria: p('mulher', { cabelo: 'chanel', corpo: 'manto', saia: 'manto' }, { pele: PELE.negra, cabelo: 'preto', roupa: '#3c8a72', enfeite: 'ouro', bota: ESCURO, olhos: olho(VERDE) }), // Iara
    costureira: p('mulher', { cabelo: 'coque', corpo: 'vestido', saia: 'longaAvental' }, { pele: PELE.dourada, cabelo: ['#c8a0b0', '#9c7088', '#704a62', '#4a2e42'], roupa: '#8a3f74', manga: '#8a3f74', detalhe: LA, ombro: ['#fbd8e6', '#e8a4c0', '#c8749a', '#a4527a'], olhos: olho(MEL, '#c04858') }), // Zulmira
    merceeiro: p('forte', { cabelo: 'careca', barba: 'bigode', corpo: 'avental', saia: 'avental' }, { pele: PELE.rosada, cabelo: GRISALHO, roupa: '#4a78aa', detalhe: LA, calca: '#4a4450', olhos: olho(AZUL) }), // Seu Anselmo
    armeira: p('mulher', { cabelo: 'rabo', corpo: 'avental', saia: 'avental' }, { pele: PELE.rosada, cabelo: RUIVO2, enfeite: '#c8445a', roupa: '#5a5470', detalhe: ['#a06c40', '#784c2a', '#54321c', '#362012'], calca: '#3a3648', olhos: olho('#5a7a9a') }), // Brida
    florista: p('mulher', { elmo: 'palha', cabelo: 'cacheado', corpo: 'vestido', saia: 'longa' }, { pele: PELE.dourada, cabelo: 'castanho', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#e87a94', roupa: '#9a5aa0', olhos: olho(VERDE) }), // Violeta
    peixeiro: p('forte', { elmo: 'palha', cabelo: 'curto', barba: 'cheia', corpo: 'avental', saia: 'avental' }, { pele: 'morena', cabelo: 'preto', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#3a6a9a', roupa: '#3c8a9a', detalhe: ['#d8e4ec', '#a8bac8', '#788c9c', '#50606e'], calca: '#42505c' }), // Remo
    aprendiz: p('adulto', { cabelo: 'baguncado', corpo: 'avental', saia: 'avental' }, { pele: PELE.rosada, cabelo: 'loiro', roupa: '#7a5a3a', manga: PELE.rosada, detalhe: ['#a06c40', '#784c2a', '#54321c', '#362012'], calca: '#444054', olhos: olho(AZUL) }), // da ferraria
    barco: p('forte', { elmo: 'boina', cabelo: 'curto', barba: 'cheia', corpo: 'camisa' }, { pele: 'morena', cabelo: 'preto', elmo: '#3a5a86', roupa: '#d8a83c', calca: '#42505c' }), // irmão do Remo
    armazeneiro: p('adulto', { elmo: 'boina', cabelo: 'curto', barba: 'curta', corpo: 'colete' }, { pele: PELE.dourada, cabelo: 'castanho', elmo: '#7a5a3a', enfeite: 'ouro', roupa: '#7a4a34', manga: LA, detalhe: LA, calca: '#4e4638' }), // Tobias
    chazeira: p('mulher', { cabelo: 'coque', corpo: 'manto', saia: 'manto' }, { pele: PELE.rosada, cabelo: 'preto', roupa: '#7a5aa0', enfeite: ['#f8dce8', '#e8a4c0', '#b8708c', '#7a4660'], olhos: olho(MEL, '#c04858') }), // Mei
    // Guilda Speratum
    recepcionista: p('mulher', { cabelo: 'chanel', corpo: 'vestido', saia: 'longa' }, { pele: PELE.rosada, cabelo: 'loiro', roupa: '#6e509c', ombro: LA, cinto: ['#f0c048', '#b8842a'], olhos: olho('#8a5ac0', '#c04858') }),
    cozinheiro: p('forte', { elmo: 'touca', cabelo: 'curto', barba: 'bigode', corpo: 'avental', saia: 'avental' }, { pele: PELE.dourada, cabelo: 'castanho', elmo: LA, roupa: '#c8583c', manga: LA, detalhe: ['#ffffff', '#ece8e0', '#c4c0c0', '#94909a'], calca: '#4c5470' }),
    garcom: p('mulher', { cabelo: 'rabo', corpo: 'avental', saia: 'longaAvental' }, { pele: 'morena', cabelo: ['#c04848', '#8c2c32', '#601c24', '#3c1018'], enfeite: LA, roupa: '#a83040', detalhe: LA, olhos: olho(VERDE) }), // Tessa
    arqueira: p('mulher', { cabelo: 'tranca', corpo: 'colete', saia: 'curta', capa: 'longa' }, { pele: PELE.rosada, cabelo: RUIVO2, enfeite: 'ouro', roupa: '#3c8a62', manga: '#d8c090', detalhe: '#d8c090', capa: ['#3c7c5c', '#285c42', '#1c422f', '#122c20'], calca: '#6a4830', olhos: olho(VERDE) }),
    mago: p('adulto', { elmo: 'mago', cabelo: 'comprido', barba: 'longa', corpo: 'manto', saia: 'manto' }, { pele: PELE.rosada, cabelo: 'branco', elmo: '#3c64a0', roupa: '#345a94', enfeite: 'ouro', bota: ESCURO, olhos: olho(AZUL) }),
    cavaleira: p('mulher', { cabelo: 'chanel', corpo: 'couraca', capa: 'longa' }, { detalhe: '#b83c50',  pele: 'morena', cabelo: 'preto', roupa: ['#d4dcec', '#9aa4c0', '#6a7492', '#464e6a'], ombro: ['#d4dcec', '#9aa4c0', '#6a7492', '#464e6a'], manga: '#b83c50', capa: ['#cc4450', '#a02c3a', '#70202c', '#48141e'], calca: '#5a6284', bota: ['#c4cbe0', '#8a92b0', '#5e6686', '#3c4260'] }),
    ladino: p('adulto', { elmo: 'capuz', cabelo: 'curto', corpo: 'camisa', saia: 'curta' }, { pele: PELE.rosada, cabelo: 'preto', elmo: '#4c4068', roupa: '#40365a', cinto: ['#b07c4c', '#6c4628'], calca: ESCURO, bota: ESCURO, olhos: olho('#7a5ac0') }),
    // histórias de personagem (js/historias-cenas.js)
    ines: p('crianca', { cabelo: 'tranca', corpo: 'vestido', saia: 'curta' }, { pele: 'morena', cabelo: 'preto', enfeite: '#e0b048', roupa: '#8a5a3c', olhos: olho(MEL) }),
    tico: p('crianca', { cabelo: 'baguncado', corpo: 'colete' }, { pele: PELE.rosada, cabelo: 'ruivo', roupa: '#5a6a8a', manga: LA, detalhe: LA, calca: '#5a4a3a', olhos: olho(VERDE) }),
    duda: p('crianca', { elmo: 'boina', cabelo: 'curto', corpo: 'camisa' }, { pele: 'escura', cabelo: 'preto', elmo: '#a8503c', roupa: '#6a8a5a', calca: '#4a4450' }),
    irineu: p('adulto', { cabelo: 'comprido', barba: 'cheia', corpo: 'camisa' }, { pele: PELE.dourada, cabelo: GRISALHO, roupa: '#6a5a4c', manga: ['#3a3440', '#26222c', '#18151e', '#0e0c14'], calca: '#4a4038', olhos: olho('#6a7a8a') }),
    bastos: p('forte', { elmo: 'capacete', cabelo: 'curto', barba: 'bigode', corpo: 'tabardo', saia: 'tabardo' }, { pele: 'morena', cabelo: 'branco', elmo: 'aco', enfeite: '#4668b0', roupa: '#34589c', detalhe: '#e0b048', ombro: 'aco', manga: ['#9aa2bc', '#6e7694', '#4c5270', '#343a52'], calca: ESCURO }),
    // Ato I, Capítulo 2: Serpiah e o torneio de Evergard
    juca: p('crianca', { elmo: 'palha', cabelo: 'baguncado', corpo: 'colete' }, { pele: 'morena', cabelo: 'castanho', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#4a8a5a', roupa: '#4a8a5a', manga: LA, detalhe: LA, calca: '#6a4c34', olhos: olho(MEL) }),
    cota: p('mulher', { elmo: 'touca', cabelo: 'coque', corpo: 'avental', saia: 'longaAvental' }, { pele: PELE.rosada, cabelo: GRISALHO, elmo: LA, roupa: '#b8584c', detalhe: LA, olhos: olho(AZUL) }),
    abel: p('forte', { elmo: 'boina', cabelo: 'curto', barba: 'longa', corpo: 'avental', saia: 'avental' }, { pele: PELE.dourada, cabelo: 'branco', elmo: '#8a6a4a', enfeite: LA, roupa: '#7a92a8', detalhe: LA, calca: '#5a4c40', olhos: olho(AZUL) }),
    ceifeira: p('mulher', { elmo: 'palha', cabelo: 'tranca', corpo: 'camisa', saia: 'longa' }, { pele: 'morena', cabelo: 'preto', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#c85a4a', roupa: '#c87a3c', calca: '#5a4c40', olhos: olho(MEL) }),
    lavrador: p('adulto', { elmo: 'palha', cabelo: 'curto', barba: 'curta', corpo: 'colete' }, { pele: PELE.dourada, cabelo: 'castanho', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#5a4a8a', roupa: '#6a7a44', manga: LA, detalhe: LA, calca: '#5a4a3a' }),
    arauto: p('adulto', { elmo: 'boina', cabelo: 'penteado', barba: 'cavanhaque', corpo: 'tabardo', saia: 'tabardo', capa: 'longa' }, { pele: PELE.rosada, cabelo: 'ruivo', elmo: '#3454a0', enfeite: 'ouro', roupa: '#34589c', detalhe: 'ouro', ombro: LA, manga: LA, capa: ['#e8c050', '#b88a30', '#84601e', '#583e12'], calca: LA, olhos: olho(VERDE) }),
    isolda: p('mulher', { cabelo: 'rabo', corpo: 'placa', capa: 'longa' }, { pele: 'escura', cabelo: 'preto', enfeite: 'ouro', roupa: ['#d4dcec', '#9aa4c0', '#6a7492', '#464e6a'], detalhe: '#3c9468', ombro: ['#d4dcec', '#9aa4c0', '#6a7492', '#464e6a'], manga: '#3c8a62', capa: ['#58b884', '#3c8a62', '#286046', '#18402e'], calca: '#4c5470', bota: ['#c4cbe0', '#8a92b0', '#5e6686', '#3c4260'] }),
    godo: p('forte', { cabelo: 'careca', barba: 'cheia', corpo: 'placa', capa: 'longa' }, { pele: PELE.rosada, cabelo: 'ruivo', roupa: ['#e4dcc8', '#b8aa90', '#867a64', '#5a5042'], detalhe: '#d8903c', ombro: ['#e4dcc8', '#b8aa90', '#867a64', '#5a5042'], manga: '#c8782c', capa: ['#f0b048', '#c8802c', '#8c561c', '#5a3610'], calca: '#5a4c40', bota: ['#c4b8a0', '#8a7e6a', '#5e5444', '#3c342a'] }),
    calado: p('adulto', { elmo: 'capacete', rosto: 'vulto', corpo: 'placa', capa: 'longa' }, { pele: ['#2a2438', '#1c1828', '#120e1a', '#0a0810'], elmo: ['#eef4ff', '#b0bcd8', '#7480a4', '#485070'], enfeite: ['#c8b0f4', '#9478d4', '#6a4cac', '#46307c'], roupa: ['#eef4ff', '#b0bcd8', '#7480a4', '#485070'], detalhe: '#6a4cac', ombro: ['#eef4ff', '#b0bcd8', '#7480a4', '#485070'], manga: ['#b0bcd8', '#7480a4', '#485070', '#2c3450'], capa: ['#7a64b0', '#54428a', '#3a2c64', '#241a42'], calca: '#485070', bota: ['#b0bcd8', '#7480a4', '#485070', '#2c3450'], olhos: ['#120e1a', '#120e1a', '#120e1a', '#120e1a'] }),
    // Ato I, Capítulo 3: Chronos (todo mundo de pijama) e Yorland
    quirino: p('adulto', { cabelo: 'baguncado', barba: 'curta', corpo: 'casaco', saia: 'casaco' }, { pele: PELE.rosada, cabelo: 'branco', roupa: ['#666a9c', '#444474', '#2e2c52', '#1c1a34'], detalhe: 'ouro', calca: ESCURO, olhos: olho(AZUL) }),
    firmina: p('mulher', { elmo: 'touca', cabelo: 'coque', corpo: 'vestido', saia: 'longa' }, { pele: 'morena', cabelo: 'branco', elmo: LA, roupa: '#8a9ad0', ombro: LA, manga: '#8a9ad0', olhos: olho(MEL) }),
    teodoro: p('forte', { elmo: 'capacete', cabelo: 'curto', barba: 'bigode', corpo: 'camisa' }, { pele: PELE.negra, cabelo: 'preto', elmo: 'ouro', enfeite: '#4668b0', roupa: '#c8b8e0', calca: '#8a7ab0', bota: LA }),
    zeca: p('crianca', { elmo: 'touca', cabelo: 'baguncado', corpo: 'camisa' }, { pele: PELE.dourada, cabelo: 'castanho', elmo: '#e0b048', roupa: '#6ab0a0', calca: '#6ab0a0', bota: LA, olhos: olho(VERDE) }),
    padeirok: p('forte', { elmo: 'touca', cabelo: 'curto', barba: 'cheia', corpo: 'camisa' }, { pele: PELE.rosada, cabelo: 'ruivo', elmo: LA, roupa: '#e0a0a8', calca: '#e0a0a8', bota: LA, olhos: olho(AZUL) }),
    baltazar: p('adulto', { elmo: 'boina', cabelo: 'curto', barba: 'bigode', corpo: 'colete', capa: 'curta' }, { pele: 'escura', cabelo: 'preto', elmo: '#2c5a9a', enfeite: 'ouro', roupa: '#2c5a9a', manga: LA, detalhe: LA, capa: ['#c88a4c', '#a06a34', '#744a22', '#4c2e14'], calca: '#4a4658' }),
    isadora: p('mulher', { cabelo: 'longo', corpo: 'vestido', saia: 'longa', capa: 'longa' }, { pele: PELE.rosada, cabelo: 'preto', roupa: ['#e85a5c', '#c03444', '#8c2034', '#5c1226'], enfeite: 'ouro', capa: ['#c43c48', '#962838', '#6a1a2a', '#44101c'], olhos: olho(MEL, '#a03058') }),
    youssefj: p('adulto', { cabelo: 'curto', barba: 'curta', corpo: 'colete' }, { pele: 'morena', cabelo: 'preto', roupa: '#9c3e38', manga: LA, detalhe: LA, calca: '#5a4634' }),
    menina: p('crianca', { cabelo: 'longo', rosto: 'mulher', corpo: 'vestido', saia: 'longa' }, { pele: ['#8a7a94', '#66566e', '#483a50', '#2c2234'], cabelo: 'branco', roupa: '#c8b8a8', olhos: olho('#c04458') }),
    dagmar: p('forte', { elmo: 'bandana', cabelo: 'tranca', rosto: 'mulher', corpo: 'avental', saia: 'avental' }, { pele: PELE.dourada, cabelo: RUIVO2, elmo: '#3c8a72', enfeite: '#3c8a72', roupa: '#d0b080', detalhe: ['#a06c40', '#784c2a', '#54321c', '#362012'], calca: '#3c5a5a', olhos: olho(VERDE) }),
    toco: p('crianca', { elmo: 'bandana', cabelo: 'baguncado', corpo: 'colete' }, { pele: 'escura', cabelo: 'preto', elmo: '#c8783c', roupa: '#4a7a5a', manga: LA, detalhe: LA, calca: '#5a4a3a' }),
    iaci: p('mulher', { cabelo: 'comprido', corpo: 'camisa', saia: 'curta' }, { pele: 'morena', cabelo: 'preto', roupa: '#5a8a4a', calca: '#5a4a38', olhos: olho(MEL) }),
    // Ato II, Capítulo 4: gente do mar
    horacio: p('adulto', { elmo: 'boina', cabelo: 'baguncado', barba: 'longa', corpo: 'casaco', saia: 'casaco' }, { pele: PELE.dourada, cabelo: 'branco', elmo: '#7a3c5a', enfeite: 'ouro', roupa: ['#c89a5c', '#9a7040', '#6c4c2a', '#443018'], detalhe: '#7a3c5a', calca: '#4a4254', olhos: olho(AZUL) }),
    nair: p('forte', { elmo: 'palha', cabelo: 'tranca', rosto: 'mulher', corpo: 'avental', saia: 'avental' }, { pele: 'escura', cabelo: 'preto', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#30948e', roupa: '#e07858', detalhe: ['#5cc0ac', '#30948e', '#1e6c70', '#124a50'], calca: '#3c4a6a', olhos: olho(MEL) }),
    caju: p('crianca', { elmo: 'palha', cabelo: 'cacheado', corpo: 'camisa' }, { pele: 'morena', cabelo: 'castanho', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#e8643c', roupa: '#f0a83c', calca: '#3c6a8a', bota: 'morena', olhos: olho(VERDE) }),
    filo: p('mulher', { elmo: 'bandana', cabelo: 'coque', corpo: 'avental', saia: 'longaAvental' }, { pele: 'escura', cabelo: 'preto', elmo: '#e8b43c', enfeite: '#e8b43c', roupa: '#7a4a9a', manga: LA, detalhe: LA, calca: '#4a3a5a', olhos: olho(MEL) }),
    dolores: p('mulher', { elmo: 'tricornio', cabelo: 'longo', corpo: 'casaco', saia: 'curta' }, { pele: PELE.rosada, cabelo: 'branco', elmo: ['#5a4a6a', '#40344e', '#2a2236', '#181320'], enfeite: '#dc7058', roupa: ['#c85a50', '#9a3c40', '#6c2830', '#441820'], detalhe: 'ouro', calca: LA, olhos: olho(AZUL) }),
    aristeu: p('forte', { cabelo: 'careca', barba: 'longa', corpo: 'camisa' }, { pele: PELE.negra, cabelo: 'branco', roupa: ['#e8e0cc', '#c0b498', '#8c806a', '#5c5244'], calca: ['#6a8a7a', '#4c6a5c', '#344a40', '#202e28'], bota: 'morena', olhos: olho(VERDE) }),
    trovoa: p('mulher', { elmo: 'tricornio', cabelo: 'cacheado', corpo: 'casaco', saia: 'casaco', capa: 'curta' }, { pele: PELE.negra, cabelo: 'preto', elmo: ['#3c6cb0', '#284c84', '#1a345e', '#0f203c'], enfeite: '#f8cc60', roupa: ['#3c6cb0', '#284c84', '#1a345e', '#0f203c'], detalhe: 'ouro', capa: ['#f8cc60', '#d09a34', '#946820', '#5c3e10'], calca: ESCURO, olhos: olho(MEL) }),
    pirata1: p('forte', { elmo: 'bandana', cabelo: 'curto', barba: 'cheia', corpo: 'colete' }, { pele: 'morena', cabelo: 'preto', elmo: '#3c6cb0', enfeite: '#f8cc60', roupa: '#e0a438', manga: LA, detalhe: LA, calca: '#3a4668' }),
    pirata2: p('adulto', { elmo: 'bandana', cabelo: 'rabo', corpo: 'camisa' }, { pele: PELE.rosada, cabelo: 'ruivo', elmo: '#e0a438', enfeite: '#e0a438', roupa: '#5a86c0', calca: '#5a4a54', olhos: olho(VERDE) }),
    feirante: p('adulto', { cabelo: 'curto', barba: 'bigode', corpo: 'avental', saia: 'avental' }, { pele: 'escura', cabelo: 'preto', roupa: '#5a9a6a', detalhe: LA, manga: LA, calca: '#5a4a3c' }),
    rendeira: p('mulher', { cabelo: 'tranca', corpo: 'vestido', saia: 'longa' }, { pele: 'morena', cabelo: 'preto', enfeite: '#f0c454', roupa: '#8c5ab0', olhos: olho(MEL) }),
    lume: p('mulher', { cabelo: 'chanel', corpo: 'avental', saia: 'longa' }, { pele: 'clara', cabelo: 'ruivo', roupa: '#2c6474', detalhe: LA, manga: LA, olhos: olho(VERDE) }),
    otto: p('adulto', { cabelo: 'penteado', corpo: 'casaco', saia: 'casaco' }, { pele: PELE.rosada, cabelo: 'loiro', roupa: '#3c5ca8', detalhe: 'ouro', calca: LA, olhos: olho(AZUL) }),
    celina: p('mulher', { cabelo: 'coque', corpo: 'vestido', saia: 'longa' }, { pele: 'escura', cabelo: 'branco', enfeite: '#e0b048', roupa: '#c8783c', olhos: olho(MEL) }),
    nilo: p('forte', { elmo: 'palha', cabelo: 'curto', barba: 'cheia', corpo: 'camisa' }, { pele: 'morena', cabelo: 'preto', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#4a8a5a', roupa: '#d8c8a0', calca: '#5a6a4a' }),
    zefa: p('mulher', { cabelo: 'cacheado', corpo: 'avental', saia: 'longaAvental' }, { pele: PELE.dourada, cabelo: 'castanho', enfeite: LA, roupa: '#4a8a9a', detalhe: LA, olhos: olho(VERDE) }),
    // Ato II, Capítulo 6: quem morava na terra sem nome. Ninguém lembra o nome deles
    v_padeira: p('forte', { elmo: 'touca', cabelo: 'coque', rosto: 'mulher', corpo: 'avental', saia: 'avental' }, { pele: PELE.rosada, cabelo: 'castanho', elmo: '#f0e4cc', roupa: '#c8783c', detalhe: LA, manga: LA, calca: '#5a4a3c', olhos: olho(MEL) }),
    v_profa: p('mulher', { cabelo: 'coque', corpo: 'vestido', saia: 'longa' }, { pele: 'escura', cabelo: 'branco', enfeite: '#e0b048', roupa: '#3c6a78', ombro: LA, olhos: olho(MEL) }),
    v_ferreiro: p('forte', { cabelo: 'careca', barba: 'cheia', corpo: 'avental', saia: 'avental' }, { pele: 'morena', cabelo: 'preto', roupa: '#8a4a3c', manga: '#8a4a3c', detalhe: ['#a06c40', '#784c2a', '#54321c', '#362012'], calca: '#444054' }),
    v_avo: p('mulher', { cabelo: 'coque', corpo: 'vestido', saia: 'longaAvental' }, { pele: PELE.dourada, cabelo: 'branco', enfeite: '#44989a', roupa: '#8c5ab0', detalhe: LA, ombro: '#44989a', olhos: olho(AZUL) }),
    v_musico: p('adulto', { elmo: 'boina', cabelo: 'longo', corpo: 'colete' }, { pele: PELE.rosada, cabelo: 'ruivo', elmo: '#4a8a5a', enfeite: '#f0c454', roupa: '#4a8a5a', manga: LA, detalhe: LA, calca: '#6a4a3a', olhos: olho(VERDE) }),
    v_crianca: p('crianca', { cabelo: 'baguncado', corpo: 'camisa' }, { pele: PELE.dourada, cabelo: 'loiro', roupa: '#d05860', calca: '#3c5c8c', olhos: olho(AZUL) }),
    v_mae: p('mulher', { cabelo: 'tranca', corpo: 'vestido', saia: 'longa' }, { pele: PELE.rosada, cabelo: 'castanho', enfeite: '#d05860', roupa: '#d8c8a8', ombro: '#d05860', olhos: olho(MEL) }),
    // Ato II, Capítulo 5: gente de Abadir, e quem vem do bosque
    zared: p('adulto', { elmo: 'boina', cabelo: 'longo', barba: 'curta', corpo: 'casaco', saia: 'casaco' }, { pele: PELE.rosada, cabelo: 'branco', elmo: ['#cc4448', '#96283a', '#6c1c30', '#440f20'], enfeite: '#7848b8', roupa: ['#f4f0ea', '#cfc8d2', '#9a92a6', '#655e74'], detalhe: '#cc4448', calca: '#44444e', olhos: olho(AZUL) }),
    rubina: p('mulher', { elmo: 'capuzSolto', cabelo: 'longo', corpo: 'manto', saia: 'manto' }, { pele: PELE.acinzentada, cabelo: ['#3c3848', '#25212e', '#17131e', '#0d0a12'], elmo: ['#8c3040', '#68202e', '#481420', '#2c0a14'], roupa: ['#8c3040', '#68202e', '#481420', '#2c0a14'], enfeite: ['#c8b8a0', '#988870', '#6c5e4c', '#443a30'], bota: ESCURO, olhos: olho(MEL, '#7a3038') }),
    rubina_s: p('mulher', { cabelo: 'longo', corpo: 'manto', saia: 'manto' }, { pele: PELE.acinzentada, cabelo: ['#3c3848', '#25212e', '#17131e', '#0d0a12'], roupa: ['#8c3040', '#68202e', '#481420', '#2c0a14'], enfeite: ['#c8b8a0', '#988870', '#6c5e4c', '#443a30'], bota: ESCURO, olhos: olho(MEL, '#7a3038') }), // a Rubina sem o capuz (do Capítulo 6 em diante)
    amalia: p('forte', { elmo: 'bandana', cabelo: 'coque', rosto: 'mulher', corpo: 'avental', saia: 'avental' }, { pele: 'morena', cabelo: 'preto', elmo: '#3470c0', enfeite: '#3470c0', roupa: '#dc864c', detalhe: LA, manga: '#dc864c', calca: '#4a4658', olhos: olho(MEL) }),
    nino: p('crianca', { cabelo: 'baguncado', corpo: 'camisa' }, { pele: 'morena', cabelo: 'preto', roupa: '#ecb434', calca: '#3470c0', olhos: olho(MEL) }),
    bia: p('crianca', { cabelo: 'rabo', rosto: 'mulher', corpo: 'vestido', saia: 'longa' }, { pele: 'morena', cabelo: 'preto', enfeite: '#ecb434', roupa: '#cc4448', olhos: olho(MEL) }),
    tadeu: p('adulto', { elmo: 'palha', cabelo: 'curto', barba: 'bigode', corpo: 'colete' }, { pele: PELE.dourada, cabelo: 'castanho', elmo: ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], enfeite: '#40a050', roupa: '#40a050', manga: LA, detalhe: LA, calca: '#5a4638', olhos: olho(VERDE) }),
    cida: p('mulher', { cabelo: 'cacheado', corpo: 'avental', saia: 'longaAvental' }, { pele: 'escura', cabelo: 'preto', enfeite: '#ec7828', roupa: '#7848b8', detalhe: LA, manga: LA, olhos: olho(MEL) }),
    olavo: p('forte', { cabelo: 'careca', barba: 'cheia', corpo: 'avental', saia: 'avental' }, { pele: PELE.rosada, cabelo: 'branco', roupa: '#bc6238', detalhe: LA, manga: LA, calca: '#4a4658', olhos: olho(AZUL) }),
    pepa: p('mulher', { elmo: 'touca', cabelo: 'coque', corpo: 'vestido', saia: 'longa' }, { pele: 'morena', cabelo: 'branco', elmo: '#78c868', roupa: '#3470c0', ombro: LA, olhos: olho(MEL) }),
    bras: p('adulto', { elmo: 'boina', cabelo: 'curto', barba: 'curta', corpo: 'camisa' }, { pele: 'escura', cabelo: 'preto', elmo: '#ecb434', enfeite: '#cc4448', roupa: '#5ca0e4', calca: '#6a4a3a', olhos: olho(MEL) }),
    halla: p('mulher', { elmo: 'capuz', cabelo: 'longo', corpo: 'manto', saia: 'manto' }, { pele: PELE.rosada, cabelo: 'branco', elmo: '#6a5a78', roupa: '#544864', enfeite: ['#f0e4cc', '#d4c4a4', '#a89878', '#786a50'], olhos: olho(AZUL) }),
    sigrid: p('crianca', { cabelo: 'tranca', corpo: 'colete', capa: 'curta' }, { pele: PELE.rosada, cabelo: 'loiro', enfeite: '#c8445a', roupa: '#a8443c', manga: LA, detalhe: LA, capa: PELO_URSO, calca: '#5a4a40', olhos: olho(AZUL) }),
    orm: p('forte', { elmo: 'peludo', cabelo: 'curto', barba: 'cheia', corpo: 'colete' }, { pele: PELE.rosada, cabelo: 'ruivo', elmo: PELO_URSO, enfeite: PELO_URSO, roupa: '#5a7a6a', manga: '#c8b890', detalhe: '#c8b890', calca: '#4a4450' }),
    gume: p('forte', { cabelo: 'careca', barba: 'bigode', corpo: 'avental', saia: 'avental' }, { pele: ['#e4d8a4', '#bcb47c', '#8c8858', '#5e5c3c'], cabelo: 'preto', roupa: '#5a7a9a', manga: LA, detalhe: LA, calca: '#3c4458' }),
    nerina: p('mulher', { elmo: 'boina', cabelo: 'rabo', corpo: 'colete' }, { pele: 'escura', cabelo: 'preto', elmo: '#2c6a7a', enfeite: '#e0b048', roupa: '#c8a04c', manga: '#e8dcc0', detalhe: '#e8dcc0', calca: '#34506a', olhos: olho(VERDE) }),
    tika: p('anao', { cabelo: 'tranca', corpo: 'colete' }, { pele: PELE.rosada, cabelo: 'ruivo', enfeite: 'ouro', roupa: '#4a7a8a', manga: '#e0c890', detalhe: '#e0c890', calca: '#5a4638', olhos: olho(VERDE) }),
    brum: p('anao', { cabelo: 'careca', barba: 'longa', corpo: 'avental' }, { pele: PELE.dourada, cabelo: 'branco', roupa: '#6a4a5a', detalhe: ['#a06c40', '#784c2a', '#54321c', '#362012'], calca: '#444054' }),
    selka: p('mulher', { elmo: 'capuz', cabelo: 'longo', corpo: 'manto', saia: 'manto' }, { pele: 'escura', cabelo: 'branco', elmo: ['#5a6cb4', '#34427e', '#222c5c', '#141a3c'], roupa: ['#4e60a4', '#2e3a72', '#1e2750', '#121834'], enfeite: 'ouro', olhos: olho(MEL) }),
    vovo1: p('mulher', { elmo: 'touca', cabelo: 'coque', corpo: 'avental', saia: 'longaAvental' }, { pele: PELE.rosada, cabelo: 'branco', elmo: LA, roupa: '#8a4a5a', detalhe: LA }),
    vovo2: p('mulher', { cabelo: 'cacheado', corpo: 'vestido', saia: 'longa' }, { pele: 'escura', cabelo: 'branco', enfeite: '#c8445a', roupa: '#5a6a9a' }),
    dori: p('anao', { elmo: 'capacete', cabelo: 'curto', barba: 'cheia', corpo: 'colete' }, { pele: 'morena', cabelo: 'preto', elmo: ['#fff0a0', '#f0c048', '#b8842a', '#7a5018'], roupa: '#4a6a8a', manga: '#e0c890', detalhe: '#e0c890', calca: '#5a4638' }),
  };

  B.entrar({ pecas, portes, gente });
})();
