
// ESTOS SON LOS SCRIPTS DEL LOGIN, REGISTRO Y RECUPERACION DE CONTRASEÑA, SOLO COMPRUEBAN QUE SE INTRODUJERON DATOS
// Y TAMBIEN GUARDAN EL NOMBRE DEL USUARIO EN EL LOCALSTORAGE PARA MOSTRARLO EN EL DASHBOARD


document.addEventListener('DOMContentLoaded', function () {
	const loginForm = document.getElementById('login-form');
	const registerForm = document.getElementById('register-form');
	const historialBody = document.getElementById('historial-body');

	if (loginForm) {
		loginForm.addEventListener('submit', function () {
			const usuario = document.getElementById('nombre').value.trim();
			localStorage.setItem('usuario', usuario);
		});
	}

	if (registerForm) {
		registerForm.addEventListener('submit', function (event) {
			const password = document.getElementById('pass').value;
			const confirmPassword = document.getElementById('confirm_pass').value;

			if (password !== confirmPassword) {
				event.preventDefault();
				alert('Las contraseñas no coinciden.');
				return;
			}

			localStorage.setItem('usuario', document.getElementById('nombre').value.trim());
		});
	}
// ESTOS SON LOS SCRIPTS PARA EL FORMULARIO DE RECUPERACION DE CONTRASEÑA, SIMULAN EL ENVIO DE UN CODIGO AL CORREO DEL USUARIO Y MUESTRAN MENSAJES DE ESTADO
	

// ESTOS SON LOS SCRIPTS PARA FILTRAR LAS TABLAS DE HISTORIAL DE FACTURAS Y ORDENES DE PRODUCCION
	if (historialBody) {
		const searchInput = document.getElementById('buscar-factura');
		const statusSelect = document.getElementById('estado-factura');
		const noResults = document.getElementById('sin-resultados');

		const filterInvoices = function () {
			const search = searchInput.value.toLowerCase().trim();
			const status = statusSelect.value;
			let visibleRows = 0;

			historialBody.querySelectorAll('tr').forEach(function (row) {
				const matchesSearch = row.textContent.toLowerCase().includes(search);
				const matchesStatus = !status || row.dataset.estado === status;
				row.hidden = !matchesSearch || !matchesStatus;
				if (!row.hidden) visibleRows += 1;
			});

			noResults.hidden = visibleRows !== 0;
		};

		searchInput.addEventListener('input', filterInvoices);
		statusSelect.addEventListener('change', filterInvoices);
	}
});
// --------------------------------------------- FACTURACION ---------------------------------------------------------------------
// FACTURACION: crea facturas, calcula sus totales y las conserva en el navegador.
document.addEventListener('DOMContentLoaded', function () {
    if (document.querySelector('[data-persisted-invoices="true"]')) return;
    const FACTURAS_KEY = 'facturasAGE';
    const IVA = 0.16;
    // Formato monetario de República Dominicana.
    const formatoPesos = new Intl.NumberFormat('es-DO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    const formatoMoneda = {
        format: valor => `RD$ ${formatoPesos.format(valor)}`
    };

    function leerFacturas() {
        try {
            return JSON.parse(localStorage.getItem(FACTURAS_KEY)) || [];
        } catch (error) {
            return [];
        }
    }

    function guardarFacturas(facturas) {
        localStorage.setItem(FACTURAS_KEY, JSON.stringify(facturas));
    }

    function obtenerFechaActual() {
        const fecha = new Date();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');
        return `${fecha.getFullYear()}-${mes}-${dia}`;
    }

    function actualizarResumen(facturas) {
        // Actualiza las tarjetas superiores con los datos almacenados.
        const emitidas = document.getElementById('resumen-emitidas');
        const pendientes = document.getElementById('resumen-pendientes');
        const total = document.getElementById('resumen-total');

        if (!emitidas || !pendientes || !total) return;

        emitidas.textContent = facturas.length;
        pendientes.textContent = facturas.filter(factura => factura.estado === 'Pendiente').length;
        total.textContent = formatoMoneda.format(
            facturas
                .filter(factura => factura.estado !== 'Anulada')
                .reduce((suma, factura) => suma + factura.total, 0)
        );
    }

    function mostrarFacturas() {
        // Dibuja el historial aplicando los filtros de búsqueda, estado y fecha.
        const cuerpo = document.getElementById('historial-body');
        if (!cuerpo) return;

        const facturas = leerFacturas();
        const busqueda = (document.getElementById('buscar-factura')?.value || '').toLowerCase().trim();
        const estado = document.getElementById('estado-factura')?.value || '';
        const desde = document.getElementById('fecha-factura')?.value || '';
        const sinResultados = document.getElementById('sin-resultados');

        cuerpo.textContent = '';
        const filtradas = facturas.filter(factura => {
            const coincideTexto = `${factura.numero} ${factura.cliente} ${factura.rnc}`
                .toLowerCase().includes(busqueda);
            const coincideEstado = !estado || factura.estado === estado;
            const coincideFecha = !desde || factura.fecha >= desde;
            return coincideTexto && coincideEstado && coincideFecha;
        });

        filtradas.forEach(factura => {
            const fila = document.createElement('tr');
            fila.dataset.estado = factura.estado;
            fila.dataset.id = factura.id;
            const accionEstado = factura.estado === 'Anulada'
                ? ''
                : `<a href="#" data-accion="cambiar-estado" title="Marcar como ${factura.estado === 'Pagada' ? 'Pendiente' : 'Pagada'}" aria-label="Marcar como ${factura.estado === 'Pagada' ? 'Pendiente' : 'Pagada'}"><i class="fa-solid fa-circle-check"></i></a>`;
            fila.innerHTML = `
                <td>${factura.numero}</td>
                <td>${factura.cliente}</td>
                <td>${new Date(`${factura.fecha}T00:00:00`).toLocaleDateString('es-DO')}</td>
                <td>${formatoMoneda.format(factura.total)}</td>
                <td><span class="estado estado-${factura.estado.toLowerCase()}">${factura.estado}</span></td>
                <td>
                    <a href="#" data-accion="ver" title="Ver factura"><i class="fa-regular fa-eye eye"></i></a>
                    ${accionEstado}
                    <a href="#" data-accion="eliminar" title="Eliminar factura"><i class="fa-regular fa-trash-can falista"></i></a>
                </td>`;
            cuerpo.appendChild(fila);
        });

        if (sinResultados) sinResultados.hidden = filtradas.length !== 0;
        actualizarResumen(facturas);
    }

    const historialBody = document.getElementById('historial-body');
    if (historialBody) {
        // Los eventos se registran solo cuando estamos en la página de facturación.
        mostrarFacturas();

        ['buscar-factura', 'estado-factura', 'fecha-factura'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', mostrarFacturas);
            document.getElementById(id)?.addEventListener('change', mostrarFacturas);
        });

        historialBody.addEventListener('click', function (event) {
            const enlace = event.target.closest('[data-accion]');
            if (!enlace) return;

            event.preventDefault();
            const fila = enlace.closest('tr');
            const id = fila?.dataset.id;
            const factura = leerFacturas().find(item => item.id === id);
            if (!factura) return;

            if (enlace.dataset.accion === 'eliminar') {
                if (confirm(`¿Eliminar la factura ${factura.numero}?`)) {
                    guardarFacturas(leerFacturas().filter(item => item.id !== id));
                    registrarNotificacion('facturacion', 'Factura eliminada', `Se eliminó la factura ${factura.numero}.`, 'fa-trash-can');
                    mostrarFacturas();
                }
                return;
            }

            if (enlace.dataset.accion === 'cambiar-estado') {
                if (factura.estado === 'Pendiente' || factura.estado === 'Pagada') {
                    factura.estado = factura.estado === 'Pagada' ? 'Pendiente' : 'Pagada';
                    const facturas = leerFacturas().map(item => item.id === id ? factura : item);
                    guardarFacturas(facturas);
                    registrarNotificacion(
                        'facturacion',
                        'Estado de factura actualizado',
                        `La factura ${factura.numero} ahora está ${factura.estado.toLowerCase()}.`
                    );
                    mostrarFacturas();
                }
                return;
            }

            alert(`Factura ${factura.numero}\nCliente: ${factura.cliente}\nTotal: ${formatoMoneda.format(factura.total)}`);
        });
    }

    document.getElementById('compartir-facturas')?.addEventListener('click', async function () {
        const facturas = leerFacturas();
        if (!facturas.length) {
            alert('No hay facturas para compartir.');
            return;
        }
        const resumen = facturas.map(factura =>
            `${factura.numero} | ${factura.cliente} | ${factura.fecha} | ${factura.estado} | ${formatoMoneda.format(Number(factura.total) || 0)}`
        ).join('\n');
        const texto = `Resumen de facturas (${facturas.length})\n${resumen}`;

        try {
            if (navigator.share) {
                await navigator.share({ title: 'Resumen de facturas', text: texto });
            } else if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(texto);
                alert('Resumen de facturas copiado al portapapeles.');
            } else {
                alert('Este navegador no permite compartir ni copiar el resumen.');
            }
        } catch (error) {
            if (error.name !== 'AbortError') {
                alert(`No se pudo compartir el resumen: ${error.message}`);
            }
        }
    });

    document.getElementById('imprimir-facturas')?.addEventListener('click', function () {
        const facturas = leerFacturas();
        if (!facturas.length) {
            alert('No hay facturas para generar el PDF.');
            return;
        }
        if (!window.jspdf) {
            alert('No se pudo cargar el generador de PDF. Revisa tu conexión a internet.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const documento = new jsPDF();
        const anchoPagina = documento.internal.pageSize.getWidth();
        const altoPagina = documento.internal.pageSize.getHeight();
        const margen = 16;
        const anchoTexto = anchoPagina - margen * 2;
        let posicionY = 20;

        function asegurarEspacio(altura) {
            if (posicionY + altura > altoPagina - margen) {
                documento.addPage();
                posicionY = margen;
            }
        }

        function escribirLinea(texto, opciones = {}) {
            const lineas = documento.splitTextToSize(String(texto), anchoTexto);
            asegurarEspacio(lineas.length * 5 + 2);
            documento.text(lineas, margen, posicionY);
            posicionY += lineas.length * 5 + (opciones.espacio || 2);
        }

        documento.setFont('helvetica', 'bold');
        documento.setFontSize(18);
        escribirLinea('REPORTE DE FACTURAS', { espacio: 3 });
        documento.setFont('helvetica', 'normal');
        documento.setFontSize(10);
        escribirLinea(`Generado: ${new Date().toLocaleString('es-DO')}`);
        escribirLinea(`Facturas incluidas: ${facturas.length}`);
        escribirLinea(`Total no anulado: ${formatoMoneda.format(facturas
            .filter(factura => factura.estado !== 'Anulada')
            .reduce((suma, factura) => suma + (Number(factura.total) || 0), 0))}`, { espacio: 5 });

        facturas.forEach((factura, indice) => {
            asegurarEspacio(30);
            documento.setDrawColor(190);
            documento.line(margen, posicionY, anchoPagina - margen, posicionY);
            posicionY += 6;
            documento.setFont('helvetica', 'bold');
            documento.setFontSize(12);
            escribirLinea(`${factura.numero} - ${factura.estado}`, { espacio: 2 });
            documento.setFont('helvetica', 'normal');
            documento.setFontSize(10);
            escribirLinea(`Cliente: ${factura.cliente} | RNC: ${factura.rnc}`);
            escribirLinea(`Fecha: ${factura.fecha} | Método de pago: ${factura.metodoPago || 'No especificado'}`);
            (factura.items || []).forEach(item => {
                escribirLinea(`- ${item.producto} x${item.cantidad}: ${formatoMoneda.format(Number(item.total) || 0)}`);
            });
            documento.setFont('helvetica', 'bold');
            escribirLinea(`Total: ${formatoMoneda.format(Number(factura.total) || 0)}`, { espacio: 4 });
            documento.setFont('helvetica', 'normal');
            if (indice < facturas.length - 1) posicionY += 2;
        });

        documento.save('reporte-facturas-age.pdf');
    });

    document.getElementById('exportar-facturas')?.addEventListener('click', function () {
        const facturas = leerFacturas();
        if (!facturas.length) {
            alert('No hay facturas para exportar.');
            return;
        }

        const archivo = new Blob([JSON.stringify(facturas, null, 2)], {
            type: 'application/json'
        });
        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = 'facturas-age.json';
        enlace.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 0);
        registrarNotificacion('facturacion', 'Facturas exportadas', `Se exportaron ${facturas.length} facturas.`, 'fa-download');
    });

    const entradaImportarFacturas = document.getElementById('importar-facturas');
    entradaImportarFacturas?.addEventListener('change', function () {
        const archivo = entradaImportarFacturas.files[0];
        if (!archivo) return;

        const lector = new FileReader();
        lector.onload = function () {
            try {
                const importadas = JSON.parse(lector.result);
                const estadosValidos = ['Pagada', 'Pendiente', 'Anulada'];
                if (!Array.isArray(importadas) || importadas.some(factura =>
                    !factura || typeof factura.id !== 'string' || typeof factura.numero !== 'string'
                    || typeof factura.cliente !== 'string' || typeof factura.rnc !== 'string'
                    || !estadosValidos.includes(factura.estado)
                    || !Number.isFinite(Number(factura.total))
                    || !Array.isArray(factura.items)
                )) {
                    throw new Error('El archivo no tiene el formato de facturas esperado.');
                }

                if (!confirm(`Se importarán ${importadas.length} facturas. Las facturas con el mismo ID se actualizarán. ¿Continuar?`)) return;
                const actuales = leerFacturas();
                importadas.forEach(factura => {
                    const indice = actuales.findIndex(actual => actual.id === factura.id);
                    if (indice >= 0) actuales[indice] = factura;
                    else actuales.push(factura);
                });
                guardarFacturas(actuales);
                registrarNotificacion('facturacion', 'Facturas importadas', `Se importaron ${importadas.length} facturas.`, 'fa-upload');
                mostrarFacturas();
                alert('Facturas importadas correctamente.');
            } catch (error) {
                alert(`No se pudieron importar las facturas: ${error.message}`);
            } finally {
                entradaImportarFacturas.value = '';
            }
        };
        lector.onerror = function () {
            entradaImportarFacturas.value = '';
            alert('No se pudo leer el archivo seleccionado.');
        };
        lector.readAsText(archivo);
    });

    const botonAgregar = document.getElementById('fact-agregar-item');
    if (!botonAgregar) return;

    const items = [];
    const tipoFactura = document.getElementById('tipo-factura');
    const producto = document.getElementById('fact-producto');
    const productoManual = document.getElementById('fact-producto-manual');
    const cantidad = document.getElementById('fact-cantidad');
    const precio = document.getElementById('fact-precio');
    let ultimaFactura = null;
    const itemsContenedor = document.getElementById('factura-items');
    const interesContenedor = document.getElementById('interes-container');
    const tasaInteres = document.getElementById('tasa-interes');

    function cargarProductos() {
        const contenedor = document.querySelector('.formulario[data-products-url]');
        if (!contenedor) return;

        fetch(contenedor.dataset.productsUrl, { headers: { Accept: 'application/json' } })
            .then(respuesta => respuesta.json())
            .then(datos => {
                producto.replaceChildren(new Option('Selecciona un producto', ''));
                if (!Array.isArray(datos.productos)) return;
                datos.productos.forEach(item => {
                    const opcion = document.createElement('option');
                    opcion.value = String(item.id);
                    opcion.textContent = `${String(item.nombre).trim()} · Stock: ${item.cantidad}`;
                    opcion.dataset.precio = item.precio || '';
                    opcion.dataset.nombre = item.nombre || '';
                    producto.appendChild(opcion);
                });
            })
            .catch(() => {
                producto.replaceChildren(new Option('No se pudieron cargar los productos', ''));
            });
    }

    function actualizarTotales() {
        // Una factura vacía mantiene todos sus importes en cero.
        const subtotal = items.reduce((suma, item) => suma + item.total, 0);
        const iva = subtotal * IVA;
        const interes = tipoFactura.value === 'credito' ? subtotal * (Number(tasaInteres.value) || 0) / 100 : 0;

        document.getElementById('fact-subtotal').textContent = formatoMoneda.format(subtotal);
        document.getElementById('fact-iva').textContent = formatoMoneda.format(iva);
        document.getElementById('fact-interes').textContent = formatoMoneda.format(interes);
        document.getElementById('fact-total').textContent = formatoMoneda.format(subtotal + iva + interes);
        interesContenedor.style.display = tipoFactura.value === 'credito' ? 'block' : 'none';
    }

    function mostrarItems() {
        // Muestra los productos agregados o un mensaje cuando aún no hay ninguno.
        itemsContenedor.textContent = '';
        if (!items.length) {
            itemsContenedor.textContent = 'Sin productos aún';
            actualizarTotales();
            return;
        }

        items.forEach((item, indice) => {
            const fila = document.createElement('div');
            fila.className = 'item-factura';
            fila.textContent = `${item.producto} x${item.cantidad} - ${formatoMoneda.format(item.total)}`;

            const eliminar = document.createElement('button');
            eliminar.type = 'button';
            eliminar.textContent = 'Eliminar';
            eliminar.addEventListener('click', function () {
                items.splice(indice, 1);
                mostrarItems();
            });
            fila.appendChild(eliminar);
            itemsContenedor.appendChild(fila);
        });
        actualizarTotales();
    }

    function limpiarFactura() {
        items.length = 0;
        document.getElementById('cliente-nombre').value = '';
        document.getElementById('cliente-rfc').value = '';
        document.getElementById('fact-metodo-pago').value = '';
        document.getElementById('fact-estado').value = 'Pendiente';
        cantidad.value = '';
        precio.value = '';
        productoManual.value = '';
        mostrarItems();
        document.querySelector('.factura-preview').textContent = 'La factura aparecerá aquí';
    }

    cargarProductos();
    producto.addEventListener('change', function () {
        if (producto.selectedOptions[0]?.dataset.precio) precio.value = producto.selectedOptions[0].dataset.precio;
    });
    tipoFactura.addEventListener('change', actualizarTotales);
    tasaInteres.addEventListener('input', actualizarTotales);

    botonAgregar.addEventListener('click', function (event) {
        // Los productos son opcionales por ahora, pero los que se agreguen deben ser válidos.
        event.preventDefault();
        const nombreProducto = productoManual.value.trim() || producto.value.trim();
        const cantidadProducto = Number(cantidad.value);
        const precioProducto = Number(precio.value);

        if (!nombreProducto || cantidadProducto < 1 || precioProducto < 0 || !precio.value) {
            alert('Selecciona un producto e indica una cantidad y un precio válidos.');
            return;
        }

        items.push({ producto: nombreProducto, cantidad: cantidadProducto, precio: precioProducto, total: cantidadProducto * precioProducto });
        producto.value = '';
        productoManual.value = '';
        cantidad.value = '';
        precio.value = '';
        mostrarItems();
    });

    document.getElementById('fact-limpiar').addEventListener('click', function (event) {
        event.preventDefault();
        limpiarFactura();
    });

    document.getElementById('fact-generar').addEventListener('click', function (event) {
        event.preventDefault();
        const cliente = document.getElementById('cliente-nombre').value.trim();
        const rnc = document.getElementById('cliente-rfc').value.trim();
        const metodoPago = document.getElementById('fact-metodo-pago').value;
        const estado = document.getElementById('fact-estado').value;

        // Por ahora se permite guardar la factura sin productos del inventario
        if (!cliente || !rnc || !metodoPago) {
            alert('Completa los datos del cliente y selecciona un método de pago.');
            return;
        }

        const subtotal = items.reduce((suma, item) => suma + item.total, 0);
        const iva = subtotal * IVA;
        const interes = tipoFactura.value === 'credito' ? subtotal * (Number(tasaInteres.value) || 0) / 100 : 0;
        const facturas = leerFacturas();
        const siguienteNumero = facturas.reduce((mayor, factura) => Math.max(mayor, Number(factura.numero.replace('F-', '')) || 0), 0) + 1;
        const factura = {
            id: `FAC-${Date.now()}`,
            numero: `F-${String(siguienteNumero).padStart(4, '0')}`,
            tipo: tipoFactura.value,
            cliente,
            rnc,
            metodoPago,
            fecha: obtenerFechaActual(),
            estado,
            tasaInteres: Number(tasaInteres.value) || 0,
            items: [...items],
            subtotal,
            iva,
            interes,
            total: subtotal + iva + interes
        };

        // Conserva la última factura para que pueda descargarse como PDF.
        ultimaFactura = factura;
        guardarFacturas([factura, ...facturas]);
        registrarNotificacion('facturacion', 'Factura creada', `Se creó la factura ${factura.numero} para ${factura.cliente}.`);
        alert(`Factura ${factura.numero} guardada correctamente.`);
        limpiarFactura();
        document.querySelector('.factura-preview').textContent = `Factura ${factura.numero} creada para ${factura.cliente}. Total: ${formatoMoneda.format(factura.total)}`;
    });

    document.getElementById('fact-imprimir').addEventListener('click', function (event) {
        event.preventDefault();

        // jsPDF crea el archivo directamente sin abrir el diálogo de impresión.
        if (!ultimaFactura) {
            ultimaFactura = leerFacturas()[0] || null;
        }

        if (!ultimaFactura) {
            alert('Primero debes generar una factura.');
            return;
        }

        if (!window.jspdf) {
            alert('No se pudo cargar el generador de PDF. Revisa tu conexión a internet.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const documento = new jsPDF();
        const factura = ultimaFactura;

        documento.setFontSize(20);
        documento.text('FACTURA', 20, 25);
        documento.setFontSize(11);
        documento.text(`Número: ${factura.numero}`, 20, 38);
        documento.text(`Fecha: ${new Date(`${factura.fecha}T00:00:00`).toLocaleDateString('es-DO')}`, 20, 46);
        documento.text(`Cliente: ${factura.cliente}`, 20, 58);
        documento.text(`RNC: ${factura.rnc}`, 20, 66);

        let posicionY = 82;
        documento.setFont('helvetica', 'bold');
        documento.text('Producto', 20, posicionY);
        documento.text('Cantidad', 115, posicionY);
        documento.text('Total', 160, posicionY);
        documento.setFont('helvetica', 'normal');
        posicionY += 10;

        factura.items.forEach(item => {
            documento.text(String(item.producto), 20, posicionY);
            documento.text(String(item.cantidad), 115, posicionY);
            documento.text(formatoMoneda.format(item.total), 160, posicionY);
            posicionY += 8;
        });

        posicionY += 8;
        documento.text(`Subtotal: ${formatoMoneda.format(factura.subtotal)}`, 125, posicionY);
        documento.text(`IVA: ${formatoMoneda.format(factura.iva)}`, 125, posicionY + 8);
        documento.text(`Interés: ${formatoMoneda.format(factura.interes)}`, 125, posicionY + 16);
        documento.setFont('helvetica', 'bold');
        documento.text(`TOTAL: ${formatoMoneda.format(factura.total)}`, 125, posicionY + 28);
        documento.save(`factura-${factura.numero}.pdf`);
    });

    mostrarItems();
});
// --------------------------------------------- FACTURACION ---------------------------------------------------------------------
// --------------------------------------------- ORDENES DE PRODUCCION ----------------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {
    if (document.querySelector('[data-production-api="true"]')) return;
    const ORDENES_KEY = 'ordenesProduccionAGE';
    const historial = document.getElementById('historial-produccion-body');
    const productos = [];
    const formatoMoneda = new Intl.NumberFormat('es-DO', {
        style: 'currency',
        currency: 'DOP'
    });

    function leerOrdenes() {
        try {
            const guardadas = JSON.parse(localStorage.getItem(ORDENES_KEY)) || [];
            return Array.isArray(guardadas) ? guardadas : [];
        } catch (error) {
            return [];
        }
    }

    function guardarOrdenes(ordenes) {
        localStorage.setItem(ORDENES_KEY, JSON.stringify(ordenes));
    }

    function obtenerFechaActual() {
        const fecha = new Date();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');
        return `${fecha.getFullYear()}-${mes}-${dia}`;
    }

    function actualizarResumen(ordenes) {
        const total = document.getElementById('resumen-ordenes');
        const pendientes = document.getElementById('resumen-ordenes-pendientes');
        const costo = document.getElementById('resumen-costo-produccion');
        if (!total || !pendientes || !costo) return;

        total.textContent = String(ordenes.length);
        pendientes.textContent = String(ordenes.filter(orden =>
            orden.estado === 'Pendiente' || orden.estado === 'En proceso'
        ).length);
        costo.textContent = formatoMoneda.format(ordenes
            .filter(orden => orden.estado !== 'Anulada')
            .reduce((suma, orden) => suma + (Number(orden.costoTotal) || 0), 0));
    }

    function mostrarOrdenes() {
        if (!historial) return;
        const ordenes = leerOrdenes();
        const busqueda = (document.getElementById('buscar-orden')?.value || '').toLowerCase().trim();
        const estado = document.getElementById('estado-orden')?.value || '';
        const fecha = document.getElementById('fecha-orden')?.value || '';
        const sinResultados = document.getElementById('sin-resultados-produccion');
        const filtradas = ordenes.filter(orden => {
            const productosOrden = (orden.items || []).map(item => item.producto).join(' ');
            const materiasPrimas = (orden.items || []).map(item => item.materiaPrima || '').join(' ');
            return `${orden.numero} ${orden.responsable} ${productosOrden} ${materiasPrimas}`.toLowerCase().includes(busqueda)
                && (!estado || orden.estado === estado)
                && (!fecha || orden.fecha >= fecha);
        });

        historial.textContent = '';
        filtradas.forEach(orden => {
            const fila = document.createElement('tr');
            fila.dataset.id = orden.id;
            fila.dataset.estado = orden.estado;

            const celdas = [
                orden.numero,
                (orden.items || []).map(item =>
                    `${item.producto} (x${item.cantidad})${item.materiaPrima ? ` — Materia prima: ${item.materiaPrima}` : ''}`
                ).join(', '),
                orden.fecha ? new Date(`${orden.fecha}T00:00:00`).toLocaleDateString('es-DO') : '',
                orden.responsable,
                formatoMoneda.format(Number(orden.costoTotal) || 0)
            ];
            celdas.forEach(valor => {
                const celda = document.createElement('td');
                celda.textContent = valor || '';
                fila.appendChild(celda);
            });

            const estadoCelda = document.createElement('td');
            const etiqueta = document.createElement('span');
            const claseEstado = {
                'Pendiente': 'estado-pendiente',
                'En proceso': 'estado-proceso',
                'Terminado': 'estado-terminado',
                'Completada': 'estado-completada',
                'Anulada': 'estado-anulada'
            }[orden.estado] || 'estado-pendiente';
            etiqueta.className = `estado ${claseEstado}`;
            etiqueta.textContent = orden.estado;
            estadoCelda.appendChild(etiqueta);
            fila.appendChild(estadoCelda);

            const acciones = document.createElement('td');
            acciones.className = 'acciones-factura';
            const siguientesAcciones = [
                ['ver', 'Ver orden', 'fa-regular fa-eye', 'btn-ver-factura'],
                ['cambiar-estado', 'Cambiar estado', 'fa-solid fa-circle-check', 'btn-estado-factura'],
                ['pdf', 'Descargar orden en PDF', 'fa-regular fa-file-pdf', 'btn-pdf-factura'],
                ['eliminar', 'Eliminar orden', 'fa-regular fa-trash-can', 'btn-eliminar-factura']
            ];
            siguientesAcciones.forEach(([accion, titulo, icono, clase]) => {
                if (accion === 'cambiar-estado' && orden.estado === 'Anulada') return;
                const boton = document.createElement('button');
                boton.type = 'button';
                boton.className = `btn-accion ${clase}`;
                boton.dataset.accion = accion;
                boton.title = titulo;
                boton.setAttribute('aria-label', titulo);
                const elementoIcono = document.createElement('i');
                elementoIcono.className = icono;
                boton.appendChild(elementoIcono);
                acciones.appendChild(boton);
            });
            fila.appendChild(acciones);
            historial.appendChild(fila);
        });

        if (sinResultados) sinResultados.hidden = filtradas.length !== 0;
        actualizarResumen(ordenes);
    }

    function descargarPDF(orden) {
        if (!window.jspdf) {
            alert('No se pudo cargar el generador de PDF. Revisa tu conexión a internet.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const documento = new jsPDF();
        const anchoTexto = documento.internal.pageSize.getWidth() - 40;
        const altoPagina = documento.internal.pageSize.getHeight();
        let posicionY = 20;

        function escribirLinea(texto, negrita = false, tamano = 10, espacio = 1) {
            documento.setFont('helvetica', negrita ? 'bold' : 'normal');
            documento.setFontSize(tamano);
            const lineas = documento.splitTextToSize(String(texto), anchoTexto);
            if (posicionY + lineas.length * 6 > altoPagina - 20) {
                documento.addPage();
                posicionY = 20;
            }
            documento.text(lineas, 20, posicionY);
            posicionY += lineas.length * 6 + espacio;
        }

        escribirLinea('A.G.E. | PRODUCCIÓN', true, 18, 3);
        escribirLinea(`ORDEN DE PRODUCCIÓN ${orden.numero}`, true, 14, 2);
        escribirLinea(`Fecha: ${new Date(`${orden.fecha}T00:00:00`).toLocaleDateString('es-DO')}`);
        escribirLinea(`Responsable: ${orden.responsable}`);
        escribirLinea(`Estado: ${orden.estado}`);
        posicionY += 3;
        escribirLinea('DETALLE DE PRODUCCIÓN', true, 11, 2);
        (orden.items || []).forEach(item => {
            escribirLinea(`${item.producto} | Cantidad: ${item.cantidad}`, true, 10, 0);
            if (item.materiaPrima) escribirLinea(`Materia prima: ${item.materiaPrima}`);
            escribirLinea(`Horas estimadas: ${item.horas} | Costo: ${formatoMoneda.format(item.total)}`, false, 10, 3);
        });
        posicionY += 3;
        escribirLinea(`Horas estimadas: ${orden.horasTotal}`, true);
        escribirLinea(`COSTO ESTIMADO TOTAL: ${formatoMoneda.format(orden.costoTotal)}`, true, 12);
        documento.save(`orden-${orden.numero}.pdf`);
    }

    function descargarReportePDF(ordenes) {
        if (!window.jspdf) {
            alert('No se pudo cargar el generador de PDF. Revisa tu conexión a internet.');
            return;
        }
        if (!ordenes.length) {
            alert('No hay órdenes para generar el PDF.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const documento = new jsPDF();
        const anchoTexto = documento.internal.pageSize.getWidth() - 40;
        const altoPagina = documento.internal.pageSize.getHeight();
        let posicionY = 20;

        function escribirLinea(texto, negrita = false, espacio = 1) {
            documento.setFont('helvetica', negrita ? 'bold' : 'normal');
            documento.setFontSize(10);
            const lineas = documento.splitTextToSize(String(texto), anchoTexto);
            if (posicionY + lineas.length * 6 > altoPagina - 20) {
                documento.addPage();
                posicionY = 20;
            }
            documento.text(lineas, 20, posicionY);
            posicionY += lineas.length * 6 + espacio;
        }

        documento.setFont('helvetica', 'bold');
        documento.setFontSize(18);
        documento.text('A.G.E. | REPORTE DE PRODUCCIÓN', 20, posicionY);
        posicionY += 14;
        ordenes.forEach(orden => {
            if (posicionY > altoPagina - 45) {
                documento.addPage();
                posicionY = 20;
            }
            escribirLinea(`ORDEN ${orden.numero} | ${orden.estado}`, true, 0);
            escribirLinea(`Fecha: ${orden.fecha} | Responsable: ${orden.responsable}`, false, 0);
            (orden.items || []).forEach(item => {
                escribirLinea(`${item.producto} x${item.cantidad}`, true, 0);
                if (item.materiaPrima) escribirLinea(`Materia prima: ${item.materiaPrima}`, false, 0);
            });
            escribirLinea(`Horas: ${orden.horasTotal} | Costo: ${formatoMoneda.format(Number(orden.costoTotal) || 0)}`, false, 4);
        });
        documento.save('ordenes-produccion-age.pdf');
    }

    const modalOrden = document.getElementById('modal-ver-orden');
    const detalleOrden = document.getElementById('detalle-orden');

    function mostrarDetalleOrden(orden) {
        if (!modalOrden || !detalleOrden) {
            alert(`Orden ${orden.numero}\nResponsable: ${orden.responsable}\nEstado: ${orden.estado}`);
            return;
        }

        detalleOrden.textContent = '';
        [
            ['Orden', orden.numero],
            ['Fecha', orden.fecha],
            ['Responsable', orden.responsable],
            ['Estado', orden.estado],
            ['Horas estimadas', String(orden.horasTotal || 0)],
            ['Costo estimado total', formatoMoneda.format(Number(orden.costoTotal) || 0)]
        ].forEach(([etiqueta, valor]) => {
            const linea = document.createElement('p');
            const titulo = document.createElement('strong');
            titulo.textContent = `${etiqueta}: `;
            linea.append(titulo, document.createTextNode(valor || '—'));
            detalleOrden.appendChild(linea);
        });

        const tituloItems = document.createElement('h3');
        tituloItems.textContent = 'Productos y materia prima';
        detalleOrden.appendChild(tituloItems);
        const tabla = document.createElement('table');
        const encabezado = document.createElement('tr');
        ['Producto', 'Materia prima', 'Cantidad', 'Horas', 'Costo'].forEach(texto => {
            const celda = document.createElement('th');
            celda.textContent = texto;
            encabezado.appendChild(celda);
        });
        const thead = document.createElement('thead');
        thead.appendChild(encabezado);
        tabla.appendChild(thead);
        const tbody = document.createElement('tbody');
        (orden.items || []).forEach(item => {
            const fila = document.createElement('tr');
            [
                item.producto,
                item.materiaPrima || '—',
                String(item.cantidad),
                String(item.horas || 0),
                formatoMoneda.format(Number(item.total) || 0)
            ].forEach(valor => {
                const celda = document.createElement('td');
                celda.textContent = valor;
                fila.appendChild(celda);
            });
            tbody.appendChild(fila);
        });
        tabla.appendChild(tbody);
        detalleOrden.appendChild(tabla);
        modalOrden.hidden = false;
        document.getElementById('cerrar-detalle-orden')?.focus();
    }

    document.getElementById('cerrar-detalle-orden')?.addEventListener('click', () => {
        modalOrden.hidden = true;
    });
    modalOrden?.addEventListener('click', event => {
        if (event.target === modalOrden) modalOrden.hidden = true;
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && modalOrden && !modalOrden.hidden) modalOrden.hidden = true;
    });

    if (historial) {
        mostrarOrdenes();
        ['buscar-orden', 'estado-orden', 'fecha-orden'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', mostrarOrdenes);
            document.getElementById(id)?.addEventListener('change', mostrarOrdenes);
        });

        historial.addEventListener('click', function (event) {
            const enlace = event.target.closest('[data-accion]');
            if (!enlace) return;
            event.preventDefault();
            const fila = enlace.closest('tr');
            const orden = leerOrdenes().find(item => item.id === fila?.dataset.id);
            if (!orden) return;

            if (enlace.dataset.accion === 'ver') {
                mostrarDetalleOrden(orden);
                return;
            }
            if (enlace.dataset.accion === 'pdf') {
                descargarPDF(orden);
                return;
            }
            if (enlace.dataset.accion === 'eliminar') {
                if (!confirm(`¿Eliminar la orden ${orden.numero}? Esta acción no se puede deshacer.`)) return;
                guardarOrdenes(leerOrdenes().filter(item => item.id !== orden.id));
                registrarNotificacion('produccion', 'Orden eliminada', `Se eliminó la orden ${orden.numero}.`, 'fa-trash-can');
                mostrarOrdenes();
                return;
            }
            if (enlace.dataset.accion === 'cambiar-estado') {
                orden.estado = orden.estado === 'Terminado' || orden.estado === 'Completada'
                    ? 'En proceso'
                    : orden.estado === 'Pendiente' ? 'En proceso' : 'Terminado';
                guardarOrdenes(leerOrdenes().map(item => item.id === orden.id ? orden : item));
                registrarNotificacion('produccion', 'Estado de orden actualizado', `La orden ${orden.numero} pasó a ${orden.estado.toLowerCase()}.`);
                mostrarOrdenes();
            }
        });
    }

    const botonPDF = document.getElementById('pdf-ordenes');
    botonPDF?.addEventListener('click', () => descargarReportePDF(leerOrdenes()));

    const botonExportar = document.getElementById('exportar-ordenes');
    botonExportar?.addEventListener('click', function () {
        const archivo = new Blob([JSON.stringify(leerOrdenes(), null, 2)], {
            type: 'application/json'
        });
        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = 'ordenes-produccion-age.json';
        enlace.click();
        URL.revokeObjectURL(url);
        registrarNotificacion('produccion', 'Órdenes exportadas', 'Se exportaron las órdenes de producción.', 'fa-download');
    });

    const entradaImportar = document.getElementById('importar-ordenes');
    entradaImportar?.addEventListener('change', function () {
        const archivo = entradaImportar.files[0];
        if (!archivo) return;

        const lector = new FileReader();
        lector.onload = function () {
            try {
                const importadas = JSON.parse(lector.result);
                const estadosValidos = ['Pendiente', 'En proceso', 'Terminado', 'Completada', 'Anulada'];
                if (!Array.isArray(importadas) || importadas.some(orden =>
                    !orden || typeof orden.id !== 'string' || typeof orden.numero !== 'string'
                    || typeof orden.responsable !== 'string' || !Array.isArray(orden.items)
                    || !estadosValidos.includes(orden.estado)
                    || !Number.isFinite(Number(orden.costoTotal))
                    || !orden.items.every(item => item && typeof item.producto === 'string'
                        && (item.materiaPrima === undefined || typeof item.materiaPrima === 'string')
                        && Number.isFinite(Number(item.cantidad))
                        && Number.isFinite(Number(item.total)))
                )) {
                    throw new Error('El archivo no tiene el formato de órdenes esperado.');
                }

                if (!confirm(`Se importarán ${importadas.length} órdenes. Las órdenes con el mismo ID se actualizarán. ¿Continuar?`)) return;
                const actuales = leerOrdenes();
                importadas.forEach(orden => {
                    const indice = actuales.findIndex(actual => actual.id === orden.id);
                    if (indice >= 0) actuales[indice] = orden;
                    else actuales.push(orden);
                });
                guardarOrdenes(actuales);
                registrarNotificacion('produccion', 'Órdenes importadas', `Se importaron ${importadas.length} órdenes de producción.`, 'fa-upload');
                mostrarOrdenes();
                alert('Órdenes importadas correctamente.');
            } catch (error) {
                alert(`No se pudieron importar las órdenes: ${error.message}`);
            } finally {
                entradaImportar.value = '';
            }
        };
        lector.onerror = function () {
            entradaImportar.value = '';
            alert('No se pudo leer el archivo seleccionado.');
        };
        lector.readAsText(archivo);
    });

    const botonGuardar = document.getElementById('guardar-ordenes');
    botonGuardar?.addEventListener('click', function () {
        try {
            guardarOrdenes(leerOrdenes());
            alert('Órdenes guardadas correctamente en este navegador.');
        } catch (error) {
            alert(`No se pudieron guardar las órdenes: ${error.message}`);
        }
    });

    const botonAgregar = document.getElementById('orden-agregar-item');
    if (!botonAgregar) return;

    const entradas = {
        responsable: document.getElementById('orden-responsable'),
        producto: document.getElementById('orden-producto'),
        materiaPrima: document.getElementById('orden-materia-prima'),
        cantidad: document.getElementById('orden-cantidad'),
        costo: document.getElementById('orden-costo-unitario'),
        horas: document.getElementById('orden-horas'),
        estado: document.getElementById('orden-estado')
    };
    const listaItems = document.getElementById('orden-items');
    let ultimaOrden = null;

    function mostrarItems() {
        listaItems.textContent = '';
        if (!productos.length) {
            listaItems.textContent = 'Agrega al menos un producto';
        } else {
            productos.forEach((item, indice) => {
                const fila = document.createElement('div');
                fila.className = 'item-factura';
                fila.textContent = `${item.producto} x${item.cantidad}${item.materiaPrima ? ` — Materia prima: ${item.materiaPrima}` : ''} — ${item.horas} h — ${formatoMoneda.format(item.total)}`;
                const quitar = document.createElement('button');
                quitar.type = 'button';
                quitar.textContent = 'Quitar';
                quitar.addEventListener('click', function () {
                    productos.splice(indice, 1);
                    mostrarItems();
                });
                fila.appendChild(quitar);
                listaItems.appendChild(fila);
            });
        }
        document.getElementById('orden-total-horas').textContent = String(
            productos.reduce((suma, item) => suma + item.horas, 0)
        );
        document.getElementById('orden-total-costo').textContent = formatoMoneda.format(
            productos.reduce((suma, item) => suma + item.total, 0)
        );
    }

    function limpiarFormulario(limpiarPreview) {
        productos.length = 0;
        entradas.responsable.value = '';
        entradas.producto.value = '';
        entradas.materiaPrima.value = '';
        entradas.cantidad.value = '';
        entradas.costo.value = '';
        entradas.horas.value = '';
        entradas.estado.value = 'En proceso';
        mostrarItems();
        if (limpiarPreview) {
            document.getElementById('orden-preview').textContent = 'La orden aparecerá aquí después de crearla.';
        }
    }

    botonAgregar.addEventListener('click', function (event) {
        event.preventDefault();
        const producto = entradas.producto.value.trim();
        const materiaPrima = entradas.materiaPrima.value.trim();
        const cantidad = Number(entradas.cantidad.value);
        const costo = Number(entradas.costo.value);
        const horas = Number(entradas.horas.value) || 0;
        if (!producto || !materiaPrima || !Number.isInteger(cantidad) || cantidad < 1
            || entradas.costo.value === '' || !Number.isFinite(costo) || costo < 0
            || !Number.isFinite(horas) || horas < 0) {
            alert('Indica el producto, la materia prima, una cantidad válida y un costo estimado válido.');
            return;
        }
        productos.push({ producto, materiaPrima, cantidad, costoUnitario: costo, horas, total: cantidad * costo });
        entradas.producto.value = '';
        entradas.materiaPrima.value = '';
        entradas.cantidad.value = '';
        entradas.costo.value = '';
        entradas.horas.value = '';
        mostrarItems();
    });

    document.getElementById('orden-limpiar').addEventListener('click', function (event) {
        event.preventDefault();
        limpiarFormulario(true);
    });

    document.getElementById('orden-generar').addEventListener('click', function (event) {
        event.preventDefault();
        const responsable = entradas.responsable.value.trim();
        if (!responsable || !productos.length) {
            alert('Indica el responsable y agrega al menos un producto a la orden.');
            return;
        }

        const ordenes = leerOrdenes();
        const numeroSiguiente = ordenes.reduce((mayor, orden) => {
            const numero = Number(String(orden.numero).replace('OP-', '')) || 0;
            return Math.max(mayor, numero);
        }, 0) + 1;
        const orden = {
            id: `OP-${Date.now()}`,
            numero: `OP-${String(numeroSiguiente).padStart(4, '0')}`,
            fecha: obtenerFechaActual(),
            responsable,
            estado: entradas.estado.value,
            items: [...productos],
            horasTotal: productos.reduce((suma, item) => suma + item.horas, 0),
            costoTotal: productos.reduce((suma, item) => suma + item.total, 0)
        };
        ultimaOrden = orden;
        guardarOrdenes([orden, ...ordenes]);
        registrarNotificacion(
            'produccion',
            'Orden de producción creada',
            `Se creó la orden ${orden.numero} en estado ${orden.estado.toLowerCase()} con ${productos.length} producto(s).`,
            'fa-gears'
        );
        document.getElementById('orden-preview').textContent =
            `Orden ${orden.numero} creada. Costo estimado: ${formatoMoneda.format(orden.costoTotal)}.`;
        alert(`Orden ${orden.numero} creada correctamente.`);
        limpiarFormulario(false);
    });

    document.getElementById('orden-pdf').addEventListener('click', function (event) {
        event.preventDefault();
        if (!ultimaOrden) ultimaOrden = leerOrdenes()[0] || null;
        if (!ultimaOrden) {
            alert('Primero debes crear una orden de producción.');
            return;
        }
        descargarPDF(ultimaOrden);
    });

    mostrarItems();
});
// --------------------------------------------- NAVEGACION ---------------------------------------------------------------------
function establecerMenuAbierto(botonId, menuId, abierto) {
    const boton = document.getElementById(botonId);
    const menu = document.getElementById(menuId);
    if (!boton || !menu) return;

    const siguienteEstado = typeof abierto === 'boolean'
        ? abierto
        : !menu.classList.contains('open');
    menu.classList.toggle('open', siguienteEstado);
    boton.setAttribute('aria-expanded', String(siguienteEstado));
}

function abri() {
    establecerMenuAbierto('toggleBtn', 'navlateral');
}

function abri2() {
    establecerMenuAbierto('toggleBtn2', 'nav-Config');
}

document.addEventListener('DOMContentLoaded', function () {
    const menus = [
        { boton: document.getElementById('toggleBtn'), menu: document.getElementById('navlateral') },
        { boton: document.getElementById('toggleBtn2'), menu: document.getElementById('nav-Config') }
    ].filter(elementos => elementos.boton && elementos.menu);

    menus.forEach(({ boton, menu }) => {
        boton.addEventListener('click', function () {
            establecerMenuAbierto(boton.id, menu.id);
        });
    });

    document.addEventListener('click', function (evento) {
        menus.forEach(({ boton, menu }) => {
            if (menu.classList.contains('open')
                && !menu.contains(evento.target)
                && !boton.contains(evento.target)) {
                establecerMenuAbierto(boton.id, menu.id, false);
            }
        });
    });

    document.addEventListener('keydown', function (evento) {
        if (evento.key !== 'Escape') return;
        menus.forEach(({ boton, menu }) => {
            if (menu.classList.contains('open')) {
                establecerMenuAbierto(boton.id, menu.id, false);
                boton.focus();
            }
        });
    });

    menus.forEach(({ menu }) => {
        menu.querySelectorAll('a').forEach(enlace => {
            enlace.addEventListener('click', function () {
                const boton = menus.find(elementos => elementos.menu === menu)?.boton;
                if (boton) establecerMenuAbierto(boton.id, menu.id, false);
            });
        });
    });
});


/*
A.G.E. - USUARIO

Por ahora se guarda un solo usuario en localStorage y ademas por ahora solo
se guarda el registro pero el inicio de seccion no.
*/


document.addEventListener("DOMContentLoaded", function () {
    // REGISTRO
    // Guarda los datos ingresados en register.html.

    const registro = document.getElementById("register-form");

    if (registro) {

        registro.addEventListener("submit", function (e) {

            e.preventDefault();

            const nombre = document.getElementById("nombre").value.trim();
            const correo = document.getElementById("email").value.trim();
            const password = document.getElementById("pass").value;
            const confirmar = document.getElementById("confirm_pass").value;

            if (password !== confirmar) {
                alert("Las contraseñas no coinciden.");
                return;
            }

            const fecha = new Date();

            const usuario = {
                id: "USR-0001",
                nombre: nombre,
                correo: correo,
                password: password,
                fechaCreacion: fecha.toLocaleDateString(),
                ultimoInicio: fecha.toLocaleString()
            };

            localStorage.setItem("usuarioAGE", JSON.stringify(usuario));

            localStorage.setItem("sesionAGE", "activa");

            window.location.href = document.body.dataset.dashboardUrl;
        });
    }

// CONFIGURACIÓN DE USUARIO
    // Coloca en configUsuario.html los datos del usuario
    // registrado y permite modificar nombre y correo.

    const campoNombre = document.getElementById("nombre-usuario");
    const campoCorreo = document.getElementById("correo");
    const campoFecha = document.getElementById("fecha-creacion");
    const campoInicio = document.getElementById("ultimo-inicio-sesion");
    const campoId = document.getElementById("id-usuario");

    if (
        campoNombre &&
        campoCorreo &&
        campoFecha &&
        campoInicio &&
        campoId
    ) {

        const usuario = JSON.parse(
            localStorage.getItem("usuarioAGE")
        );

         if (!usuario) {
             window.location.href = document.body.dataset.loginUrl;
             return;
         }

        campoNombre.value = usuario.nombre;
        campoCorreo.value = usuario.correo;
        campoFecha.value = usuario.fechaCreacion;
        campoInicio.value = usuario.ultimoInicio;
        campoId.value = usuario.id;

        const formulario = campoNombre.closest("form");

        formulario.addEventListener("submit", function (e) {

            e.preventDefault();

            usuario.nombre = campoNombre.value.trim();
            usuario.correo = campoCorreo.value.trim();

            localStorage.setItem(
                "usuarioAGE",
                JSON.stringify(usuario)
            );

            alert("Datos actualizados correctamente.");
        });
    }

});

// --------------------------------------------- NOTIFICACIONES -----------------------------------------------------------------
// Aqui se guardan y muestran las notificaciones
const NOTIFICACIONES_KEY = 'notificacionesAGE';
const NOTIFICACIONES_VACIADAS_KEY = 'notificacionesVaciadasInicial';

// Limpia las notificaciones existentes una sola vez; las nuevas seguirán guardándose.
if (localStorage.getItem(NOTIFICACIONES_VACIADAS_KEY) !== 'true') {
    localStorage.removeItem(NOTIFICACIONES_KEY);
    localStorage.setItem(NOTIFICACIONES_VACIADAS_KEY, 'true');
}

// Busca las notificaciones guardadas
function leerNotificaciones() {
    try {
        const notificaciones = JSON.parse(localStorage.getItem(NOTIFICACIONES_KEY)) || [];
        return Array.isArray(notificaciones) ? notificaciones : [];
    } catch (error) {
        return [];
    }
}

// Guarda una notificacion nueva y actualiza la campana
function registrarNotificacion(categoria, titulo, descripcion, icono) {
    const notificaciones = leerNotificaciones();
    notificaciones.unshift({
        id: `NOT-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        categoria,
        titulo,
        descripcion,
        icono,
        fecha: new Date().toISOString(),
        leida: false
    });
    localStorage.setItem(NOTIFICACIONES_KEY, JSON.stringify(notificaciones.slice(0, 100)));
    actualizarIndicadorNotificaciones();
}

function actualizarIndicadorNotificaciones() {
  const sinLeer = leerNotificaciones().filter(
    (notificacion) => !notificacion.leida
  ).length;

  // 1. Actualizar el botón de las tres rayas (toggleBtn)
  const toggleBtn = document.getElementById("toggleBtn");
  if (toggleBtn) {
    let indicadorToggle = toggleBtn.querySelector("[data-indicador-toggle]");
    if (!indicadorToggle) {
      indicadorToggle = document.createElement("span");
      indicadorToggle.dataset.indicadorToggle = "true";
      indicadorToggle.setAttribute("aria-hidden", "true");
      // Modificamos top y right para posicionarlo arriba a la derecha del botón
      indicadorToggle.style.cssText =
        "position:absolute; top:10px; right:12px; width:10px; height:10px; border-radius:50%; background:#ef4444; border:1px solid #fff; display:none; z-index:10;";
      if (getComputedStyle(toggleBtn).position === "static") {
        toggleBtn.style.position = "relative";
      }
      toggleBtn.appendChild(indicadorToggle);
    }
    indicadorToggle.style.display = sinLeer > 0 ? "block" : "none";
  }

  // 2. Actualizar los enlaces o iconos de notificaciones (campana)
  document.querySelectorAll('a[href*="notificaciones"]').forEach((enlace) => {
    let indicador = enlace.querySelector("[data-indicador-notificacion]");
    if (!indicador) {
      indicador = document.createElement("span");
      indicador.dataset.indicadorNotificacion = "true";
      indicador.setAttribute("aria-hidden", "true");
      indicador.style.cssText =
        "position:absolute; top:0; right:0; width:9px; height:9px; border-radius:50%; background:#ef4444; border:1px solid #fff;";
      if (getComputedStyle(enlace).position === "static") {
        enlace.style.position = "relative";
      }
      enlace.appendChild(indicador);
    }
    indicador.style.display = sinLeer > 0 ? "block" : "none";
    enlace.setAttribute(
      "aria-label",
      sinLeer ? `Notificaciones, ${sinLeer} sin leer` : "Notificaciones"
    );
  });
}

// Muestra hace cuanto llego la notificacion
function textoTiempoNotificacion(fecha) {
    const minutos = Math.max(0, Math.floor((Date.now() - new Date(fecha).getTime()) / 60000));
    if (minutos < 1) return 'Ahora';
    if (minutos < 60) return `Hace ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`;
    const horas = Math.floor(minutos / 60);
    if (horas < 24) return `Hace ${horas} ${horas === 1 ? 'hora' : 'horas'}`;
    return new Date(fecha).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' });
}

// Muestra las notificaciones de hoy, ayer y dias anteriores
function mostrarNotificaciones() {
    const grupos = [
        document.querySelector('.tarjeta-grupo-hoy'),
        document.querySelector('.tarjeta-grupo-semana'),
        document.querySelector('.tarjeta-grupo-mes'),
        document.querySelector('.tarjeta-grupo-ano')
    ];
    if (grupos.some(grupo => !grupo)) return;

    const hoy = new Date();
    const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
    const inicioSemana = inicioHoy - 7 * 86400000;
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1).getTime();
    const inicioAno = new Date(hoy.getFullYear(), 0, 1).getTime();
    const metadatos = {
        inventario: { nombre: 'Inventario', avatar: 'icono-naranja', etiqueta: 'categoria-naranja', icono: 'fa-boxes-stacked' },
        empleados: { nombre: 'Empleados', avatar: 'icono-azul', etiqueta: 'categoria-azul', icono: 'fa-user-plus' },
        clientes: { nombre: 'Clientes', avatar: 'icono-azul', etiqueta: 'categoria-azul', icono: 'fa-user-plus' },
        facturacion: { nombre: 'Facturación', avatar: 'icono-verde', etiqueta: 'categoria-verde', icono: 'fa-file-lines' },
        produccion: { nombre: 'Producción', avatar: 'icono-naranja', etiqueta: 'categoria-naranja', icono: 'fa-gears' },
        estadisticas: { nombre: 'Estadísticas', avatar: 'icono-azul', etiqueta: 'categoria-azul', icono: 'fa-chart-line' }
    };

    // Quita las tarjetas viejas antes de mostrar las actuales
    grupos.forEach(grupo => grupo.querySelectorAll('.item-notificacion').forEach(item => item.remove()));
    const notificaciones = leerNotificaciones();

    // Crea una tarjeta para cada notificacion y la pone en el grupo que corresponde
    notificaciones.forEach(notificacion => {
        const fecha = new Date(notificacion.fecha);
        const marca = fecha.getTime();
        const grupo = marca >= inicioHoy
            ? grupos[0]
            : marca >= inicioSemana
                ? grupos[1]
                : marca >= inicioMes
                    ? grupos[2]
                    : marca >= inicioAno
                        ? grupos[3]
                        : null;
        if (!grupo) return;
        const datos = metadatos[notificacion.categoria] || metadatos.estadisticas;
        const tarjeta = document.createElement('div');
        tarjeta.className = `item-notificacion ${notificacion.leida ? 'leido' : 'no-leido'}`;
        tarjeta.dataset.categoria = notificacion.categoria;

        const indicadorIzquierdo = document.createElement('div');
        indicadorIzquierdo.className = `indicador-izquierdo${notificacion.leida ? ' transparente' : ''}`;
        const avatar = document.createElement('div');
        avatar.className = `icono-avatar ${datos.avatar}`;
        const icono = document.createElement('i');
        icono.className = `fa-solid ${notificacion.icono || datos.icono}`;
        avatar.appendChild(icono);

        const contenido = document.createElement('div');
        contenido.className = 'contenido-notificacion';
        const titulo = document.createElement('h4');
        titulo.textContent = notificacion.titulo;
        const descripcion = document.createElement('p');
        descripcion.textContent = notificacion.descripcion;
        contenido.append(titulo, descripcion);

        const etiqueta = document.createElement('span');
        etiqueta.className = `etiqueta-categoria ${datos.etiqueta}`;
        etiqueta.textContent = datos.nombre;
        const tiempo = document.createElement('span');
        tiempo.className = 'tiempo-notificacion';
        tiempo.textContent = textoTiempoNotificacion(notificacion.fecha);
        const indicadorDerecho = document.createElement('div');
        indicadorDerecho.className = `indicador-derecho${notificacion.leida ? ' leido' : ''}`;

        tarjeta.append(indicadorIzquierdo, avatar, contenido, etiqueta, tiempo, indicadorDerecho);
        grupo.appendChild(tarjeta);
    });

    // Actualiza los números y aplica los filtros
    grupos.forEach(grupo => {
        grupo.querySelector('.contador-grupo').textContent = grupo.querySelectorAll('.item-notificacion').length;
    });
    aplicarFiltrosNotificaciones();
}

// Filtra las notificaciones por categoria y por texto
function aplicarFiltrosNotificaciones() {
    const categoria = document.querySelector('.desplegable-filtro select')?.value || '';
    const busqueda = document.querySelector('.buscador-nf input')?.value.toLowerCase().trim() || '';
    document.querySelectorAll('.contenedor-grupos .item-notificacion').forEach(item => {
        const coincideCategoria = !categoria || item.dataset.categoria === categoria;
        const coincideTexto = item.textContent.toLowerCase().includes(busqueda);
        item.style.display = coincideCategoria && coincideTexto ? 'grid' : 'none';
    });
}

// Marca todas las notificaciones como leidas
function marcarTodoLeido() {
    const notificaciones = leerNotificaciones().map(notificacion => ({ ...notificacion, leida: true }));
    localStorage.setItem(NOTIFICACIONES_KEY, JSON.stringify(notificaciones));
    mostrarNotificaciones();
    actualizarIndicadorNotificaciones();
}

// Prepara la campana, los filtros y la lista al abrir la página
document.addEventListener('DOMContentLoaded', function () {
    actualizarIndicadorNotificaciones();
    mostrarNotificaciones();

    document.querySelector('.desplegable-filtro select')?.addEventListener('change', aplicarFiltrosNotificaciones);
    document.querySelector('.buscador-nf input')?.addEventListener('input', aplicarFiltrosNotificaciones);
    document.getElementById('marcar-todo-leido')?.addEventListener('click', marcarTodoLeido);
    window.addEventListener('storage', function (event) {
        if (event.key === NOTIFICACIONES_KEY) {
            actualizarIndicadorNotificaciones();
            mostrarNotificaciones();
        }
    });
});


// Buscar clientes.
document.addEventListener("DOMContentLoaded", function () {
    const buscadorClientes = document.getElementById("buscador-clientes1");
    const cuerpoTabla = document.getElementById("clientes-body");
    if (!cuerpoTabla) return;

    let clientes = [];
    const apiUrl = document.body.dataset.clientesApiUrl;

    async function cargarClientes() {
        try {
            const respuesta = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar los clientes.');
            clientes = Array.isArray(datos.clientes) ? datos.clientes : [];
        } catch (error) {
            alert(error.message);
        }
        mostrarClientes();
    }

    function mostrarClientes() {
        const texto = buscadorClientes?.value.toLowerCase().trim() || "";
        cuerpoTabla.textContent = "";
        clientes.filter(cliente => `${cliente.nombre} ${cliente.telefono} ${cliente.ubicacion}`.toLowerCase().includes(texto))
            .forEach(cliente => {
                const fila = document.createElement("tr");
                [cliente.nombre, cliente.telefono, cliente.correo, cliente.ubicacion].forEach(valor => {
                    const celda = document.createElement("td");
                    celda.textContent = valor || "";
                    fila.appendChild(celda);
                });

                const celdaAcciones = document.createElement("td");
                celdaAcciones.className = "directorio-acciones";
                const botonVer = document.createElement("button");
                botonVer.type = "button";
                botonVer.className = "directorio-ver";
                botonVer.setAttribute("aria-label", `Ver cliente ${cliente.nombre}`);
                botonVer.addEventListener("click", () => {
                    window.location.href = `${document.body.dataset.verClienteUrl}?id=${encodeURIComponent(cliente.id || "")}`;
                });
                botonVer.innerHTML = '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
                celdaAcciones.appendChild(botonVer);
                fila.appendChild(celdaAcciones);
                cuerpoTabla.appendChild(fila);
            });
    }

    buscadorClientes?.addEventListener("input", mostrarClientes);
    cargarClientes();
});


// Anadir empleado 

document.addEventListener("DOMContentLoaded", function () {

    const formularioEmpleado = document.getElementById("form-empleado");

    if (!formularioEmpleado) return;

    formularioEmpleado.addEventListener("submit", async function (event) {
        event.preventDefault();

        // Obtener los datos del formulario
        const nombre = document.getElementById("nombre").value.trim();
        const telefono = document.getElementById("telefono").value.trim();
        const correo = document.getElementById("correo").value.trim();
        const identificacion = document.getElementById("Identificacion").value.trim();
        const area = document.getElementById("area").value;
        const horario = document.getElementById("Horario").value;
        const descripcion = document.getElementById("Descripcion-cliente").value.trim();

        // Validar campos principales
        if (nombre === "" || telefono === "" || correo === "") {
            alert("Completa los campos obligatorios");
            return;
        }

        const nuevoEmpleado = {
            nombre: nombre,
            telefono: telefono,
            correo: correo,
            identificacion: identificacion,
            area: area,
            horario: horario,
            descripcion: descripcion,
            estado: "Activo"
        };
        const apiUrl = document.body.dataset.empleadosApiUrl;
        const token = formularioEmpleado.querySelector('[name="csrfmiddlewaretoken"]')?.value;
        try {
            const respuesta = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRFToken': token || ''
                },
                body: JSON.stringify(nuevoEmpleado)
            });
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(datos.error || 'No se pudo agregar el empleado.');
        } catch (error) {
            alert(error.message);
            return;
        }

        alert("Empleado agregado correctamente");

        // Ir a la página de empleados
        window.location.href = document.body.dataset.empleadosUrl;
    });

});

// Mostrar los empleados guardados en la tabla.
document.addEventListener("DOMContentLoaded", function () {
    const buscadorEmpleados = document.getElementById("buscador-clientes1");
    const cuerpoTabla = document.getElementById("empleados-body");
    if (!cuerpoTabla) return;

    let empleados = [];
    const apiUrl = document.body.dataset.empleadosApiUrl;

    async function cargarEmpleados() {
        try {
            const respuesta = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar los empleados.');
            empleados = Array.isArray(datos.empleados) ? datos.empleados : [];
        } catch (error) {
            alert(error.message);
        }
        mostrarEmpleados();
    }

    function mostrarEmpleados() {
        const texto = buscadorEmpleados?.value.toLowerCase().trim() || "";
        cuerpoTabla.textContent = "";
        empleados
            .filter(empleado => empleado && `${empleado.nombre} ${empleado.id} ${empleado.area} ${empleado.estado}`.toLowerCase().includes(texto))
            .forEach(empleado => {
                const fila = document.createElement("tr");
                [empleado.nombre, empleado.id, empleado.telefono, empleado.correo, empleado.area, empleado.estado].forEach(valor => {
                    const celda = document.createElement("td");
                    celda.textContent = valor || "";
                    fila.appendChild(celda);
                });
                const celdaAcciones = document.createElement("td");
                celdaAcciones.className = "directorio-acciones";
                const botonVer = document.createElement("button");
                botonVer.type = "button";
                botonVer.className = "directorio-ver";
                botonVer.setAttribute("aria-label", `Ver empleado ${empleado.nombre}`);
                botonVer.addEventListener("click", () => {
                    window.location.href = `${document.body.dataset.verEmpleadoUrl}?id=${encodeURIComponent(empleado.id || "")}`;
                });
                botonVer.innerHTML = '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
                celdaAcciones.appendChild(botonVer);
                fila.appendChild(celdaAcciones);
                cuerpoTabla.appendChild(fila);
            });
    }

    buscadorEmpleados?.addEventListener("input", mostrarEmpleados);
    cargarEmpleados();
});

// Anadir Clientes
document.addEventListener("DOMContentLoaded", function () {

    const formularioCliente = document.getElementById("form-cliente");

    if (!formularioCliente) return;

    formularioCliente.addEventListener("submit", async function (event) {
        event.preventDefault();

        // Obtener los datos del formulario
        const nombre = document.getElementById("nombre").value.trim();
        const telefono = document.getElementById("telefono").value.trim();
        const correo = document.getElementById("correo").value.trim();
        const ubi = document.getElementById("ubi").value.trim();
        const fecharegistro = document.getElementById("fecharegistro").value.trim();


        // Validar campos principales
        if (nombre === "" || telefono === "" || correo === "" || fecharegistro === "") {
            alert("Completa los campos obligatorios");
            return;
        }

        const nuevoCliente = {
            nombre: nombre,
            telefono: telefono,
            correo: correo,
            ubicacion: ubi,
            fechaRegistro: fecharegistro,
            descripcion: document.getElementById("Descripcion-cliente").value.trim(),
        };
        const apiUrl = document.body.dataset.clientesApiUrl;
        const token = formularioCliente.querySelector('[name="csrfmiddlewaretoken"]')?.value;
        try {
            const respuesta = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRFToken': token || ''
                },
                body: JSON.stringify(nuevoCliente)
            });
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(datos.error || 'No se pudo agregar el cliente.');
        } catch (error) {
            alert(error.message);
            return;
        }
        registrarNotificacion("clientes", "Cliente agregado", `${nombre} fue agregado al sistema.`);

        alert("Cliente agregado correctamente");

        // Ir a la página de clientes
        window.location.href = document.body.dataset.clientesUrl;
    });

});

// Muestra la ficha seleccionada y permite eliminar ese cliente de los registros.
document.addEventListener("DOMContentLoaded", function () {
    const botonEliminar = document.getElementById("eliminarclientebtn");
    if (!botonEliminar) return;

    const esEmpleado = document.body.dataset.registroTipo === "empleado";
    const categoriaRegistro = esEmpleado ? "empleados" : "clientes";
    const tipoRegistro = esEmpleado ? "empleado" : "cliente";
    const registroId = new URLSearchParams(window.location.search).get("id");
    const apiUrl = esEmpleado
        ? document.body.dataset.empleadosApiUrl
        : document.body.dataset.clientesApiUrl;
    let registro = null;

    async function cargarRegistro() {
        try {
            const respuesta = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(datos.error || 'No se pudo cargar el registro.');
            const registros = esEmpleado ? datos.empleados : datos.clientes;
            registro = registros.find(item => String(item.id) === String(registroId));
            if (!registro) throw new Error(`No se encontró el ${tipoRegistro} seleccionado.`);
        } catch (error) {
            botonEliminar.disabled = true;
            alert(error.message);
            window.location.href = document.body.dataset.listaUrl;
            return;
        }

        document.getElementById("nombre").value = registro.nombre || "";
        document.getElementById("telefono").value = registro.telefono || "";
        document.getElementById("correo").value = registro.correo || "";
        if (esEmpleado) {
            document.getElementById("Identificacion").value = registro.identificacion || "";
            document.getElementById("area").value = registro.area || "";
            document.getElementById("Horario").value = registro.horario || "";
        } else {
            document.getElementById("ubi").value = registro.ubicacion || "";
            document.getElementById("fecharegistro").value = registro.fechaRegistro || "";
        }
        document.getElementById("Descripcion-cliente").value = registro.descripcion || "";
    }

    const formularioDetalle = esEmpleado
        ? document.getElementById("form-empleado-detalle")
        : document.getElementById("form-cliente-detalle");
    formularioDetalle?.addEventListener("submit", async function (event) {
        event.preventDefault();
        if (!registro) return;
        const actualizado = {
            id: registro.id,
            nombre: document.getElementById("nombre").value.trim(),
            telefono: document.getElementById("telefono").value.trim(),
            correo: document.getElementById("correo").value.trim(),
            descripcion: document.getElementById("Descripcion-cliente").value.trim(),
        };
        if (!actualizado.nombre || !actualizado.telefono || !actualizado.correo) {
            alert("Completa los campos obligatorios.");
            return;
        }
        if (esEmpleado) {
            actualizado.identificacion = document.getElementById("Identificacion").value.trim();
            actualizado.area = document.getElementById("area").value;
            actualizado.horario = document.getElementById("Horario").value;
            actualizado.estado = registro.estado || "Activo";
        } else {
            actualizado.ubicacion = document.getElementById("ubi").value.trim();
            actualizado.fechaRegistro = document.getElementById("fecharegistro").value;
        }
        const token = formularioDetalle.querySelector('[name="csrfmiddlewaretoken"]')?.value;
        try {
            const respuesta = await fetch(apiUrl, {
                method: 'PATCH',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRFToken': token || ''
                },
                body: JSON.stringify(actualizado)
            });
            const contenido = await respuesta.text();
            let datos = {};
            try {
                datos = contenido ? JSON.parse(contenido) : {};
            } catch (error) {
                throw new Error(`El servidor no respondió en formato JSON (HTTP ${respuesta.status}).`);
            }
            if (!respuesta.ok) throw new Error(datos.error || 'No se pudo actualizar el registro.');
        } catch (error) {
            alert(error.message);
            return;
        }
        registrarNotificacion(categoriaRegistro, `${tipoRegistro[0].toUpperCase()}${tipoRegistro.slice(1)} actualizado`, `${actualizado.nombre} fue actualizado.`, "fa-pen-to-square");
        alert(`${tipoRegistro[0].toUpperCase()}${tipoRegistro.slice(1)} actualizado correctamente`);
        window.location.href = document.body.dataset.listaUrl;
    });

    botonEliminar.type = "button";
    botonEliminar.addEventListener("click", async function () {
        if (!registro) return;
        if (!confirm(`¿Eliminar al ${tipoRegistro} ${registro.nombre}? Esta acción no se puede deshacer.`)) return;
        const token = formularioDetalle.querySelector('[name="csrfmiddlewaretoken"]')?.value;
        try {
            const respuesta = await fetch(apiUrl, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRFToken': token || ''
                },
                body: JSON.stringify({ id: registro.id })
            });
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(datos.error || 'No se pudo eliminar el registro.');
        } catch (error) {
            alert(error.message);
            return;
        }
        registrarNotificacion(categoriaRegistro, `${tipoRegistro[0].toUpperCase()}${tipoRegistro.slice(1)} eliminado`, `${registro.nombre} fue eliminado del sistema.`, "fa-trash-can");
        window.location.href = document.body.dataset.listaUrl;
    });

    cargarRegistro();
});

function crearCostosProduccionPorProducto(ordenes) {
    const costos = new Map();
    ordenes.filter(orden => orden && orden.estado !== "Anulada").forEach(orden => {
        const items = (Array.isArray(orden.items) ? orden.items : []).map(item => {
            const nombre = String(item.producto || "").trim().normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "").toLowerCase();
            const cantidad = Number(item.cantidad);
            const costoUnitario = Number(item.costoUnitario);
            const costoTotal = Number(item.total);
            const tieneCosto = (Number.isFinite(costoTotal) && costoTotal >= 0)
                || (Number.isFinite(costoUnitario) && costoUnitario >= 0);
            return {
                nombre,
                cantidad,
                total: Number.isFinite(costoTotal) && costoTotal >= 0
                    ? costoTotal
                    : cantidad * costoUnitario,
                tieneCosto
            };
        }).filter(item => item.nombre && Number.isFinite(item.cantidad) && item.cantidad > 0);
        const itemsSinCosto = items.filter(item => !item.tieneCosto);
        const cantidadSinCosto = itemsSinCosto.reduce((suma, item) => suma + item.cantidad, 0);
        const costoOrden = Number(orden.costoTotal);
        const costoItemsConocido = items
            .filter(item => item.tieneCosto)
            .reduce((suma, item) => suma + item.total, 0);
        const costoRestante = Number.isFinite(costoOrden) && costoOrden > costoItemsConocido
            ? costoOrden - costoItemsConocido
            : 0;

        items.forEach(item => {
            const total = item.tieneCosto
                ? item.total
                : cantidadSinCosto > 0 ? costoRestante * item.cantidad / cantidadSinCosto : 0;
            if (!Number.isFinite(total) || total < 0) return;
            const acumulado = costos.get(item.nombre) || { cantidad: 0, total: 0 };
            acumulado.cantidad += item.cantidad;
            acumulado.total += total;
            costos.set(item.nombre, acumulado);
        });
    });
    return costos;
}

function costoProduccionDeFactura(factura, costos) {
    return (Array.isArray(factura.items) ? factura.items : []).reduce((suma, item) => {
        const nombre = String(item.producto || "").trim().normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const cantidadVendida = Number(item.cantidad);
        const costoProducto = costos.get(nombre);
        if (!costoProducto || !Number.isFinite(cantidadVendida) || cantidadVendida <= 0) return suma;
        return suma + cantidadVendida * (costoProducto.total / costoProducto.cantidad);
    }, 0);
}

// El panel de estadísticas se calcula a partir de los mismos registros guardados.
document.addEventListener("DOMContentLoaded", function () {
    let facturasPersistidas = window.facturasPersistidas || [];
    const ventas = document.getElementById("estadisticas-ventas-totales");
    const ganancias = document.getElementById("estadisticas-ganancias-totales");
    const pedidos = document.getElementById("estadisticas-pedidos");
    const clientesNuevos = document.getElementById("estadisticas-clientes-nuevos");
    const clientesTotales = document.getElementById("estadisticas-clientes-totales");
    const clientesActivos = document.getElementById("estadisticas-clientes-activos");
    const clientesPanelNuevos = document.getElementById("estadisticas-panel-clientes-nuevos");
    const clientesInactivos = document.getElementById("estadisticas-clientes-inactivos");
    const rangosTarjetas = [
        document.getElementById("estadisticas-ventas-rango"),
        document.getElementById("estadisticas-ganancias-rango"),
        document.getElementById("estadisticas-pedidos-rango"),
        document.getElementById("estadisticas-clientes-rango")
    ];
    if (!ventas && !ganancias && !pedidos && !clientesNuevos && !clientesTotales) return;

    function leerLista(clave) {
        try {
            const datos = JSON.parse(localStorage.getItem(clave)) || [];
            return Array.isArray(datos) ? datos : [];
        } catch (error) {
            return [];
        }
    }

    function fechaDesdePeriodo(periodo) {
        const hoy = new Date();
        const fechaLocal = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
        if (periodo === "dia") return fechaLocal;
        if (periodo === "semana") {
            const diaSemana = (hoy.getDay() + 6) % 7;
            hoy.setDate(hoy.getDate() - diaSemana);
        } else if (periodo === "mes") {
            hoy.setDate(1);
        } else {
            hoy.setMonth(0, 1);
        }
        return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
    }

    function obtenerRangosMensuales() {
        const hoy = new Date();
        const inicioActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        const inicioAnterior = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
        const ultimoDiaMesAnterior = new Date(hoy.getFullYear(), hoy.getMonth(), 0).getDate();
        const finAnterior = new Date(inicioAnterior.getFullYear(), inicioAnterior.getMonth(), Math.min(hoy.getDate(), ultimoDiaMesAnterior));
        const aFechaISO = fecha => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
        const formatoFecha = fecha => fecha.toLocaleDateString("es-DO", { day: "numeric", month: "short" });
        const fechaFinalActual = formatoFecha(hoy);
        const fechaFinalAnterior = formatoFecha(finAnterior);
        return {
            actualDesde: aFechaISO(inicioActual),
            actualHasta: aFechaISO(hoy),
            anteriorDesde: aFechaISO(inicioAnterior),
            anteriorHasta: aFechaISO(finAnterior),
            texto: `${fechaFinalAnterior} vs ${fechaFinalActual}`
        };
    }

    function porcentajeCambio(actual, anterior) {
        if (anterior === 0) {
            return { valor: actual === 0 ? "0%" : "Nuevo", estado: actual === 0 ? "igual" : "subio" };
        }

        const porcentaje = Math.round((actual - anterior) / anterior * 1000) / 10;
        return {
            valor: porcentaje > 0 ? `+${porcentaje}%` : `${porcentaje}%`,
            estado: porcentaje > 0 ? "subio" : porcentaje < 0 ? "bajo" : "igual"
        };
    }

    function porcentajeCambioGanancias(actual, anterior) {
        if (anterior === 0) {
            return {
                valor: actual === 0 ? "0%" : "Nuevo",
                estado: actual > 0 ? "subio" : actual < 0 ? "bajo" : "igual"
            };
        }

        const porcentaje = Math.round((actual - anterior) / Math.abs(anterior) * 1000) / 10;
        return {
            valor: porcentaje > 0 ? `+${porcentaje}%` : `${porcentaje}%`,
            estado: porcentaje > 0 ? "subio" : porcentaje < 0 ? "bajo" : "igual"
        };
    }

    function mostrarCambio(id, cambio) {
        const elemento = document.getElementById(id);
        if (!elemento) return;
        const icono = elemento.querySelector("i");
        const valor = elemento.querySelector("span");
        const iconos = { subio: "fa-arrow-up", bajo: "fa-arrow-down", igual: "fa-minus" };
        elemento.className = `cf estadistica-variacion estadistica-variacion--${cambio.estado}`;
        if (icono) icono.className = `fa-solid ${iconos[cambio.estado]}`;
        if (valor) valor.textContent = cambio.valor;
    }

    function actualizarEstadisticas(evento) {
        if (evento?.detail?.facturas) facturasPersistidas = evento.detail.facturas;
        const facturas = facturasPersistidas;
        const clientes = leerLista("clientes");
        const periodo = document.querySelector(".panel-clientes .header-clientes .tiempo")?.value || "mes";
        const fechaInicio = fechaDesdePeriodo(periodo);
        const nuevos = clientes.filter(cliente => cliente.fechaRegistro && cliente.fechaRegistro >= fechaInicio).length;
        const activos = clientes.filter(cliente => cliente.estado !== "Inactivo").length;
        const inactivos = clientes.length - activos;
        const formatoMoneda = new Intl.NumberFormat("es-DO", { style: "currency", currency: "DOP" });
        const periodoMetodos = document.querySelector(".tarjeta-metodos-pago .header-metodos .tiempo")?.value || "mes";
        const fechaInicioMetodos = fechaDesdePeriodo(periodoMetodos);
        const facturasPorMetodo = facturas.filter(factura => factura.fecha >= fechaInicioMetodos && factura.metodoPago);
        const totalPorMetodo = facturasPorMetodo.reduce((suma, factura) => suma + (Number(factura.total) || 0), 0);
        const rangos = obtenerRangosMensuales();
        const facturasActuales = facturas.filter(factura => factura.fecha >= rangos.actualDesde && factura.fecha <= rangos.actualHasta);
        const facturasAnteriores = facturas.filter(factura => factura.fecha >= rangos.anteriorDesde && factura.fecha <= rangos.anteriorHasta);
        const costosProduccion = crearCostosProduccionPorProducto(leerLista("ordenesProduccionAGE"));
        const clientesActuales = clientes.filter(cliente => cliente.fechaRegistro >= rangos.actualDesde && cliente.fechaRegistro <= rangos.actualHasta);
        const clientesAnteriores = clientes.filter(cliente => cliente.fechaRegistro >= rangos.anteriorDesde && cliente.fechaRegistro <= rangos.anteriorHasta);
        const ventasActuales = facturasActuales.reduce((suma, factura) => suma + (Number(factura.total) || 0), 0);
        const ventasAnteriores = facturasAnteriores.reduce((suma, factura) => suma + (Number(factura.total) || 0), 0);
        const costoProduccionTotal = facturas.reduce((suma, factura) =>
            suma + costoProduccionDeFactura(factura, costosProduccion), 0);
        const costoProduccionActual = facturasActuales.reduce((suma, factura) =>
            suma + costoProduccionDeFactura(factura, costosProduccion), 0);
        const costoProduccionAnterior = facturasAnteriores.reduce((suma, factura) =>
            suma + costoProduccionDeFactura(factura, costosProduccion), 0);
        const gananciasActuales = ventasActuales - costoProduccionActual;
        const gananciasAnteriores = ventasAnteriores - costoProduccionAnterior;

        if (ventas) ventas.textContent = formatoMoneda.format(facturas.reduce((suma, factura) => suma + (Number(factura.total) || 0), 0));
        if (ganancias) {
            const ventasTotales = facturas.reduce((suma, factura) => suma + (Number(factura.total) || 0), 0);
            ganancias.textContent = formatoMoneda.format(ventasTotales - costoProduccionTotal);
        }
        if (pedidos) pedidos.textContent = String(facturas.length);
        if (clientesNuevos) clientesNuevos.textContent = String(nuevos);
        if (clientesTotales) clientesTotales.textContent = String(clientes.length);
        if (clientesActivos) clientesActivos.textContent = String(activos);
        if (clientesPanelNuevos) clientesPanelNuevos.textContent = String(nuevos);
        if (clientesInactivos) clientesInactivos.textContent = String(inactivos);
        mostrarCambio("estadisticas-ventas-periodo", porcentajeCambio(ventasActuales, ventasAnteriores));
        mostrarCambio("estadisticas-ganancias-periodo", porcentajeCambioGanancias(gananciasActuales, gananciasAnteriores));
        mostrarCambio("estadisticas-pedidos-periodo", porcentajeCambio(facturasActuales.length, facturasAnteriores.length));
        mostrarCambio("estadisticas-clientes-periodo", porcentajeCambio(clientesActuales.length, clientesAnteriores.length));
        rangosTarjetas.forEach(elemento => {
            if (elemento) elemento.textContent = rangos.texto;
        });

        document.querySelectorAll(".lista-metodos .metodo-fila").forEach(fila => {
            const totalMetodo = facturasPorMetodo
                .filter(factura => factura.metodoPago === fila.dataset.metodo)
                .reduce((suma, factura) => suma + (Number(factura.total) || 0), 0);
            const porcentaje = totalPorMetodo ? Math.round(totalMetodo / totalPorMetodo * 100) : 0;
            const etiqueta = fila.querySelector(".metodo-porcentaje");
            const barra = fila.querySelector(".barra-progreso");
            if (etiqueta) etiqueta.textContent = `${porcentaje}%`;
            if (barra) barra.style.width = `${porcentaje}%`;
        });
    }

    document.querySelector(".panel-clientes .header-clientes .tiempo")?.addEventListener("change", actualizarEstadisticas);
    document.querySelector(".tarjeta-metodos-pago .header-metodos .tiempo")?.addEventListener("change", actualizarEstadisticas);
    window.addEventListener("storage", actualizarEstadisticas);
    window.addEventListener("facturasDbActualizadas", actualizarEstadisticas);
    actualizarEstadisticas();
});

// --------------------------------------------- INVENTARIO ---------------------------------------------------------------------
const INVENTARIO_MOVIMIENTOS_KEY = 'movimientosInventarioAGE';

function registrarMovimientoInventario(tipo, cantidad) {
    if (!Number.isFinite(cantidad) || cantidad <= 0) return;
    const movimientos = JSON.parse(localStorage.getItem(INVENTARIO_MOVIMIENTOS_KEY) || '[]');
    if (!Array.isArray(movimientos)) {
        throw new Error('El historial de movimientos de inventario no tiene un formato válido.');
    }
    const fecha = new Date();
    movimientos.push({
        tipo,
        cantidad,
        fecha: `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
    });
    localStorage.setItem(INVENTARIO_MOVIMIENTOS_KEY, JSON.stringify(movimientos));
    window.dispatchEvent(new Event('movimientosInventarioActualizados'));
}


document.addEventListener('DOMContentLoaded', function () {
    const PRODUCTOS_KEY = 'productosAGE';
    const CATEGORIAS_KEY = 'categoriasAGE';
    const PROVEEDORES_KEY = 'proveedoresAGE';
    const formulario = document.getElementById('formAgregarProducto');
    const cuerpoInventario = document.getElementById('inventario-body');
    const busqueda = document.getElementById('buscar-inventario');
    const dialogoProducto = document.getElementById('dialogo-producto');
    const dialogoEliminar = document.getElementById('dialogo-eliminar');
    let productoPendienteEliminar = null;
    let productoActual = null;

    // Muestra los detalles del producto en un diálogo en lugar de usar dialog
    function mostrarDetalleProducto(producto) {
        if (!dialogoProducto) return;
        productoActual = producto;

        const cantidad = Number(producto.cantidad) || 0;
        const estado = cantidad <= 0 ? 'Agotado' : cantidad <= 10 ? 'Bajo stock' : 'Disponible';
        const formatoMoneda = new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP'
        });

        document.getElementById('detalle-producto-nombre').textContent = producto.nombre || 'Sin nombre';
        document.getElementById('detalle-producto-codigo').textContent = producto.codigo || 'Sin código';
        document.getElementById('detalle-producto-categoria').textContent = producto.categoria || 'Sin categoría';
        document.getElementById('detalle-producto-proveedor').textContent = producto.proveedor || 'Sin proveedor';
        document.getElementById('detalle-producto-precio').textContent = formatoMoneda.format(Number(producto.precio) || 0);
        document.getElementById('detalle-producto-cantidad').textContent = String(cantidad);
        document.getElementById('detalle-producto-descripcion').textContent = producto.descripcion || 'Sin descripción';

        const etiquetaEstado = document.getElementById('detalle-producto-estado');
        etiquetaEstado.className = `dialogo-producto__estado dialogo-producto__estado--${cantidad <= 0 ? 'agotado' : cantidad <= 10 ? 'bajo' : 'disponible'}`;
        etiquetaEstado.textContent = estado;
        dialogoProducto.showModal();
    }

    // Funciones para leer, guardar y asignar códigos a los productos.
    function leerProductos() {
        try {
            const productos = JSON.parse(localStorage.getItem(PRODUCTOS_KEY)) || [];
            return Array.isArray(productos) ? productos : [];
        } catch (error) {
            return [];
        }
    }

    function guardarProductos(productos) {
        localStorage.setItem(PRODUCTOS_KEY, JSON.stringify(productos));
        window.dispatchEvent(new Event("productosActualizados"));
    }

    function leerLista(key) {
        try {
            const elementos = JSON.parse(localStorage.getItem(key)) || [];
            return Array.isArray(elementos)
                ? [...new Set(elementos.filter(elemento => typeof elemento === 'string' && elemento.trim()).map(elemento => elemento.trim()))]
                : [];
        } catch (error) {
            return [];
        }
    }

    function guardarLista(key, elementos) {
        localStorage.setItem(key, JSON.stringify([...new Set(elementos.filter(Boolean))]));
    }

    function actualizarOpciones(form, productos) {
        const categoriasUrl = document.body.dataset.categoriasApiUrl;
        if (categoriasUrl) {
            fetch(categoriasUrl, { headers: { Accept: 'application/json' } })
                .then(respuesta => respuesta.json())
                .then(datos => {
                    if (!Array.isArray(datos.categorias)) return;
                    const select = document.getElementById('categoria-existente');
                    select.textContent = '';
                    select.add(new Option('Elegir categoría existente', ''));
                    datos.categorias.forEach(categoria => {
                        const opcion = document.createElement('option');
                        opcion.value = categoria.nombre;
                        opcion.textContent = categoria.nombre;
                        select.appendChild(opcion);
                    });
                })
                .catch(() => {});
        }

        const proveedoresUrl = document.body.dataset.proveedoresApiUrl;
        if (proveedoresUrl) {
            fetch(proveedoresUrl, { headers: { Accept: 'application/json' } })
                .then(respuesta => respuesta.json())
                .then(datos => {
                    if (!Array.isArray(datos.proveedores)) return;
                    const select = document.getElementById('proveedor-existente');
                    select.textContent = '';
                    select.add(new Option('Elegir proveedor existente', ''));
                    datos.proveedores.forEach(proveedor => {
                        const opcion = document.createElement('option');
                        opcion.value = proveedor.nombre;
                        opcion.textContent = proveedor.nombre;
                        select.appendChild(opcion);
                    });
                })
                .catch(() => {});
        }
    }

    function siguienteCodigo(productos) {
        const mayor = productos.reduce((maximo, producto) => {
            const numero = Number(String(producto.codigo || '').replace(/\D/g, '')) || 0;
            return Math.max(maximo, numero);
        }, 0);
        return `PRD-${String(mayor + 1).padStart(4, '0')}`;
    }

    // TABLA Y BUSQUEDA: filtra productos, actualiza indicadores y dibuja las filas.
    async function mostrarInventario() {
        if (!cuerpoInventario) return;

        let productos = [];
        const apiUrl = document.body.dataset.productosApiUrl;
        if (apiUrl) {
            try {
                const respuesta = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
                const datos = await respuesta.json();
                if (respuesta.ok && Array.isArray(datos.productos)) {
                    productos = datos.productos.map(producto => ({
                        ...producto,
                        id: String(producto.id),
                        codigo: `PRD-${String(producto.id).padStart(4, '0')}`,
                    }));
                    guardarProductos(productos);
                }
            } catch (error) {
                productos = leerProductos();
            }
        } else {
            productos = leerProductos();
        }
        const termino = busqueda.value.trim().toLowerCase();
        const filtrados = productos.filter(producto =>
            `${producto.codigo} ${producto.nombre} ${producto.categoria} ${producto.proveedor || ''} ${producto.descripcion || ''}`
                .toLowerCase().includes(termino)
        );
        const formatoMoneda = new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP'
        });
        const agotados = productos.filter(producto => Number(producto.cantidad) <= 0).length;
        const bajoStock = productos.filter(producto => Number(producto.cantidad) > 0 && Number(producto.cantidad) <= 10).length;
        const porcentaje = cantidad => productos.length ? `${((cantidad / productos.length) * 100).toFixed(2)}% del inventario` : '0% del inventario';

        document.getElementById('total-productos').textContent = productos.length;
        document.getElementById('productos-agotados').textContent = agotados;
        document.getElementById('productos-bajo-stock').textContent = bajoStock;
        document.getElementById('porcentaje-disponible').textContent = porcentaje(productos.length - agotados - bajoStock);
        document.getElementById('porcentaje-agotado').textContent = porcentaje(agotados);
        document.getElementById('porcentaje-bajo-stock').textContent = porcentaje(bajoStock);
        document.getElementById('productos-total').textContent =
            `${productos.length} ${productos.length === 1 ? 'producto' : 'productos'}`;
        cuerpoInventario.textContent = '';

        if (!filtrados.length) {
            const filaVacia = document.createElement('tr');
            const mensajeVacio = document.createElement('td');
            mensajeVacio.className = 'inventario-vacio';
            mensajeVacio.colSpan = 8;
            mensajeVacio.textContent = termino ? 'No se encontraron productos.' : 'No hay productos en el inventario.';
            filaVacia.appendChild(mensajeVacio);
            cuerpoInventario.appendChild(filaVacia);
            return;
        }

        filtrados.forEach(producto => {
            const cantidad = Number(producto.cantidad) || 0;
            const estado = cantidad <= 0 ? 'Agotado' : cantidad <= 10 ? 'Bajo stock' : 'Disponible';
            const fila = document.createElement('tr');
            const valores = [
                producto.codigo,
                producto.nombre,
                producto.categoria,
                String(cantidad),
                formatoMoneda.format(Number(producto.precio) || 0),
                producto.proveedor || 'Sin proveedor',
                estado
            ];

            valores.forEach((valor, indice) => {
                const celda = document.createElement('td');
                celda.textContent = valor || '';
                if (indice === 3) celda.className = cantidad <= 0 ? 'stock-agotado' : cantidad <= 10 ? 'stock-bajo' : 'stock-disponible';
                if (indice === 6) {
                    const etiqueta = document.createElement('div');
                    etiqueta.className = `estado-inventario ${cantidad <= 0 ? 'estado-agotado' : cantidad <= 10 ? 'estado-bajo-stock' : 'estado-disponible'}`;
                    etiqueta.textContent = estado;
                    celda.textContent = '';
                    celda.appendChild(etiqueta);
                }
                fila.appendChild(celda);
            });

            const acciones = document.createElement('td');
            acciones.innerHTML = `<div class="acciones">
                <button type="button" class="btn-accion btn-verr" data-accion="ver" aria-label="Ver producto"><i class="fa-regular fa-eye"></i></button>
            </div>`;
            fila.dataset.id = producto.id;
            fila.appendChild(acciones);
            cuerpoInventario.appendChild(fila);
        });
    }

    // FORMULARIO DE PRODUCTOS: carga los datos al editar y guarda altas o cambios.
    if (formulario) {
        const parametros = new URLSearchParams(window.location.search);
        const idEdicion = parametros.get('editar');
        const productos = leerProductos();
        const productoEdicion = productos.find(producto => producto.id === idEdicion);
        actualizarOpciones(formulario, productos);

        if (productoEdicion) {
            ['nombre', 'descripcion', 'precio', 'cantidad'].forEach(campo => {
                formulario.elements[campo].value = productoEdicion[campo] ?? '';
            });
            document.getElementById('categoria-existente').value = productoEdicion.categoria;
            document.getElementById('proveedor-existente').value = productoEdicion.proveedor || '';
            formulario.querySelector('button[type="submit"]').textContent = 'Guardar cambios';
            document.querySelector('.tit').textContent = 'Editar Producto';
        }

        formulario.addEventListener('submit', async function (event) {
            event.preventDefault();
            const datos = new FormData(formulario);
            const producto = {
                nombre: datos.get('nombre').trim(),
                descripcion: datos.get('descripcion').trim(),
                categoria: document.getElementById('categoria-existente').value,
                precio: Number(datos.get('precio')),
                cantidad: Number(datos.get('cantidad')),
                proveedor: document.getElementById('proveedor-existente').value
            };
            if (!producto.categoria) {
                alert('Selecciona una categoría.');
                return;
            }
            const apiUrl = document.body.dataset.productosApiUrl;
            const categoriasUrl = document.body.dataset.categoriasApiUrl;
            const token = formulario.querySelector('[name="csrfmiddlewaretoken"]')?.value;
            const esEdicion = Boolean(productoEdicion);
            const url = esEdicion
                ? `${apiUrl}${encodeURIComponent(String(productoEdicion.id))}/`
                : apiUrl;

            try {
                if (categoriasUrl && producto.categoria) {
                    const categoriaRespuesta = await fetch(categoriasUrl, {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json',
                            'X-CSRFToken': token || ''
                        },
                        body: JSON.stringify({ nombre: producto.categoria })
                    });
                    const categoriaContenido = await categoriaRespuesta.text();
                    let categoriaDatos = {};
                    try {
                        categoriaDatos = categoriaContenido ? JSON.parse(categoriaContenido) : {};
                    } catch (error) {
                        throw new Error(`No se pudo validar la categoría (HTTP ${categoriaRespuesta.status}).`);
                    }
                    if (!categoriaRespuesta.ok) {
                        throw new Error(categoriaDatos.error || 'No se pudo guardar la categoría.');
                    }
                }

                const respuesta = await fetch(url, {
                    method: esEdicion ? 'PATCH' : 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'X-CSRFToken': token || ''
                    },
                    body: JSON.stringify(producto)
                });
                const contenido = await respuesta.text();
                let datosRespuesta = {};
                try {
                    datosRespuesta = contenido ? JSON.parse(contenido) : {};
                } catch (error) {
                    throw new Error(`El servidor no respondió en formato JSON (HTTP ${respuesta.status}).`);
                }
                if (!respuesta.ok) {
                    throw new Error(datosRespuesta.error || 'No se pudo guardar el producto.');
                }
            } catch (error) {
                alert(error.message);
                return;
            }
            registrarNotificacion(
                'inventario',
                productoEdicion ? 'Producto actualizado' : 'Producto agregado',
                `${producto.nombre} fue ${productoEdicion ? 'actualizado' : 'agregado'} al inventario.`,
                productoEdicion ? 'fa-pen-to-square' : 'fa-box'
            );
            window.location.href = document.body.dataset.inventarioUrl;
        });
    }

    // ACCIONES DE LA TABLA: ver detalles, editar o eliminar un producto.
    if (cuerpoInventario) {
        mostrarInventario();
        busqueda.addEventListener('input', mostrarInventario);

        cuerpoInventario.addEventListener('click', function (event) {
            const boton = event.target.closest('[data-accion]');
            if (!boton) return;

            const fila = boton.closest('tr');
            const producto = leerProductos().find(item => item.id === fila.dataset.id);
            if (!producto) return;

            if (boton.dataset.accion === 'editar') {
                window.location.href = `${document.body.dataset.productoUrl}?editar=${encodeURIComponent(producto.id)}`;
            } else if (boton.dataset.accion === 'eliminar') {
                // Solicita confirmación en el diálogo antes de borrar el producto.
                productoPendienteEliminar = producto;
                document.getElementById('nombre-producto-eliminar').textContent = producto.nombre || 'este producto';
                dialogoEliminar?.showModal();
            } else if (boton.dataset.accion === 'ver') {
                mostrarDetalleProducto(producto);
            }
        });

        dialogoProducto?.querySelectorAll('[data-cerrar-detalle]').forEach(boton => {
            boton.addEventListener('click', () => dialogoProducto.close());
        });

        document.getElementById('editar-producto-desde-detalle')?.addEventListener('click', function () {
            if (!productoActual) return;
            window.location.href = `${document.body.dataset.productoUrl}?editar=${encodeURIComponent(productoActual.id)}`;
        });

        document.getElementById('eliminar-producto-desde-detalle')?.addEventListener('click', function () {
            if (!productoActual) return;
            productoPendienteEliminar = productoActual;
            document.getElementById('nombre-producto-eliminar').textContent =
                productoActual.nombre || 'este producto';
            dialogoProducto.close();
            dialogoEliminar?.showModal();
        });

        dialogoProducto?.addEventListener('click', function (event) {
            if (event.target === dialogoProducto) dialogoProducto.close();
        });

        dialogoProducto?.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                dialogoProducto.close();
            }
        });

        dialogoEliminar?.querySelectorAll('[data-cancelar-eliminar]').forEach(boton => {
            boton.addEventListener('click', () => dialogoEliminar.close());
        });

        dialogoEliminar?.querySelector('[data-confirmar-eliminar]')?.addEventListener('click', async function () {
            if (!productoPendienteEliminar) return;

            const idProducto = productoPendienteEliminar.id;
            const apiUrl = document.body.dataset.productosApiUrl;
            const token = document.querySelector('[name="csrfmiddlewaretoken"]')?.value;

            try {
                const respuesta = await fetch(apiUrl, {
                    method: 'DELETE',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'X-CSRFToken': token || ''
                    },
                    body: JSON.stringify({ id: idProducto })
                });
                const contenido = await respuesta.text();
                let datos = {};
                try {
                    datos = contenido ? JSON.parse(contenido) : {};
                } catch (error) {
                    throw new Error(`El servidor no respondió en formato JSON (HTTP ${respuesta.status}).`);
                }
                if (!respuesta.ok) {
                    throw new Error(datos.error || 'No se pudo eliminar el producto.');
                }
            } catch (error) {
                alert(error.message);
                return;
            }

            guardarProductos(leerProductos().filter(item => item.id !== idProducto));
            registrarNotificacion(
                'inventario',
                'Producto eliminado',
                `${productoPendienteEliminar.nombre} fue eliminado del inventario.`,
                'fa-trash-can'
            );
            productoPendienteEliminar = null;
            dialogoEliminar.close();
            await mostrarInventario();
        });

        dialogoEliminar?.addEventListener('click', function (event) {
            if (event.target === dialogoEliminar) dialogoEliminar.close();
        });

        dialogoEliminar?.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                dialogoEliminar.close();
            }
        });

        dialogoEliminar?.addEventListener('close', function () {
            productoPendienteEliminar = null;
        });

        // EXPORTAR INVENTARIO: descarga el catálogo actual como archivo JSON
        document.querySelector('.btn-exportar').addEventListener('click', function (event) {
            event.preventDefault();
            const archivo = new Blob([JSON.stringify(leerProductos(), null, 2)], { type: 'application/json' });
            const enlace = document.createElement('a');
            enlace.href = URL.createObjectURL(archivo);
            enlace.download = 'inventario-age.json';
            enlace.click();
            URL.revokeObjectURL(enlace.href);
            registrarNotificacion('inventario', 'Inventario exportado', 'El inventario fue exportado correctamente.', 'fa-download');
        });

        // IMPORTAR INVENTARIO: valida un archivo JSON y combina sus productos con el catálogo
        document.getElementById('archivo-custom').addEventListener('change', function () {
            const archivo = this.files[0];
            if (!archivo) return;

            const lector = new FileReader();
            lector.onload = () => {
                try {
                    const importados = JSON.parse(lector.result);
                    if (!Array.isArray(importados) || importados.some(item =>
                        !item || typeof item.nombre !== 'string' || typeof item.categoria !== 'string' ||
                        !Number.isFinite(Number(item.precio)) || !Number.isFinite(Number(item.cantidad))
                    )) {
                        throw new Error('Formato no válido');
                    }

                    if (!confirm(`Se importarán ${importados.length} productos. Los códigos existentes se actualizarán. ¿Continuar?`)) return;
                    const actuales = leerProductos();
                    let cantidadEntrada = 0;
                    importados.forEach(item => {
                        const producto = {
                            ...item,
                            id: item.id || `PRD-${Date.now()}-${Math.random().toString(16).slice(2)}`,
                            codigo: item.codigo || siguienteCodigo(actuales),
                            precio: Number(item.precio),
                            cantidad: Number(item.cantidad)
                        };
                        const indice = actuales.findIndex(actual => actual.codigo === producto.codigo);
                        if (indice >= 0) {
                            cantidadEntrada += Math.max(producto.cantidad - (Number(actuales[indice].cantidad) || 0), 0);
                            actuales[indice] = producto;
                        } else {
                            cantidadEntrada += producto.cantidad;
                            actuales.push(producto);
                        }
                    });
                    if (cantidadEntrada > 0) registrarMovimientoInventario('entrada', cantidadEntrada);
                    guardarProductos(actuales);
                    registrarNotificacion('inventario', 'Inventario importado', `Se importaron ${importados.length} productos correctamente.`, 'fa-upload');
                    mostrarInventario();
                    alert('Inventario importado correctamente.');
                } catch (error) {
                    alert(`No se pudo importar el archivo: ${error.message}`);
                } finally {
                    this.value = '';
                }
            };
            lector.readAsText(archivo);
        });
    }
});

