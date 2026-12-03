// GET /frete?cep=00000000&itens=id:qtd,id:qtd  ->  { opcoes: [{ id, nome, preco, prazo }] }
import { cotar, loja } from "../_shared/frete.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Content-Type": "application/json" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const q = new URL(req.url).searchParams;
  const cep = (q.get("cep") ?? "").replace(/\D/g, "");
  if (cep.length !== 8) return json({ erro: "cep" }, 400);
  const qtd = (q.get("itens") ?? "").split(",").map((s) => Number(s.split(":")[1]) || 0).reduce((a, b) => a + b, 0) || 1;
  try {
    const opcoes = await cotar(cep, Math.min(qtd, 60), await loja());
    if (!opcoes) return json({ erro: "nao_configurado" });
    return json({ opcoes });
  } catch (e) {
    console.error(e);
    return json({ erro: "indisponivel" }, 502);
  }
});
