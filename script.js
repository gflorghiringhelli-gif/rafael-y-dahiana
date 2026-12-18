let yaAbrio = false;
let circulosLimpiados = 0;
let indiceCarrusel = 0;

function activarInvitacion() {
    if (yaAbrio) return;
    yaAbrio = true;

    const imgSobre = document.getElementById('imgSobreEstetica');
    const videoSobre = document.getElementById('videoSobre');
    const intro = document.getElementById('contenedor-principal');
    const btnTexto = document.getElementById('btn-toca-abrir');
    const musica = document.getElementById('musicaInvitacion');
    const musicIcon = document.getElementById('music-toggle');

    if (btnTexto) {
        btnTexto.innerText = "Abriendo...";
        btnTexto.style.opacity = "0.85";
    }

    if (musica) {
        musica.currentTime = 0;
        musica.play().catch(() => {});
    }

    if (musicIcon) {
        musicIcon.style.display = 'flex';
    }

    if (imgSobre) {
        imgSobre.style.opacity = '0';
    }

    let yaTransiciono = false;
    const proceder = () => {
        if (yaTransiciono) return;
        yaTransiciono = true;
        transicionAFinal(intro);
    };

    if (videoSobre) {
        videoSobre.style.display = 'block';
        videoSobre.muted = true;
        videoSobre.playsInline = true;
        videoSobre.currentTime = 0;

        videoSobre.onended = proceder;
        videoSobre.onerror = proceder;

        const playPromise = videoSobre.play();
        if (playPromise !== undefined) {
            playPromise.catch(proceder);
        }

        setTimeout(proceder, 3200);
    } else {
        proceder();
    }
}

function transicionAFinal(intro) {
    if (intro) {
        intro.style.transition = "opacity 0.7s ease";
        intro.style.opacity = '0';
        intro.style.pointerEvents = 'none';
    }

    setTimeout(() => {
        if (intro) {
            intro.style.display = 'none';
        }
        const seccionFinal = document.getElementById('seccion-final');
        if (seccionFinal) {
            seccionFinal.classList.remove('oculto');
        }

        window.scrollTo(0, 0);
        iniciarAnimacionesScroll();
        iniciarCirculosLimpiar();
        iniciarCarrusel();
        actualizarContador();
        setInterval(actualizarContador, 1000);
    }, 700);
}

function toggleMusic() {
    const musica = document.getElementById('musicaInvitacion');
    const icon = document.getElementById('music-toggle');
    if (!musica || !icon) return;

    if (musica.paused) {
        musica.play();
        icon.innerHTML = '<i class="fa-solid fa-music"></i>';
    } else {
        musica.pause();
        icon.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
    }
}

function iniciarAnimacionesScroll() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* 3 CÍRCULOS PARA LIMPIAR CON EL DEDO (#f7ddde) */
function iniciarCirculosLimpiar() {
    const canvases = document.querySelectorAll('.scratch-canvas');
    canvases.forEach(canvas => {
        if (canvas.dataset.iniciado === 'true') return;
        canvas.dataset.iniciado = 'true';

        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#f7ddde';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2 - 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#1b2a4a';
        ctx.font = '600 18px Montserrat, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LIMPIÁ', w / 2, h / 2);

        let limpiando = false;
        let completado = false;

        const obtenerPosicion = (e) => {
            const rect = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                x: ((clientX - rect.left) / rect.width) * w,
                y: ((clientY - rect.top) / rect.height) * h
            };
        };

        const borrarTrazo = (e) => {
            if (!limpiando || completado) return;
            e.preventDefault();
            const pos = obtenerPosicion(e);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
            ctx.fill();
            verificarLimpieza();
        };

        const verificarLimpieza = () => {
            const pixels = ctx.getImageData(0, 0, w, h).data;
            let transparentes = 0;
            let total = 0;
            for (let i = 3; i < pixels.length; i += 16) {
                total++;
                if (pixels[i] === 0) transparentes++;
            }
            if (transparentes / total > 0.45 && !completado) {
                completado = true;
                canvas.classList.add('limpiado');
                circulosLimpiados++;
                if (circulosLimpiados === 3) {
                    const panel = document.getElementById('countdown-deslizable');
                    if (panel) panel.classList.add('deslizado');
                }
            }
        };

        canvas.addEventListener('pointerdown', (e) => {
            limpiando = true;
            borrarTrazo(e);
        });
        window.addEventListener('pointerup', () => {
            limpiando = false;
        });
        canvas.addEventListener('pointermove', borrarTrazo);
        canvas.addEventListener('touchstart', (e) => {
            limpiando = true;
            borrarTrazo(e);
        }, { passive: false });
        canvas.addEventListener('touchmove', borrarTrazo, { passive: false });
        canvas.addEventListener('touchend', () => {
            limpiando = false;
        });
    });
}

