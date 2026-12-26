# Rosca de Reyes · Lucake'S

Tienda de un solo producto que levanta pedidos y los manda a Base44.

- `index.html`, `estilos.css`, `app.js`: la página
- `recibo.js`: PDF que se descarga al terminar (usa `lib/jspdf.umd.min.js`, licencia MIT)
- `config.js`: precio, fechas, horario, lugar, mapa, métodos de pago y conexión
- `base44/`: tabla y función para recibir los pedidos

## Conectar con Base44

1. En el chat de tu app de Base44 pega esto, seguido del contenido de los dos archivos:

   > Crea la entidad `PedidoRosca` y la función de backend `crearPedidoRosca` exactamente con este código. La función debe ser pública (sin iniciar sesión). Agrega al menú una sección nueva "Roscas de Reyes", solo para administradores y solo con los registros de `PedidoRosca`, con filtro por día y una casilla "Entregado" que guarde el campo `entregado` y pinte el pedido de verde.

   - `base44/entities/PedidoRosca.jsonc`
   - `base44/functions/crearPedidoRosca/entry.ts`

   Las funciones de backend pueden requerir un plan de pago de Base44.
2. Copia la URL de la función. Normalmente es `https://TU-APP.base44.app/functions/crearPedidoRosca`.
3. Pégala en `endpoint` dentro de `config.js`. El aviso de modo de prueba desaparece.
4. Haz un pedido y confirma que aparece en la tabla `PedidoRosca`.

Si cambias precio, fechas, métodos de pago o máximo de roscas, hazlo en `config.js` **y** en `entry.ts`.
