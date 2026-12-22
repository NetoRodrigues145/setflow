# SetFlow · Especificação de Requisitos de Software

**Versão 1.2 · 22/12/2026 · Contas individuais e compartilhamento**

Documento baseado nas entrevistas com o músico. As decisões consolidadas estão na seção 2. Os critérios de aceitação são propostas verificáveis para revisão.

# 1. Visão do produto

Um músico prepara o repertório no computador e precisa consultar as cifras na ordem de execução, inclusive quando o local da apresentação está sem internet. O sistema web multiusuário reúne a biblioteca pessoal, os arranjos e as playlists em uma interface escura.

**Cenário de sucesso.** O músico cola uma cifra em B, guarda uma versão chamada “Acústica” em C e a inclui no repertório. Durante o ensaio, passa à próxima música com → e volta com ←. A leitura retorna ao trecho anterior. A cifra importada continua em B.

Nome aprovado em 22/12/2026 — SetFlow. A entrevista confirmou o Dashboard como tela inicial. O painel reúne busca, importação e playlists recentes.

---

# 2. Escopo e decisões consolidadas

## Entregas sugeridas para validação

1. **Primeira experiência completa offline.** Abrir o Dashboard, colar uma cifra, conferir o alinhamento, montar uma playlist e navegar com as setas sem conexão.
2. **Preparação e apresentação.** Completar edição, versões, transposição, busca, arquivamento, controles de leitura e recuperação por JSON.
3. **Continuidade entre dispositivos.** Sincronizar automaticamente e resolver conflitos. A sincronização faz parte do escopo solicitado. A divisão em entregas é uma proposta de ordem de trabalho.

## Fora do escopo inicial

Diagramas de posições dos dedos, catálogo público, extração automática a partir da URL, filtros por BPM ou tom e campos de evento na playlist. A URL é uma referência opcional. A arquitetura escolhida usa Next.js, TypeScript, Route Handlers, PostgreSQL e Prisma. O acesso remoto usa Auth.js com Google.

## Decisões consolidadas

| ID | Questão | Decisão |
|---|---|---|
| D01 | Como salvar uma cifra sem título ou artista? | Título e artista podem ser preenchidos depois da colagem. |
| D02 | Como detectar duplicatas? | Comparar somente título e artista quando ambos existirem. |
| D03 | Como associar versões às playlists? | Usar a versão padrão e permitir outra escolha por playlist. |
| D04 | O que acontece ao arquivar uma música já programada? | Retirar a música arquivada de todas as playlists. |
| D05 | O que aparece no Dashboard? | Exibir apenas pesquisa, importação e playlists recentes. |
| D06 | Como tratar uma restauração sobre dados existentes? | Criar backup automático antes de substituir os dados. |
| D07 | Por quanto tempo guardar a posição? | Persistir o progresso e oferecer retomada ou reinício. |
| D08 | Como conectar dispositivos à nuvem? | Persistência remota definida na ADR-002. A escolha da hospedagem continua em aberto. |
| D09 | Como lidar com acordes que crescem ao transpor? | Ajustar os espaços entre acordes para evitar sobreposição. |

## Detalhes sugeridos para o protótipo

- Usar a original como padrão inicial e manter as escolhas das playlists antigas ao alterar o padrão.
- Ao restaurar uma música arquivada, devolvê-la à biblioteca sem reconstruir vínculos antigos.
- Validar o JSON e pedir confirmação antes do backup preventivo. Definir a reconciliação com a nuvem na arquitetura.
- Na transposição, consumir primeiro o espaço livre e deslocar os acordes seguintes apenas pelo necessário. O alinhamento exato com sílabas pode variar.

## Compartilhamento aprovado

| Decisão | Escolha | Comportamento |
|---|---|---|
| D10 | C | Por e-mail cadastrado ou link. |
| D11 | C | O proprietário escolhe leitura ou edição no repertório sincronizado. |
| D12 | C | O proprietário oferece uma cópia independente ou acesso sincronizado. |
| D13 | A | Cada participante pode transpor para si. |
| D14 | A | O repertório fica disponível offline após a primeira sincronização completa. |
| D15 | A | Só o proprietário exclui a playlist original e gerencia o acesso a ela. |

**Exemplo.** Netto compartilha “Domingo” com a banda. Ana recebe leitura sincronizada e exibe uma música em C. O grupo continua vendo B. Bruno, editor, troca a ordem do repertório. Ana recebe a nova sequência ao sincronizar. Carla recebeu uma cópia e mantém a ordem anterior.

**Interpretação proposta para D11 e D12.** Uma cópia cria outra playlist sob controle de quem a recebeu. A permissão de edição no original só faz sentido no modo sincronizado. A interface deve explicar essa diferença antes da entrega.

