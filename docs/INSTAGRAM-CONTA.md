# Kit de criação da conta — Instagram do QualPraia

Verificado em 13/12/2026: `@qualpraia` já existe. `@qualpraia.floripa` e
`@qualpraiafloripa` não retornaram perfil (provavelmente livres; confirmar no cadastro).

## Identidade

- **Usuário (nesta ordem):** `qualpraia.floripa` → `qualpraiafloripa` → `qualpraia.hoje`
- **Nome:** QualPraia · Praias de Florianópolis
- **Foto de perfil:** `public/brand/icon-512.png`
- **Categoria:** Site / Serviço de informações (conta Criador de conteúdo)
- **Bio:**
  > 🏖️ Qual praia hoje em Florianópolis?
  > Top 5 diário: só pontos PRÓPRIOS do IMA/SC + previsão do tempo
  > Site não oficial · fonte: balneabilidade.ima.sc.gov.br
- **Link:** URL pública do site (após o deploy)

## Passos (no app do Instagram, ~5 min)

1. Criar conta nova com e-mail próprio do projeto (não usar o pessoal se for possível;
   um alias tipo `qualpraia+...` no Gmail funciona) e senha guardada no gerenciador.
2. Confirmar o código de verificação que chega no e-mail/telefone.
3. Configurações → Tipo de conta → mudar para **Criador de conteúdo** (necessário para a
   API de publicação e para insights).
4. Criar/vincular uma **Página do Facebook** "QualPraia" (Configurações → Contas
   vinculadas / Central de Contas). A Graph API publica via Página vinculada.
5. Foto, nome, bio e link conforme acima.
6. Primeiro post manual com a imagem/caption geradas pelo site (evidência da aplicação
   na comunidade); depois ativar o cron conforme `docs/INSTAGRAM-AUTOMACAO.md`.

A criação da conta em si precisa ser feita pelo dono (código de verificação e senha);
todo o resto — imagem, legenda, texto alternativo e publicação diária — já é automático
e determinístico.