// Modo oscuro para las paginas de configuracion
const modo_oscuro = document.getElementById("tema");

if(modo_oscuro) {
modo_oscuro.addEventListener("change", () => {

    if (modo_oscuro.value === "oscuro") {
        document.body.classList.add("activee");
        modo_oscuro.classList.add("activado");
        localStorage.setItem("modo-oscuro", "true");
    } else {
        document.body.classList.remove("activee");
        modo_oscuro.classList.remove("activado");
        localStorage.setItem("modo-oscuro", "false");
    }

});
}

if (localStorage.getItem("modo-oscuro") === "true") {
    document.body.classList.add("activee");

    if (modo_oscuro) {
        modo_oscuro.classList.add("activado");
        modo_oscuro.value = "oscuro";
    }

} else {
    document.body.classList.remove("activee");

    if (modo_oscuro) {
        modo_oscuro.classList.remove("activado");
        modo_oscuro.value = "claro";
    }
}

document.addEventListener("DOMContentLoaded", function () {
  const canvasES = document.getElementById("graficoES");
  if (!canvasES) return;

  const ctx = canvasES.getContext("2d");
  const selectorPeriodo = document.querySelector(".tiempoES");
  const pagina = document.querySelector(".contenido-inventario[data-facturas-url]");
  const errorGrafico = document.getElementById("error-grafico-inventario");
  let facturas = [];
  let movimientos = [];
  const aISO = fecha => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

  function obtenerPeriodo(periodo) {
    const hoy = new Date();
    const fechaFin = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    let inicio = new Date(fechaFin);
    let etiquetas;

    if (periodo === "dia") {
      etiquetas = ["Hoy"];
    } else if (periodo === "semana") {
      inicio.setDate(inicio.getDate() - (inicio.getDay() + 6) % 7);
      etiquetas = Array.from({ length: 7 }, (_, indice) => {
        const fecha = new Date(inicio);
        fecha.setDate(inicio.getDate() + indice);
        return fecha.toLocaleDateString("es-DO", { weekday: "short" });
      });
    } else if (periodo === "año") {
      inicio = new Date(hoy.getFullYear(), 0, 1);
      etiquetas = Array.from({ length: 12 }, (_, indice) =>
        new Date(hoy.getFullYear(), indice, 1).toLocaleDateString("es-DO", { month: "short" })
      );
    } else {
      inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      const diasMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
      etiquetas = Array.from({ length: diasMes }, (_, indice) => String(indice + 1));
    }

    return {
      inicio,
      etiquetas,
      indiceDeFecha(fecha) {
        if (periodo === "año") {
          const [anio, mes] = fecha.split("-").map(Number);
          return anio === hoy.getFullYear() ? mes - 1 : -1;
        }
        const fechaUTC = Date.parse(`${fecha}T00:00:00Z`);
        const inicioUTC = Date.parse(`${aISO(inicio)}T00:00:00Z`);
        return Math.round((fechaUTC - inicioUTC) / 86400000);
      }
    };
  }

  function leerMovimientos() {
    return movimientos;
  }

  const graficoES = new Chart(ctx, {
    type: "bar",
    data: {
      labels: [],
      datasets: [
        {
          label: "Entradas",
          data: [],
          backgroundColor: "rgba(34, 197, 94, 0.75)",
          borderColor: "rgba(34, 197, 94, 1)",
          borderWidth: 1,
          borderRadius: 4
        },
        {
          label: "Salidas",
          data: [],
          backgroundColor: "rgba(239, 68, 68, 0.75)",
          borderColor: "rgba(239, 68, 68, 1)",
          borderWidth: 1,
          borderRadius: 4
        }
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: {
          top: 16
        }
      },
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: false,
        },
      },
      scales: {
        x: {
          grid: {
            display: false
          }
        },
        y: {
          beginAtZero: true,
          grace: "20%"
        }
      }
    },
  });

  function actualizarGraficoES() {
    const periodo = obtenerPeriodo(selectorPeriodo.value);
    const entradas = Array(periodo.etiquetas.length).fill(0);
    const salidas = Array(periodo.etiquetas.length).fill(0);
    try {
      leerMovimientos().forEach(movimiento => {
        if (!movimiento || movimiento.tipo !== "entrada") return;
        const indice = periodo.indiceDeFecha(String(movimiento.fecha).slice(0, 10));
        const cantidad = Number(movimiento.cantidad);
        if (indice >= 0 && indice < entradas.length && Number.isFinite(cantidad) && cantidad > 0) {
          entradas[indice] += cantidad;
        }
      });
      facturas.forEach(factura => {
        const indice = periodo.indiceDeFecha(String(factura.fecha).slice(0, 10));
        if (indice < 0 || indice >= salidas.length) return;
        (Array.isArray(factura.items) ? factura.items : []).forEach(item => {
          const cantidad = Number(item.cantidad);
          if (Number.isFinite(cantidad) && cantidad > 0) salidas[indice] += cantidad;
        });
      });
      if (errorGrafico) errorGrafico.hidden = true;
    } catch (error) {
      if (errorGrafico) {
        errorGrafico.textContent = `No se pudieron cargar los movimientos: ${error.message}`;
        errorGrafico.hidden = false;
      }
      console.error(error);
    }
    graficoES.data.labels = periodo.etiquetas;
    graficoES.data.datasets[0].data = entradas;
    graficoES.data.datasets[1].data = salidas;
    graficoES.update();
  }

  async function cargarMovimientos() {
    if (!pagina) return;
    try {
      const respuesta = await fetch(pagina.dataset.movimientosUrl, {
        headers: { Accept: 'application/json' }
      });
      if (!respuesta.ok) throw new Error("No se pudieron cargar los productos.");
      const datos = await respuesta.json();
      if (!Array.isArray(datos.productos)) throw new Error("La respuesta de productos no tiene el formato esperado.");

      const historiales = await Promise.all(datos.productos.map(async producto => {
        const respuestaMovimientos = await fetch(
          `${pagina.dataset.movimientosUrl}${producto.id}/movimientos/`,
          { headers: { Accept: 'application/json' } }
        );
        if (!respuestaMovimientos.ok) return [];
        const datosMovimientos = await respuestaMovimientos.json();
        return Array.isArray(datosMovimientos.movimientos) ? datosMovimientos.movimientos : [];
      }));
      movimientos = historiales.flat();
    } catch (error) {
      movimientos = [];
      if (errorGrafico) {
        errorGrafico.textContent = `No se pudieron cargar los movimientos: ${error.message}`;
        errorGrafico.hidden = false;
      }
      console.error(error);
    }
    actualizarGraficoES();
  }

  async function cargarFacturas() {
    if (!pagina) return;
    try {
      const respuesta = await fetch(pagina.dataset.facturasUrl);
      if (!respuesta.ok) throw new Error("No se pudieron cargar las facturas para las salidas del inventario.");
      const datos = await respuesta.json();
      if (!Array.isArray(datos.facturas)) throw new Error("La respuesta de facturas no tiene el formato esperado.");
      facturas = datos.facturas.filter(factura => factura.estado !== "Anulada");
      if (errorGrafico) errorGrafico.hidden = true;
    } catch (error) {
      if (errorGrafico) {
        errorGrafico.textContent = error.message;
        errorGrafico.hidden = false;
      }
      console.error(error);
    }
    actualizarGraficoES();
  }

  selectorPeriodo.addEventListener("change", actualizarGraficoES);
  window.addEventListener("movimientosInventarioActualizados", actualizarGraficoES);
  window.addEventListener("facturasDbActualizadas", function (evento) {
    if (Array.isArray(evento.detail?.facturas)) {
      facturas = evento.detail.facturas.filter(factura => factura.estado !== "Anulada");
      actualizarGraficoES();
    }
  });
  window.addEventListener("storage", function (evento) {
    if (evento.key === INVENTARIO_MOVIMIENTOS_KEY) actualizarGraficoES();
  });
  window.addEventListener("focus", cargarFacturas);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) cargarFacturas();
  });
  actualizarGraficoES();
  cargarMovimientos();
  cargarFacturas();
});

