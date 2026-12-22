# Histórico da modelagem individual

Esta versão antecede o compartilhamento. Para permissões e entidades multiusuário, consulte a ERS 1.2.

# SetFlow · Modelagem do sistema

**Proposta para revisão · Base funcional ERS 1.0**

A mesma música pode entrar no ensaio em B e no culto em C. Para isso, cada entrada da playlist guarda a versão escolhida e o ponto de leitura. O cadastro da música continua único. A posição na sequência e a posição na cifra são informações diferentes.

Os fluxos de atividades usam a notação de fluxograma do Mermaid para leitura no GitHub. Os diagramas de classes e sequência descrevem responsabilidades lógicas. O DER propõe uma estrutura de persistência independente de fornecedor.

## 1. Atividades

### A1 · Importar ou completar a ficha

A colagem sem identificação deve funcionar imediatamente. Se o músico preencher a ficha depois, a comparação exclui o próprio registro.

```mermaid
flowchart TD
 A([Início]) --> B{Operação}
 B -->|Colagem| C[Preservar texto e interpretar uma cópia]
 B -->|Edição| D[Preparar novos metadados]
 C --> E{Há título e artista?}
 D --> E
 E -->|Não| H[Salvar localmente]
 E -->|Sim| F{Outro cadastro com o mesmo título e artista?}
 F -->|Não| H
 F -->|Sim| G{Continuar?}
 G -->|Sim| H
 G -->|Não| I[Descartar só a operação atual]
 H --> J([Fim])
 I --> J
```

Cancelar a edição de uma ficha já salva conserva a cifra e os metadados anteriores. A comparação ignora o conteúdo musical.

### A2 · Preparar um arranjo

```mermaid
flowchart TD
 A([Abrir cifra]) --> B{É a original?}
 B -->|Sim| C[Criar versão nomeada]
 B -->|Não| D[Editar versão selecionada]
 C --> D
 D --> E[Alternar texto e visual mantendo alterações]
 E --> F{Mudar o tom?}
 F -->|Sim| G[Transpor acordes e baixos]
 G --> H[Ajustar espaços onde houver colisão]
 F -->|Não| I[Conferir letra e seções]
 H --> I
 I --> J([Salvar versão localmente])
```

A visualização deriva da versão editável. Trocar o tom de C para C# transforma `C G Am F` em `C# G# A#m F#`. Os espaços adicionais pertencem à exibição. Recalcular a partir do arranjo base evita deslocamentos cumulativos.

### A3 · Apresentar sem conexão

```mermaid
flowchart TD
 A([Abrir playlist]) --> B{Tem músicas?}
 B -->|Não| C([Oferecer inclusão])
 B -->|Sim| D{Progresso válido?}
 D -->|Não| E[Abrir primeira música]
 D -->|Sim| F{Retomar?}
 F -->|Não| G[Zerar progresso desta lista]
 G --> E
 F -->|Sim| H[Restaurar item e trecho]
 E --> I[Exibir cifra e salvar progresso durante a leitura]
 H --> I
 I --> J{Ação}
 J -->|Sair| K([Encerrar com progresso salvo])
 J -->|Seta ou botão| L{Existe item nessa direção?}
 L -->|Não| I
 L -->|Sim| M[Salvar trecho atual e selecionar destino]
 M --> N[Recuperar trecho do destino ou início]
 N --> I
```

Proposta para as extremidades da lista — permanecer no item atual. As setas do editor continuam movendo o cursor.

## 2. Classes de domínio

```mermaid
classDiagram
 class Musica {
   +id
   +titulo
   +artista
   +bpm
   +urlOrigem
   +arquivada
   +definirPadrao()
   +arquivar()
   +restaurar()
 }
 class Versao {
   +id
   +nome
   +tipo
   +tomBase
   +tomDestino
   +conteudo
   +criarAdaptacao()
   +transpor()
 }
 class Playlist {
   +id
   +nome
   +ultimoAcesso
   +adicionar()
   +reordenar()
   +reiniciar()
 }
 class ItemPlaylist {
   +ordem
   +trocarVersao()
 }
 class Progresso {
   +trecho
   +deslocamento
   +atualizar()
 }
 Musica "1" *-- "1..*" Versao : possui
 Playlist "1" *-- "0..*" ItemPlaylist : ordena
 ItemPlaylist "0..*" --> "1" Versao : seleciona
 ItemPlaylist "1" *-- "0..1" Progresso : registra
```

Uma música tem exatamente uma versão original imutável e uma versão padrão, que pode ser a própria original. A playlist guarda a referência à versão escolhida. Trocar essa referência afeta só aquele item. Editar o conteúdo de uma versão compartilhada pode afetar todas as listas que a utilizam. Para isolar um arranjo, criar outra versão.

## 3. Sequências

### S1 · Escolher uma versão por playlist

```mermaid
sequenceDiagram
 actor M as Músico
 participant P as Playlist
 participant L as Dados locais
 M->>P: Adicionar música
 P->>L: Consultar estado, versão padrão e vínculo
 alt Música ativa e ausente da lista
 L-->>P: Versão padrão
 P->>L: Inserir item com ordem e versão
 L-->>P: Item salvo
 P-->>M: Exibir sequência
 else Arquivada ou já incluída
 P-->>M: Informar impedimento
 end
 opt Trocar versão de um item existente
 M->>P: Escolher outro arranjo da música
 P->>L: Validar vínculo e atualizar só esse item
 L-->>P: Ordem preservada
 end
```

### S2 · Navegar e retomar

