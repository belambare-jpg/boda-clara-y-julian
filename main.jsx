import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { INVITACION } from './config.js';
import venue from './venue.svg';
import './tailwind.css';
import './styles.css';

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
};
const format = (date, options) => new Intl.DateTimeFormat('es-AR', options).format(date);
const shortDate = date => format(date, {day:'2-digit', month:'2-digit', year:'numeric'}).replaceAll('/', ' · ');

function botanical(index) {
  const colors = ['#e9e4d1','#e2e4d4','#eee0cf','#e4dfce'];
  let leaves = '';
  for (let n = 0; n < 10; n++) {
    const y = 360 - n * 30, side = n % 2 ? 1 : -1;
    leaves += '<path d="M110 '+y+' q'+(side*48)+' -7 '+(side*59)+' -47 q'+(-side*43)+' 1 '+(side*-59)+' 47" fill="#76805c"/>';
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 400"><rect width="220" height="400" fill="'+colors[index]+'"/><rect x="12" y="12" width="196" height="376" rx="92" fill="none" stroke="#b49a64"/><path d="M110 400 Q140 240 110 55" fill="none" stroke="#68734e" stroke-width="3"/>'+leaves+'</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function Modal({title, onClose, children, className = ''}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} className={className} aria-label={title} onCancel={onClose}>
    {children}
  </dialog>;
}

function Envelope({data, onOpen, onStartMusic}) {
  const [phase, setPhase] = useState('closed');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  function open() {
    if (phase !== 'closed') return;
    setPhase('opening');
    onStartMusic();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = setTimeout(() => {
      setPhase('fading');
      timer.current = setTimeout(onOpen, reduced ? 0 : 1100);
    }, reduced ? 0 : 2400);
  }
  return <div className={'opening' + (phase !== 'closed' ? ' opening-active' : '') + (phase === 'fading' ? ' opening-fading' : '')}>
    <p className="eyebrow">Invitación digital</p>
    <button className="envelope" onClick={open} aria-label="Quitar el sello y abrir la invitación">
      <span className="envelope-back"/>
      <span className="envelope-letter"><small>Save the date</small>
        <span id="letterNames">{data.nombre1} &amp; {data.nombre2}</span>
        <small>{shortDate(new Date(data.fecha))}</small>
      </span>
      <span className="envelope-fold envelope-fold-left"/>
      <span className="envelope-fold envelope-fold-right"/>
      <span className="envelope-fold envelope-fold-bottom"/>
      <span className="envelope-flap"/>
      <svg className="envelope-seams" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 50 50 100 100"/></svg>
      <span className="wax">{data.iniciales.replaceAll(' ', '')}</span>
    </button>
    <button className="open-text" onClick={open}>Tocar para abrir <span/></button>
  </div>;
}

function Countdown({fecha}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);
  const diff = new Date(fecha).getTime() - now;
  const seconds = Math.floor(diff / 1000);
  const values = [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60];
  return <section className="section countdown">
    <p className="eyebrow">El gran día</p><h2>Falta muy poco para brindar juntos</h2>
    {diff <= 0 ? <p className="mt-6">¡Llegó el gran día!</p> :
      <div className="clock">{['Días','Horas','Minutos','Segundos'].map((label, i) =>
        <div className="time" key={label}><strong>{String(values[i]).padStart(2,'0')}</strong><small>{label}</small></div>
      )}</div>}
  </section>;
}

function FloatingMusicPlayer({title, artist, src, audioRef, playing, setPlaying, error, setError}) {
  if (!src) return null;
  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try { await audio.play(); setPlaying(true); setError(false); }
      catch { setPlaying(false); setError(true); }
    } else {
      audio.pause();
      setPlaying(false);
    }
  }
  return <div className="floating-music" role="group" aria-label="Reproductor de música">
    <span className="music-chevron" aria-hidden="true">›</span>
    <span className="music-label">NUESTRA CANCIÓN</span>
    <button className="music-toggle" type="button" onClick={togglePlayback} aria-label={playing ? 'Pausar canción' : 'Reproducir canción'} title={playing ? 'Pausar' : 'Reproducir'}>
      <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
    </button>
    <span className="music-track" title={[title, artist].filter(Boolean).join(' — ')}>{title || 'Nuestra canción'}{artist ? ' — ' + artist : ''}</span>
    {error && <span className="music-error" role="status">No se pudo reproducir</span>}
  </div>;
}