// document.addEventListener("DOMContentLoaded", function () {
//   const canvasPPC = document.getElementById("graficoPPC");
//   if (!canvasPPC) return;

//   const ctxPPC = canvasPPC.getContext("2d");

//   const graficoPPC = new Chart(ctxPPC, {
//     type: "doughnut", // Tipo dona
//     data: {
//       labels: ["Electrónica", "Ropa", "Alimentos", "Hogar", "Otros"],
//       datasets: [
//         {
//           label: "Productos por Categoría",
//           data: [35, 25, 20, 12, 8],
//           backgroundColor: [
//             "rgba(59, 130, 246, 0.75)", 
//             "rgba(16, 185, 129, 0.75)", 
//             "rgba(245, 158, 11, 0.75)", 
//             "rgba(139, 92, 246, 0.75)", 
//             "rgba(100, 116, 139, 0.75)", 
//           ],
//           borderColor: [
//             "rgba(59, 130, 246, 1)",
//             "rgba(16, 185, 129, 1)",
//             "rgba(245, 158, 11, 1)",
//             "rgba(139, 92, 246, 1)",
//             "rgba(100, 116, 139, 1)",
//           ],
//           borderWidth: 1,
//         },
//       ],
//     },
//     options: {
//       responsive: true,
//       maintainAspectRatio: false, // Mantiene el diseño controlado dentro de la tarjeta
//       plugins: {
//         legend: {
//           display: false,
//         },
//         title: {
//           display: false,
//         },
//       },
//     },
//   });