Os detalhes de convite, revogação e limites da edição descritos a seguir são propostas para validação. A versão 1.2 especifica comportamentos, sem alterar o protótipo HTML.

---

# 3. Requisitos funcionais

Os códigos com hífen pertencem à versão consolidada. A seção 9 relaciona estes códigos à numeração da entrevista.

### RF-01 · Dashboard

Abrir o Dashboard em tema escuro ao iniciar.

### RF-02 · Importação

Salvar automaticamente o texto colado e aceitar uma URL de referência opcional. Permitir informar título, artista, tom e BPM.

### RF-03 · Fidelidade

Guardar o texto original e interpretar acordes, letras, seções e posições. Disponibilizar consulta ao original.

### RF-04 · Edição

Permitir editar letra e acordes nos dois modos e corrigir seções identificadas automaticamente.

### RF-05 · Versões

Criar, nomear, editar e consultar versões personalizadas.

### RF-06 · Transposição

Transpor automaticamente os acordes da versão para o tom escolhido.

### RF-07 · Pesquisa

Pesquisar simultaneamente em título e artista e filtrar por artista e playlist.

### RF-08 · Duplicidade

Avisar sobre possível duplicata antes de concluir um novo cadastro e oferecer continuar ou cancelar.

### RF-09 · Arquivo

Pedir confirmação para arquivar e permitir a restauração pela área de arquivadas.

### RF-10 · Playlists

Criar playlists com nome, adicionar, remover e reordenar músicas. Persistir a sequência.

### RF-11 · Visualização

Exibir acordes acima da letra ou separar letra e acordes em áreas distintas.

### RF-12 · Navegação

Oferecer botões e setas ← e → para voltar e avançar na sequência e restaurar a posição de leitura.

### RF-13 · Apresentação

Permitir rolagem automática, ajuste de fonte, tela cheia e solicitação para manter a tela ligada.

### RF-14 · Uso offline

Disponibilizar localmente a biblioteca, edição, importação por colagem, playlists e apresentação após o preparo inicial.

### RF-15 · Backup

Exportar e restaurar um backup manual em JSON.

### RF-16 · Sincronização

Sincronizar automaticamente quando houver conexão e apresentar divergências para escolha do usuário.

### RF-17 · Versão padrão (D03)

Definir uma versão padrão por música.

### RF-18 · Versão por playlist (D03)

Trocar a versão de uma música dentro de uma playlist.

### RF-19 · Colagem sem identificação (D01)

Salvar automaticamente mesmo sem título e artista.

### RF-20 · Ficha musical (D01)

Permitir completar título e artista depois da importação.

### RF-21 · Critério de duplicidade (D02)

Comparar exclusivamente título e artista assim que ambos estiverem disponíveis.

### RF-22 · Remoção das playlists (D04)

Ao confirmar o arquivamento, retirar a música de todas as playlists.

### RF-23 · Conteúdo do Dashboard (D05)

Oferecer apenas busca por título ou artista, importação e playlists recentes no Dashboard.

### RF-24 · Restauração segura (D06)

Gerar automaticamente um backup dos dados atuais antes de substituí-los pelo JSON escolhido.

### RF-25 · Progresso persistente (D07)

Salvar a última música e a posição de cada cifra por playlist. Oferecer continuar ou reiniciar.

### RF-26 · Espaçamento dinâmico (D09)

Ajustar os espaços entre os acordes transpostos para impedir colisões.

### RF-27 · Conta Google

Autenticar participantes com Auth.js e Google.

### RF-28 · Biblioteca privada

Isolar dados pessoais e expor somente o repertório autorizado.

### RF-29 · Convites

Oferecer e-mail de usuário cadastrado e link de convite.

### RF-30 · Gestão do acesso

Reservar ao proprietário a exclusão da lista e a gestão dos acessos, incluindo revogação.

### RF-31 · Recebidas

Proposta de listar os repertórios recebidos na Biblioteca, com origem, modalidade e permissão.

### RF-32 · Permissões

Permitir ao dono escolher leitura ou edição e propagar atualizações sincronizadas.

### RF-33 · Leitura offline compartilhada

Disponibilizar lista, sequência e cifras selecionadas após a primeira sincronização completa.

### RF-34 · Cópia independente

Permitir ao dono entregar um repertório independente com a ordem e as versões selecionadas.

### RF-35 · Tom e progresso pessoais

Permitir transposição individual e guardar o progresso por participante e item.

---

# 4. Requisitos não funcionais

