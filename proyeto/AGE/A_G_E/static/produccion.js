document.addEventListener('DOMContentLoaded', function () {
    const pagina = document.querySelector('[data-production-api="true"]');
    if (!pagina) return;

    const formatoMoneda = new Intl.NumberFormat('es-DO', {
        style: 'currency',
        currency: 'DOP'
    });
    const cookie = document.cookie.split(';').map(value => value.trim())
        .find(value => value.startsWith('csrftoken='));
    const csrfToken = cookie ? decodeURIComponent(cookie.slice('csrftoken='.length)) : '';
    let ordenes = [];
    let productosDisponibles = [];

    async function solicitar(url, opciones = {}) {
        const respuesta = await fetch(url, {
            ...opciones,
            headers: {
                ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
                ...(opciones.method && opciones.method !== 'GET' ? { 'X-CSRFToken': csrfToken } : {}),
                ...opciones.headers
            }
        });
        const resultado = respuesta.status === 204 ? {} : await respuesta.json();
        if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo completar la operación.');
        return resultado;
    }

    function mostrarError(texto) {
        let estado = pagina.querySelector('[data-production-error]');
        if (!estado) {
            estado = document.createElement('p');
            estado.dataset.productionError = 'true';
            estado.className = 'error-estadisticas-facturas';
            estado.setAttribute('role', 'alert');
            pagina.prepend(estado);
        }
        estado.textContent = texto;
    }

    function limpiarError() {
        pagina.querySelector('[data-production-error]')?.remove();
    }

    function urlDetalle(id) {
        return pagina.dataset.detailUrl.replace('123456789', String(id));
    }

    function filaEstado(estado) {
        const clases = {
            'Pendiente': 'estado-pendiente',
            'En proceso': 'estado-proceso',
            'Terminado': 'estado-terminado',
            'Completada': 'estado-completada',
            'Anulada': 'estado-anulada'
        };
        const insignia = document.createElement('span');
        insignia.className = `estado ${clases[estado] || 'estado-pendiente'}`;
        insignia.textContent = estado;
        return insignia;
    }

    function agregarAccion(contenedor, accion, titulo, icono) {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'btn-accion';
        boton.dataset.accion = accion;
        boton.title = titulo;
        boton.setAttribute('aria-label', titulo);
        const elementoIcono = document.createElement('i');
        elementoIcono.className = icono;
        boton.appendChild(elementoIcono);
        contenedor.appendChild(boton);
    }

    function renderizarOrdenes() {
        const cuerpo = document.getElementById('historial-produccion-body');
        if (!cuerpo) return;
        const busqueda = (document.getElementById('buscar-orden').value || '').trim().toLowerCase();
        const estado = document.getElementById('estado-orden').value;
        const desde = document.getElementById('fecha-orden').value;
        const filtradas = ordenes.filter(orden => {
            const nombres = (orden.items || []).map(item => item.producto).join(' ');
            return `${orden.numero} ${orden.responsable} ${nombres} ${orden.materia_prima || ''}`
                .toLowerCase().includes(busqueda)
                && (!estado || orden.estado === estado)
                && (!desde || orden.fecha >= desde);
        });

        cuerpo.textContent = '';
        filtradas.forEach(orden => {
            const fila = document.createElement('tr');
            fila.dataset.id = String(orden.id);
            [
                orden.numero,
                (orden.items || []).map(item => `${item.producto} (x${item.cantidad})`).join(', '),
                orden.fecha ? new Date(`${orden.fecha}T00:00:00`).toLocaleDateString('es-DO') : '',
                orden.responsable,
                formatoMoneda.format(Number(orden.costo_estimado) || 0)
            ].forEach(valor => {
                const celda = document.createElement('td');
                celda.textContent = valor;
                fila.appendChild(celda);
            });
            const celdaEstado = document.createElement('td');
            celdaEstado.appendChild(filaEstado(orden.estado));
            fila.appendChild(celdaEstado);
            const acciones = document.createElement('td');
            acciones.className = 'acciones-factura';
            agregarAccion(acciones, 'ver', 'Ver orden', 'fa-regular fa-eye');
            if (['Pendiente', 'En proceso'].includes(orden.estado)) {
                agregarAccion(acciones, 'cambiar-estado', 'Avanzar estado', 'fa-solid fa-circle-check');
                agregarAccion(acciones, 'eliminar', 'Eliminar orden', 'fa-regular fa-trash-can');
            }
            agregarAccion(acciones, 'pdf', 'Descargar orden en PDF', 'fa-regular fa-file-pdf');
            fila.appendChild(acciones);
            cuerpo.appendChild(fila);
        });

        document.getElementById('sin-resultados-produccion').hidden = filtradas.length > 0;
        document.getElementById('resumen-ordenes').textContent = String(ordenes.length);
        document.getElementById('resumen-ordenes-pendientes').textContent = String(
            ordenes.filter(orden => ['Pendiente', 'En proceso'].includes(orden.estado)).length
        );
        document.getElementById('resumen-costo-produccion').textContent = formatoMoneda.format(
            ordenes.filter(orden => orden.estado !== 'Anulada')
                .reduce((suma, orden) => suma + Number(orden.costo_estimado || 0), 0)
        );
    }

    async function cargarOrdenes() {
        const resultado = await solicitar(pagina.dataset.ordersUrl);
        if (!Array.isArray(resultado.ordenes)) throw new Error('La respuesta de producción no tiene el formato esperado.');
        ordenes = resultado.ordenes;
        renderizarOrdenes();
    }

    function crearPdf(orden) {
        if (!window.jspdf) throw new Error('No se pudo cargar el generador de PDF.');
        const documento = new window.jspdf.jsPDF();
        let y = 20;
        const lineas = [
            `Orden de producción ${orden.numero}`,
            `Fecha: ${orden.fecha}`,
            `Responsable: ${orden.responsable}`,
            `Estado: ${orden.estado}`,
            `Materia prima: ${orden.materia_prima || '-'}`,
            `Horas estimadas: ${orden.horas_estimadas || 0}`,
            'Detalle:'
        ];
        (orden.items || []).forEach(item => {
            lineas.push(`${item.producto} x ${item.cantidad} - ${formatoMoneda.format(Number(item.importe || item.total) || 0)}`);
        });
        lineas.push(`Costo estimado: ${formatoMoneda.format(Number(orden.costo_estimado) || 0)}`);
        lineas.forEach(linea => {
            documento.text(documento.splitTextToSize(linea, 170), 20, y);
            y += 8;
            if (y > 275) {
                documento.addPage();
                y = 20;
            }
        });
        documento.save(`orden-${orden.numero}.pdf`);
    }

    function crearReportePdf() {
        if (!window.jspdf) throw new Error('No se pudo cargar el generador de PDF.');
        if (!ordenes.length) throw new Error('No hay órdenes para generar el reporte.');
        const documento = new window.jspdf.jsPDF();
        let y = 20;
        ordenes.forEach(orden => {
            const lineas = [
                `Orden ${orden.numero} | ${orden.estado}`,
                `Fecha: ${orden.fecha} | Responsable: ${orden.responsable}`,
                `Materia prima: ${orden.materia_prima || '-'}`,
                ...(orden.items || []).map(item => `${item.producto} x ${item.cantidad}`),
                `Horas: ${orden.horas_estimadas || 0} | Costo: ${formatoMoneda.format(Number(orden.costo_estimado) || 0)}`,
                ''
            ];
            lineas.forEach(linea => {
                const texto = documento.splitTextToSize(linea, 170);
                if (y + texto.length * 6 > 280) {
                    documento.addPage();
                    y = 20;
                }
                documento.text(texto, 20, y);
                y += texto.length * 6 + 2;
            });
        });
        documento.save('ordenes-produccion-age.pdf');
    }

    function mostrarDetalle(orden) {
        const modal = document.getElementById('modal-ver-orden');
        const contenido = document.getElementById('detalle-orden');
        contenido.textContent = '';
        [
            ['Orden', orden.numero],
            ['Fecha', orden.fecha],
            ['Responsable', orden.responsable],
            ['Estado', orden.estado],
            ['Materia prima', orden.materia_prima],
            ['Horas estimadas', orden.horas_estimadas],
            ['Costo estimado total', formatoMoneda.format(Number(orden.costo_estimado) || 0)]
        ].forEach(([etiqueta, valor]) => {
            const linea = document.createElement('p');
            const nombre = document.createElement('strong');
            nombre.textContent = `${etiqueta}: `;
            linea.append(nombre, document.createTextNode(String(valor || '—')));
            contenido.appendChild(linea);
        });
        const titulo = document.createElement('h3');
        titulo.textContent = 'Productos';
        contenido.appendChild(titulo);
        (orden.items || []).forEach(item => {
            const linea = document.createElement('p');
            linea.textContent = `${item.producto} x ${item.cantidad} — ${formatoMoneda.format(Number(item.importe || item.total) || 0)}`;
            contenido.appendChild(linea);
        });
        modal.hidden = false;
        document.getElementById('cerrar-detalle-orden').focus();
    }

    const historial = document.getElementById('historial-produccion-body');
    if (historial) {
        ['buscar-orden', 'estado-orden', 'fecha-orden'].forEach(id => {
            document.getElementById(id).addEventListener('input', renderizarOrdenes);
            document.getElementById(id).addEventListener('change', renderizarOrdenes);
        });

        historial.addEventListener('click', async event => {
            const boton = event.target.closest('[data-accion]');
            if (!boton) return;
            const fila = boton.closest('tr');
            const orden = ordenes.find(item => String(item.id) === fila?.dataset.id);
            if (!orden) return;
            try {
                if (boton.dataset.accion === 'ver') mostrarDetalle(orden);
                if (boton.dataset.accion === 'pdf') crearPdf(orden);
                if (boton.dataset.accion === 'eliminar'
                    && window.confirm(`¿Eliminar la orden ${orden.numero}?`)) {
                    await solicitar(urlDetalle(orden.id), { method: 'DELETE' });
                    await cargarOrdenes();
                }
                if (boton.dataset.accion === 'cambiar-estado') {
                    const siguienteEstado = orden.estado === 'Pendiente' ? 'En proceso' : 'Terminado';
                    await solicitar(urlDetalle(orden.id), {
                        method: 'PATCH',
                        body: JSON.stringify({ estado: siguienteEstado })
                    });
                    await cargarOrdenes();
                }
                limpiarError();
            } catch (error) {
                mostrarError(error.message);
            }
        });

        document.getElementById('pdf-ordenes').addEventListener('click', () => {
            try {
                crearReportePdf();
                limpiarError();
            } catch (error) {
                mostrarError(error.message);
            }
        });
        document.getElementById('exportar-ordenes').addEventListener('click', () => {
            const archivo = new Blob([JSON.stringify(ordenes, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(archivo);
            const enlace = document.createElement('a');
            enlace.href = url;
            enlace.download = 'ordenes-produccion-age.json';
            enlace.click();
            URL.revokeObjectURL(url);
        });
        document.getElementById('cerrar-detalle-orden').addEventListener('click', () => {
            document.getElementById('modal-ver-orden').hidden = true;
        });
        document.getElementById('modal-ver-orden').addEventListener('click', event => {
            if (event.target.id === 'modal-ver-orden') event.currentTarget.hidden = true;
        });
        cargarOrdenes().catch(error => mostrarError(error.message));
        return;
    }

    const selectorProducto = document.getElementById('orden-producto');
    const botonAgregar = document.getElementById('orden-agregar-item');
    if (!selectorProducto || !botonAgregar) return;
    const carrito = [];
    const formulario = {
        responsable: document.getElementById('orden-responsable'),
        materia: document.getElementById('orden-materia-prima'),
        cantidad: document.getElementById('orden-cantidad'),
        costo: document.getElementById('orden-costo-unitario'),
        horas: document.getElementById('orden-horas'),
        estado: document.getElementById('orden-estado')
    };
    const listaItems = document.getElementById('orden-items');
    let ultimaOrden = null;

    solicitar(pagina.dataset.productsUrl).then(resultado => {
        if (!Array.isArray(resultado.productos)) throw new Error('La respuesta del inventario no tiene el formato esperado.');
        productosDisponibles = resultado.productos;
        selectorProducto.replaceChildren(new Option('Selecciona un producto', ''));
        productosDisponibles.forEach(producto => {
            selectorProducto.add(new Option(`${producto.nombre} · Stock: ${producto.cantidad}`, String(producto.id)));
        });
        if (!productosDisponibles.length) {
            selectorProducto.add(new Option('Primero registra productos en inventario', ''));
        }
    }).catch(error => mostrarError(error.message));

    selectorProducto.addEventListener('change', function () {
        const producto = productosDisponibles.find(item => String(item.id) === this.value);
        if (producto && !formulario.costo.value) formulario.costo.value = producto.precio;
    });

    function renderizarCarrito() {
        listaItems.textContent = '';
        if (!carrito.length) listaItems.textContent = 'Agrega al menos un producto';
        carrito.forEach((item, indice) => {
            const fila = document.createElement('div');
            fila.className = 'item-factura';
            fila.textContent = `${item.producto} x${item.cantidad} — ${item.materiaPrima} — ${formatoMoneda.format(item.cantidad * item.costoUnitario)}`;
            const quitar = document.createElement('button');
            quitar.type = 'button';
            quitar.textContent = 'Quitar';
            quitar.addEventListener('click', () => {
                carrito.splice(indice, 1);
                renderizarCarrito();
            });
            fila.appendChild(quitar);
            listaItems.appendChild(fila);
        });
        document.getElementById('orden-total-horas').textContent = String(
            carrito.reduce((total, item) => total + item.horas, 0)
        );
        document.getElementById('orden-total-costo').textContent = formatoMoneda.format(
            carrito.reduce((total, item) => total + item.cantidad * item.costoUnitario, 0)
        );
    }

    botonAgregar.addEventListener('click', event => {
        event.preventDefault();
        const producto = productosDisponibles.find(item => String(item.id) === selectorProducto.value);
        const materiaPrima = formulario.materia.value.trim();
        const cantidad = Number(formulario.cantidad.value);
        const costoUnitario = Number(formulario.costo.value);
        const horas = Number(formulario.horas.value || 0);
        if (!producto || !materiaPrima || !Number.isInteger(cantidad) || cantidad < 1
            || !Number.isFinite(costoUnitario) || costoUnitario < 0
            || !Number.isFinite(horas) || horas < 0) {
            mostrarError('Selecciona un producto y completa materia prima, cantidad, costo y horas válidos.');
            return;
        }
        carrito.push({
            producto_id: producto.id,
            producto: producto.nombre,
            materiaPrima,
            cantidad,
            costoUnitario,
            horas
        });
        formulario.materia.value = '';
        formulario.cantidad.value = '';
        formulario.costo.value = '';
        formulario.horas.value = '';
        limpiarError();
        renderizarCarrito();
    });

    document.getElementById('orden-limpiar').addEventListener('click', event => {
        event.preventDefault();
        carrito.length = 0;
        formulario.responsable.value = '';
        formulario.materia.value = '';
        formulario.cantidad.value = '';
        formulario.costo.value = '';
        formulario.horas.value = '';
        formulario.estado.value = 'En proceso';
        document.getElementById('orden-preview').textContent = 'La orden aparecerá aquí después de crearla.';
        renderizarCarrito();
        limpiarError();
    });

    document.getElementById('orden-generar').addEventListener('click', async event => {
        event.preventDefault();
        if (!formulario.responsable.value.trim() || !carrito.length) {
            mostrarError('Indica el responsable y agrega al menos un producto a la orden.');
            return;
        }
        const horasEstimadas = carrito.reduce((total, item) => total + item.horas, 0);
        const materiaPrima = [...new Set(carrito.map(item => item.materiaPrima))].join('; ');
        if (materiaPrima.length > 255) {
            mostrarError('La materia prima combinada supera el límite de 255 caracteres.');
            return;
        }
        const payload = {
            responsable: formulario.responsable.value.trim(),
            materia_prima: materiaPrima,
            horas_estimadas: horasEstimadas,
            estado: formulario.estado.value,
            items: carrito.map(item => ({
                producto_id: item.producto_id,
                cantidad: item.cantidad,
                costo_unitario: item.costoUnitario
            }))
        };
        try {
            const resultado = await solicitar(pagina.dataset.createUrl, {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            ultimaOrden = resultado.orden;
            document.getElementById('orden-preview').textContent =
                `Orden ${ultimaOrden.numero} guardada. Costo estimado: ${formatoMoneda.format(Number(ultimaOrden.costo_estimado))}.`;
            carrito.length = 0;
            formulario.responsable.value = '';
            formulario.materia.value = '';
            renderizarCarrito();
            limpiarError();
        } catch (error) {
            mostrarError(error.message);
        }
    });

    document.getElementById('orden-pdf').addEventListener('click', event => {
        event.preventDefault();
        if (!ultimaOrden) {
            mostrarError('Primero genera una orden para descargar su PDF.');
            return;
        }
        try {
            crearPdf(ultimaOrden);
            limpiarError();
        } catch (error) {
            mostrarError(error.message);
        }
    });

    renderizarCarrito();
});
