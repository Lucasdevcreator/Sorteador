# Conexão direta com o Mestre

A versão 13 é a última instalação manual. Daqui para frente, atualização
chega dentro do celularzinho, sem baixar zip e sem digitar comando.

## Como funciona

1. O Painel consulta, só de saída, o canal oficial no GitHub do Lucas:
   `Lucasdevcreator/Sorteador`, arquivo `atualizacao.json`.
   Nenhuma porta é aberta no computador e ninguém acessa a máquina.
2. Se houver versão nova preparada pelo Mestre, aparece o aviso dentro
   do celularzinho, com o que mudou. Também dá para procurar na mão:
   três pontinhos, **Buscar atualização**.
3. Nada baixa e nada executa antes do toque em **Atualizar agora**.
4. Aprovado, o Painel baixa o pacote do GitHub do Lucas, confere a
   assinatura do Mestre e o sha256 do arquivo. Se não conferir, não
   aplica nada e avisa na tela.
5. Guarda cópia da versão atual, aplica, reabre sozinho. Se a versão
   nova não subir, volta para a anterior sozinho e reabre.

## Passo único para ligar o canal

Criar o repositório `painel-informes` na conta do Lucas no GitHub,
só com o código do programa, sem nenhum dado pessoal. O Mestre publica
nele o `atualizacao.json` assinado e o pacote de cada versão nova.
Enquanto o repositório não existir, o Painel funciona normal e a
busca de atualização apenas avisa que o canal ainda não respondeu.