//   const listaCategorias = document.getElementById("lista-categorias-productos");
//   if (!listaCategorias) return;

//   const valores = graficoPPC.data.datasets[0].data;
//   const total = valores.reduce((suma, valor) => suma + Number(valor || 0), 0);
//   listaCategorias.replaceChildren();

//   if (total === 0) {
//     const vacio = document.createElement("li");
//     vacio.className = "categoria-producto-vacia";
//     vacio.textContent = "No hay productos para mostrar";
//     listaCategorias.appendChild(vacio);
//     return;
//   }

//   graficoPPC.data.labels.forEach((categoria, indice) => {
//     const fila = document.createElement("li");
//     fila.className = "categoria-producto-fila";

//     const nombre = document.createElement("span");
//     nombre.className = "categoria-producto-nombre";

//     const color = document.createElement("span");
//     color.className = "categoria-producto-color";
//     color.style.backgroundColor = graficoPPC.data.datasets[0].backgroundColor[indice];
//     color.setAttribute("aria-hidden", "true");

//     const texto = document.createElement("span");
//     texto.textContent = categoria;
//     nombre.append(color, texto);

//     const porcentaje = document.createElement("span");
//     porcentaje.className = "categoria-producto-porcentaje";
//     porcentaje.textContent = `${(Number(valores[indice]) / total * 100).toFixed(1)}%`;