function ResponseForm({kind}) {
  const [feedback, setFeedback] = useState('');
  const music = kind === 'music';
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const key = music ? 'wedding-preview-music' : 'wedding-preview-rsvp';
    const entries = read(key, []);
    entries.push({...Object.fromEntries(new FormData(form)), fechaRegistro:new Date().toISOString()});
    const saved = write(key, entries);
    setFeedback(saved ? (music ? '¡Gracias por tu sugerencia!' : '¡Gracias por confirmar!') + ' Guardado en este navegador de prueba.' : 'No se pudo guardar la respuesta.');
    if (saved) form.reset();
  }
  return <form className="card form" onSubmit={submit}>
    {music ? <>
      <label>Tu nombre (opcional)<input name="nombre" placeholder="Tu nombre"/></label>
      <label>Canción y artista<input name="cancion" required placeholder="Ej. título y artista"/></label>
    </> : <>
      <label>Nombre y apellido<input name="nombre" required/></label>
      <label>¿Asistirás?<select name="asistencia" required defaultValue=""><option value="">Elegí una opción</option><option>Sí</option><option>No</option></select></label>
      <label>Restricciones alimentarias<textarea name="restricciones" rows="3" placeholder="Si corresponde"/></label>
    </>}
    <button className="button">{music ? 'Sugerir canción' : 'Enviar confirmación'}</button>
    <p className="feedback" role="status">{feedback}</p>
  </form>;
}

function Gallery({photos}) {
  const images = photos?.filter(Boolean).length ? photos.filter(Boolean) : Array.from({length:4}, (_, i) => botanical(i));
  return <section className="section gallery-section">
    <p className="eyebrow">Nuestros recuerdos</p><h2>Galería</h2>
    <p>Un pequeño espacio para nuestros momentos especiales.</p>
    <div className="gallery-marquee" role="region" aria-roledescription="carrusel" aria-label="Galería de fotos">
      <div className="gallery-track">
        {[...images, ...images].map((src, i) => <figure className="gallery-card" key={i} aria-hidden={i >= images.length}>
          <img src={src} alt={i < images.length ? 'Foto ' + (i+1) + ' de la galería' : ''} loading={i < 2 ? 'eager' : 'lazy'} />
        </figure>)}
      </div>
    </div>
  </section>;
}

