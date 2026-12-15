export const subjects = {
  ct: {
    name: "Matemática CT", hours: 6, unit: "Números reales, intervalos y cotas",
    pdf: "EMS CT Matemática CT 3er Año.pdf", page: 7,
    intro: "Un intervalo reúne todos los reales entre dos límites. En [1; 3) el 1 entra y el 3 no. En la recta, un punto lleno incluye el extremo y uno vacío lo excluye.",
    tasks: [
      {
        id: "interior", title: "Entre dos números",
        prompt: "Escribí un decimal estrictamente entre −1,4 y −1,3. Usá coma o punto.",
        accepts: n => n > -1.4 && n < -1.3,
        hint: "Escribí ambos números con dos cifras decimales. ¿Qué centésimas quedan en el medio?",
        model: "Por ejemplo, −1,40 < −1,35 < −1,30. Entre dos reales distintos siempre podés encontrar otro tomando su promedio."
      },
      {
        id: "intervalo", title: "De la desigualdad a la recta",
        prompt: "Una cámara admite temperaturas −2 ≤ t < 4 en °C. Escribí el intervalo con punto y coma, como en el ejemplo.",
        interval: "[-2;4)",
        hint: "Probá con −2 y con 4 por separado. ¿En qué lado se permite la igualdad?",
        model: "En [−2; 4) se admite −2 porque hay igualdad, pero 4 queda afuera. También se escribe [−2; 4[."
      },
      {
        id: "cota", title: "Muchas cotas posibles",
        prompt: "Una cota superior es un número mayor o igual que todos los elementos del conjunto. Para A = [−2; 4), escribí una cota superior que no sea la menor. Usá un entero o decimal.",
        accepts: n => n > 4,
        hint: "¿Qué pasa si te desplazás una unidad a la derecha del extremo abierto?",
        model: "Por ejemplo, 5 sirve: todo x de A cumple x < 4 < 5. Hay infinitas cotas superiores."
      },
      {
        id: "supremo", title: "Afiná la cota",
        prompt: "¿Cuál es el supremo de A = [−2; 4)? Escribí la menor de sus cotas superiores.",
        accepts: n => n === 4,
        hint: "3,99 no alcanza: 3,995 todavía pertenece a A. Una cota no tiene por qué pertenecer al conjunto.",
        model: "El supremo es 4. Ningún número menor alcanza: entre ese número y 4 siempre hay algún elemento de A."
      },
      {
        id: "maximo", title: "¿Hay un último número?",
        prompt: "Alguien dice que 3,999 es el máximo de A = [−2; 4). Refutalo con un ejemplo y explicá si existe máximo. ¿Y mínimo?",
        hint: "Un máximo o mínimo tiene que pertenecer al conjunto. Pensá en el punto medio entre tu candidato a máximo y 4.",
        model: "3,9995 pertenece a A y supera a 3,999. Para cualquier x de A, (x + 4)/2 está en A y es mayor que x. No hay máximo. Sí hay mínimo: −2 pertenece a A y es su menor elemento."
      },
      {
        id: "distancia", title: "Del valor absoluto al intervalo",
        prompt: "La distancia entre x y 2 es a lo sumo 3. Escribí el intervalo solución de |x − 2| ≤ 3 con punto y coma.",
        interval: "[-1;5]",
        hint: "Partí de 2 y avanzá tres unidades en cada dirección. ¿Se admite una distancia de exactamente 3?",
        model: "−3 ≤ x − 2 ≤ 3. Al sumar 2 en los tres miembros queda −1 ≤ x ≤ 5. El intervalo es [−1; 5]."
      }
    ]
  },
  ctq: {
    name: "Matemática CTQ", hours: 4, unit: "Matrices y determinantes",
    pdf: "3° EMS CT- Matemática CTQ.pdf", page: 6,
    intro: "Primer acercamiento: una matriz organiza datos en filas y columnas. El primer índice indica la fila y el segundo, la columna.",
    tasks: [{
      id: "inventario", title: "Organizá un inventario",
      prompt: "El lunes se vendieron 8 cuadernos y 3 lápices; el martes, 5 cuadernos y 9 lápices. Escribí una matriz con una fila por día, en ese orden, y una columna por producto. ¿Qué representa a₂₁?",
      hint: "Poné primero los cuadernos y después los lápices. Buscá la segunda fila y la primera columna.",
      model: "Con columnas cuadernos y lápices, las filas son (8, 3) y (5, 9). Entonces a₂₁ = 5: los cuadernos vendidos el martes."
    }]
  }
};

export function matchesAnswer(task, text) {
  const value = text.trim().replaceAll("−", "-");
  if (task.interval) {
    return value.replace(/\s*[,;]\s*/, ";").replace(/^]/, "(").replace(/\[$/, ")")
      .replace(/^([[(])\s*/, "$1").replace(/\s*([)\]])$/, "$1") === task.interval;
  }
  if (!task.accepts) return null;
  return /^[+-]?\d+(?:[.,]\d+)?$/.test(value) && task.accepts(Number(value.replace(",", ".")));
}