| ID | Qualidade | Condição de verificação |
|---|---|---|
| RNF-01 | Disponibilidade | As funções locais devem abrir sem internet após o preparo inicial. |
| RNF-02 | Persistência | Ao reabrir no mesmo navegador com os dados locais mantidos, recuperar o último estado salvo. |
| RNF-03 | Integridade | A colagem original deve permanecer idêntica após editar, transpor e restaurar. |
| RNF-04 | Leitura | Usar tema escuro. Como teste proposto, conferir a cifra a 360 e 1280 pixels de largura, sem sobrepor acordes ou cortar conteúdo inacessível. Permitir deslocamento horizontal quando necessário. |
| RNF-05 | Recuperação | Em falha de restauração ou conflito remoto, preservar os dados até haver uma decisão válida. |
| RNF-06 | Agilidade | Uma colagem comum deve salvar sem confirmação extra. A troca de faixa deve exigir uma única seta. |
| RNF-14 | Separação de contas | Trocar de conta no mesmo navegador deve ocultar o acervo local anterior. Toda consulta e alteração remota deve validar o acesso ao recurso. |

As larguras de tela são referências propostas. Metas de latência dependem de definir o dispositivo e o volume de músicas de teste.

**Numeração.** RNF-07 a RNF-13 foram propostos na revisão visual e continuam como metas de validação de acessibilidade. Incluem WCAG 2.2 AA, teclado, foco visível, ampliação a 200%, alternativas à cor, redução de movimento e HTML semântico.

---

# 5. Regras de negócio

As referências D01 a D09 registram as escolhas da rodada. Os detalhes operacionais são critérios propostos para revisão.

### RN-01 · Dashboard

A entrada padrão é o Dashboard. Aplicar RF-23.

### RN-02 · Importação

O cadastro comum dispensa confirmação. Uma possível duplicata segue a regra de duplicidade.

### RN-03 · Fidelidade

Preservar espaços, quebras, caracteres invisíveis e trechos desconhecidos do texto recebido. A interpretação nunca reescreve o original.

### RN-04 · Edição

A troca de modo conserva as alterações da versão em edição.

### RN-05 · Versões

Cada versão pertence a uma música. A edição de uma versão preserva as demais.

### RN-06 · Transposição

Transpor também baixos invertidos. Manter qualificadores, extensões, letra e seções.

### RN-07 · Pesquisa

O termo pode ocorrer em qualquer dos dois campos.

### RN-08 · Duplicidade

Continuar cria um registro independente. Cancelar preserva o existente. Aplicar RF-21 também ao completar dados posteriormente.

### RN-09 · Arquivo

Arquivar remove da biblioteca ativa e conserva original, versões e metadados. Remover de todas as playlists.

### RN-10 · Playlists

Cada música aparece no máximo uma vez por playlist, mesmo com outra versão. Remover um item preserva a biblioteca e as outras playlists.

### RN-11 · Visualização

A troca de visualização preserva o conteúdo da versão. Diagramas de instrumento ficam fora da tela.

### RN-12 · Navegação

Os atalhos atuam na apresentação e respeitam a edição de texto. O retorno durante a apresentação recupera o trecho anterior.

### RN-13 · Apresentação

A leitura deve continuar disponível mesmo se o dispositivo recusar manter a tela ligada.

### RN-14 · Uso offline

Uma conexão indisponível não bloqueia o trabalho local.

### RN-15 · Backup

Preservar originais, versões, metadados, estado de arquivo, playlists e sua ordem. Aplicar RF-24 antes da substituição.

### RN-16 · Sincronização

Nenhuma edição concorrente pode ser descartada silenciosamente.

### RN-17 · Versão padrão (D03)

Nas novas inclusões, usar a versão padrão vigente.

### RN-18 · Versão por playlist (D03)

Trocar a versão mantém a ordem e preserva as outras listas.

### RN-19 · Colagem sem identificação (D01)

A ausência de um ou dos dois campos não bloqueia a colagem.

### RN-20 · Ficha musical (D01)

Editar os metadados preserva o conteúdo recebido.

### RN-21 · Critério de duplicidade (D02)

Alertar se os dois campos coincidirem com outro cadastro. Texto igual ou título isolado não bastam.

### RN-22 · Remoção das playlists (D04)

Preservar a ordem relativa das músicas restantes e os arranjos no arquivo.

### RN-23 · Conteúdo do Dashboard (D05)

As demais funções ficam acessíveis fora dos blocos do painel inicial.

### RN-24 · Restauração segura (D06)

A substituição só começa depois de concluir o backup preventivo.

### RN-25 · Progresso persistente (D07)

Fechar o aplicativo preserva o progresso. Reiniciar zera apenas a playlist escolhida.

