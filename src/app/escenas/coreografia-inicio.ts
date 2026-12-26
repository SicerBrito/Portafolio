import { cederTurno } from '../core/carga';
import type { ClaseSplitText, Gsap } from '../core/gsap';

/**
 * GSAP no se importa aquí: llega por core/gsap.ts (cargarGsap y cargarSplitText), el mismo
 * archivo y el mismo viaje de red que usa todo el sitio, y el anfitrión lo pasa ya registrado.
 * Si este archivo importara 'gsap' por su cuenta, el empaquetador lo partiría en trozos
 * compartidos y la portada pagaría un salto de red más antes de animar.
 */
let gsap: Gsap['gsap'];
let ScrollTrigger: Gsap['ScrollTrigger'];
let SplitText: ClaseSplitText;

export interface OpcionesCoreografia {
  /** El elemento anfitrión de la portada: todo se busca y se limpia dentro de él. */
  raiz: HTMLElement;
  reducido: boolean;
  /** Escribe un número con el separador de miles del idioma de la página. */
  numero: (n: number) => string;
  /** GSAP con ScrollTrigger y SplitText registrados (de core/gsap.ts). */
  gsap: Gsap;
  SplitText: ClaseSplitText;
}

export interface CoreografiaInicio {
  destruir(): void;
}

/**
 * La animación de la portada que depende del scroll y del cursor: la banda que corre con la
 * velocidad del scroll, los títulos que suben al aparecer, las cifras que cuentan, los pasos del
 * método y la ficha que sigue al cursor sobre la lista de proyectos. La entrada del titular no
 * vive aquí: corre en CSS desde el primer pintado (inicio.scss).
 *
 * Las apariciones se repiten: al entrar bajando y al volver subiendo. Lo que ya se ve cuando
 * esto arranca (GSAP llegó tarde en una red lenta) no se esconde: queda quieto y se anima la
 * próxima vez que entre.
 *
 * Con movimiento reducido no se anima nada: el contenido queda quieto y completo.
 */
export function crearCoreografia(op: OpcionesCoreografia): CoreografiaInicio {
  const { raiz } = op;
  if (op.reducido) return { destruir: () => undefined };
  ({ gsap, ScrollTrigger } = op.gsap);
  SplitText = op.SplitText;

  let vivo = true;
  const limpiezas: Array<() => void> = [];
  const escenario = crearEscenario();
  limpiezas.push(() => escenario.destruir());

  const contexto = gsap.context(() => undefined, raiz);
  // Primero lo que mide (ScrollTrigger), después lo que escribe: así no se fuerzan layouts.
  // Cada paso va en su propia tarea: todos juntos congelaban un celular más de 0,1 s.
  const pasos: Array<() => void> = [
    () => limpiezas.push(bandaConInercia(raiz)),
    () => progresoMetodo(raiz),
    () => cifrasQueCuentan(raiz, escenario, op.numero),
    () => ciudadQueCrece(raiz, escenario),
    () => pasosDelMetodo(raiz, escenario),
    () => trayectoriaQueEntra(raiz, escenario),
    () => limpiezas.push(fichaFlotante(raiz)),
  ];
  void (async () => {
    for (const paso of pasos) {
      if (!vivo) return;
      contexto.add(paso);
      await cederTurno();
    }
    if (vivo) limpiezas.push(titulosAlAcercarse(raiz, escenario, contexto));
  })();

  // Las fuentes cambian la altura de las líneas: se recalcula cuando terminan de cargar. Si ya
  // cargaron (lo normal cuando GSAP llega), las posiciones recién medidas sirven y no se
  // repite la medición: cada refresh fuerza un layout de toda la página.
  const fuentes = document.fonts;
  if (fuentes && fuentes.status !== 'loaded') {
    fuentes.ready.then(() => {
      if (vivo) ScrollTrigger.refresh();
    });
  }

  return {
    destruir() {
      vivo = false;
      limpiezas.forEach((f) => f());
      contexto.revert();
    },
  };
}

/* ---------- Apariciones que se repiten ---------- */

