// Cotação de frete pelo Melhor Envio (Correios, Jadlog e outras).
// Segredo necessário: MELHOR_ENVIO_TOKEN (melhorenvio.com.br > Integrações > Permissões de acesso > Gerar token)
// Opcional: MELHOR_ENVIO_SANDBOX=1 para testar no ambiente de testes.
export type Loja = {
  cep_origem: string | null; peso_item_g: number | null; caixa_altura_cm: number | null;
  caixa_largura_cm: number | null; caixa_comprimento_cm: number | null;
  frete_gratis_min: number | null; embalagem_preco: number | null; email: string | null;
};
export type Opcao = { id: string; nome: string; preco: number; prazo: number };

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

export async function rest<T>(path: string): Promise<T> {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  if (!r.ok) throw new Error("banco " + r.status);
  return r.json();
}

export async function loja(): Promise<Loja> {
  const [l] = await rest<Loja[]>("loja?select=*&id=eq.1");
  return l;
}

export async function cotar(cepDestino: string, qtd: number, l: Loja): Promise<Opcao[] | null> {
  const token = Deno.env.get("MELHOR_ENVIO_TOKEN");
  const origem = (l.cep_origem ?? "").replace(/\D/g, "");
  if (!token || origem.length !== 8) return null;
  const host = Deno.env.get("MELHOR_ENVIO_SANDBOX") ? "https://sandbox.melhorenvio.com.br" : "https://melhorenvio.com.br";
  const peso = Math.max(0.1, (qtd * (l.peso_item_g ?? 300)) / 1000);
  const extra = Math.ceil(Math.max(0, qtd - 3) / 3); // caixa cresce a cada 3 itens extras
  const r = await fetch(`${host}/api/v2/me/shipment/calculate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json",
      "User-Agent": `Ibiza Beauty (${l.email ?? "contato@ibizacosmeticos.com.br"})`,
    },
    body: JSON.stringify({
      from: { postal_code: origem },
      to: { postal_code: cepDestino },
      package: {
        height: (l.caixa_altura_cm ?? 12) * (1 + extra), width: l.caixa_largura_cm ?? 16,
        length: l.caixa_comprimento_cm ?? 22, weight: peso,
      },
    }),
  });
  if (!r.ok) throw new Error("melhor envio " + r.status);
  const lista: any[] = await r.json();
  return lista
    .filter((s) => !s.error && (s.custom_price ?? s.price))
    .map((s) => ({
      id: String(s.id),
      nome: [s.company?.name, s.name].filter(Boolean).join(" "),
      preco: Math.round(Number(s.custom_price ?? s.price) * 100) / 100,
      prazo: Number(s.custom_delivery_time ?? s.delivery_time) || 0,
    }))
    .sort((a, b) => a.preco - b.preco);
}
