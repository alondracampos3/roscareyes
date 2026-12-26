// Lo único que hay que editar para cambiar precio, fechas o conectar Base44.
// Si cambias precio, fechas o métodos de pago, cámbialos también en
// base44/functions/crearPedidoRosca/entry.ts (ahí se valida cada pedido).
window.TIENDA = {
  // URL de la función en Base44, por ejemplo: https://TU-APP.base44.app/functions/crearPedidoRosca
  // Mientras esté vacía, el formulario trabaja en modo de prueba y NO guarda pedidos.
  endpoint: "https://lucake-s-app-correcta.base44.app/functions/crearPedidoRosca",
  precio: 600,
  maximo: 10,
  fechas: ["2027-01-05", "2027-01-06"], // año-mes-día
  lugar: "Jesús Campos #9",
  mapa: "https://maps.app.goo.gl/kjcoZ1s8ZiQFVLbi8",
  horario: "11 am a 8 pm",
  pagos: [
    { id: "transferencia", nombre: "Transferencia", nota: "Te enviamos los datos por WhatsApp" },
    { id: "efectivo", nombre: "Efectivo", nota: "Pagas al recoger tu rosca" },
  ],
};