### RN-26 · Espaçamento dinâmico (D09)

Preservar a ordem, a letra e a cifra original. O ajuste afeta a exibição da versão transposta.

### RN-27 · Conta Google

Cada pessoa entra com a própria conta. O uso remoto requer identidade válida.

### RN-28 · Biblioteca privada

Busca, duplicidade e backup pessoal respeitam o titular. Compartilhar uma versão não libera as demais.

### RN-29 · Convites

Proposta de link nominal com aceite autenticado. O e-mail identifica o destinatário do convite direto.

### RN-30 · Gestão do acesso

Revogar interrompe novas consultas remotas. Um dispositivo desconectado só recebe a mudança ao reconectar.

### RN-31 · Recebidas

Uma playlist sincronizada referencia a original. O painel inicial mantém os três blocos aprovados.

### RN-32 · Permissões

Editores podem reordenar, adicionar e remover músicas e editar as cifras do repertório sem alterar os originais das bibliotecas pessoais. Edições concorrentes seguem RF-16.

### RN-33 · Leitura offline compartilhada

Proposta de mostrar a disponibilidade offline só após gravar todos os itens. Sem rede, novas permissões não são verificáveis.

### RN-34 · Cópia independente

A cópia não recebe atualizações futuras. A revogação no original não recolhe cópias entregues.

### RN-35 · Tom e progresso pessoais

Uma adaptação pessoal não altera o tom compartilhado, o progresso alheio ou a versão original.

---

# 6. Histórias de usuário

### HU-01 · Dashboard

Como músico, quero abrir o painel inicial para acessar meu repertório.

### HU-02 · Importação

Como músico, quero colar uma cifra uma única vez para cadastrá-la rapidamente.

### HU-03 · Fidelidade

Como músico, quero consultar a cifra como a recebi para reconhecer as entradas.

### HU-04 · Edição

Como músico, quero alternar entre texto e edição visual para ajustar trechos.

### HU-05 · Versões

Como músico, quero guardar arranjos com nomes para escolher o adequado.

### HU-06 · Transposição

Como músico, quero selecionar o tom de destino para acompanhar o vocalista.

### HU-07 · Pesquisa

Como músico, quero encontrar músicas por título ou artista sem trocar o modo de busca.

### HU-08 · Duplicidade

Como músico, quero decidir se quero manter dois cadastros semelhantes.

### HU-09 · Arquivo

Como músico, quero recuperar músicas retiradas da biblioteca.

### HU-10 · Playlists

Como músico, quero montar sequências independentes para cada apresentação.

### HU-11 · Visualização

Como músico, quero escolher como ler a cifra enquanto toco.

### HU-12 · Navegação

Como músico, quero trocar de música sem usar o mouse e voltar ao trecho anterior.

### HU-13 · Apresentação

Como músico, quero ler enquanto mantenho as mãos no instrumento.

### HU-14 · Uso offline

Como músico, quero preparar e executar o repertório sem rede.

### HU-15 · Backup

Como músico, quero recuperar a biblioteca em outro ambiente.

### HU-16 · Sincronização

Como músico, quero levar alterações locais a outro dispositivo quando a rede voltar.

### HU-17 · Versão padrão (D03)

Como músico, quero usar meu arranjo habitual sem repetir escolhas.

### HU-18 · Versão por playlist (D03)

Como músico, quero usar outro arranjo no ensaio.

### HU-19 · Colagem sem identificação (D01)

Como músico, quero cadastrar a cifra antes de preencher a ficha.

### HU-20 · Ficha musical (D01)

Como músico, quero identificar depois uma música já salva.

### HU-21 · Critério de duplicidade (D02)

Como músico, quero evitar cadastros repetidos.

### HU-22 · Remoção das playlists (D04)

Como músico, quero manter apenas músicas ativas nas listas.

### HU-23 · Conteúdo do Dashboard (D05)

Como músico, quero ir direto às três ações principais.

### HU-24 · Restauração segura (D06)

Como músico, quero poder desfazer uma restauração incorreta.

### HU-25 · Progresso persistente (D07)

Como músico, quero retomar o ensaio e começar o culto do início.

### HU-26 · Espaçamento dinâmico (D09)

Como músico, quero ler acordes próximos mesmo quando aumentam de tamanho.

### HU-27 · Conta Google

Como músico, quero entrar sem pedir credenciais ao dono da lista.

### HU-28 · Biblioteca privada

Como músico, quero compartilhar apenas o arranjo escolhido.

### HU-29 · Convites

Como músico, quero convidar outro músico por dois canais.

### HU-30 · Gestão do acesso

Como músico, quero controlar quem recebe meu repertório.

