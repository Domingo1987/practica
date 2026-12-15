function number(id, title, answer, prompt, hint, model) {
  return { id, title, prompt, hint, model, accepts: n => n === answer };
}

function explain(id, title, prompt, hint, model) {
  return { id, title, prompt, hint, model };
}

export const subjects = {
  ct: {
    name: "Matemática CT", hours: 6, pdf: "EMS CT Matemática CT 3er Año.pdf",
    units: [{
    unit: "Números reales, intervalos y cotas", page: 7,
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
    }, {
      unit: "Funciones y gráficos", page: 11,
      intro: "Antes de calcular, identificá qué valores pueden entrar en la función. Después relacioná cada operación con lo que verías en su gráfico.",
      tasks: [
        number("tramos", "Una tarifa por tramos", 155,
          "Una entrega cuesta $110 hasta 3 km inclusive y $15 por cada kilómetro adicional. ¿Cuánto cuesta recorrer 6 km? Escribí solo el importe.",
          "No cobres dos veces los primeros 3 km.",
          "El tramo adicional mide 6 − 3 = 3 km. La tarifa es 110 + 15 · 3 = 155 pesos."),
        number("dominio", "Una entrada prohibida", 3,
          "¿Qué único número real queda fuera del dominio de f(x) = (x + 1)/(2x − 6)?",
          "Buscá cuándo se anula el denominador, no el numerador.",
          "2x − 6 = 0 implica x = 3. En ese punto habría que dividir por cero."),
        number("composicion", "Dos máquinas en serie", 25,
          "Sean f(x) = 2x + 1 y g(x) = x². Calculá (g ∘ f)(2).",
          "Leé la composición de derecha a izquierda.",
          "Primero f(2) = 5. Después g(5) = 25. El otro orden daría f(4) = 9."),
        number("inversa", "Volver al dato original", 4,
          "Una función f(x) = 3x − 5 produjo el resultado 7. ¿Cuánto vale f⁻¹(7)?",
          "Deshacé la resta antes de deshacer el producto.",
          "De 3x − 5 = 7 se obtiene 3x = 12 y x = 4. Comprobación: f(4) = 7."),
        number("exponencial", "El tiempo de crecimiento", 5,
          "Una colonia se modela con N(t) = 20 · 2ᵗ. ¿Después de cuántas horas habrá 640 individuos?",
          "Dividí por la cantidad inicial y expresá el cociente como potencia de 2.",
          "2ᵗ = 640/20 = 32. Como 32 = 2⁵, t = log₂(32) = 5 horas."),
        explain("vertice", "Dibujá y justificá",
          "Dibujá y = |x − 2| − 3. Describí el vértice, los cortes con el eje x y si tiene inversa en todo ℝ.",
          "Trasladá la V de y = |x|. ¿Puede una horizontal cortarla dos veces?",
          "El vértice pasa a (2; −3). Para y = 0, |x − 2| = 3, de donde x = −1 o 5. Al tener dos entradas para una misma salida, no admite inversa en todo ℝ.")
      ]
    }, {
      unit: "Límites", page: 15,
      intro: "Un límite describe lo que pasa cerca de un punto. Si al sustituir obtenés 0/0, todavía no sabés el resultado: buscá una expresión equivalente alrededor del punto.",
      tasks: [
        number("sustitucion", "Sustitución directa", 7,
          "Calculá el límite de 2x² − x + 1 cuando x tiende a 2.",
          "Los polinomios son continuos. Respetá el orden de las operaciones.",
          "Al sustituir x por 2 queda 2 · 4 − 2 + 1 = 7."),
        number("factor", "Un agujero en la gráfica", 6,
          "Calculá el límite de (x² − 9)/(x − 3) cuando x tiende a 3.",
          "Factorizá la diferencia de cuadrados antes de sustituir.",
          "Si x ≠ 3, el cociente es (x − 3)(x + 3)/(x − 3) = x + 3. Su límite es 6 aunque la función no esté definida en 3."),
        number("conjugado", "Racionalizá", 0.25,
          "Calculá el límite de (√(4 + x) − 2)/x cuando x tiende a 0. Escribí un decimal.",
          "Multiplicá arriba y abajo por √(4 + x) + 2.",
          "El numerador se vuelve 4 + x − 4 = x. Para x ≠ 0 queda 1/(√(4 + x) + 2), cuyo límite es 1/4 = 0,25."),
        number("asintota", "Una altura que se estabiliza", -1.5,
          "Para f(x) = (3 − 6x²)/(4x² + 1), ¿cuál es la altura de la asíntota horizontal al ir hacia +∞? Usá un decimal.",
          "Dividí todos los términos por x².",
          "Queda (3/x² − 6)/(4 + 1/x²). Los términos con 1/x² tienden a 0, así que la altura es −6/4 = −1,5."),
        number("seno", "Un cambio de variable", 3,
          "En radianes, calculá el límite de sen(3x)/x cuando x tiende a 0.",
          "Usá que sen(u)/u tiende a 1 cuando u tiende a 0.",
          "Con u = 3x, la expresión es 3 · sen(u)/u. Como u tiende a 0, el producto tiende a 3."),
        explain("laterales", "Dos caminos hacia cero",
          "Para f(x) = |x|/x, compará los límites laterales en 0 y decidí si existe el límite bilateral.",
          "Escribí |x| sin barras para x positivo y para x negativo.",
          "A la izquierda |x| = −x y el cociente es −1. A la derecha vale 1. Como los límites laterales no coinciden, no existe el bilateral.")
      ]
    }, {
      unit: "Continuidad", page: 21,
      intro: "Para que f sea continua en a, f(a) debe existir y coincidir con el límite. En un intervalo cerrado, la continuidad también permite garantizar extremos y valores intermedios.",
      tasks: [
        number("rellenar", "Tapá el hueco", 4,
          "Para x ≠ 2 se define f(x) = (x² − 4)/(x − 2). ¿Qué valor debe tomar f(2) para que haya continuidad?",
          "Reducí el cociente para x distinto de 2.",
          "Fuera de 2 queda x + 2. Su límite en 2 es 4, así que se necesita f(2) = 4."),
        number("empalme", "Uní dos tramos", -2,
          "Si x < 1, f(x) = 3x + k. Si x ≥ 1, f(x) = x². Hallá k para que f sea continua en 1.",
          "Igualá el límite izquierdo con el valor del segundo tramo en 1.",
          "El límite izquierdo es 3 + k y el derecho coincide con f(1) = 1. Entonces 3 + k = 1 y k = −2."),
        number("extremo", "El máximo en un intervalo cerrado", 9,
          "f(x) = x² en [−3; 2]. ¿Cuál es su valor máximo, no la abscisa?",
          "Compará la distancia al cero de los dos extremos.",
          "Por continuidad en el intervalo cerrado y acotado hay máximo. El mayor |x| es 3, en x = −3, por lo que el máximo es 9."),
        number("bisecar", "Acotá una raíz", 1.5,
          "Para f(x) = x² − 2 en [1; 2], hacé un paso de bisección. ¿Cuál es el extremo derecho del nuevo intervalo que conserva el cambio de signo?",
          "Evaluá f en el punto medio y compará su signo con f(1).",
          "f(1) = −1 y f(1,5) = 0,25. Por continuidad hay una raíz en (1; 1,5). El nuevo extremo derecho es 1,5."),
        explain("bolzano", "El signo no alcanza",
          "Un compañero afirma que 1/x tiene un cero entre −1 y 1 porque cambia de signo. Explicá el error usando las hipótesis de Bolzano.",
          "¿Está definida la función en todo el intervalo cerrado?",
          "Aunque f(−1) < 0 < f(1), la función no existe en 0. No es continua en [−1; 1], por lo que no se puede aplicar Bolzano. Además, 1/x nunca vale cero."),
        explain("intermedio", "Una lectura entre dos mediciones",
          "Una temperatura continua era de 12 °C a las 8 y de 19 °C a las 10. ¿Pasó por 15 °C? ¿Se puede afirmar que lo hizo una sola vez?",
          "Diferenciá existencia de unicidad. Imaginá que en algún momento se enfrió.",
          "El teorema del valor intermedio garantiza al menos un paso por 15 °C. Podría subir a 16, bajar a 14 y volver a subir a 19. Sin otra condición, como crecimiento estricto, no hay unicidad garantizada.")
      ]
    }, {
      unit: "Derivadas", page: 26,
      intro: "La derivada mide la tasa de cambio instantánea. En un gráfico es la pendiente de la tangente. Distinguí la altura f(a) de la pendiente f′(a).",
      tasks: [
        number("incremento", "Desde la definición", 6,
          "Para f(x) = x², calculá el límite de [f(3 + h) − f(3)]/h cuando h tiende a 0.",
          "Desarrollá el cuadrado y simplificá antes de tomar el límite.",
          "El numerador es 9 + 6h + h² − 9. Al dividir por h ≠ 0 queda 6 + h, cuyo límite es 6."),
        number("velocidad", "Velocidad instantánea", 13,
          "La posición en metros es s(t) = 2t² + t − 4, con t en segundos. ¿Qué velocidad en m/s tiene el móvil a los 3 segundos?",
          "Derivá antes de sustituir el tiempo.",
          "s′(t) = 4t + 1. A los 3 segundos la velocidad es 4 · 3 + 1 = 13 m/s."),
        number("tangente", "La recta tangente", -4,
          "La tangente a y = x² en x = 2 tiene ecuación y = 4x + b. Hallá b.",
          "La recta y la curva pasan por el mismo punto de tangencia.",
          "El punto es (2; 4). Sustituyendo en la recta: 4 = 8 + b, así que b = −4."),
        number("cadena", "Una función dentro de otra", 54,
          "Si f(x) = (2x + 1)³, calculá f′(1).",
          "Derivá la potencia y multiplicá por la derivada de 2x + 1.",
          "f′(x) = 3(2x + 1)² · 2. En x = 1 resulta 6 · 3² = 54."),
        number("optimizar", "Un cantero de perímetro fijo", 5,
          "Con 20 m de borde se arma un rectángulo de lados x y 10 − x. ¿Qué valor de x maximiza el área?",
          "Derivá A(x) = x(10 − x) y estudiá el signo a ambos lados del punto crítico.",
          "A′(x) = 10 − 2x. Es positiva antes de 5 y negativa después. El área máxima se alcanza con x = 5 m."),
        explain("esquina", "Continuidad sin derivada",
          "¿Es f(x) = |x| continua en 0? Usá el cociente incremental para decidir si allí tiene derivada.",
          "Compará |h|/h para h positivo y negativo.",
          "El límite de |x| en 0 es 0 = f(0). Sin embargo, el cociente incremental vale −1 a la izquierda y 1 a la derecha. Es continua, pero no derivable en 0.")
      ]
    }, {
      unit: "Integrales", page: 34,
      intro: "La integral definida acumula cambios con signo. Si F′ = f, la integral de f entre a y b se calcula como F(b) − F(a). El área geométrica, en cambio, nunca es negativa.",
      tasks: [
        number("flujo", "Caudal constante", 42,
          "Una canilla vierte 7 litros por minuto. ¿Cuántos litros agrega desde el minuto 2 hasta el 8?",
          "El ancho del rectángulo representa el tiempo transcurrido.",
          "El intervalo dura 8 − 2 = 6 minutos. La integral del caudal constante es 7 · 6 = 42 litros."),
        number("triangulo", "Área bajo una recta", 16,
          "Calculá el área entre y = 2x y el eje x desde x = 0 hasta x = 4.",
          "El gráfico delimita un triángulo. Hallá su altura en el extremo derecho.",
          "La base mide 4 y la altura 8. El área es 4 · 8/2 = 16, igual al incremento de la primitiva x²."),
        number("primitiva", "Evaluá en ambos extremos", 26,
          "Calculá la integral definida de 3x² entre 1 y 3.",
          "¿Qué función tiene derivada 3x²?",
          "Una primitiva es x³. Por la regla de Barrow, 3³ − 1³ = 27 − 1 = 26."),
        number("promedio", "Valor medio", 5,
          "La tasa de producción es f(t) = 2t + 1 en [0; 4]. Hallá su valor medio.",
          "Dividí la integral por la longitud del intervalo.",
          "La primitiva t² + t aumenta en 20. Dividiendo por 4 − 0 se obtiene una tasa media de 5."),
        number("acumulada", "Derivar lo acumulado", 10,
          "F(x) es la integral de t² + 1 desde 0 hasta x. ¿Cuánto vale F′(3)?",
          "El teorema fundamental permite recuperar el integrando continuo en el extremo variable.",
          "F′(x) = x² + 1, así que F′(3) = 9 + 1 = 10. No se pide F(3)."),
        explain("signo", "¿Puede desaparecer un área?",
          "Para y = x en [−2; 2], calculá la integral y el área geométrica entre el gráfico y el eje x. Explicá la diferencia.",
          "Separá los dos triángulos por el origen y asigná el signo de cada región.",
          "Cada triángulo tiene área 2 · 2/2 = 2. La integral suma −2 + 2 = 0; el área geométrica suma 2 + 2 = 4.")
      ]
    }]
  },
  ctq: {
    name: "Matemática CTQ", hours: 4, pdf: "3° EMS CT- Matemática CTQ.pdf",
    units: [{
    unit: "Matrices y determinantes", page: 6,
    intro: "Primer acercamiento: una matriz organiza datos en filas y columnas. El primer índice indica la fila y el segundo, la columna.",
    tasks: [{
      id: "inventario", title: "Organizá un inventario",
      prompt: "El lunes se vendieron 8 cuadernos y 3 lápices; el martes, 5 cuadernos y 9 lápices. Escribí una matriz con una fila por día, en ese orden, y una columna por producto. ¿Qué representa a₂₁?",
      hint: "Poné primero los cuadernos y después los lápices. Buscá la segunda fila y la primera columna.",
      model: "Con columnas cuadernos y lápices, las filas son (8, 3) y (5, 9). Entonces a₂₁ = 5: los cuadernos vendidos el martes."
    },
    number("suma", "Combiná inventarios", 13,
      "Dos locales registran ventas por día (filas) y producto (columnas). A tiene filas (8, 3) y (5, 9); B tiene filas (2, 1) y (6, 4). Hallá la entrada (2, 2) de A + B.",
      "Sumá únicamente las entradas que comparten fila y columna.",
      "En la segunda fila y segunda columna hay 9 y 4. El total para ese día y producto es 9 + 4 = 13."),
    number("producto", "Multiplicá fila por columna", 138,
      "Se vendieron 5 cuadernos y 9 lápices. El vector columna de precios es (24; 2). Calculá el ingreso como producto de la fila de cantidades por la columna de precios.",
      "Cada cantidad se multiplica por el precio del mismo producto.",
      "El producto es 5 · 24 + 9 · 2 = 120 + 18 = 138 pesos."),
    number("det2", "El orden importa", -7,
      "La matriz A tiene filas (2, 3) y (5, 4). Calculá su determinante.",
      "Restá al producto de la diagonal principal el de la otra diagonal.",
      "det(A) = 2 · 4 − 3 · 5 = 8 − 15 = −7. Al no ser cero, A tiene inversa."),
    number("det3", "Elegí una fila para desarrollar", 22,
      "Calculá el determinante de la matriz de filas (1, 0, 2), (0, 3, 1) y (0, 2, 8).",
      "En la primera columna hay dos ceros. Usá Laplace por esa columna.",
      "Solo aporta la posición (1, 1), con signo positivo. Su menor da 3 · 8 − 1 · 2 = 22. Por tanto, el determinante es 1 · 22 = 22."),
    explain("sistemas", "Un determinante nulo",
      "Compará x + y = 4, 2x + 2y = 8 con el sistema que se obtiene cambiando el 8 por 9. ¿Qué cambia en las soluciones? ¿Alcanza el determinante para decidirlo?",
      "Duplicá la primera ecuación y comparala con la segunda en cada caso.",
      "El determinante es 1 · 2 − 1 · 2 = 0 en ambos. Con 8 las ecuaciones son equivalentes y hay infinitas soluciones (t; 4 − t). Con 9 aparece la contradicción 8 = 9 y no hay solución.")
    ]
    }, {
      unit: "Álgebra vectorial", page: 10,
      intro: "Un vector registra un desplazamiento. Sumá por coordenadas, usá la norma para medir longitudes y el producto interno para comparar direcciones.",
      tasks: [
        number("desplazar", "De un punto a otro", 5,
          "Un recorrido va de A(−1; 2) a B(2; 6). ¿Cuál es la norma del vector AB?",
          "Restá las coordenadas de origen a las de destino y aplicá Pitágoras.",
          "AB = (3; 4). Su norma es √(3² + 4²) = √25 = 5."),
        number("combinar", "Una combinación en el espacio", -7,
          "Dados u = (1; 2; −3) y v = (0; 4; 1), calculá la tercera coordenada de 2u − v.",
          "Conservá el signo de la tercera coordenada al duplicarla.",
          "2u = (2; 4; −6). Al restar v se obtiene (2; 0; −7)."),
        number("ortogonales", "Direcciones perpendiculares", -6,
          "¿Para qué valor de k son perpendiculares (2; 1) y (3; k)?",
          "El producto interno de dos vectores perpendiculares es cero.",
          "2 · 3 + 1 · k = 0 equivale a 6 + k = 0. Entonces k = −6."),
        number("recta", "Recorré una recta", 11,
          "La recta (x; y) = (1; 2) + t(2; 3) pasa por un punto de abscisa 7. Hallá su ordenada.",
          "Primero despejá t en la coordenada x.",
          "1 + 2t = 7 da t = 3. Luego y = 2 + 3 · 3 = 11."),
        number("plano", "Un punto en un plano", 4,
          "El punto (2; 1; z) está en el plano 2x − y + 3z = 15. Hallá z.",
          "Sustituí las dos coordenadas conocidas antes de despejar.",
          "4 − 1 + 3z = 15. Por lo tanto, 3z = 12 y z = 4."),
        explain("vectorial", "Una normal y un área",
          "Calculá u × v para u = (2; 0; 0) y v = (0; 3; 0). Explicá qué representa su norma y qué cambia al invertir el orden.",
          "Los vectores están sobre los ejes x e y. Usá la orientación de la base y el área del rectángulo.",
          "u × v = (0; 0; 6), perpendicular a ambos. La norma 6 es el área del paralelogramo de lados 2 y 3. Al invertir el orden resulta (0; 0; −6), con la misma norma.")
      ]
    }, {
      unit: "Cónicas", page: 12,
      intro: "Dibujá ejes y ubicá primero el centro o el vértice. Al completar cuadrados podés reconocer la curva y leer sus parámetros geométricos.",
      tasks: [
        number("radio", "Radio de una circunferencia", 5,
          "Hallá el radio de (x − 3)² + (y + 1)² = 25.",
          "El lado derecho representa el cuadrado del radio.",
          "El centro es (3; −1). La distancia al centro es √25 = 5."),
        number("cuadrados", "Recuperá el centro", -3,
          "Para x² + y² − 4x + 6y − 3 = 0, hallá la ordenada del centro.",
          "Agrupá los términos en y y completá el cuadrado.",
          "Se obtiene (x − 2)² + (y + 3)² = 16. El centro es (2; −3), cuya ordenada es −3."),
        number("parabola", "El foco de una parábola", 3,
          "La parábola y² = 12x tiene vértice en el origen. ¿Cuál es la abscisa del foco?",
          "Compará con y² = 4px, cuyo foco es (p; 0).",
          "4p = 12 implica p = 3. La parábola abre hacia la derecha y su foco es (3; 0)."),
        number("elipse", "Los focos de una elipse", 4,
          "En x²/25 + y²/9 = 1, calculá la distancia del centro a uno de los focos.",
          "En la elipse, c² = a² − b², con a el semieje mayor.",
          "c² = 25 − 9 = 16. Los focos son (±4; 0), a distancia 4 del centro."),
        number("hiperbola", "Una guía para el dibujo", 1.5,
          "Para x²/4 − y²/9 = 1, hallá la pendiente positiva de sus asíntotas. Respondé con un decimal.",
          "Reemplazá el 1 por 0 para obtener las rectas asintóticas.",
          "De y² = 9x²/4 salen las rectas y = ±(3/2)x. La pendiente positiva es 1,5."),
        explain("orbita", "Una pista ovalada",
          "Dos puntos fijos distan 6 m. Una cuerda tensa que va de uno al otro pasando por un lápiz mide 10 m. ¿Qué curva traza el lápiz? Calculá sus semiejes.",
          "La suma de las distancias a los focos es 2a. La distancia entre los focos es 2c.",
          "La suma constante de distancias define una elipse. Como 2a = 10 y 2c = 6, a = 5 y c = 3. Luego b = √(25 − 9) = 4. Los semiejes miden 5 m y 4 m.")
      ]
    }, {
      unit: "Demostraciones en geometría", page: 17,
      intro: "Primero hacé un dibujo y anotá los datos. Después separá lo que querés probar de lo que ya sabés. En cada paso nombrá la propiedad que te permite avanzar.",
      tasks: [
        number("conjetura", "Explorá con un ejemplo", 5,
          "A(0; 0), B(6; 0) y C(0; 8) forman un triángulo rectángulo. M es el punto medio de BC. Calculá AM.",
          "Promediá las coordenadas de B y C y calculá la distancia al origen.",
          "M = (3; 4), por lo que AM = √(9 + 16) = 5. Es la mitad de BC. Un ejemplo sugiere una propiedad, pero no la demuestra."),
        explain("mediana", "Del ejemplo al caso general",
          "En un triángulo rectángulo de vértices A(0; 0), B(b; 0) y C(0; c), con b y c positivos, demostrá que la mediana desde A mide la mitad de la hipotenusa.",
          "Repetí el razonamiento del ejemplo sin asignar valores a b y c.",
          "M = (b/2; c/2). Entonces AM = √(b²/4 + c²/4) = √(b² + c²)/2. Por Pitágoras, BC = √(b² + c²). Así, AM = BC/2 para todo b y c positivos."),
        explain("mediatriz", "Dos distancias iguales",
          "M es punto medio de AB y P es un punto distinto de M sobre la perpendicular a AB por M. Demostrá que PA = PB por congruencia.",
          "Compará los triángulos PMA y PMB. ¿Qué lado comparten?",
          "MA = MB por ser M punto medio, PM es común y los ángulos en M son rectos. Por lado-ángulo-lado, los triángulos son congruentes. Sus lados correspondientes PA y PB son iguales."),
        explain("semejanza", "El segmento de los puntos medios",
          "En el triángulo ABC, D y E son puntos medios de AB y AC. Probá que DE es paralelo a BC y mide la mitad.",
          "Compará AD/AB y AE/AC y usá el ángulo común en A.",
          "Ambas razones valen 1/2 y el ángulo comprendido es común. Por semejanza lado-ángulo-lado, ADE y ABC son semejantes. Luego DE/BC = 1/2 y los ángulos correspondientes iguales en D y B implican paralelismo."),
        explain("diametro", "Un ángulo sobre un diámetro",
          "AB es diámetro de una circunferencia y C es otro punto de ella. Probá que el ángulo ACB mide 90° sin usar directamente el teorema del ángulo inscrito.",
          "Uní C con el centro O. Identificá dos triángulos isósceles.",
          "OA = OC = OB por ser radios. Si los ángulos en A y B son α y β, en C se forman también α y β. La suma en ABC da 2(α + β) = 180°. Por tanto, ACB mide 90°."),
        explain("contraejemplo", "Refutá una afirmación",
          "«Si las diagonales de un cuadrilátero son iguales, entonces es un cuadrado». Decidí si es cierto y justificá con medidas concretas.",
          "Buscá un rectángulo cuyos lados consecutivos sean distintos.",
          "Es falso. En un rectángulo de lados 3 y 4 ambas diagonales miden √(3² + 4²) = 5. No es cuadrado porque 3 ≠ 4. Un contraejemplo basta para refutar la afirmación universal.")
      ]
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