//     fila.append(nombre, porcentaje);
//     listaCategorias.appendChild(fila);
//   });
// });

document.addEventListener("DOMContentLoaded", function () {
  const canvasVG = document.getElementById("graficoVG");
  const canvasVPC = document.getElementById("graficoVPC");
  const canvasVPCA = document.getElementById("graficoVPCA");
  if (!canvasVG || !canvasVPC || !canvasVPCA) return;
  const informacionVPC = document.getElementById("informacionVPC");
  const informacionVPCA = document.getElementById("informacionVPCA");

  const colores = [
    "rgba(59, 130, 246, 0.8)",
    "rgba(16, 185, 129, 0.8)",
    "rgba(245, 158, 11, 0.8)",
    "rgba(139, 92, 246, 0.8)",
    "rgba(239, 68, 68, 0.8)",
    "rgba(20, 184, 166, 0.8)"
  ];
  const formatoMoneda = new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP",
    maximumFractionDigits: 0
  });

  function actualizarInformacionGrafica(lista, elementos, mensajeVacio) {
    if (!lista) return;
    const informacion = lista.parentElement;
    const mensaje = informacion.querySelector(".mensaje-grafica-vacia");
    const hayDatos = elementos.some(elemento => elemento.valor !== 0);
    const total = elementos.reduce((suma, elemento) => suma + elemento.valor, 0);
    lista.replaceChildren();
    elementos.forEach(elemento => {
      const fila = document.createElement("li");
      const etiqueta = document.createElement("span");
      const indicador = document.createElement("span");
      const nombre = document.createElement("span");
      const valor = document.createElement("span");
      etiqueta.className = "info-grafica-etiqueta";
      indicador.className = "info-grafica-color";
      indicador.style.backgroundColor = elemento.color;
      nombre.className = "info-grafica-nombre";
      nombre.textContent = elemento.nombre;
      valor.className = "info-grafica-valor";
      const porcentaje = total > 0
        ? Math.round((elemento.valor / total) * 100)
        : 0;
      valor.textContent = `${porcentaje}%`;
      etiqueta.append(indicador, nombre);
      fila.append(etiqueta, valor);
      lista.appendChild(fila);
    });
    if (mensaje) {
      mensaje.textContent = mensajeVacio;
      mensaje.hidden = hayDatos;
    }
    lista.hidden = !hayDatos;
  }

  function leerLista(clave) {
    try {
      const datos = JSON.parse(localStorage.getItem(clave)) || [];
      return Array.isArray(datos) ? datos : [];
    } catch (error) {
      return [];
    }
  }

  function obtenerPeriodo(periodo) {
    const hoy = new Date();
    const fechaFin = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    let fechaInicio = new Date(fechaFin);
    let etiquetas;
    let claveDeFecha;

    if (periodo === "dia") {
      etiquetas = ["Hoy"];
      claveDeFecha = () => "0";
    } else if (periodo === "semana") {
      const diaSemana = (fechaFin.getDay() + 6) % 7;
      fechaInicio.setDate(fechaFin.getDate() - diaSemana);
      etiquetas = Array.from({ length: 7 }, (_, indice) => {
        const fecha = new Date(fechaInicio);
        fecha.setDate(fechaInicio.getDate() + indice);
        return fecha.toLocaleDateString("es-DO", { weekday: "short" });
      });
      claveDeFecha = fecha => {
        const fechaRegistro = new Date(`${fecha}T00:00:00`);
        return String(Math.round((fechaRegistro - fechaInicio) / 86400000));
      };
    } else if (periodo === "año") {
      fechaInicio = new Date(hoy.getFullYear(), 0, 1);
      etiquetas = Array.from({ length: 12 }, (_, indice) =>
        new Date(hoy.getFullYear(), indice, 1).toLocaleDateString("es-DO", { month: "short" })
      );
      claveDeFecha = fecha => String(Number(fecha.slice(5, 7)) - 1);
    } else {
      fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      const diasMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
      etiquetas = Array.from({ length: diasMes }, (_, indice) => String(indice + 1));
      claveDeFecha = fecha => String(Number(fecha.slice(8, 10)) - 1);
    }

    const aISO = fecha => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
    return { inicio: aISO(fechaInicio), fin: aISO(fechaFin), etiquetas, claveDeFecha };
  }

  function actualizarGraficas() {
    const rangoVG = obtenerPeriodo(document.querySelector(".tiempoVG").value);
    const rangoVPC = obtenerPeriodo(document.querySelector(".tiempoVPC").value);
    const rangoVPCA = obtenerPeriodo(document.querySelector(".tiempoVPCA").value);
    const facturas = window.facturasPersistidas || [];
    const facturasVG = facturas.filter(factura => factura.fecha >= rangoVG.inicio && factura.fecha <= rangoVG.fin);
    const facturasVPC = facturas.filter(factura => factura.fecha >= rangoVPC.inicio && factura.fecha <= rangoVPC.fin);
    const facturasVPCA = facturas.filter(factura => factura.fecha >= rangoVPCA.inicio && factura.fecha <= rangoVPCA.fin);
    const ventasPorFecha = Array(rangoVG.etiquetas.length).fill(0);
    const gananciasPorFecha = Array(rangoVG.etiquetas.length).fill(0);
    const ventasPorEstado = new Map([
      ["Pagada", 0],
      ["Pendiente", 0]
    ]);
    const ventasPorCategoria = new Map();
    const costosProduccion = crearCostosProduccionPorProducto(leerLista("ordenesProduccionAGE"));
    const productos = leerLista("productosAGE");
    const categoriasPorProducto = new Map(
      productos.map(producto => [
        String(producto.nombre || "").trim().toLowerCase(),
        producto.categoria || "Sin categoría"
      ])
    );

    facturasVG.forEach(factura => {
      const fechaIndex = Number(rangoVG.claveDeFecha(factura.fecha));
      if (Number.isInteger(fechaIndex) && fechaIndex >= 0 && fechaIndex < ventasPorFecha.length) {
        const total = Number(factura.total) || 0;
        ventasPorFecha[fechaIndex] += total;
        gananciasPorFecha[fechaIndex] += total - costoProduccionDeFactura(factura, costosProduccion);
      }
    });

    facturasVPC.forEach(factura => {
      const estado = String(factura.estado || "").trim();
      if (ventasPorEstado.has(estado)) {
        ventasPorEstado.set(estado, (ventasPorEstado.get(estado) || 0) + (Number(factura.total) || 0));
      }
    });

    facturasVPCA.forEach(factura => {
      (Array.isArray(factura.items) ? factura.items : []).forEach(item => {
        const nombreProducto = String(item.producto || "").trim().toLowerCase();
        const categoria = String(categoriasPorProducto.get(nombreProducto) || item.categoria || "Sin categoría");
        const total = Number(item.total) || (Number(item.cantidad) || 0) * (Number(item.precio) || 0);
        ventasPorCategoria.set(categoria, (ventasPorCategoria.get(categoria) || 0) + total);
      });
    });

    graficoVG.data.labels = rangoVG.etiquetas;
    graficoVG.data.datasets[0].data = ventasPorFecha;
    graficoVG.update();

    const actualizarPastel = (grafico, datos, lista, mensajeVacio) => {
      const etiquetas = Array.from(datos.keys());
      const valores = Array.from(datos.values());
      const hayDatos = valores.some(valor => valor > 0);
      const coloresGrafica = etiquetas.map((_, indice) => colores[indice % colores.length]);
      grafico.data.labels = hayDatos ? etiquetas : [""];
      grafico.data.datasets[0].data = hayDatos ? valores : [1];
      grafico.data.datasets[0].backgroundColor = hayDatos ? coloresGrafica : ["#94a3b8"];
      grafico.update();
      actualizarInformacionGrafica(lista, etiquetas.map((nombre, indice) => ({
        nombre,
        valor: valores[indice],
        color: coloresGrafica[indice]
      })), mensajeVacio);
    };
    actualizarPastel(graficoVPC, ventasPorEstado, informacionVPC, "No hay facturas para mostrar");
    actualizarPastel(graficoVPCA, ventasPorCategoria, informacionVPCA, "No hay productos para mostrar");
  }

  const graficoVG = new Chart(canvasVG.getContext("2d"), {
    type: "bar",
    data: {
      labels: [],
      datasets: [
        {
          label: "Ventas",
          data: [],
          backgroundColor: "rgba(59, 130, 246, 0.75)",
          borderColor: "rgba(59, 130, 246, 1)",
          borderWidth: 1,
          borderRadius: 4
        },
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (valor) {
              const hayDatos = this.chart.data.datasets.some(dataset =>
                dataset.data.some(dato => Number(dato) !== 0)
              );
              return hayDatos ? formatoMoneda.format(valor) : "0";
            }
          }
        }
      }
    },
    plugins: [{
      id: "mensajeSinVentas",
      afterDraw(chart) {
        if (chart.data.datasets.some(dataset => dataset.data.some(valor => Number(valor) !== 0))) return;
        const { ctx, chartArea } = chart;
        if (!chartArea) return;
        ctx.save();
        ctx.fillStyle = "#64748b";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "14px Arial";
        ctx.fillText("Sin ventas para este período", (chartArea.left + chartArea.right) / 2, (chartArea.top + chartArea.bottom) / 2);
        ctx.restore();
      }
    }]
  });

  const crearGraficoPastel = canvas => new Chart(canvas.getContext("2d"), {
    type: "doughnut",
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: colores,
        borderColor: "#fff",
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          filter: contexto => Boolean(contexto.label),
          callbacks: {
            label: contexto => `${contexto.label}: ${formatoMoneda.format(contexto.raw)}`
          }
        }
      }
    }
  });

  const graficoVPC = crearGraficoPastel(canvasVPC);
  const graficoVPCA = crearGraficoPastel(canvasVPCA);
  [".tiempoVG", ".tiempoVPC", ".tiempoVPCA"].forEach(selector => {
    document.querySelector(selector).addEventListener("change", actualizarGraficas);
  });
  window.addEventListener("facturasDbActualizadas", actualizarGraficas);
  window.addEventListener("storage", actualizarGraficas);
  actualizarGraficas();
});