### HU-31 · Recebidas

Como músico, quero distinguir o que recebi do que criei.

### HU-32 · Permissões

Como músico, quero organizar o ensaio com um editor.

### HU-33 · Leitura offline compartilhada

Como músico, quero tocar sem depender da conexão no local.

### HU-34 · Cópia independente

Como músico, quero guardar o arranjo de um evento.

### HU-35 · Tom e progresso pessoais

Como músico, quero tocar no meu tom e retomar meu trecho.

---

# 7. Casos de uso

O músico é o ator principal. O serviço de nuvem participa da sincronização. Os papéis de proprietário e destinatário se aplicam por playlist.

## UC-01 · Cadastrar uma cifra
**Entrada.** O músico tem o conteúdo copiado e abre a importação.

1. Cola o texto e, se desejar, registra a URL.
2. O sistema preserva o texto e identifica tom, seções, letra e acordes.
3. Verifica duplicidade e salva localmente.

**Alternativas.** Diante de duplicidade, o músico continua ou cancela. Um trecho desconhecido permanece visível para correção. Para título ausente, consultar D01.

## UC-02 · Preparar uma versão
**Entrada.** Existe uma música na biblioteca.

1. O músico cria uma versão nomeada e seleciona o tom.
2. Confere o espaçamento automático dos acordes no modo visual e corrige seções no textual.
3. Confere a leitura tradicional ou separada e salva a versão.

**Exceção proposta.** Se faltar o tom de origem, pedir que o músico o informe antes da transposição. O original permanece disponível.

## UC-03 · Organizar o repertório
**Entrada.** A biblioteca contém músicas ativas.

1. Criar uma playlist com nome e localizar músicas por busca e filtros.
2. Incluir as músicas e ajustar a sequência.
3. Reabrir a lista e conferir a ordem.

**Alternativa.** Se uma música já estiver na lista, manter o item existente. Usar a versão padrão ou trocar apenas nesta playlist.

## UC-04 · Tocar offline
**Entrada.** A aplicação e o repertório estão disponíveis no dispositivo.

1. Abrir a playlist e escolher continuar ou iniciar do começo quando houver progresso.
2. Ajustar a fonte, entrar em tela cheia e ativar a rolagem.
3. Avançar e voltar. O sistema recupera o ponto de leitura da música anterior.

**Alternativa proposta.** No fim da lista, permanecer na última música e sinalizar o término. Se o dispositivo recusar manter a tela ligada, avisar sem interromper a leitura.

## UC-05 · Arquivar e recuperar
**Entrada.** O músico selecionou uma música ativa.

1. Solicitar arquivamento e confirmar.
2. Localizar a música na área de arquivadas.
3. Restaurar e consultar as versões recuperadas.

**Alternativa.** Cancelar mantém a música ativa. Confirmar remove o item de todas as playlists.

## UC-06 · Recuperar um backup
**Entrada.** Existe um arquivo JSON exportado pelo sistema.

1. Selecionar o arquivo e validar a estrutura e as referências.
2. Confirmar, gerar o backup preventivo e só então substituir os dados. Se a cópia falhar, interromper.
3. Conferir a ordem das listas e as versões.

**Alternativa.** Rejeitar arquivo inválido sem alterar a biblioteca. Em falha, preservar o estado anterior.

## UC-07 · Sincronizar alterações
**Entrada.** A nuvem está configurada e há mudanças locais.

1. Ao recuperar conexão, comparar as mudanças locais e remotas.
2. Aplicar alterações compatíveis automaticamente.
3. Quando houver conflito, apresentar ambas as opções e aplicar a escolha do músico.

**Alternativa proposta.** Se a rede cair, manter as mudanças locais pendentes e tentar novamente quando voltar.

## Diagrama UML

O diagrama vetorial da versão 1.0 cobre os fluxos individuais. As associações do músico abrangem UC-01 a UC-07. O serviço de nuvem participa de UC-07.

## UC-08 · Compartilhar um repertório

1. O proprietário abre a playlist e escolhe o canal e a modalidade.
2. Para acesso sincronizado, escolhe leitura ou edição. Para cópia, revisa o aviso de independência.
3. O destinatário entra com sua conta e aceita. O sistema valida o convite e libera apenas as versões destinadas ao participante.
4. Na modalidade sincronizada, o dono pode alterar a permissão ou revogar o vínculo. Uma cópia concluída segue independente.

## UC-09 · Ensaiar com a playlist recebida