/* CARRUSEL DESLIZABLE */
function iniciarCarrusel() {
    const track = document.getElementById('carruselTrack');
    const dotsWrap = document.getElementById('carruselDots');
    if (!track || !dotsWrap) return;

    const slides = track.querySelectorAll('.carrusel-slide');
    dotsWrap.innerHTML = '';

    slides.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carrusel-dot' + (idx === 0 ? ' activa' : '');
        dot.setAttribute('aria-label', `Foto ${idx + 1}`);
        dot.addEventListener('click', () => irASlide(idx));
        dotsWrap.appendChild(dot);
    });

    track.addEventListener('scroll', () => {
        const ancho = track.clientWidth || 1;
        indiceCarrusel = Math.round(track.scrollLeft / ancho);
        actualizarDots();
    }, { passive: true });
}

function moverCarrusel(direccion) {
    const track = document.getElementById('carruselTrack');
    if (!track) return;
    const total = track.querySelectorAll('.carrusel-slide').length;
    indiceCarrusel = (indiceCarrusel + direccion + total) % total;
    irASlide(indiceCarrusel);
}

function irASlide(idx) {
    const track = document.getElementById('carruselTrack');
    if (!track) return;
    indiceCarrusel = idx;
    track.scrollTo({
        left: idx * track.clientWidth,
        behavior: 'smooth'
    });
    actualizarDots();
}

function actualizarDots() {
    const dots = document.querySelectorAll('#carruselDots .carrusel-dot');
    dots.forEach((dot, i) => {
        dot.classList.toggle('activa', i === indiceCarrusel);
    });
}

function actualizarContador() {
    const meta = new Date("2027-02-06T18:00:00").getTime();
    const dif = meta - Date.now();

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (dif > 0 && daysEl && hoursEl && minutesEl && secondsEl) {
        daysEl.innerText = Math.floor(dif / 86400000).toString().padStart(2, '0');
        hoursEl.innerText = Math.floor((dif % 86400000) / 3600000).toString().padStart(2, '0');
        minutesEl.innerText = Math.floor((dif % 3600000) / 60000).toString().padStart(2, '0');
        secondsEl.innerText = Math.floor((dif % 60000) / 1000).toString().padStart(2, '0');
    }
}

function copiarAlias() {
    const aliasEl = document.getElementById('aliasTexto');
    const alias = aliasEl ? aliasEl.innerText.trim() : '4658358';

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(alias).then(() => {
            mostrarToast('¡Alias 4658358 copiado!');
        }).catch(() => {
            copiarFallback(alias);
        });
    } else {
        copiarFallback(alias);
    }
}

function copiarFallback(texto) {
    const temp = document.createElement('textarea');
    temp.value = texto;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    mostrarToast('¡Alias 4658358 copiado!');
}

function abrirLightbox(src) {
    const modal = document.getElementById('lightboxModal');
    const img = document.getElementById('lightboxImg');
    if (modal && img) {
        img.src = src;
        modal.classList.add('activo');
    }
}

function cerrarLightbox() {
    const modal = document.getElementById('lightboxModal');
    if (modal) {
        modal.classList.remove('activo');
    }
}

function mostrarToast(txt) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.innerText = txt;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2800);
    }
}