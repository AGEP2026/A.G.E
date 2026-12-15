// CRUD visual de categorías agregado al módulo de inventario.
document.addEventListener('DOMContentLoaded', function () {
    const pagina = document.querySelector('.proveedores-main');
    const tabla = document.getElementById('categorias-body');
    const buscador = document.getElementById('buscar-categorias');
    const total = document.getElementById('total-categorias');
    const dialogo = document.getElementById('dialogo-categoria');
    const dialogoEliminar = document.getElementById('dialogo-eliminar-categoria');
    const formulario = document.getElementById('form-categoria');
    const errorFormulario = document.getElementById('error-categoria');
    const errorEliminar = document.getElementById('error-eliminar-categoria');
    if (!pagina || !tabla || !dialogo || !dialogoEliminar || !formulario) return;

    const apiUrl = pagina.dataset.apiUrl;
    const token = pagina.querySelector('[name="csrfmiddlewaretoken"]')?.value || '';
    let categorias = [];
    let categoriaEnEdicion = null;
    let categoriaPendienteEliminar = null;

    async function solicitar(url, opciones) {
        const respuesta = await fetch(url, opciones);
        let datos;
        try {
            datos = await respuesta.json();
        } catch {
            throw new Error(`El servidor no respondió en formato JSON (HTTP ${respuesta.status}).`);
        }
        if (!respuesta.ok) throw new Error(datos.error || 'No se pudo completar la operación.');
        return datos;
    }

    function mostrarMensaje(mensaje) {
        tabla.innerHTML = `<tr><td class="proveedores-vacio" colspan="2">${mensaje}</td></tr>`;
    }

    async function cargarCategorias() {
        try {
            const datos = await solicitar(apiUrl, { headers: { Accept: 'application/json' } });
            categorias = Array.isArray(datos.categorias) ? datos.categorias : [];
            mostrarCategorias();
        } catch (error) {
            total.textContent = 'No se pudieron cargar las categorías';
            mostrarMensaje(error.message);
        }
    }

    function mostrarCategorias() {
        const termino = buscador.value.trim().toLowerCase();
        const filtradas = categorias.filter(categoria =>
            categoria.nombre.toLowerCase().includes(termino)
        );
        total.textContent = `${categorias.length} ${categorias.length === 1 ? 'categoría' : 'categorías'}`;
        tabla.textContent = '';

        if (!filtradas.length) {
            mostrarMensaje(termino ? 'No se encontraron categorías.' : 'No hay categorías registradas.');
            return;
        }

        filtradas.forEach(categoria => {
            const fila = document.createElement('tr');
            const nombre = document.createElement('td');
            nombre.textContent = categoria.nombre;
            const acciones = document.createElement('td');
            acciones.className = 'proveedor-acciones';
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'proveedor-ver';
            boton.innerHTML = '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
            boton.setAttribute('aria-label', `Ver categoría ${categoria.nombre}`);
            boton.addEventListener('click', () => abrirFormulario(categoria));
            acciones.appendChild(boton);
            fila.appendChild(nombre);
            fila.appendChild(acciones);
            tabla.appendChild(fila);
        });
    }

    function abrirFormulario(categoria = null) {
        categoriaEnEdicion = categoria;
        formulario.reset();
        formulario.elements.nombre.value = categoria?.nombre || '';
        errorFormulario.hidden = true;
        document.getElementById('abrir-eliminar-categoria').hidden = !categoria;
        document.getElementById('dialogo-categoria-titulo').textContent =
            categoria ? 'Editar categoría' : 'Agregar categoría';
        document.getElementById('guardar-categoria').textContent =
            categoria ? 'Guardar cambios' : 'Guardar categoría';
        dialogo.showModal();
        formulario.elements.nombre.focus();
    }

    document.getElementById('abrir-dialogo-categoria').addEventListener('click', () => abrirFormulario());
    buscador.addEventListener('input', mostrarCategorias);

    formulario.addEventListener('submit', async event => {
        event.preventDefault();
        const nombre = formulario.elements.nombre.value.trim();
        const opciones = {
            method: categoriaEnEdicion ? 'PATCH' : 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRFToken': token
            },
            body: JSON.stringify({ nombre })
        };
        const url = categoriaEnEdicion
            ? `${apiUrl}${categoriaEnEdicion.id}/`
            : apiUrl;

        try {
            const datos = await solicitar(url, opciones);
            if (categoriaEnEdicion) {
                categorias = categorias.map(item =>
                    item.id === categoriaEnEdicion.id ? datos.categoria : item
                );
            } else {
                await cargarCategorias();
            }
            dialogo.close();
            mostrarCategorias();
        } catch (error) {
            errorFormulario.textContent = error.message;
            errorFormulario.hidden = false;
        }
    });

    document.querySelectorAll('[data-cerrar-categoria]').forEach(boton =>
        boton.addEventListener('click', () => dialogo.close())
    );

    document.getElementById('abrir-eliminar-categoria').addEventListener('click', () => {
        if (!categoriaEnEdicion) return;
        categoriaPendienteEliminar = categoriaEnEdicion;
        document.getElementById('nombre-categoria-eliminar').textContent = categoriaEnEdicion.nombre;
        errorEliminar.hidden = true;
        dialogo.close();
        dialogoEliminar.showModal();
    });

    document.querySelectorAll('[data-cancelar-eliminar-categoria]').forEach(boton =>
        boton.addEventListener('click', () => dialogoEliminar.close())
    );

    document.getElementById('confirmar-eliminar-categoria').addEventListener('click', async () => {
        if (!categoriaPendienteEliminar) return;
        try {
            await solicitar(`${apiUrl}${categoriaPendienteEliminar.id}/`, {
                method: 'DELETE',
                headers: { Accept: 'application/json', 'X-CSRFToken': token }
            });
            categorias = categorias.filter(item => item.id !== categoriaPendienteEliminar.id);
            categoriaPendienteEliminar = null;
            dialogoEliminar.close();
            mostrarCategorias();
        } catch (error) {
            errorEliminar.textContent = error.message;
            errorEliminar.hidden = false;
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && dialogo.open) dialogo.close();
    });

    cargarCategorias();
});