1. O destinatário sincroniza o repertório e confere a disponibilidade local.
2. Sem internet, navega pelas setas, ajusta o tom pessoal e retoma a leitura.
3. Ao reconectar, o sistema verifica novamente as permissões antes de aceitar edições. Trata conflitos conforme RF-16.
4. Se o acesso tiver sido revogado, a proposta é invalidar a cópia local sincronizada e informar sobre alterações não enviadas. Uma cópia independente não participa deste fluxo.

---

# 8. Critérios de aceitação

Cenários propostos para teste. Nenhum teste de software foi executado.

### CA-01 · Dashboard

Abrir o sistema já preparado em modo avião. O painel escuro aparece e dá acesso à biblioteca.

### CA-02 · Importação

Colar uma cifra inédita com título, informar artista, tom, BPM e URL e reabrir a biblioteca. Há um único registro com os campos informados e a URL não foi consultada.

### CA-03 · Fidelidade

Usar a amostra da seção 8. Comparar o texto recebido e o recuperado caractere por caractere e conferir as colunas dos acordes.

### CA-04 · Edição

Corrigir uma seção no visual, mudar um acorde no textual e voltar. As duas alterações aparecem e o original permanece intacto.

### CA-05 · Versões

Criar Acústica e Banda. Alterar o refrão de Acústica. Reabrir Banda e o original e conferir que ambos permanecem iguais.

### CA-06 · Transposição

Transpor de B para C. Verificar E/B → F/C, B/D# → C/E, G#m → Am e F#7(4/9) → G7(4/9). O original continua em B.

### CA-07 · Pesquisa

Cadastrar “Lua” de Ana e “Sol” de Lua. Buscar Lua e conferir os dois resultados. Filtrar por Ana e depois testar o filtro de uma playlist que contenha só Sol.

### CA-08 · Duplicidade

Com uma possível duplicata detectada, cancelar e conferir a contagem. Repetir e confirmar. A biblioteca ganha um registro e o anterior permanece igual.

### CA-09 · Arquivo

Cancelar o arquivamento e conferir a música ativa. Confirmar, encontrá-la nas arquivadas e restaurar. Comparar original, versões e metadados.

### CA-10 · Playlists

Criar listas A e B com as mesmas duas músicas. Recusar repetição em A. Inverter A e reabrir. B conserva a ordem. Remover um item de A e conferir B e a biblioteca.

### CA-11 · Visualização

Alternar as duas visualizações e voltar. Conferir texto, acordes e alinhamento original no modo tradicional.

### CA-12 · Navegação

Rolar a segunda música até o refrão, pressionar → e depois ←. O mesmo refrão volta à vista. Repetir pelos botões. No editor as setas movem o cursor.

### CA-13 · Apresentação

Ativar e pausar a rolagem, aumentar a fonte e entrar e sair da tela cheia. Verificar a tela ativa em ambiente compatível e a continuidade da leitura em caso de recusa.

### CA-14 · Uso offline

Preparar o sistema, desconectar, fechar e reabrir. Colar, editar, reordenar, apresentar e reabrir ainda offline. As alterações persistem.

### CA-15 · Backup

Exportar com uma música arquivada, duas versões e duas listas. Restaurar em ambiente vazio e comparar conteúdo e vínculos. Rejeitar JSON inválido sem alterar dados.

### CA-16 · Sincronização

Editar offline e reconectar com o sistema aberto. Verificar a atualização remota automática. Alterar a mesma versão nos dois dispositivos offline e reconectar. Conferir as duas alternativas e aplicar a escolhida.

## Amostra de controle para CA-03 e CA-06

Trecho sintético para verificar espaçamento e transposição.

~~~
Tom: B

[Intro] B  E/B  B  B/D#  E

[Primeira Parte]
B       E        B
Luz da manhã no quintal
    B/D#  E       F#
No mo____mento de tocar
G#m     C#m    F#7(4/9)   B
[trecho desconhecido]
~~~

Na primeira linha cantada os acordes começam nas colunas 1, 9 e 18. Repetir com espaço não separável (U+00A0), tabulação e espaço de largura zero (U+200B). Comparar o original com o texto entregue pela área de transferência. Conferir visualmente o alinhamento das colunas originais antes de transpor ao alternar os editores. O estilo gráfico do site de origem não integra o teste.

### CA-17 · Versão padrão (D03)

Definir Acústica como padrão e incluir a música em duas listas. Ambas abrem Acústica.

### CA-18 · Versão por playlist (D03)

Trocar Acústica por Banda só no ensaio. Conferir que o culto ainda abre Acústica e a ordem permanece igual.

### CA-19 · Colagem sem identificação (D01)

Colar apenas o tom e a cifra sem internet. Reabrir e localizar o registro sem preencher os campos.

### CA-20 · Ficha musical (D01)

Completar a ficha offline e reabrir. Conferir os campos, o original e a quantidade de registros.