function Invitation({data, musicState}) {
  const date = new Date(data.fecha);
  const names = data.nombre1 + ' & ' + data.nombre2;
  const [giftFeedback, setGiftFeedback] = useState('');
  async function copyAlias() {
    try { await navigator.clipboard.writeText(data.alias); setGiftFeedback('Alias copiado.'); }
    catch { setGiftFeedback('Alias: ' + data.alias); }
  }
  return <main>
    <section className="cover text-center">
      <p className="eyebrow">Nuestra boda</p>
      <h1 className="names">{data.nombre1} &amp; {data.nombre2}</h1>
      <div className="portrait-frame"><img src={data.fotoPrincipal || venue} alt={data.fotoPrincipal ? 'Foto principal de la pareja' : 'Ilustración decorativa de muestra'}/></div>
      <p className="cover-date">{shortDate(date)}</p><p className="eyebrow city">{data.ciudad}</p>
    </section>
    <section className="love-note-wrap" aria-label="Unas palabras para nuestros invitados">
      <div className="love-note">
        <p>Nuestra historia de amor sigue creciendo y estamos por vivir uno de los momentos más especiales.</p>
        <p>Queremos vivirlo junto a las personas que forman parte de este camino.</p>
        <p>Los esperamos para brindar, emocionarnos y guardar juntos este recuerdo para toda la vida.</p>
      </div>
    </section>
    <Gallery photos={data.galeria}/>
    <section id="celebracion" className="section light">
      <p className="eyebrow">Nos encontramos</p><h2>La Celebración</h2>
      <div className="card"><div className="icon">⌖</div><h3>{data.salon}</h3>
        <p>{format(date, {weekday:'long',day:'numeric',month:'long',year:'numeric'})} · {format(date,{hour:'2-digit',minute:'2-digit'})}</p>
        <p>{data.direccion}</p>
        {data.maps ? <a className="button" href={data.maps} target="_blank" rel="noopener">Ver en Google Maps</a> :
          <button className="button" disabled>Ubicación por confirmar</button>}
      </div>
    </section>
    <Countdown fecha={data.fecha}/>
    <section className="section olive dress-code">
      <p className="eyebrow">Código de vestimenta</p><h2>Elegante</h2>
    </section>
    <section className="section light">
      <p className="eyebrow">La pista de baile</p><h2>Música para la fiesta</h2>
      <p>¿Qué canción te gustaría bailar con nosotros?</p><ResponseForm kind="music"/>
    </section>
    <section className="section light">
      <h2>Tarjeta &amp; Regalos</h2>
      <div className="card"><p>{data.regalos}</p>
        <p>{[data.titular, data.alias].filter(Boolean).join(' · ') || 'Datos bancarios pendientes de configurar.'}</p>
        <button className="button" disabled={!data.alias} onClick={copyAlias}>Copiar alias</button>
        <p role="status">{giftFeedback}</p>
      </div>
    </section>
    <section className="section light">
      <p className="eyebrow">Te esperamos</p><h2>Confirmar Presencia</h2>
      <p>Por favor confirmá antes del {format(new Date(data.limite+'T12:00:00'), {day:'numeric',month:'long',year:'numeric'})}</p>
      <ResponseForm kind="rsvp"/>
    </section>
    <footer className="olive">
      <svg className="footer-couple" viewBox="0 0 140 100" role="img" aria-label="Ilustración de una pareja de perfil caminando tomada de la mano">
        <path d="M25 37c-5-4-7-11-6-18 2-11 12-17 22-14 8 2 13 9 13 17l6 5-6 4c-1 8-7 13-15 13-5 0-10-2-14-7z"/>
        <path d="M72 37c-5-4-7-11-6-18 2-11 12-17 22-14 8 2 13 9 13 17l6 5-6 4c-1 8-7 13-15 13-5 0-10-2-14-7z"/>
        <path className="couple-detail" d="M20 20c1-10 8-16 17-16 7 0 12 4 15 10m14 6c1-10 8-16 17-16 7 0 12 4 15 10"/>
        <path d="M21 86c1-18 5-30 13-37 5 5 10 7 15 7s9-2 13-6c6 6 10 18 11 36z"/>
        <path d="M68 86c1-18 5-30 13-37 5 5 10 7 15 7s9-2 13-6c6 6 10 18 11 36z"/>
        <path className="couple-hand" d="M53 57c4 4 7 10 13 10 5 0 8-6 13-10"/>
      </svg>
      <p className="footer-thanks">Gracias por ser parte de nuestra historia. Los esperamos para celebrar juntos.</p>
      <div className="names">{names}</div><p>{shortDate(date)} · {data.ciudad}</p>
    </footer>
    <FloatingMusicPlayer title={data.cancionTitulo} artist={data.cancionArtista} src={data.cancionAudio} {...musicState}/>
  </main>;
}

const fields = [
  ['nombre1','Primer nombre','text',true], ['nombre2','Segundo nombre','text',true],
  ['iniciales','Iniciales','text',true], ['fecha','Fecha y hora','datetime-local',true],
  ['ciudad','Ciudad','text',true], ['salon','Salón','text',true], ['direccion','Dirección','text',true],
  ['vestimenta','Vestimenta','text',true], ['limite','Fecha límite de confirmación','date',true],
  ['maps','Enlace de Google Maps','url'], ['fotoPrincipal','Ruta o URL de foto principal','text'],
  ['galeria','Fotos de galería, una ruta por línea','textarea'], ['regalos','Mensaje de regalos','textarea'],
  ['titular','Titular bancario','text'], ['alias','Alias bancario','text'],
  ['cancionTitulo','Título de la canción','text'], ['cancionArtista','Artista de la canción','text'],
  ['cancionAudio','URL o ruta de audio MP3/OGG/WAV/M4A/MP4 (ej. /audio/cancion.mp3)','url']
];