/** Una entrada que se repite: se esconde donde no se ve y se reproduce al entrar. */
interface Aparicion {
  /** Deja el estado de antes de entrar. Solo se llama con el elemento fuera de la ventana. */
  ocultar(): void;
  /** Reproduce la entrada desde el estado oculto. */
  reproducir(): void;
}

interface Escenario {
  /**
   * Registra una aparición. Corre al bajar cuando el borde superior de `disparador` cruza
   * `inicio` (fracción de la altura de la ventana: 0.85 equivale a "top 85%") y al subir cuando
   * reaparece por arriba. Se rearma cuando sale entero de la ventana, por arriba o por abajo.
   */
  agregar(disparador: Element, aparicion: Aparicion, inicio: number): void;
  destruir(): void;
}

/**
 * Con IntersectionObserver y no con ScrollTrigger: el navegador calcula los cruces fuera del
 * scroll, sin medir posiciones ni recalcularlas al cambiar el tamaño de la página.
 */
function crearEscenario(): Escenario {
  const estados = new Map<Element, { aparicion: Aparicion; armada: boolean; fuera: boolean }>();

  // Al arrancar, casi toda la página está fuera de la ventana y habría que esconderla de un golpe:
  // se hace de a uno por tarea. Si mientras espera su turno el elemento entró, ya no se esconde.
  const porOcultar = new Set<Element>();
  let ocultando = false;
  const ocultarDeAUno = async (): Promise<void> => {
    if (ocultando) return;
    ocultando = true;
    for (const el of porOcultar) {
      porOcultar.delete(el);
      const s = estados.get(el);
      if (!s?.fuera || s.armada) continue;
      s.armada = true;
      s.aparicion.ocultar();
      await cederTurno();
    }
    ocultando = false;
  };

  // Se crea primero para que, en un mismo cuadro, su aviso llegue antes que el de las zonas.
  const ventana = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      const s = estados.get(e.target);
      if (!s) continue;
      s.fuera = !e.isIntersecting;
      if (s.fuera && !s.armada) porOcultar.add(e.target);
    }
    void ocultarDeAUno();
  });

  const zonas = new Map<number, IntersectionObserver>();
  const zona = (inicio: number): IntersectionObserver => {
    let io = zonas.get(inicio);
    if (!io) {
      io = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            const s = estados.get(e.target);
            if (!s || !e.isIntersecting || !s.armada) continue;
            s.armada = false;
            s.aparicion.reproducir();
          }
        },
        { rootMargin: `0px 0px ${-Math.round((1 - inicio) * 100)}% 0px` },
      );
      zonas.set(inicio, io);
    }
    return io;
  };

  return {
    agregar(disparador, aparicion, inicio) {
      // Empieza sin armar: si ya está a la vista no se esconde; si está fuera, la ventana lo
      // esconde en su primer aviso y queda listo para entrar.
      estados.set(disparador, { aparicion, armada: false, fuera: false });
      ventana.observe(disparador);
      zona(inicio).observe(disparador);
    },
    destruir() {
      ventana.disconnect();
      zonas.forEach((io) => io.disconnect());
      estados.clear();
      porOcultar.clear();
    },
  };
}

/**
 * Una entrada con escalonado que se puede repetir. Se crea en pausa y sin pintar nada
 * (immediateRender: false): lo que ya se ve cuando GSAP llega no se toca. Los dos extremos van
 * explícitos (fromTo) y al ocultar se pinta el estado de partida en TODOS los elementos: con
 * escalonado, volver a 0 solo regresa al primero y los demás quedarían a la vista hasta su turno
 * (se verían un instante y luego saltarían a escondidos para entrar).
 */
function repetible(objetivos: Element[], desde: gsap.TweenVars, hasta: gsap.TweenVars): Aparicion {
  // Copias: gsap.set y fromTo escriben en el objeto que reciben.
  const animacion = gsap.fromTo(objetivos, { ...desde }, { ...hasta, paused: true, immediateRender: false });
  return {
    ocultar() {
      animacion.pause(0);
      gsap.set(objetivos, { ...desde });
    },
    reproducir: () => animacion.restart(),
  };
}

