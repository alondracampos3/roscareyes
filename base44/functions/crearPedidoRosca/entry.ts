import { createClientFromRequest } from "npm:@base44/sdk";

// Mantener igual que en config.js
const PRECIO = 600;
const MAXIMO = 10;
const FECHAS = ["2027-01-05", "2027-01-06"];
const PAGOS = ["transferencia", "efectivo"];

const cors = {
  "Access-Control-Allow-Origin": "*", // cuando publiques, puedes poner aquí tu dominio
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const responder = (cuerpo: unknown, status = 200) => Response.json(cuerpo, { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return responder({ error: "Método no permitido." }, 405);

  try {
    const d = await req.json().catch(() => null);
    if (!d || typeof d !== "object") return responder({ error: "Pedido inválido." }, 400);
    if (d.sitio) return responder({ ok: true }); // campo trampa: solo lo llenan los bots

    const folio = String(d.folio ?? "");
    const nombre = String(d.nombre ?? "").trim();
    const whatsapp = String(d.whatsapp ?? "");
    const cantidad = Number(d.cantidad);
    if (!/^RR-[A-Z0-9]{8}$/.test(folio)) return responder({ error: "Pedido inválido." }, 400);
    if (nombre.length < 3 || nombre.length > 80) return responder({ error: "Revisa el nombre." }, 400);
    if (!/^\d{10}$/.test(whatsapp)) return responder({ error: "Revisa el número de WhatsApp." }, 400);
    if (!FECHAS.includes(d.fecha)) return responder({ error: "Esa fecha no está disponible." }, 400);
    if (!PAGOS.includes(d.pago)) return responder({ error: "Elige un método de pago." }, 400);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAXIMO) return responder({ error: "Revisa la cantidad." }, 400);

    const pedidos = createClientFromRequest(req).asServiceRole.entities.PedidoRosca;
    // Reintento del mismo pedido: no se guarda dos veces
    if ((await pedidos.filter({ folio })).length === 0) {
      await pedidos.create({
        folio, nombre, whatsapp, cantidad,
        fecha_recoleccion: d.fecha,
        metodo_pago: d.pago,
        total: cantidad * PRECIO, // el total se calcula aquí, no se confía en el navegador
        estado: "nuevo",
        entregado: false,
      });
    }
    return responder({ ok: true, folio });
  } catch (error) {
    console.error(error);
    return responder({ error: "No pudimos guardar tu pedido. Inténtalo otra vez." }, 500);
  }
});