function Editor({data, onSave, onClose, onReopen}) {
  function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.galeria = values.galeria.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    onSave({...data, ...values});
  }
  function exportResponses() {
    const content = JSON.stringify({confirmaciones:read('wedding-preview-rsvp',[]), canciones:read('wedding-preview-music',[])}, null, 2);
    const url = URL.createObjectURL(new Blob([content], {type:'application/json'}));
    const a = document.createElement('a'); a.href = url; a.download = 'respuestas-prueba.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <Modal title="Personalizar invitación" onClose={onClose}>
    <form className="form" onSubmit={save}>
      <h2>Personalizar invitación</h2><p>Probá cambios en esta vista previa.</p>
      {fields.map(([name,label,type,required]) => <label key={name}>{label}
        {type === 'textarea' ? <textarea name={name} rows="3" defaultValue={name === 'galeria' ? (data.galeria || []).join('\n') : data[name]}/> :
          <input name={name} type={type} required={required} defaultValue={data[name] || ''}/>}
      </label>)}
      <label>Estilo de color<select name="tema" defaultValue={data.tema || 'oliva'}><option value="oliva">Verde oliva</option><option value="vino">Bordó</option><option value="azul">Azul noche</option></select></label>
      <div className="actions"><button className="button">Aplicar cambios</button><button type="button" className="button secondary" onClick={onClose}>Cerrar</button></div>
      <button type="button" className="text-button" onClick={onReopen}>Volver a ver el sobre</button>
      <button type="button" className="text-button" onClick={exportResponses}>Exportar respuestas de prueba</button>
    </form>
  </Modal>;
}

function App() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [data, setData] = useState(() => {
    const saved = read('wedding-preview-config', {});
    const initial = {...INVITACION, ...saved};
    // Older preview settings can contain an empty gallery; keep the project photos as its default.
    if ((!Array.isArray(initial.galeria) || !initial.galeria.some(Boolean)) && INVITACION.galeria.length) {
      initial.galeria = INVITACION.galeria;
    }
    // Old preview settings can retain an empty or YouTube-only audio URL;
    // use the project's bundled audio in those cases.
    if (!initial.cancionAudio || /(?:youtube\.com|youtu\.be)/i.test(initial.cancionAudio)) {
      initial.cancionAudio = INVITACION.cancionAudio;
      initial.cancionTitulo = INVITACION.cancionTitulo;
      initial.cancionArtista = INVITACION.cancionArtista;
    }
    if (initial.cancionTitulo === 'Melodía de muestra' && initial.cancionArtista === 'Instrumental original') {
      initial.cancionAudio = INVITACION.cancionAudio;
      initial.cancionTitulo = INVITACION.cancionTitulo;
      initial.cancionArtista = INVITACION.cancionArtista;
    }
    return initial;
  });
  const [opened, setOpened] = useState(false);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!opened || !data.cancionAudio) return;
    const audio = audioRef.current;
    if (!audio || !audio.paused) return;
    audio.play().then(() => { setPlaying(true); setAudioError(false); })
      .catch(() => { setPlaying(false); setAudioError(true); });
  }, [opened, data.cancionAudio]);
  useEffect(() => {
    document.body.dataset.theme = data.tema || 'oliva';
    document.body.dataset.hasMusic = data.cancionAudio ? 'true' : 'false';
  }, [data.tema, data.cancionAudio]);
  function save(next) {
    setData(next); write('wedding-preview-config', next); setEditing(false);
  }
  function startMusic() {
    const audio = audioRef.current;
    if (!audio || !data.cancionAudio) return;
    audio.play().then(() => { setPlaying(true); setAudioError(false); })
      .catch(() => { setPlaying(false); setAudioError(true); });
  }
  return <>
    <audio ref={audioRef} src={data.cancionAudio || undefined} preload="metadata" onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} onError={() => {setPlaying(false); setAudioError(true);}}/>
    {opened ? <Invitation data={data} musicState={{audioRef, playing, setPlaying, error:audioError, setError:setAudioError}}/> : <Envelope data={data} onStartMusic={startMusic} onOpen={() => {setOpened(true); window.scrollTo(0,0);}}/>}
    <button className="edit" onClick={() => setEditing(true)}>✎ Personalizar muestra</button>
    {editing && <Editor data={data} onSave={save} onClose={() => setEditing(false)} onReopen={() => {setEditing(false); setOpened(false); window.scrollTo(0,0);}}/>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
