// Ibiza Beauty — checkout via Mercado Pago (Checkout Pro)
// O site abre esta função com os itens da sacola; ela cria a cobrança no
// Mercado Pago e redireciona a cliente para a página segura de pagamento
// (Pix, cartão ou boleto).
//
// Segredos necessários (Supabase > Edge Functions > Secrets):
//   MP_ACCESS_TOKEN  -> Access Token de PRODUÇÃO do Mercado Pago
//                       (mercadopago.com.br/developers > Suas integrações > Credenciais)
//   SITE_URL         -> endereço do site (para voltar depois do pagamento)
//
// Publicar:  supabase functions deploy checkout --no-verify-jwt

import { cotar, loja } from "../_shared/frete.ts";

// Preços vêm da tabela public.produtos (nunca do navegador).
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já existem nas Edge Functions.
async function precos(ids: string[]) {
  const url = Deno.env.get("SUPABASE_URL")!, key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const lista = ids.map((i) => `"${i.replace(/"/g, "")}"`).join(",");
  const r = await fetch(`${url}/rest/v1/produtos?select=id,nome,marca,preco,ativo&id=in.(${encodeURIComponent(lista)})`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!r.ok) throw new Error("catalogo");
  const rows: { id: string; nome: string; marca: string; preco: number; ativo: boolean }[] = await r.json();
  return Object.fromEntries(rows.filter((x) => x.ativo).map((x) => [x.id, x]));
}

// Pix no Mercado Pago = "bank_transfer"; boleto = "ticket".
const EXCLUIR: Record<string, string[]> = {
  pix: ["credit_card", "debit_card", "ticket"],
  cartao: ["bank_transfer", "ticket"],
  boleto: ["credit_card", "debit_card", "bank_transfer"],
};

const erro = (msg: string, status = 400) =>
  new Response(`<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;padding:40px">${msg}</body>`, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });

Deno.serve(async (req) => {
  const token = Deno.env.get("MP_ACCESS_TOKEN");
  const site = Deno.env.get("SITE_URL") ?? "https://shopee.com.br/ibizabeautycosmeticos";
  if (!token) return erro("Pagamento ainda não configurado.", 500);

  const q = new URL(req.url).searchParams;
  const pedidos = (q.get("itens") ?? "").split(",").map((s) => s.split(":")).filter(([id, n]) => id && Number(n) > 0).slice(0, 50);
  let cat: Record<string, { nome: string; marca: string; preco: number }>;
  try { cat = await precos(pedidos.map(([id]) => id)); } catch { return erro("Catálogo indisponível. Tente novamente.", 502); }
  const itens = pedidos.filter(([id]) => cat[id]).map(([id, n]) => ({
    id,
    title: [cat[id].marca, cat[id].nome].filter(Boolean).join(" "),
    quantity: Math.min(20, Math.floor(Number(n))),
    unit_price: Number(cat[id].preco),
    currency_id: "BRL",
  }));
  if (!itens.length) return erro("Sua sacola está vazia.");

  // frete e embalagem recalculados aqui (o navegador só diz qual opção foi escolhida)
  const cepDest = (q.get("cep") ?? "").replace(/\D/g, "");
  let custoFrete = 0, nomeFrete = "";
  let l;
  try { l = await loja(); } catch { return erro("Catálogo indisponível. Tente novamente.", 502); }
  const subtotal = itens.reduce((t, i) => t + i.unit_price * i.quantity, 0);
  const qtd = itens.reduce((t, i) => t + i.quantity, 0);
  const servico = q.get("frete");
  if (servico && cepDest.length === 8) {
    try {
      const op = (await cotar(cepDest, qtd, l))?.find((o) => o.id === servico);
      if (op) { custoFrete = op.preco; nomeFrete = op.nome; }
    } catch (e) { console.error(e); }
  }
  if (Number(l.frete_gratis_min) > 0 && subtotal >= Number(l.frete_gratis_min)) custoFrete = 0;
  if (q.get("presente") === "1" && Number(l.embalagem_preco) > 0) {
    itens.push({ id: "embalagem", title: "Embalagem presente Ibiza", quantity: 1, unit_price: Number(l.embalagem_preco), currency_id: "BRL" });
  }

  const fone = (q.get("fone") ?? "").replace(/\D/g, "");
  const pedido = crypto.randomUUID();

  const pref = {
    items: itens,
    external_reference: pedido,
    statement_descriptor: "IBIZABEAUTY",
    payer: {
      name: q.get("nome") ?? "",
      email: q.get("email") ?? "",
      phone: { area_code: fone.slice(0, 2), number: fone.slice(2) },
      address: {
        zip_code: (q.get("cep") ?? "").replace(/\D/g, ""),
        street_name: `${q.get("rua") ?? ""}, ${q.get("bairro") ?? ""} - ${q.get("cidade") ?? ""}/${q.get("uf") ?? ""}`,
        street_number: q.get("num") ?? "",
      },
    },
    payment_methods: {
      excluded_payment_types: (EXCLUIR[q.get("pg") ?? ""] ?? []).map((id) => ({ id })),
      installments: 12,
    },
    back_urls: { success: `${site}#obrigado`, pending: `${site}#obrigado`, failure: `${site}#vitrine` },
    auto_return: "approved",
    ...(custoFrete > 0 ? { shipments: { cost: custoFrete, mode: "not_specified" } } : {}),
    metadata: {
      complemento: q.get("comp") ?? "", frete: nomeFrete, frete_servico: servico ?? "",
      presente: q.get("presente") === "1", cartao: (q.get("cartao") ?? "").slice(0, 240),
    },
  };

  const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "X-Idempotency-Key": pedido },
    body: JSON.stringify(pref),
  });
  if (!r.ok) {
    console.error(await r.text());
    return erro("Não foi possível iniciar o pagamento. Tente novamente em instantes.", 502);
  }
  const { init_point } = await r.json();
  return Response.redirect(init_point, 303);
});