// Pa que la grafica PPC lea los productos existenten y nuevos faaaah
document.addEventListener("DOMContentLoaded", function () {
    const canvasPPC = document.getElementById("graficoPPC");
    if (!canvasPPC) return;
    
    const ctxPPC = canvasPPC.getContext("2d");
    
    // pa generar color aleatorio hahah
    function generarColorAleatorio() {
        const tono = Math.floor(Math.random() * 360);
        return {
            bg: 'hsl(' + tono + ', 70%, 60%, 0.75)',
            border: 'hsl(' + tono + ', 70%, 45%, 1)'
        };
    }

    // Leer productos de el inventarioo faah
    function leerProductosInventario() {
        try {
            const guardados = JSON.parse(localStorage.getItem('productosAGE')) || [];
            return Array.isArray(guardados) ? guardados : [];
        } catch (error) {
            return [];
        }
    }


    function obtenerDatosPorCategoria() {
        const productos = leerProductosInventario();
        const conteoCategorias = {};

        productos.forEach(producto => {
            const categoria = (producto.categoria || 'Sin categoría').trim();
            const cantidad = Number(producto.cantidad) || 0;
            conteoCategorias[categoria] = (conteoCategorias[categoria] || 0) + cantidad;
        });

        const labels = Object.keys(conteoCategorias);
        const data = Object.values(conteoCategorias);
        return {labels, data };
    }

    const {labels, data } = obtenerDatosPorCategoria();

    const coloresIniciales = labels.map(() => generarColorAleatorio());
    
    const graficoPPC = new Chart(ctxPPC, {
      type: "doughnut",
      data: {
        labels: labels.length ? labels : ["Sin productos"],
        datasets: [
          {
            label: "Productos por Categoría",
            data: data.length ? data : [1],
            backgroundColor: labels.length
              ? coloresIniciales.map((c) => c.bg)
              : ["rgba(100, 116, 139, 0.75)"],
            borderColor: labels.length
              ? coloresIniciales.map((c) => c.border)
              : ["rgba(100, 116, 139, 1)"],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: { display: false },
        },
      },
    });


    const listaCategorias = document.getElementById("lista-categorias-productos");
    if(!listaCategorias) return;

    function actualizarListaYGrafica() {
      const actualizacion = obtenerDatosPorCategoria();
      const total = actualizacion.data.reduce(
        (suma, valor) => suma + Number(valor || 0),
        0
      );

      listaCategorias.replaceChildren();

      // Si el total es 0 o no hay categorías, forzar el estado gris inmediatamente
      if (total === 0) {
        const vacio = document.createElement("li");
        vacio.className = "categoria-producto-vacia";
        vacio.textContent = "No hay productos para mostrar";
        listaCategorias.appendChild(vacio);

        // Forzar colores grises en la dona al vaciarse
        graficoPPC.data.labels = ["Sin productos"];
        graficoPPC.data.datasets[0].data = [1];
        graficoPPC.data.datasets[0].backgroundColor = [
          "rgba(100, 116, 139, 0.75)",
        ];
        graficoPPC.data.datasets[0].borderColor = ["rgba(100, 116, 139, 1)"];
        graficoPPC.update();
        return;
      }

      // Generar colores dinámicos frescos solo si hay datos
      const coloresDinamicos = actualizacion.labels.map(() =>
        generarColorAleatorio()
      );
      const bgColors = coloresDinamicos.map((c) => c.bg);
      const borderColors = coloresDinamicos.map((c) => c.border);

      graficoPPC.data.labels = actualizacion.labels;
      graficoPPC.data.datasets[0].data = actualizacion.data;
      graficoPPC.data.datasets[0].backgroundColor = bgColors;
      graficoPPC.data.datasets[0].borderColor = borderColors;
      graficoPPC.update();

      actualizacion.labels.forEach((categoria, indice) => {
        const fila = document.createElement("li");
        fila.className = "categoria-producto-fila";

        const nombre = document.createElement("span");
        nombre.className = "categoria-producto-nombre";

        const color = document.createElement("span");
        color.className = "categoria-producto-color";
        // Aplica el color correspondiente de manera sincronizada
        color.style.backgroundColor = borderColors[indice];
        color.setAttribute("aria-hidden", "true");

        const texto = document.createElement("span");
        texto.textContent = categoria;
        nombre.append(color, texto);

        const porcentaje = document.createElement("span");
        porcentaje.className = "categoria-producto-porcentaje";
        const valorActual = actualizacion.data[indice];
        porcentaje.textContent = `${((valorActual / total) * 100).toFixed(1)}%`;

        fila.append(nombre, porcentaje);
        listaCategorias.appendChild(fila);
      });
    }

  window.addEventListener("storage", actualizarListaYGrafica);
  window.addEventListener("productosActualizados", actualizarListaYGrafica);
  
  actualizarListaYGrafica();
});