### CA-21 · Critério de duplicidade (D02)

Colar duas cifras iguais sem identificação. Não há alerta. Completar com mesmo título e artistas distintos. Igualar os artistas e conferir o aviso com opção de continuar.

### CA-22 · Remoção das playlists (D04)

Arquivar B presente em A–B–C e B–D. Reabrir as listas e conferir A–C e D. Verificar B e suas versões nas arquivadas.

### CA-23 · Conteúdo do Dashboard (D05)

Abrir o painel, pesquisar por artista, abrir importação e acessar uma lista recente. Verificar que só existem esses três blocos.

### CA-24 · Restauração segura (D06)

Restaurar 80 músicas sobre 100. Conferir as 80 e recuperar as 100 com o backup preventivo. Simular falha ao gerar a cópia e verificar que as 100 permanecem.

### CA-25 · Progresso persistente (D07)

Fechar offline na segunda música, reabrir e continuar no mesmo trecho. Reiniciar e conferir o início da primeira música e o progresso intacto de outra lista.

### CA-26 · Espaçamento dinâmico (D09)

Transpor de C para C# usando a amostra abaixo. Conferir separação, ordem, letra intacta e retorno ao original sem deslocamento acumulado.

#### Amostra CA-26 · Colisão ao subir um semitom

Original em C

~~~
C G Am F
Sol no mar
~~~

Uma apresentação válida em C#

~~~
C# G# A#m F#
Sol no mar
~~~

Os inícios passam das colunas 1, 3, 5 e 8 para 1, 4, 7 e 11 neste exemplo. O critério é manter os acordes distinguíveis e a letra intacta. Repetir em tela estreita e com fonte ampliada. Voltar a C e comparar com a entrada. Em uma linha com espaços suficientes, conferir que o ajuste proposto evita deslocamentos desnecessários.

### CA-27 · Conta Google

Entrar com duas contas e verificar identidades e bibliotecas distintas.

### CA-28 · Biblioteca privada

Compartilhar uma faixa com duas versões. Conferir que o convidado acessa só a selecionada e que uma terceira conta não acessa a lista.

### CA-29 · Convites

Testar ambos os canais. Na proposta nominal, tentar abrir o link com outra conta e verificar a recusa.

### CA-30 · Gestão do acesso

Tentar excluir e convidar como editor. Recusar ambos. Revogar como dono. Reconectar o editor e recusar alterações pendentes sem apagar seus dados pessoais.

### CA-31 · Recebidas

Receber uma lista em leitura e outra em edição. Conferir identificação e ações disponíveis na Biblioteca.

### CA-32 · Permissões

Recusar uma reordenação de leitor. Aceitar a de editor e sincronizar a nova ordem. Como editor, incluir e retirar músicas e editar uma cifra compartilhada. Conferir as alterações em outra conta e comparar os originais pessoais antes e depois. Em conflito, exigir escolha sem sobrescrever em silêncio.

### CA-33 · Leitura offline compartilhada

Interromper o primeiro download e conferir o aviso de incompleto. Concluir, desconectar, reabrir e percorrer todas as músicas.

### CA-34 · Cópia independente

Entregar uma cópia, alterar o original e depois excluí-lo. Conferir que a cópia mantém as cifras, versões selecionadas e ordem recebidas.

### CA-35 · Tom e progresso pessoais

Dois leitores abrem em B. Um escolhe C e avança. O outro permanece em B na posição anterior. Testar também offline.

---

# 9. Matriz de rastreabilidade

