// CRUD visual de proveedores agregado al directorio comercial.
document.addEventListener('DOMContentLoaded', function () {
    const pagina = document.querySelector('.proveedores-main');
    const tabla = document.getElementById('proveedores-body');
    const buscador = document.getElementById('buscar-proveedores');
    const total = document.getElementById('total-proveedores');
    const dialogoFormulario = document.getElementById('dialogo-proveedor');
    const dialogoDetalle = document.getElementById('dialogo-detalle-proveedor');
    const dialogoEliminar = document.getElementById('dialogo-eliminar-proveedor');
    const formulario = document.getElementById('form-proveedor');
    const errorFormulario = document.getElementById('error-proveedor');
    const errorEliminar = document.getElementById('error-eliminar-proveedor');
    const botonConfirmarEliminar = document.getElementById('confirmar-eliminar-proveedor');
    const botonEliminarDetalle = document.getElementById('eliminar-proveedor-desde-detalle');
    const nombreProveedorEliminar = document.getElementById('nombre-proveedor-eliminar');
    if (
        !pagina || !tabla || !formulario || !dialogoFormulario || !dialogoDetalle ||
        !dialogoEliminar || !errorEliminar || !botonConfirmarEliminar ||
        !botonEliminarDetalle || !nombreProveedorEliminar
    ) return;

    const apiUrl = pagina.dataset.apiUrl;
    let proveedores = [];
    let proveedorActual = null;
    let proveedorEnEdicion = null;
    let proveedorPendienteEliminar = null;

    async function solicitar(url, opciones) {
        const requestOptions = opciones || {};
        const respuesta = await fetch(url, {
            ...requestOptions,
            headers: {
                Accept: 'application/json',
                ...(requestOptions.headers || {})
            }
        });
        let datos;
        try {
            datos = await respuesta.json();
        } catch {
            throw new Error(
                `El servidor devolvió una respuesta inesperada (HTTP ${respuesta.status}). ` +
                'Verifica las migraciones y los registros del servidor.'
            );
        }
        if (!respuesta.ok) {
            throw new Error(datos.error || 'No se pudo completar la solicitud.');
        }
        return datos;
    }

    function mostrarMensajeTabla(mensaje) {
        tabla.replaceChildren();
        const fila = document.createElement('tr');
        const celda = document.createElement('td');
        celda.className = 'proveedores-vacio';
        celda.colSpan = 5;
        celda.textContent = mensaje;
        fila.appendChild(celda);
        tabla.appendChild(fila);
    }

    function mostrarProveedores() {
        const termino = buscador.value.trim().toLocaleLowerCase('es');
        const filtrados = proveedores.filter(proveedor =>
            `${proveedor.nombre} ${proveedor.telefono} ${proveedor.direccion} ${proveedor.correo}`
                .toLocaleLowerCase('es')
                .includes(termino)
        );
        total.textContent = `${proveedores.length} ${proveedores.length === 1 ? 'proveedor' : 'proveedores'}`;
        tabla.replaceChildren();

        if (!filtrados.length) {
            mostrarMensajeTabla(
                termino ? 'No se encontraron proveedores.' : 'No hay proveedores registrados.'
            );
            return;
        }

        filtrados.forEach(proveedor => {
            const fila = document.createElement('tr');
            [proveedor.nombre, proveedor.telefono || '', proveedor.direccion, proveedor.correo].forEach(valor => {
                const celda = document.createElement('td');
                celda.textContent = valor;
                fila.appendChild(celda);
            });

            const celdaAccion = document.createElement('td');
            celdaAccion.className = 'proveedor-acciones';
            const botonVer = document.createElement('button');
            botonVer.type = 'button';
            botonVer.className = 'proveedor-ver';
            botonVer.dataset.proveedorId = String(proveedor.id);
            botonVer.setAttribute('aria-label', `Ver proveedor ${proveedor.nombre}`);
            const icono = document.createElement('i');
            icono.className = 'fa-regular fa-eye';
            icono.setAttribute('aria-hidden', 'true');
            botonVer.appendChild(icono);
            celdaAccion.appendChild(botonVer);
            fila.appendChild(celdaAccion);
            tabla.appendChild(fila);
        });
    }

    async function cargarProveedores() {
        total.textContent = 'Cargando proveedores...';
        mostrarMensajeTabla('Cargando proveedores...');
        try {
            const datos = await solicitar(apiUrl);
            if (!Array.isArray(datos.proveedores)) {
                throw new Error('La respuesta del servidor no contiene una lista de proveedores válida.');
            }
            proveedores = datos.proveedores;
            mostrarProveedores();
        } catch (error) {
            total.textContent = 'No se pudieron cargar los proveedores';
            mostrarMensajeTabla(error.message);
        }
    }

    function mostrarDetalle(proveedor) {
        proveedorActual = proveedor;
        document.getElementById('detalle-proveedor-nombre').textContent = proveedor.nombre;
        document.getElementById('detalle-proveedor-telefono').textContent = proveedor.telefono || 'Sin teléfono';
        document.getElementById('detalle-proveedor-direccion').textContent = proveedor.direccion;
        document.getElementById('detalle-proveedor-correo').textContent = proveedor.correo;
        dialogoDetalle.showModal();
    }

    function abrirFormulario(proveedor) {
        proveedorEnEdicion = proveedor || null;
        formulario.reset();
        formulario.elements.nombre.value = proveedor?.nombre || '';
        formulario.elements.telefono.value = proveedor?.telefono || '';
        formulario.elements.direccion.value = proveedor?.direccion || '';
        formulario.elements.correo.value = proveedor?.correo || '';
        errorFormulario.hidden = true;
        errorFormulario.textContent = '';
        document.getElementById('dialogo-proveedor-titulo').textContent =
            proveedor ? 'Editar proveedor' : 'Agregar proveedor';
        document.getElementById('guardar-proveedor').textContent =
            proveedor ? 'Guardar cambios' : 'Guardar proveedor';
        dialogoFormulario.showModal();
        formulario.elements.nombre.focus();
    }

    document.getElementById('abrir-dialogo-proveedor').addEventListener('click', () => {
        abrirFormulario(null);
    });

    tabla.addEventListener('click', event => {
        const botonVer = event.target.closest('[data-proveedor-id]');
        if (!botonVer) return;
        const proveedor = proveedores.find(item => String(item.id) === botonVer.dataset.proveedorId);
        if (proveedor) mostrarDetalle(proveedor);
    });

    buscador.addEventListener('input', mostrarProveedores);

    document.getElementById('editar-proveedor').addEventListener('click', () => {
        if (!proveedorActual) return;
        const proveedor = proveedorActual;
        dialogoDetalle.close();
        abrirFormulario(proveedor);
    });

    botonEliminarDetalle.addEventListener('click', () => {
        if (!proveedorActual) return;
        proveedorPendienteEliminar = proveedorActual;
        nombreProveedorEliminar.textContent = proveedorActual.nombre;
        errorEliminar.hidden = true;
        errorEliminar.textContent = '';
        dialogoEliminar.showModal();
    });

    botonConfirmarEliminar.addEventListener('click', async () => {
        if (!proveedorPendienteEliminar) return;
        botonConfirmarEliminar.disabled = true;
        errorEliminar.hidden = true;
        errorEliminar.textContent = '';
        const proveedor = proveedorPendienteEliminar;
        const token = formulario.elements.csrfmiddlewaretoken.value;

        try {
            await solicitar(apiUrl, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': token
                },
                body: JSON.stringify({ id: proveedor.id })
            });
            if (proveedorActual?.id === proveedor.id) {
                proveedorActual = null;
                dialogoDetalle.close();
            }
            dialogoEliminar.close();
            await cargarProveedores();
        } catch (error) {
            errorEliminar.textContent = error.message;
            errorEliminar.hidden = false;
        } finally {
            botonConfirmarEliminar.disabled = false;
        }
    });

    formulario.addEventListener('submit', async event => {
        event.preventDefault();
        errorFormulario.hidden = true;
        const botonGuardar = document.getElementById('guardar-proveedor');
        botonGuardar.disabled = true;
        const payload = {
            nombre: formulario.elements.nombre.value.trim(),
            telefono: formulario.elements.telefono.value.trim(),
            direccion: formulario.elements.direccion.value.trim(),
            correo: formulario.elements.correo.value.trim()
        };
        const token = formulario.elements.csrfmiddlewaretoken.value;
        if (proveedorEnEdicion) {
            payload.id = proveedorEnEdicion.id;
        }
        const opciones = {
            method: proveedorEnEdicion ? 'PATCH' : 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': token
            },
            body: JSON.stringify(payload)
        };
        const url = apiUrl;

        try {
            const datos = await solicitar(url, opciones);
            const idEditado = proveedorEnEdicion?.id;
            if (!idEditado) {
                registrarNotificacion(
                    'proveedor',
                    'Nuevo proveedor agregado',
                    `${datos.proveedor.nombre} fue agregado al sistema.`,
                    'fa-truck'
                );
            }
            dialogoFormulario.close();
            await cargarProveedores();
            if (idEditado) {
                const actualizado = proveedores.find(proveedor => proveedor.id === idEditado);
                if (actualizado) mostrarDetalle(actualizado);
            }
            proveedorActual = datos.proveedor || proveedorActual;
        } catch (error) {
            errorFormulario.textContent = error.message;
            errorFormulario.hidden = false;
        } finally {
            botonGuardar.disabled = false;
        }
    });

    dialogoFormulario.querySelectorAll('[data-cerrar-formulario]').forEach(boton => {
        boton.addEventListener('click', () => dialogoFormulario.close());
    });
    dialogoDetalle.querySelectorAll('[data-cerrar-detalle]').forEach(boton => {
        boton.addEventListener('click', () => dialogoDetalle.close());
    });
    dialogoEliminar.querySelectorAll('[data-cancelar-eliminar-proveedor]').forEach(boton => {
        boton.addEventListener('click', () => dialogoEliminar.close());
    });
    dialogoEliminar.addEventListener('close', () => {
        proveedorPendienteEliminar = null;
        errorEliminar.hidden = true;
        errorEliminar.textContent = '';
    });

    [dialogoFormulario, dialogoDetalle, dialogoEliminar].forEach(dialogo => {
        dialogo.addEventListener('click', event => {
            if (event.target === dialogo) dialogo.close();
        });
    });

    cargarProveedores();
});
