import { useEffect, useMemo, useState } from 'react';
import DetalleProducto from './DetalleProducto';
import TarjetaProducto from './TarjetaProducto';
import IconoCategoria from './IconoCategoria';

const API = import.meta.env.VITE_API_URL;

// Orden en que se muestran las categorías dentro de cada colección
const ORDEN_CATEGORIAS = [
  'Anillos', 'Pulseras', 'Cadenas', 'Topos', 'Dijes',
  'Aretes largos', 'Candongas', 'Candongas con piedrería',
  'Argollas', 'Tobilleras'
];

// Colecciones de la tienda: las joyas se agrupan por material
// y los relojes por marca.
const COLECCIONES = [
  { id: 'plata', titulo: 'Plata', detalle: 'Ley 925', metal: 'plata', dibujo: 'Cadenas',
    incluye: (p) => p.material === 'Plata 925' },
  { id: 'oro18', titulo: 'Oro 18k', detalle: 'Oro de ley', metal: 'oro18', dibujo: 'Anillos',
    incluye: (p) => p.material === 'Oro 18k' },
  { id: 'oro10', titulo: 'Oro 10k', detalle: 'Oro de ley', metal: 'oro10', dibujo: 'Candongas',
    incluye: (p) => p.material === 'Oro 10k' },
  { id: 'oroplata', titulo: 'Oro plata', detalle: 'Dos tonos', metal: 'oroplata', dibujo: 'Argollas',
    incluye: (p) => p.material === 'Oro plata' },
  { id: 'relojes', titulo: 'Relojes', detalle: 'Nuestras marcas', metal: 'relojes', dibujo: 'Relojes',
    incluye: (p) => p.categoria === 'Relojes', porMarca: true }
];

const SIN_MARCA = 'Otras marcas';

function CatalogoColecciones() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [coleccionId, setColeccionId] = useState('');
  const [grupo, setGrupo] = useState(''); // categoría (joyas) o marca (relojes)
  const [detalleId, setDetalleId] = useState(null);

  // Se trae el catálogo una sola vez y se agrupa aquí en la página
  useEffect(() => {
    fetch(`${API}/api/catalogo`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setProductos)
      .catch(() => setError('No se pudieron cargar las colecciones. Intenta de nuevo en unos segundos.'))
      .finally(() => setCargando(false));
  }, []);

  const coleccion = COLECCIONES.find((c) => c.id === coleccionId);

  const deLaColeccion = useMemo(
    () => (coleccion ? productos.filter(coleccion.incluye) : []),
    [productos, coleccion]
  );

  // Categorías (o marcas) que tienen productos en la colección elegida
  const grupos = useMemo(() => {
    if (!coleccion) return [];
    const conteo = {};
    deLaColeccion.forEach((p) => {
      const nombre = coleccion.porMarca ? (p.marca?.trim() || SIN_MARCA) : p.categoria;
      conteo[nombre] = (conteo[nombre] || 0) + 1;
    });
    const nombres = Object.keys(conteo);
    if (coleccion.porMarca) {
      nombres.sort((a, b) => (a === SIN_MARCA) - (b === SIN_MARCA) || a.localeCompare(b, 'es'));
    } else {
      nombres.sort((a, b) => ORDEN_CATEGORIAS.indexOf(a) - ORDEN_CATEGORIAS.indexOf(b));
    }
    return nombres.map((nombre) => ({ nombre, total: conteo[nombre] }));
  }, [coleccion, deLaColeccion]);

  const visibles = grupo
    ? deLaColeccion.filter((p) =>
        coleccion.porMarca ? (p.marca?.trim() || SIN_MARCA) === grupo : p.categoria === grupo
      )
    : deLaColeccion;

  const elegirColeccion = (id) => {
    setColeccionId(id);
    setGrupo('');
  };

  if (detalleId) {
    return <DetalleProducto id={detalleId} onVolver={() => setDetalleId(null)} />;
  }

  return (
    <section>
      <div className="seccion-cabecera">
        <div>
          <p className="eyebrow">Plata · Oro · Oro plata · Relojes</p>
          <h2>Nuestras colecciones</h2>
        </div>
      </div>

      <div className="grid-colecciones">
        {COLECCIONES.map((c) => {
          const total = productos.filter(c.incluye).length;
          return (
            <button
              key={c.id}
              type="button"
              className={coleccionId === c.id ? `tarjeta-coleccion metal-${c.metal} activo` : `tarjeta-coleccion metal-${c.metal}`}
              onClick={() => elegirColeccion(c.id)}
              aria-pressed={coleccionId === c.id}
            >
              <span className="coleccion-medalla">
                <IconoCategoria categoria={c.dibujo} />
              </span>
              <span className="coleccion-titulo">{c.titulo}</span>
              <span className="coleccion-detalle">{c.detalle}</span>
              {!cargando && !error && (
                <span className="coleccion-total">
                  {total} {total === 1 ? 'producto' : 'productos'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {cargando && <p className="mensaje">Cargando colecciones…</p>}
      {error && <p className="mensaje mensaje-error">{error}</p>}

      {!cargando && !error && !coleccion && (
        <p className="mensaje">Elige una colección para ver sus productos.</p>
      )}

      {coleccion && !cargando && !error && (
        <>
          <h3 className="subtitulo-seccion">
            {coleccion.titulo}
            {grupo ? ` · ${grupo}` : ''}
          </h3>

          {deLaColeccion.length === 0 ? (
            <p className="mensaje">Muy pronto tendremos productos en {coleccion.titulo}.</p>
          ) : (
            <>
              <div className="chips" style={{ marginBottom: '1.5rem' }}>
                <button
                  type="button"
                  className={grupo === '' ? 'chip activo' : 'chip'}
                  onClick={() => setGrupo('')}
                >
                  {coleccion.porMarca ? 'Todas las marcas' : 'Todo'}
                  <span className="chip-numero">{deLaColeccion.length}</span>
                </button>
                {grupos.map((g) => (
                  <button
                    key={g.nombre}
                    type="button"
                    className={grupo === g.nombre ? 'chip activo' : 'chip'}
                    onClick={() => setGrupo(g.nombre)}
                  >
                    {g.nombre}
                    <span className="chip-numero">{g.total}</span>
                  </button>
                ))}
              </div>

              <div className="grid-productos">
                {visibles.map((p) => (
                  <TarjetaProducto key={p.id} producto={p} onVer={(prod) => setDetalleId(prod.id)} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}

export default CatalogoColecciones;
