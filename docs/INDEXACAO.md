# Indexação e descoberta do QualPraia

## Google Search Console

1. Entre em [Google Search Console](https://search.google.com/search-console) e adicione uma propriedade do tipo **Prefixo do URL**: `https://qualpraia.vercel.app/`. (O tipo "Domínio" precisa de um domínio próprio e de acesso ao DNS.)
2. Em **Outros métodos de verificação**, escolha **Tag HTML** e copie apenas o valor de `content`.
3. Configure `GOOGLE_SITE_VERIFICATION` na Vercel, como abaixo, e publique de novo.
4. Confirme que `https://qualpraia.vercel.app/pt` contém a meta tag `google-site-verification` e clique em **Verificar** no Search Console.
5. Em **Sitemaps**, envie `https://qualpraia.vercel.app/sitemap.xml`.
6. Se quiser adiantar, use a **Inspeção de URL** para `https://qualpraia.vercel.app/pt` e peça a indexação.

## Bing Webmaster Tools

1. Entre em [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Escolha **Importar do Google Search Console**, autorize o acesso e selecione o QualPraia. Confira se o sitemap também foi importado; se não, envie `https://qualpraia.vercel.app/sitemap.xml` em **Sitemaps**.
3. Se preferir verificar manualmente, adicione o site, escolha a verificação por **meta tag HTML** e copie apenas o valor de `content` para `BING_SITE_VERIFICATION` na Vercel. Publique de novo e confirme a verificação.

## Variáveis de verificação na Vercel

1. Abra o projeto do QualPraia na Vercel → **Settings → Environment Variables**.
2. Adicione `GOOGLE_SITE_VERIFICATION` e, se usar verificação manual no Bing, `BING_SITE_VERIFICATION`, marcando **Production**. As duas são opcionais: sem valor, nenhuma meta tag aparece.
3. Vá em **Deployments → … → Redeploy** no último deploy de produção (ou faça um novo push na `main`). O site é estático, então os valores só entram no HTML em um novo build.
4. Não apague as variáveis depois: os buscadores podem verificar a propriedade novamente.

## IndexNow

Depois de cada atualização de dados publicada pelo `.github/workflows/refresh-data.yml` (07:00 e 12:00, horário de Brasília), um job separado espera o deploy e avisa o IndexNow sobre as páginas alteradas, nos quatro idiomas. Ele só lê o repositório, e uma falha no aviso não afeta a publicação dos dados. A URL usada é a variável `NEXT_PUBLIC_SITE_URL` em **GitHub → Settings → Secrets and variables → Actions → Variables**; se não existir, usa `https://qualpraia.vercel.app`.

```bash
bun run indexnow --dry-run   # mostra o que seria enviado
bun run indexnow             # envia todas as URLs do sitemap; use só na primeira vez ou após mudanças gerais
```

O Google não participa do IndexNow; para ele, vale o sitemap enviado ao Search Console.

## Ver visitas de robôs de IA

O Vercel Web Analytics conta visitas com JavaScript, e a maioria dos robôs não executa JavaScript. Por isso, esses acessos não aparecem lá.

- **Logs:** na Vercel, abra o projeto → **Logs** e procure pelo user agent, por exemplo `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot` ou `Googlebot`. Olhe também os acessos a `/robots.txt`, `/sitemap.xml` e `/llms.txt`. No plano gratuito, os logs ficam disponíveis por pouco tempo, então consulte logo após as visitas.
- **Firewall:** em **Firewall**, consulte o tráfego e filtre ou procure por esses mesmos user agents, para ver se os robôs foram permitidos, desafiados ou bloqueados.
- Qualquer cliente pode declarar um user agent falso; para um dado mais confiável sobre o Google, veja **Configurações → Estatísticas de rastreamento** no Search Console.

Enviar URLs não garante indexação imediata. Links de outros sites para o QualPraia continuam ajudando.
