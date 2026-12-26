// Genera y descarga el PDF del pedido.
{
  // Las fuentes incluidas en el PDF solo cubren letras latinas: se quitan emojis y similares.
  const limpio = (t) => t.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "").trim();

  const imagen = async (src, ancho, recorte) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const alto = recorte ? Math.round(img.width * recorte) : img.height;
    const c = document.createElement("canvas");
    c.width = ancho;
    c.height = Math.round((ancho * alto) / img.width);
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, (img.height - alto) * 0.6, img.width, alto, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85);
  };

  const crear = async ({ datos, notaPago, mapa, prueba }) => {
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a5" }); // 148 x 210
    const M = 16, W = 148, ORO = "#80611e", TINTA = "#3a2a1c";
    const texto = (t, x, y, tam, color, negrita, extra) =>
      doc.setFont("helvetica", negrita ? "bold" : "normal").setFontSize(tam).setTextColor(color).text(t, x, y, extra);

    // Si una imagen no carga, el recibo sale sin ella
    try { doc.addImage(await imagen("img/logo.png", 432), "JPEG", (W - 50) / 2, 9, 50, 18.5); } catch {}
    try { doc.addImage(await imagen("img/rosca-entera.jpg", 1000, 0.42), "JPEG", M, 32, W - 2 * M, (W - 2 * M) * 0.42); } catch {}

    texto(prueba ? "Pedido de prueba (no válido)" : "Tu Rosca de Reyes", M, 92, 18, ORO, true);
    let y = 101;
    doc.setDrawColor("#e3d2a3").setLineWidth(0.25);
    for (const [nombre, valor] of datos) {
      const total = nombre === "Total a pagar";
      const lineas = doc.setFont("helvetica", "bold").setFontSize(total ? 14 : 10.5).splitTextToSize(limpio(valor), 74).slice(0, 2);
      texto(nombre, M, y, 10.5, "#6d5942");
      texto(lineas, 58, y, total ? 14 : 10.5, TINTA, true);
      y += 2.6 + (lineas.length - 1) * 4.5;
      doc.line(M, y, W - M, y);
      y += total ? 6 : 5.4;
    }
    texto(limpio(notaPago), M, y + 0.5, 10, TINTA);

    doc.setFillColor(ORO).roundedRect(M, y + 5, W - 2 * M, 12, 6, 6, "F");
    texto("Abrir ubicación en Google Maps", W / 2, y + 12.4, 12, "#ffffff", true, { align: "center" });
    doc.link(M, y + 5, W - 2 * M, 12, { url: mapa });
    texto(mapa, W / 2, y + 22, 9, ORO, false, { align: "center" });
    return doc.output("blob");
  };

  window.descargarRecibo = async (recibo) => {
    const blob = await crear(recibo), nombre = `Rosca-Lucakes-${recibo.folio}.pdf`;
    if (window.claude?.use) { // solo aplica en la vista previa de Claude
      const d = await window.claude.use("downloads");
      if (!d) throw new Error("sin descargas");
      return d.save({ filename: nombre, data: blob });
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
}