```mermaid
sequenceDiagram
 actor M as Músico
 participant T as Apresentação
 participant L as Dados locais
 M->>T: Avançar para a próxima música
 T->>L: Salvar trecho atual e selecionar próximo item
 L-->>T: Versão e trecho do destino
 T-->>M: Mostrar cifra
 M->>T: Voltar à anterior
 T->>L: Guardar progresso e consultar item anterior
 L-->>T: Versão e trecho anteriores
 T-->>M: Reabrir no trecho salvo
```

### S3 · Restaurar dados com segurança

```mermaid
sequenceDiagram
 actor M as Músico
 participant R as Restauração
 participant L as Dados locais
 M->>R: Selecionar JSON
 R->>R: Verificar estrutura e vínculos
 alt Arquivo inválido
 R-->>M: Explicar erro e preservar tudo
 else Arquivo válido e operação confirmada
 R->>L: Gerar cópia preventiva recuperável
 alt Falha na cópia
 L-->>R: Interromper antes da substituição
 R-->>M: Informar falha
 else Cópia concluída
 R->>L: Preparar e validar novo conjunto
 L-->>R: Efetivar se íntegro ou manter anterior
 R-->>M: Informar resultado e localização da cópia
 end
 end
```

### S4 · Sincronizar quando a conexão voltar

```mermaid
sequenceDiagram
 actor M as Músico
 participant L as Dados locais
 participant S as Sincronização
 participant N as Nuvem
 M->>L: Salvar alteração offline
 L-->>M: Disponível neste dispositivo
 S->>L: Ler pendências ao reconectar
 S->>N: Consultar revisões
 N-->>S: Estado remoto
 alt Edições concorrentes incompatíveis
 S-->>M: Exibir as duas alternativas
 M->>S: Escolher qual prevalece
 else Alterações compatíveis
 S->>S: Preparar atualização automática
 end
 S->>N: Aplicar mudanças se a revisão ainda for válida
 N-->>S: Confirmar revisão
 S->>L: Incorporar resultado e baixar pendência
```

Se a conexão cair ou a revisão mudar, manter a pendência e reavaliar o conflito. O provedor e o método de autenticação ficam para a arquitetura.

## 4. Modelo entidade-relacionamento

```mermaid
erDiagram
 MUSICA ||--|{ VERSAO : possui
 PLAYLIST ||--o{ ITEM : inclui
 MUSICA ||--o{ ITEM : identifica
 VERSAO ||--o{ ITEM : selecionada
 ITEM ||--o| PROGRESSO : registra
 MUSICA {
  string id PK
  string titulo
  string artista
  int bpm
  string url_origem
  boolean arquivada
 }
 VERSAO {
  string id PK
  string musica_id FK
  string nome
  boolean original
  boolean padrao
  string tom_base
  string tom_destino
  string conteudo
 }
 PLAYLIST {
  string id PK
  string nome
  datetime ultimo_acesso
 }
 ITEM {
  string playlist_id PK, FK
  string musica_id PK, FK
  string versao_id FK
  int ordem
  boolean atual
 }
 PROGRESSO {
  string playlist_id PK, FK
  string musica_id PK, FK
  string trecho
  int deslocamento
 }
```

**Restrições de integridade**

1. A chave composta do item impede repetir a música na mesma lista, inclusive com outra versão. Uma segunda gravação cadastrada deliberadamente tem identidade própria.
2. O par de referências à música e à versão deve corresponder a uma versão da própria música. A ordem é única dentro de cada playlist.
3. O progresso pertence ao par playlist e música. Há no máximo um item atual por playlist. Reordenar não muda o ponto salvo.
4. Título e artista são opcionais e não formam chave única. O aviso de duplicidade permite continuar.
5. Arquivar exige confirmação, retira todos os itens da música e conserva as versões. Propõe-se remover o progresso desses vínculos e restaurar somente a ficha ao desarquivar.
6. A versão original guarda o texto recebido sem normalização. Os dados interpretados podem ser reconstruídos. Não se grava o espaçamento visual sobre a fonte.

O DER cobre o domínio musical. Revisões, fila de sincronização e arquivos de backup são detalhes técnicos para a etapa de arquitetura. Os tipos são conceituais.

## 5. Rastreabilidade da modelagem

| Área | Requisitos | Referência |
|---|---|---|
| Entrada e pesquisa | RF-01, RF-07, RF-23 | UC-01 e UC-03 da ERS, último acesso da playlist |
| Cadastro e identificação | RF-02, RF-03, RF-08, RF-19, RF-20, RF-21 | A1 e restrições 4 e 6 |
| Edição e exibição | RF-04, RF-05, RF-06, RF-11, RF-26 | A2 e classe Versao |
| Arquivamento | RF-09, RF-22 | Restrição 5 |
| Repertórios | RF-10, RF-17, RF-18 | S1 e restrições 1 e 2 |
| Execução local | RF-12, RF-13, RF-14, RF-25 | A3, S2 e restrição 3 |
| Recuperação | RF-15, RF-24 | S3 |
| Sincronização | RF-16 | S4 |

## 6. Pontos para validar no protótipo

- **Troca de versão.** Se o arranjo novo tiver outra estrutura, propor reiniciar apenas a leitura desse item. Confirmar se o músico deseja conservar uma posição por versão.
- **Remoção do item atual.** Propor selecionar a próxima música disponível ou a anterior se a removida era a última. Uma lista vazia fica sem item atual.
- **Fonte e tela.** Testar a retomada por trecho e deslocamento em vez de depender apenas da quantidade de pixels rolados. Conferir após mudar o tamanho da fonte.
