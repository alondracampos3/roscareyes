// Lo único que hay que editar para cambiar precio, fechas o conectar Base44.
// Si cambias precio, fechas o métodos de pago, cámbialos también en
// base44/functions/crearPedidoRosca/entry.ts (ahí se valida cada pedido).
window.TIENDA = {
  // URL de la función en Base44, por ejemplo: https://TU-APP.base44.app/functions/crearPedidoRosca
  // Mientras esté vacía, el formulario trabaja en modo de prueba y NO guarda pedidos.
  endpoint: "",
  precio: 600,
  maximo: 10,
  fechas: ["2027-02-05", "2027-02-06"], // año-mes-día
  lugar: "Jesús Campos #9",
  pagos: [
    { id: "transferencia", nombre: "Transferencia", nota: "Te enviamos los datos por WhatsApp" },
    { id: "efectivo", nombre: "Efectivo", nota: "Pagas al recoger tu rosca" },
  ],
};
