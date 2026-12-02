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

// Preços ficam AQUI no servidor (nunca confie no preço que vem do navegador).
// Mantenha igual à lista de produtos do site.
const PRODUTOS: Record<string, { nome: string; preco: number }> = {
  "vs-bare-vanilla": { nome: "Victoria's Secret Bare Vanilla Body Splash", preco: 189.9 },
  "bbw-butterfly": { nome: "Bath & Body Works Butterfly Body Cream", preco: 169.9 },
  "truss-frizz": { nome: "Truss Kit Frizz Zero", preco: 219.9 },
  "vela-cactus": { nome: "White Barn Vela Cactus Blossom", preco: 249.9 },
  "arvore-natal": { nome: "Kit Presente de Natal", preco: 299.9 },
  "pov-balanca": { nome: "Kit Skincare", preco: 129.9 },
};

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
  const itens = (q.get("itens") ?? "")
    .split(",")
    .map((s) => s.split(":"))
    .filter(([id, n]) => PRODUTOS[id] && Number(n) > 0)
    .map(([id, n]) => ({
      id,
      title: PRODUTOS[id].nome,
      quantity: Math.min(20, Math.floor(Number(n))),
      unit_price: PRODUTOS[id].preco,
      currency_id: "BRL",
    }));
  if (!itens.length) return erro("Sua sacola está vazia.");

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
    metadata: { complemento: q.get("comp") ?? "" },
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
