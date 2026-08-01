# PDV Multi-loja

Sistema de ponto de venda com múltiplas empresas e lojas, controle de usuários por função (Admin geral, Admin da empresa, Gerente, Caixa), estoque, cupom de venda e relatórios. Front-end em React + Tailwind (hospedado grátis no GitHub Pages), banco de dados e login em Supabase (grátis).

## Estrutura de acesso

```
Admin geral
 └── Empresa
      └── Loja (cor de marca customizável)
           └── Usuários (Admin da empresa / Gerente / Caixa)
```

- **Admin geral**: cadastra empresas.
- **Admin da empresa / Gerente**: cadastram lojas, produtos e usuários da própria empresa.
- **Caixa**: só acessa a tela de venda (PDV) da loja em que foi cadastrado.

## Passo a passo — do zero ao sistema no ar

### 1. Crie o projeto no Supabase (grátis)
1. Acesse [supabase.com](https://supabase.com) e crie uma conta e um novo projeto.
2. No painel, vá em **SQL Editor** → cole o conteúdo de `supabase/schema.sql` → **Run**. Isso cria todas as tabelas, permissões e a função de baixa de estoque.
3. Vá em **Project Settings → API** e copie a **Project URL** e a **anon public key**.

### 2. Configure o projeto localmente
```bash
git clone https://github.com/SEU-USUARIO/pdv-multiloja.git
cd pdv-multiloja
npm install
cp .env.example .env
```
Edite o `.env` com a URL e a chave copiadas no passo anterior.

```bash
npm run dev
```
O sistema abre em `http://localhost:5173`.

### 3. Crie o primeiro usuário (Admin geral)
1. No painel Supabase, vá em **Authentication → Users → Add user** e crie seu usuário com e-mail e senha.
2. Copie o **UUID** desse usuário.
3. No **SQL Editor**, rode:
```sql
insert into perfis (id, nome, funcao) values ('COLE-O-UUID-AQUI', 'Seu Nome', 'admin_geral');
```
4. Pronto — faça login no sistema com esse e-mail/senha. Você poderá cadastrar empresas.

### 4. Ative a criação de usuários pelo painel (Edge Function)
Criar login para caixas e gerentes exige uma function segura (não pode ser feito só pelo navegador, por segurança). Com a [Supabase CLI](https://supabase.com/docs/guides/cli) instalada:
```bash
supabase login
supabase link --project-ref SEU-PROJECT-REF
supabase functions deploy criar-usuario
```
Depois disso, a tela **Admin → Usuários** já cria logins reais direto do sistema.

### 5. Publique no GitHub Pages (grátis)
1. Crie um repositório no GitHub chamado, por exemplo, `pdv-multiloja`.
2. Em `vite.config.js`, confira se `base: '/pdv-multiloja/'` bate com o nome exato do repositório.
3. No repositório do GitHub, vá em **Settings → Pages** → em "Build and deployment", selecione **GitHub Actions**.
4. Em **Settings → Secrets and variables → Actions**, adicione dois secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Suba o código:
```bash
git init
git add .
git commit -m "primeira versão do PDV"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/pdv-multiloja.git
git push -u origin main
```
O workflow em `.github/workflows/deploy.yml` builda e publica automaticamente a cada push na `main`. Em alguns minutos o sistema estará em `https://SEU-USUARIO.github.io/pdv-multiloja/`.

## Uso do dia a dia
1. **Admin geral** cadastra a empresa do cliente.
2. **Admin da empresa** entra e cadastra as lojas (cada uma com sua cor de marca) e os produtos.
3. **Admin/Gerente** cadastra os usuários de cada loja (Gerente ou Caixa).
4. **Caixa** faz login e só vê a tela do PDV da própria loja — venda, escolhe forma de pagamento (inclusive parcelado), finaliza e o cupom de venda é emitido na hora.
5. **Gerente/Admin** acompanham tudo em **Relatórios**.

## Próximos passos sugeridos
- Emissão de NF-e/NFC-e real exige integração com uma API fiscal paga (ex: Focus NFe, Nuvem Fiscal) — posso te ajudar a plugar quando for a hora.
- Impressão física do cupom em impressora térmica (a tela de cupom já é pensada para isso, com `window.print()`).
- Alertas de estoque mínimo.