/**
 * Las máscaras recortan cada línea; con un interlineado tan apretado se comerían las tildes
 * de las mayúsculas (PRODUCCIÓN). Se les da aire por dentro y se compensa por fuera.
 */
function holgura(mascaras: Element[]): void {
  mascaras.forEach((mascara, i) => {
    // Directo en el estilo y no con gsap.set: para pasar `em` a píxeles GSAP mide con un
    // elemento temporal dentro del título, y como el título se parte al acercarse (a mitad del
    // scroll), en el celular esa medición movía la página cientos de píxeles.
    const estilo = (mascara as HTMLElement).style;
    estilo.paddingBlock = '0.14em';
    estilo.marginBlock = '-0.14em';
    // Las máscaras son bloques: entre dos renglones sus márgenes negativos se colapsan y cuenta
    // uno solo, no los dos. Sin esto cada renglón partido sumaba 0,14em y el título crecía al
    // partirse (el texto de abajo saltaba y las posiciones de ScrollTrigger quedaban corridas).
    if (i > 0) estilo.marginTop = '-0.28em';
  });
}

/* ---------- Títulos de sección ---------- */

/** Cada título se parte cuando se acerca (media pantalla antes), no todos al arrancar. */
function titulosAlAcercarse(raiz: HTMLElement, escenario: Escenario, contexto: gsap.Context): () => void {
  const tweens = new Set<gsap.core.Tween>();
  const cerca = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        cerca.unobserve(e.target);
        contexto.add(() => tituloQueSube(e.target as HTMLElement, escenario, tweens));
      }
    },
    { rootMargin: '50% 0px' },
  );
  raiz.querySelectorAll('.titulo-seccion').forEach((t) => cerca.observe(t));
  return () => {
    cerca.disconnect();
    tweens.forEach((t) => t.kill());
    tweens.clear();
  };
}

function tituloQueSube(titulo: HTMLElement, escenario: Escenario, tweens: Set<gsap.core.Tween>): void {
  // 'inicial': se ve tal cual llegó del servidor; 'vista': ya entró. En ambos el texto está en su sitio.
  let fase: 'inicial' | 'oculta' | 'jugando' | 'vista' = 'inicial';
  let tween: gsap.core.Tween | null = null;
  let palabras: Element[] = [];
  // Las palabras escondidas bajo su máscara. Siempre un objeto nuevo: GSAP escribe en el que recibe.
  const abajo = (): gsap.TweenVars => ({ yPercent: 110 });
  // Todas abajo, no solo la primera (ver `repetible`).
  const esconder = (): void => {
    tween?.pause(0);
    gsap.set(palabras, abajo());
  };

  SplitText.create(titulo, {
    type: 'lines,words',
    mask: 'lines',
    autoSplit: true,
    // Al volver a partir (cambian las fuentes o el ancho) la animación se rehace sobre las
    // palabras nuevas y retoma el estado en que iba la anterior.
    onSplit(self) {
      holgura(self.masks);
      const tiempo = tween?.time() ?? 0;
      if (tween) {
        tween.kill();
        tweens.delete(tween);
      }
      palabras = self.words;
      tween = gsap.fromTo(self.words, abajo(), {
        yPercent: 0,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.035,
        paused: true,
        immediateRender: false,
        onComplete: () => {
          fase = 'vista';
        },
      });
      tweens.add(tween);
      if (fase === 'oculta') {
        esconder();
      } else if (fase === 'jugando') {
        gsap.set(palabras, abajo());
        tween.play(tiempo);
      }
    },
  });

  escenario.agregar(
    titulo,
    {
      ocultar() {
        fase = 'oculta';
        esconder();
      },
      reproducir() {
        fase = 'jugando';
        tween?.restart();
      },
    },
    0.85,
  );
}

/* ---------- Banda cinética ---------- */

/**
 * Dos cintas que corren en sentidos opuestos. El scroll les da impulso: entre más rápido
 * baja el visitante, más rápido corren y más se inclinan, y luego vuelven a su paso.
 */
