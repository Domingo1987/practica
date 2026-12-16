async function comprimir(archivo: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(archivo.type) || archivo.size > 15 * 1024 * 1024) {
    throw new Error("Elegí una foto JPG, PNG o WebP de hasta 15 MB.");
  }
  const imagen = await createImageBitmap(archivo).catch(() => {
    throw new Error("No se pudo abrir la foto. Exportala como JPG y volvé a probar.");
  });
  try {
    const escala = Math.min(1, 1600 / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.max(1, Math.round(imagen.width * escala));
    lienzo.height = Math.max(1, Math.round(imagen.height * escala));
    const ctx = lienzo.getContext("2d");
    if (!ctx) throw new Error("Este navegador no pudo preparar la foto.");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    for (const calidad of [.88, .75, .62, .5]) {
      const jpeg = lienzo.toDataURL("image/jpeg", calidad);
      if (jpeg.startsWith("data:image/jpeg;base64,") && jpeg.split(",")[1].length <= 819200) return jpeg;
    }
    throw new Error("No se logró comprimir la imagen. Recortá la hoja y probá otra vez.");
  } finally {
    imagen.close();
  }
}

export function Fotos({ fotos, ocupado, cambiar, ejecutar }: {
  fotos: string[]; ocupado: boolean; cambiar: (fotos: string[]) => void;
  ejecutar: (tarea: () => Promise<void>) => Promise<void>;
}) {
  return <>
    <label>Agregar fotos · JPG, PNG o WebP
      <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={ocupado || fotos.length === 4}
        onChange={evento => {
          const archivos = Array.from(evento.target.files ?? []);
          evento.target.value = "";
          void ejecutar(async () => {
            if (archivos.length + fotos.length > 4) throw new Error("Podés enviar hasta cuatro fotos por revisión.");
            const nuevas = [...fotos];
            for (const archivo of archivos) nuevas.push(await comprimir(archivo));
            cambiar(nuevas);
          });
        }}/>
    </label>
    <div className="fotos-ct">{fotos.map((foto, i) =>
      <figure key={i}>
        <img src={foto} alt={`Resolución, hoja ${i+1}`}/>
        <figcaption>Hoja {i+1}
          {i > 0 && <button disabled={ocupado} onClick={() => {
            const lista = [...fotos];
            [lista[i-1], lista[i]] = [lista[i], lista[i-1]];
            cambiar(lista);
          }}>Mover antes</button>}
          <button disabled={ocupado} onClick={() => cambiar(fotos.filter((_, j) => j !== i))}>Quitar</button>
        </figcaption>
      </figure>
    )}</div>
  </>;
}
