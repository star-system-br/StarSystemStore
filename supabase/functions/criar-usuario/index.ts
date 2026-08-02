// Edge Function: cria um usuário de autenticação + perfil (função/loja) usando a service role.
// Isso NUNCA deve ser feito no front-end, pois exigiria expor a service role key ao navegador.
//
// Deploy: supabase functions deploy criar-usuario
// Chamada pelo front: supabase.functions.invoke('criar-usuario', { body: {...} })

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Cabeçalhos CORS: sem isso, o navegador bloqueia a chamada vinda do site (GitHub Pages)
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // O navegador manda uma requisição "OPTIONS" antes da real, pra checar permissão
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Valida quem está chamando (precisa estar logado e ter permissão)
    const authHeader = req.headers.get('Authorization')!
    const { data: { user: solicitante } } = await supabaseAdmin.auth.getUser(
      authHeader.replace('Bearer ', '')
    )
    if (!solicitante) {
      return new Response(JSON.stringify({ error: 'Não autenticado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: perfilSolicitante } = await supabaseAdmin
      .from('perfis')
      .select('funcao, empresa_id')
      .eq('id', solicitante.id)
      .single()

    if (!perfilSolicitante || !['admin_geral', 'admin_empresa', 'gerente'].includes(perfilSolicitante.funcao)) {
      return new Response(JSON.stringify({ error: 'Sem permissão para criar usuários' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { email, senha, nome, funcao, empresa_id, loja_id } = await req.json()

    // Usuário não-admin_geral só pode criar dentro da própria empresa
    const empresaFinal = perfilSolicitante.funcao === 'admin_geral' ? empresa_id : perfilSolicitante.empresa_id

    const { data: novoUsuario, error: erroCriacao } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
    })
    if (erroCriacao) throw erroCriacao

    const { error: erroPerfil } = await supabaseAdmin.from('perfis').insert({
      id: novoUsuario.user.id,
      nome,
      funcao,
      empresa_id: empresaFinal,
      loja_id: loja_id || null,
    })
    if (erroPerfil) throw erroPerfil

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})