function bandaConInercia(raiz: HTMLElement): () => void {
  const cintas = gsap.utils.toArray<HTMLElement>('.cinta-pista', raiz);
  if (!cintas.length) return () => undefined;

  const vueltas = cintas.map((pista, i) =>
    gsap.fromTo(
      pista,
      { xPercent: i % 2 ? -50 : 0 },
      { xPercent: i % 2 ? 0 : -50, duration: i % 2 ? 46 : 34, ease: 'none', repeat: -1 },
    ),
  );
  // Se arranca muy adelante en el tiempo para poder correr hacia atrás sin tocar el inicio.
  vueltas.forEach((t) => t.totalTime(t.duration() * 500));
  const inclinar = gsap.quickTo('.cinta-grande', 'skewX', { duration: 0.5, ease: 'power3.out' });
  let sentido = 1;

  const disparador = ScrollTrigger.create({
    trigger: '.banda',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate(self) {
      const v = self.getVelocity();
      if (self.direction !== sentido) sentido = self.direction;
      const impulso = 1 + Math.min(Math.abs(v) / 260, 5);
      vueltas.forEach((t) =>
        gsap.to(t, { timeScale: impulso * sentido, duration: 0.2, overwrite: true }),
      );
      inclinar(gsap.utils.clamp(-12, 12, v / -180));
    },
    onToggle(self) {
      vueltas.forEach((t) => (self.isActive ? t.play() : t.pause()));
    },
  });
  if (!disparador.isActive) vueltas.forEach((t) => t.pause());

  // Cuando el scroll se detiene, las cintas recuperan su velocidad de crucero.
  const alParar = () => {
    vueltas.forEach((t) =>
      gsap.to(t, { timeScale: sentido, duration: 1.2, ease: 'power2.out', overwrite: true }),
    );
    inclinar(0);
  };
  ScrollTrigger.addEventListener('scrollEnd', alParar);

  return () => {
    ScrollTrigger.removeEventListener('scrollEnd', alParar);
    disparador.kill();
  };
}

/* ---------- Cifras ---------- */

/** Las tarjetas suben y cada número vuelve a contar desde cero cada vez que entra. */
function cifrasQueCuentan(raiz: HTMLElement, escenario: Escenario, numero: (n: number) => string): void {
  raiz.querySelectorAll<HTMLElement>('[data-contar]').forEach((el) => {
    const final = Number(el.dataset['contar']);
    const desde = Number(el.dataset['desde'] ?? 0);
    if (!Number.isFinite(final)) return;
    const estado = { n: desde };
    const pintar = () => {
      el.textContent = numero(estado.n);
    };
    const cuenta = gsap.fromTo(
      estado,
      { n: desde },
      { n: final, duration: 1.8, ease: 'power3.out', paused: true, immediateRender: false, onUpdate: pintar },
    );
    escenario.agregar(
      el,
      {
        ocultar() {
          cuenta.pause(0);
          estado.n = desde;
          pintar();
        },
        reproducir: () => cuenta.restart(),
      },
      0.88,
    );
  });

  const seccion = raiz.querySelector('.cifras');
  const tarjetas = gsap.utils.toArray<HTMLElement>('.cifra', raiz);
  if (!seccion || !tarjetas.length) return;
  escenario.agregar(
    seccion,
    repetible(
      tarjetas,
      { autoAlpha: 0, y: 40 },
      { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1 },
    ),
    0.8,
  );
}

/* ---------- El pulso: las torres crecen de izquierda a derecha ---------- */

function ciudadQueCrece(raiz: HTMLElement, escenario: Escenario): void {
  const ciudad = raiz.querySelector('.ciudad');
  const torres = gsap.utils.toArray<HTMLElement>('.torre', raiz);
  if (!ciudad || !torres.length) return;
  escenario.agregar(
    ciudad,
    repetible(torres, { scaleY: 0 }, { scaleY: 1, duration: 1.1, ease: 'expo.out', stagger: 0.028 }),
    0.8,
  );
}