| Tema | Requisito | História | Regra | Caso | Aceite | Qualidade | RF anteriores |
|---|---|---|---|---|---|---|---|
| Dashboard | RF-01 | HU-01 | RN-01 | UC-04 | CA-01 | RNF-04 | RF27 |
| Importação | RF-02 | HU-02 | RN-02 | UC-01 | CA-02 | RNF-06 | RF01, RF02, RF23, RF24 |
| Fidelidade | RF-03 | HU-03 | RN-03 | UC-01 | CA-03 | RNF-03, RNF-04 | RF03, RF05, RF17, RF18, RF19, RF20, RF21, RF26 |
| Edição | RF-04 | HU-04 | RN-04 | UC-02 | CA-04 | RNF-03 | RF04, RF22, RF25 |
| Versões | RF-05 | HU-05 | RN-05 | UC-02 | CA-05 | — | RF06 |
| Transposição | RF-06 | HU-06 | RN-06 | UC-02 | CA-06 | RNF-03 | RF07 |
| Pesquisa | RF-07 | HU-07 | RN-07 | UC-03 | CA-07 | — | — |
| Duplicidade | RF-08 | HU-08 | RN-08 | UC-01 | CA-08 | — | — |
| Arquivo | RF-09 | HU-09 | RN-09 | UC-05 | CA-09 | — | — |
| Playlists | RF-10 | HU-10 | RN-10 | UC-03 | CA-10 | RNF-02 | RF08, RF09, RF10 |
| Visualização | RF-11 | HU-11 | RN-11 | UC-02 | CA-11 | RNF-04 | RF11, RF12 |
| Navegação | RF-12 | HU-12 | RN-12 | UC-04 | CA-12 | RNF-06 | RF15, RF16 |
| Apresentação | RF-13 | HU-13 | RN-13 | UC-04 | CA-13 | RNF-04 | — |
| Uso offline | RF-14 | HU-14 | RN-14 | UC-04 | CA-14 | RNF-01, RNF-02 | RF14 |
| Backup | RF-15 | HU-15 | RN-15 | UC-06 | CA-15 | RNF-03, RNF-05 | RF13 |
| Sincronização | RF-16 | HU-16 | RN-16 | UC-07 | CA-16 | RNF-05 | — |
| Versão padrão | RF-17 | HU-17 | RN-17 | UC-03 | CA-17 | RNF-03 | — |
| Versão por playlist | RF-18 | HU-18 | RN-18 | UC-03 | CA-18 | RNF-02 | — |
| Colagem sem identificação | RF-19 | HU-19 | RN-19 | UC-01 | CA-19 | RNF-01 | — |
| Ficha musical | RF-20 | HU-20 | RN-20 | UC-01 | CA-20 | RNF-02 | — |
| Critério de duplicidade | RF-21 | HU-21 | RN-21 | UC-01 | CA-21 | RNF-01 | — |
| Remoção das playlists | RF-22 | HU-22 | RN-22 | UC-05 | CA-22 | RNF-02 | — |
| Conteúdo do Dashboard | RF-23 | HU-23 | RN-23 | UC-01 | CA-23 | RNF-04 | — |
| Restauração segura | RF-24 | HU-24 | RN-24 | UC-06 | CA-24 | RNF-05 | — |
| Progresso persistente | RF-25 | HU-25 | RN-25 | UC-04 | CA-25 | RNF-02 | — |
| Espaçamento dinâmico | RF-26 | HU-26 | RN-26 | UC-02 | CA-26 | RNF-04 | — |
| Conta Google | RF-27 | HU-27 | RN-27 | UC-08 | CA-27 | RNF-14 | — |
| Biblioteca privada | RF-28 | HU-28 | RN-28 | UC-08 | CA-28 | RNF-14 | — |
| Convites | RF-29 | HU-29 | RN-29 | UC-08 | CA-29 | RNF-14 | — |
| Gestão do acesso | RF-30 | HU-30 | RN-30 | UC-08 | CA-30 | RNF-14 | — |
| Recebidas | RF-31 | HU-31 | RN-31 | UC-08 | CA-31 | RNF-14 | — |
| Permissões | RF-32 | HU-32 | RN-32 | UC-09 | CA-32 | RNF-05 | — |
| Leitura offline compartilhada | RF-33 | HU-33 | RN-33 | UC-09 | CA-33 | RNF-01 | — |
| Cópia independente | RF-34 | HU-34 | RN-34 | UC-08 | CA-34 | RNF-03 | — |
| Tom e progresso pessoais | RF-35 | HU-35 | RN-35 | UC-09 | CA-35 | RNF-02 | — |

A coluna final conserva os identificadores funcionais da entrevista. O traço marca funções sem código anterior ou sem associação específica de qualidade. RF-17 a RF-26 detalham a rodada de validação. D08 orienta RF-16. A cobertura é documental. As regras e qualidades foram reagrupadas por comportamento.

## Impactos propostos no modelo de dados

- Associar músicas e playlists ao proprietário. Um mesmo usuário pode ser dono de uma playlist e leitor de outra.
- Separar convite pendente de acesso aceito. Um vínculo ativo por par playlist e destinatário registra a permissão vigente.
- Vincular tom pessoal e progresso ao usuário e ao item. Guardar a última faixa por usuário e playlist.
- Ao copiar, criar registros independentes apenas para os conteúdos selecionados, sem referências obrigatórias ao acervo do remetente.
- Distinguir a remoção de um item do arquivamento da música na biblioteca de origem. O editor da playlist não recebe autorização sobre o acervo pessoal do proprietário.

**Para validar antes da implementação.** Escolher se links serão nominais ou utilizáveis por qualquer conta autenticada que tenha o link. Definir como tratar uma edição local pendente quando o proprietário revoga o acesso.