/* ---------- Trayectoria: cada hito entra por su lado ---------- */

function trayectoriaQueEntra(raiz: HTMLElement, escenario: Escenario): void {
  raiz.querySelectorAll('.linea li').forEach((hito) => {
    const [fecha, cuerpo] = Array.from(hito.children);
    if (!fecha || !cuerpo) return;
    // Se mueve lo de adentro: el renglón queda quieto y el observador mide siempre lo mismo.
    escenario.agregar(
      hito,
      repetible(
        [fecha, cuerpo],
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.09 },
      ),
      0.9,
    );
  });
}

/* ---------- Método: la línea se llena con el scroll y los pasos suben ---------- */

function progresoMetodo(raiz: HTMLElement): void {
  const barra = raiz.querySelector('.flujo-progreso');
  if (!barra) return;
  gsap.fromTo(
    barra,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.flujo', start: 'top 80%', end: 'bottom 55%', scrub: 0.6 },
    },
  );
}

function pasosDelMetodo(raiz: HTMLElement, escenario: Escenario): void {
  const flujo = raiz.querySelector('.flujo');
  const pasos = gsap.utils.toArray<HTMLElement>('.flujo li', raiz);
  if (!flujo || !pasos.length) return;
  escenario.agregar(
    flujo,
    repetible(
      pasos,
      { autoAlpha: 0, y: 32 },
      { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.12 },
    ),
    0.8,
  );
}

/* ---------- Ficha que sigue al cursor ---------- */

/**
 * Sobre la lista de proyectos, una ficha con el color del proyecto sigue al cursor con
 * algo de retraso. Solo con mouse: en pantallas táctiles no hay cursor que seguir.
 */
function fichaFlotante(raiz: HTMLElement): () => void {
  const ficha = raiz.querySelector<HTMLElement>('.ficha-flotante');
  const lista = raiz.querySelector<HTMLElement>('.lista-proyectos');
  if (!ficha || !lista || !matchMedia('(hover: hover) and (pointer: fine)').matches)
    return () => undefined;

  const nombre = ficha.querySelector<HTMLElement>('.ficha-nombre')!;
  const para = ficha.querySelector<HTMLElement>('.ficha-para')!;
  const x = gsap.quickTo(ficha, 'x', { duration: 0.55, ease: 'power3.out' });
  const y = gsap.quickTo(ficha, 'y', { duration: 0.55, ease: 'power3.out' });
  const giro = gsap.quickTo(ficha, 'rotation', { duration: 0.8, ease: 'power3.out' });
  // La ficha flota arriba a la derecha del cursor: tapa la fila de encima, nunca la que se lee.
  gsap.set(ficha, { xPercent: 6, yPercent: -106, scale: 0, autoAlpha: 0, transformOrigin: '0% 100%' });
  let previa = 0;

  const mover = (e: PointerEvent) => {
    x(e.clientX);
    y(e.clientY);
    giro(gsap.utils.clamp(-14, 14, (e.clientX - previa) * 0.6));
    previa = e.clientX;
  };
  const entrar = (e: PointerEvent) => {
    const fila = (e.target as HTMLElement).closest<HTMLElement>('[data-ficha]');
    if (!fila) return;
    previa = e.clientX;
    ficha.style.setProperty('--color-ficha', fila.dataset['color'] ?? 'var(--signal)');
    nombre.textContent = fila.dataset['ficha'] ?? '';
    para.textContent = fila.dataset['para'] ?? '';
    gsap.to(ficha, {
      scale: 1,
      autoAlpha: 1,
      duration: 0.45,
      ease: 'back.out(1.6)',
      overwrite: 'auto',
    });
  };
  const salir = () =>
    gsap.to(ficha, { scale: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in', overwrite: 'auto' });

  lista.addEventListener('pointermove', mover);
  lista.addEventListener('pointerover', entrar);
  lista.addEventListener('pointerleave', salir);
  return () => {
    lista.removeEventListener('pointermove', mover);
    lista.removeEventListener('pointerover', entrar);
    lista.removeEventListener('pointerleave', salir);
  };
}
