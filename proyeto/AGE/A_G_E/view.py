import json
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from users.decorators import permiso_requerido
from django.contrib import messages
from django.http import JsonResponse
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_GET, require_POST, require_http_methods
from django.db import transaction
from django.db.models import F, Sum
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
import subprocess
import os
from datetime import datetime, date
import shutil
from datetime import datetime
from django.conf import settings
from django.http import HttpResponse
from users.models import UserRole, PreferenciasUsuario,  ConfiguracionImpuestos
from django.contrib.auth import logout
from .models import (
    CompanyProfile,
    Categoria,
    Cliente,
    DetalleOrdenProduccion,
    Empleado,
    Invoice,
    InvoiceItem,
    MovimientoInventario,
    OrdenProduccion,
    Producto,
    Proveedor,
)

def A_G_E(request):
    return render(request, 'A_G_E/index.html')


def login(request):
    return render(request, 'users/login.html')


def register(request):
    return render(request, 'A_G_E/register.html')


def recuperarCuenta(request):
    return render(request, 'A_G_E/recuperarCuenta.html')


@login_required
def dashboard(request):
    stock_disponible = Producto.objects.aggregate(
        total=Sum('cantidad'),
    )['total'] or 0
    context = {
        'nombre_usuario': request.user.username,
        'clientes_activos': Cliente.objects.count(),
        'stock_disponible': stock_disponible,
        'ordenes_activas': OrdenProduccion.objects.filter(
            estado__in=['Pendiente', 'En proceso'],
        ).count(),
    }
    return render(request, 'A_G_E/dashboard.html', context)


def configuracion(request):
    return render(request, 'A_G_E/configuracion.html')


@login_required
@permiso_requerido('clientes', nivel=1)
def clientes(request):
    return render(request, 'A_G_E/clientes.html')


@login_required
@permiso_requerido('facturacion', nivel=1)
def proveedores(request):
    return render(request, 'A_G_E/proveedores.html')


@login_required
@permiso_requerido('facturacion', nivel=1)
def facturacion(request):
    return render(request, 'A_G_E/facturacion.html')

@login_required
@permiso_requerido('empleados', nivel=1)
def empleados(request):
    return render(request, 'A_G_E/empleados.html')


@login_required
@permiso_requerido('inventario', nivel=1)
def inventario(request):
    return render(request, 'A_G_E/inventario.html')


@login_required
@permiso_requerido('inventario', nivel=1)
def categorias(request):
    return render(request, 'A_G_E/categorias.html')


@login_required
@permiso_requerido('produccion', nivel=1)
def produccion(request):
    return render(request, 'A_G_E/produccion.html')


@login_required
@permiso_requerido('estadisticas', nivel=1)
def estadisticas(request):
    return render(request, 'A_G_E/estadisticasGenerales.html')


def notificaciones(request):
    return render(request, 'A_G_E/notificaciones.html')



def perfilEmpresa(request):
    perfil, _ = CompanyProfile.objects.get_or_create(
        pk=1,
        defaults={
            'nombre': '',
            'rnc': '',
            'correo': '',
            'direccion': '',
        },
    )
    if request.method == 'POST':
        perfil.nombre = request.POST.get('nombre-empresa', '').strip()
        perfil.rnc = request.POST.get('rnc', '').strip()
        perfil.telefono = request.POST.get('telefono', '').strip()
        perfil.correo = request.POST.get('email', '').strip()
        perfil.direccion = request.POST.get('direccion', '').strip()
        if not all((perfil.nombre, perfil.rnc, perfil.correo, perfil.direccion)):
            messages.error(request, 'Completa el nombre, RNC, correo y dirección de la empresa.')
        elif (len(perfil.nombre) > 150 or len(perfil.rnc) > 20
                or len(perfil.telefono) > 30 or len(perfil.direccion) > 255
                or len(perfil.correo) > 254):
            messages.error(request, 'Uno o más datos del perfil superan el límite permitido.')
        else:
            try:
                validate_email(perfil.correo)
            except ValidationError:
                messages.error(request, 'Introduce un correo válido para la empresa.')
            else:
                perfil.save()
                messages.success(request, 'Perfil de empresa guardado correctamente.')
                return redirect('perfilEmpresa')
    return render(request, 'A_G_E/configPerfilEmpresa.html', {'perfil': perfil})



def usuarios(request):
    usuario = request.user

    if request.method == 'POST':
        username = request.POST.get('username', '').strip()
        email = request.POST.get('email', '').strip()

        if username and email:
            usuario.username = username
            usuario.email = email
            usuario.save()

    return render(request, 'A_G_E/configUsuario.html', {
        'usuario': usuario
    })

def preferencias(request):
    preferencias, creado = PreferenciasUsuario.objects.get_or_create(
        usuario=request.user
    )
    if request.method == 'POST':

        idioma = request.POST.get('idioma')
        moneda = request.POST.get('moneda')
        tema = request.POST.get('tema')

        if idioma in ['es', 'en', 'fr'] and moneda in ['dop', 'usd'] and tema in ['claro', 'oscuro']:
            preferencias.idioma = idioma
            preferencias.moneda = moneda
            preferencias.tema = tema
            preferencias.inicio_automatico = (
                request.POST.get('inicio-automatico') == 'on')
            preferencias.save()
            return redirect('preferencias')
    return render(request, 'A_G_E/preferencias.html', {'preferencias': preferencias})


@login_required
def impuestos(request):
    configuracion, creado = ConfiguracionImpuestos.objects.get_or_create(
        usuario=request.user)

    if request.method == 'POST':
        comprobantes = request.POST.get('comprobantes')

        if comprobantes in ['hab', 'des']:
            configuracion.comprobantes = comprobantes
            configuracion.save()

        return redirect('impuestos')

    return render(request,'A_G_E/configImpuestos.html',{'configuracion': configuracion})


def respaldos(request):
    return render(request, 'A_G_E/configRespaldos.html')


def seguridad(request):
    return render(request, 'A_G_E/configSeguridad.html')


def acercade(request):
    return render(request, 'A_G_E/configAcercaDe.html')


@login_required
@permiso_requerido('clientes', nivel=2)
def aclientes(request):
    return render(request, 'A_G_E/aniadirCliente.html')


@login_required
@permiso_requerido('clientes', nivel=1)
def verclientes(request):
    return render(request, 'A_G_E/verCliente.html')


@login_required
@permiso_requerido('empleados', nivel=1)
def verempleados(request):
    return render(request, 'A_G_E/verEmpleado.html')

@login_required
@permiso_requerido('facturacion', nivel=2)
def afactura(request):
    return render(request, 'A_G_E/agregarFactura.html', {
        'perfil_empresa': CompanyProfile.objects.filter(pk=1).first(),
    })


def _invoice_json(factura):
    return {
        'id': factura.pk,
        'numero': factura.numero,
        'tipo': factura.tipo,
        'empresa': {
            'nombre': factura.empresa_nombre,
            'rnc': factura.empresa_rnc,
            'direccion': factura.empresa_direccion,
            'correo': factura.empresa_correo,
        },
        'cliente': factura.cliente,
        'rnc': factura.rnc,
        'direccion': factura.direccion,
        'correo': factura.correo,
        'comprobante_fiscal': factura.comprobante_fiscal,
        'metodoPago': factura.metodo_pago,
        'estado': factura.estado,
        'tasa_impuesto': str(factura.tasa_impuesto),
        'subtotal': str(factura.subtotal),
        'impuesto': str(factura.impuesto),
        'iva': str(factura.impuesto),
        'total': str(factura.total),
        'fecha': factura.fecha.date().isoformat(),
        'items': [
            {
                'producto': item.producto,
                'cantidad': item.cantidad,
                'precio': str(item.precio_unitario),
                'total': str(item.importe),
            }
            for item in factura.items.all()
        ],
    }


@require_GET
def facturas_api(request):
    facturas = Invoice.objects.prefetch_related('items').all()
    return JsonResponse({'facturas': [_invoice_json(factura) for factura in facturas]})


@require_POST
def crear_factura_api(request):
    try:
        payload = json.loads(request.body.decode('utf-8'))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return JsonResponse({'error': 'La solicitud no contiene JSON válido.'}, status=400)

    if not isinstance(payload, dict):
        return JsonResponse({'error': 'Los datos de la factura tienen un formato inválido.'}, status=400)

    tipo = payload.get('tipo')
    if not isinstance(tipo, str) or tipo not in {'normal', 'credito'}:
        return JsonResponse({'error': 'Selecciona un tipo de factura válido.'}, status=400)

    required = ('cliente', 'direccion', 'correo', 'metodo_pago')
    values = {key: str(payload.get(key, '')).strip() for key in required}
    values['rnc'] = str(payload.get('rnc', '')).strip()
    if not all(values[key] for key in required):
        return JsonResponse({'error': 'Completa todos los datos del cliente y el método de pago.'}, status=400)
    if tipo == 'credito' and not values['rnc']:
        return JsonResponse({'error': 'El RNC del cliente es obligatorio para la factura de crédito fiscal.'}, status=400)
    if (len(values['cliente']) > 150 or len(values['rnc']) > 20
            or len(values['direccion']) > 255):
        return JsonResponse({'error': 'Uno o más datos del cliente son demasiado largos.'}, status=400)
    if values['metodo_pago'] not in {'tarjeta', 'transferencia', 'efectivo', 'digital'}:
        return JsonResponse({'error': 'Selecciona un método de pago válido.'}, status=400)
    if len(values['correo']) > 254:
        return JsonResponse({'error': 'El correo del cliente es demasiado largo.'}, status=400)
    try:
        validate_email(values['correo'])
    except ValidationError:
        return JsonResponse({'error': 'Introduce un correo válido para el cliente.'}, status=400)
    if payload.get('confirmacion_cotizacion') is not True:
        return JsonResponse({'error': 'Cotiza y confirma los datos antes de generar la factura.'}, status=400)
    try:
        tasa = Decimal(str(payload.get('tasa_impuesto')))
    except (InvalidOperation, TypeError, ValueError):
        return JsonResponse({'error': 'La tasa de impuesto debe ser 16% o 18%.'}, status=400)
    if not tasa.is_finite() or tasa not in {Decimal('16'), Decimal('18')}:
        return JsonResponse({'error': 'La tasa de impuesto debe ser 16% o 18%.'}, status=400)

    items_payload = payload.get('items')
    if not isinstance(items_payload, list) or not items_payload:
        return JsonResponse({'error': 'Agrega al menos un artículo a la factura.'}, status=400)

    items = []
    subtotal = Decimal('0.00')
    try:
        for item in items_payload:
            if not isinstance(item, dict):
                raise ValueError
            nombre = str(item.get('producto', '')).strip()
            cantidad_decimal = Decimal(str(item.get('cantidad')))
            if not cantidad_decimal.is_finite() or cantidad_decimal != cantidad_decimal.to_integral_value():
                raise ValueError
            cantidad = int(cantidad_decimal)
            precio = Decimal(str(item.get('precio')))
            if (not nombre or len(nombre) > 150 or cantidad < 1 or cantidad > 2147483647
                    or precio < 0 or not precio.is_finite() or precio > Decimal('9999999999.99')):
                raise ValueError
            importe = (precio * cantidad).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            producto_id = item.get('producto_id')
            if producto_id is not None:
                try:
                    producto_rel = Producto.objects.filter(pk=int(producto_id)).first()
                except (TypeError, ValueError):
                    raise ValueError
                if producto_rel is None or producto_rel.nombre != nombre:
                    raise ValueError
            else:
                producto_rel = Producto.objects.filter(nombre__iexact=nombre).first()
            items.append((nombre, cantidad, precio.quantize(Decimal('0.01')), importe, producto_rel))
            subtotal += importe
            if subtotal > Decimal('9999999999.99'):
                raise ValueError
    except (InvalidOperation, TypeError, ValueError, OverflowError):
        return JsonResponse({'error': 'Revisa los nombres, cantidades y precios de los artículos.'}, status=400)

    perfil = CompanyProfile.objects.filter(pk=1).first()
    if not perfil or not all((perfil.nombre, perfil.rnc, perfil.correo, perfil.direccion)):
        return JsonResponse({'error': 'Primero completa y guarda el perfil de la empresa.'}, status=400)
    comprobante_fiscal = values['rnc'] if tipo == 'credito' else perfil.rnc

    subtotal = subtotal.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
    impuesto = (subtotal * tasa / Decimal('100')).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
    total = subtotal + impuesto
    estado = payload.get('estado', 'Pendiente')
    if not isinstance(estado, str) or estado not in {'Pendiente', 'Pagada'}:
        return JsonResponse({'error': 'Selecciona un estado de pago válido.'}, status=400)

    with transaction.atomic():
        for _nombre, cantidad, _precio, _importe, producto_rel in items:
            if producto_rel and not Producto.objects.filter(
                pk=producto_rel.pk,
                cantidad__gte=cantidad,
            ).update(cantidad=F('cantidad') - cantidad):
                transaction.set_rollback(True)
                return JsonResponse(
                    {'error': f'No hay suficiente stock de {producto_rel.nombre}.'},
                    status=400,
                )
        cliente_rel = Cliente.objects.filter(nombre__iexact=values['cliente']).first()
        if cliente_rel is None and values['rnc']:
            cliente_rel = Cliente.objects.filter(rnc=values['rnc']).first()
        factura = Invoice.objects.create(
            empresa_nombre=perfil.nombre,
            empresa_rnc=perfil.rnc,
            empresa_direccion=perfil.direccion,
            empresa_correo=perfil.correo,
            tipo=payload['tipo'],
            cliente=values['cliente'],
            cliente_rel=cliente_rel,
            rnc=values['rnc'],
            direccion=values['direccion'],
            correo=values['correo'],
            comprobante_fiscal=comprobante_fiscal,
            metodo_pago=values['metodo_pago'],
            estado=estado,
            tasa_impuesto=tasa,
            subtotal=subtotal,
            impuesto=impuesto,
            total=total,
        )
        InvoiceItem.objects.bulk_create([
            InvoiceItem(
                factura=factura,
                producto=nombre,
                producto_rel=producto_rel,
                cantidad=cantidad,
                precio_unitario=precio,
                importe=importe,
            )
            for nombre, cantidad, precio, importe, producto_rel in items
        ])
        for _nombre, cantidad, _precio, _importe, producto_rel in items:
            if producto_rel:
                MovimientoInventario.objects.create(
                    producto=producto_rel,
                    tipo='salida',
                    cantidad=cantidad,
                    motivo=f'Factura {factura.numero}',
                )

    factura = Invoice.objects.prefetch_related('items').get(pk=factura.pk)
    return JsonResponse({'factura': _invoice_json(factura)}, status=201)


@require_http_methods(['PATCH', 'DELETE'])
def factura_api_detalle(request, factura_id):
    factura = get_object_or_404(Invoice, pk=factura_id)
    if request.method == 'DELETE':
        factura.delete()
        return JsonResponse({'ok': True})

    try:
        payload = json.loads(request.body.decode('utf-8'))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return JsonResponse({'error': 'La solicitud no contiene JSON válido.'}, status=400)
    estado = payload.get('estado') if isinstance(payload, dict) else None
    if not isinstance(estado, str) or estado not in {'Pendiente', 'Pagada', 'Anulada'}:
        return JsonResponse({'error': 'El estado de factura no es válido.'}, status=400)
    factura.estado = estado
    factura.save(update_fields=['estado'])
    return JsonResponse({'factura': _invoice_json(factura)})

@login_required
@permiso_requerido('empleados', nivel=2)
def aempleado(request):
    return render(request, 'A_G_E/agregarEmpleado.html')


@login_required
@permiso_requerido('inventario', nivel=2)
def aproducto(request):
    return render(request, 'A_G_E/agregarProducto.html')

@login_required
@permiso_requerido('produccion', nivel=2)
def aorden(request):
    return render(request, 'A_G_E/agregarOrden.html')

@login_required
def dashboard_view(request):
    user_roles = UserRole.objects.filter(user_id=request.user)

    permissions = {
        'clientes': 0,
        'facturacion': 0,
        'empleado': 0,
        'inventario': 0,
        'produccion': 0,
        'estadisticas': 0,
        'impuestos': 0,
        'empresa': 0,
        'usuarios': 0,
        'respaldos': 0,
        'seguridad': 0,
    }
    for user_role in user_roles:
        role = user_role.role
        for module in permissions.keys():
            current_permissions = getattr(role,module)
            if current_permissions > permissions[module]:
                permissions[module] = current_permissions
    context = {
        'user': request.user,
        'permissions': permissions,
        'roles': [ur.role.role_name for ur in user_roles],
    }
    return render(request, 'A_G_E/dashboard.html', context)
@login_required
def logout_view(request):
    logout(request)
    return redirect('login')


def _json_payload(request):
    try:
        payload = json.loads(request.body.decode('utf-8'))
        return payload if isinstance(payload, dict) else None
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None


def _cliente_json(cliente):
    return {
        'id': cliente.pk,
        'nombre': cliente.nombre,
        'rnc': cliente.rnc,
        'telefono': cliente.telefono,
        'correo': cliente.correo,
        'direccion': cliente.direccion,
        'ubicacion': cliente.ubicacion or cliente.direccion,
        'fechaRegistro': (
            cliente.fecha_registro.isoformat()
            if hasattr(cliente.fecha_registro, 'isoformat')
            else str(cliente.fecha_registro or '')
        ),
        'descripcion': cliente.descripcion,
    }


@require_http_methods(['GET', 'POST', 'PATCH', 'DELETE'])
def clientes_api(request):
    if request.method == 'DELETE':
        payload = _json_payload(request)
        cliente_id = payload.get('id') if payload else None
        cliente = get_object_or_404(Cliente, pk=cliente_id)
        cliente.delete()
        return JsonResponse({'eliminado': True})

    if request.method == 'PATCH':
        payload = _json_payload(request)
        if payload is None:
            return JsonResponse({'error': 'Los datos del cliente no tienen formato JSON válido.'}, status=400)
        cliente = get_object_or_404(Cliente, pk=payload.get('id'))
        nombre = str(payload.get('nombre', cliente.nombre)).strip()
        correo = str(payload.get('correo', cliente.correo)).strip()
        if not nombre or len(nombre) > 150:
            return JsonResponse({'error': 'El nombre del cliente es obligatorio y no puede superar 150 caracteres.'}, status=400)
        if correo:
            try:
                validate_email(correo)
            except ValidationError:
                return JsonResponse({'error': 'Introduce un correo válido para el cliente.'}, status=400)
        cliente.nombre = nombre
        cliente.telefono = str(payload.get('telefono', cliente.telefono)).strip()[:30]
        cliente.correo = correo
        cliente.ubicacion = str(payload.get('ubicacion', cliente.ubicacion)).strip()[:255]
        cliente.direccion = cliente.ubicacion
        fecha = str(payload.get('fechaRegistro', '')).strip()
        if fecha:
            try:
                cliente.fecha_registro = date.fromisoformat(fecha)
            except ValueError:
                return JsonResponse({'error': 'La fecha de registro no es válida.'}, status=400)
        else:
            cliente.fecha_registro = None
        cliente.descripcion = str(payload.get('descripcion', cliente.descripcion)).strip()
        cliente.save()
        return JsonResponse({'cliente': _cliente_json(cliente)})

    if request.method == 'GET':
        return JsonResponse({'clientes': [_cliente_json(cliente) for cliente in Cliente.objects.all()]})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos del cliente no tienen formato JSON válido.'}, status=400)
    nombre = str(payload.get('nombre', '')).strip()
    if not nombre or len(nombre) > 150:
        return JsonResponse({'error': 'El nombre del cliente es obligatorio y no puede superar 150 caracteres.'}, status=400)
    correo = str(payload.get('correo', '')).strip()
    if correo:
        try:
            validate_email(correo)
        except ValidationError:
            return JsonResponse({'error': 'Introduce un correo válido para el cliente.'}, status=400)
    fecha_texto = str(payload.get('fechaRegistro', '')).strip()
    try:
        fecha_registro = date.fromisoformat(fecha_texto) if fecha_texto else None
    except ValueError:
        return JsonResponse({'error': 'La fecha de registro no es válida.'}, status=400)
    cliente = Cliente.objects.create(
        nombre=nombre,
        rnc=str(payload.get('rnc', '')).strip()[:20],
        telefono=str(payload.get('telefono', '')).strip()[:30],
        correo=correo,
        direccion=str(payload.get('direccion', payload.get('ubicacion', ''))).strip()[:255],
        ubicacion=str(payload.get('ubicacion', '')).strip()[:255],
        fecha_registro=fecha_registro,
        descripcion=str(payload.get('descripcion', '')).strip(),
    )
    return JsonResponse({'cliente': _cliente_json(cliente)}, status=201)


def _empleado_json(empleado):
    return {
        'id': empleado.pk,
        'identificador': f'EMP-{empleado.pk:03d}',
        'idEmpleado': f'EMP-{empleado.pk:03d}',
        'nombre': empleado.nombre,
        'telefono': empleado.telefono,
        'correo': empleado.correo,
        'identificacion': empleado.identificacion,
        'area': empleado.area,
        'horario': empleado.horario,
        'descripcion': empleado.descripcion,
        'estado': empleado.estado,
    }


@require_http_methods(['GET', 'POST', 'PATCH', 'DELETE'])
def empleados_api(request):
    if request.method == 'GET':
        return JsonResponse({'empleados': [_empleado_json(item) for item in Empleado.objects.all()]})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos del empleado no tienen formato JSON válido.'}, status=400)

    if request.method == 'DELETE':
        empleado = get_object_or_404(Empleado, pk=payload.get('id'))
        empleado.delete()
        return JsonResponse({'eliminado': True})

    nombre = str(payload.get('nombre', '')).strip()
    correo = str(payload.get('correo', '')).strip()
    if not nombre or len(nombre) > 150:
        return JsonResponse({'error': 'El nombre del empleado es obligatorio y no puede superar 150 caracteres.'}, status=400)
    if correo:
        try:
            validate_email(correo)
        except ValidationError:
            return JsonResponse({'error': 'Introduce un correo válido para el empleado.'}, status=400)

    values = {
        'nombre': nombre,
        'telefono': str(payload.get('telefono', '')).strip()[:30],
        'correo': correo,
        'identificacion': str(payload.get('identificacion', '')).strip()[:30],
        'area': str(payload.get('area', 'Otra')).strip(),
        'horario': str(payload.get('horario', '')).strip()[:20],
        'descripcion': str(payload.get('descripcion', '')).strip(),
        'estado': str(payload.get('estado', 'Activo')).strip() or 'Activo',
    }
    if request.method == 'PATCH':
        empleado = get_object_or_404(Empleado, pk=payload.get('id'))
        for campo, valor in values.items():
            setattr(empleado, campo, valor)
        empleado.save()
        return JsonResponse({'empleado': _empleado_json(empleado)})

    empleado = Empleado.objects.create(**values)
    return JsonResponse({'empleado': _empleado_json(empleado)}, status=201)


def _proveedor_json(proveedor):
    return {
        'id': proveedor.pk,
        'nombre': proveedor.nombre,
        'telefono': proveedor.telefono,
        'direccion': proveedor.direccion,
        'correo': proveedor.correo,
    }


@require_http_methods(['GET', 'POST', 'PATCH', 'DELETE'])
def proveedores_api(request):
    if request.method == 'GET':
        return JsonResponse({
            'proveedores': [_proveedor_json(proveedor) for proveedor in Proveedor.objects.all()]
        })

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos del proveedor no tienen formato JSON válido.'}, status=400)

    if request.method in {'PATCH', 'DELETE'}:
        try:
            proveedor_id = int(payload.get('id', 0))
        except (TypeError, ValueError):
            proveedor_id = 0
        proveedor = get_object_or_404(Proveedor, pk=proveedor_id)
        if request.method == 'DELETE':
            proveedor.delete()
            return JsonResponse({'eliminado': True})

        nombre = str(payload.get('nombre', proveedor.nombre)).strip()
        telefono = str(payload.get('telefono', proveedor.telefono)).strip()
        direccion = str(payload.get('direccion', proveedor.direccion)).strip()
        correo = str(payload.get('correo', proveedor.correo)).strip()
        if not nombre or len(nombre) > 150:
            return JsonResponse({'error': 'El nombre del proveedor es obligatorio y no puede superar 150 caracteres.'}, status=400)
        if not direccion or len(direccion) > 255:
            return JsonResponse({'error': 'La dirección del proveedor es obligatoria y no puede superar 255 caracteres.'}, status=400)
        if not correo:
            return JsonResponse({'error': 'El correo del proveedor es obligatorio.'}, status=400)
        try:
            validate_email(correo)
        except ValidationError:
            return JsonResponse({'error': 'Introduce un correo válido para el proveedor.'}, status=400)

        proveedor.nombre = nombre
        proveedor.telefono = telefono[:30]
        proveedor.direccion = direccion
        proveedor.correo = correo
        proveedor.save(update_fields=['nombre', 'telefono', 'direccion', 'correo'])
        return JsonResponse({'proveedor': _proveedor_json(proveedor)})

    nombre = str(payload.get('nombre', '')).strip()
    telefono = str(payload.get('telefono', '')).strip()
    direccion = str(payload.get('direccion', '')).strip()
    correo = str(payload.get('correo', '')).strip()
    if not nombre or len(nombre) > 150:
        return JsonResponse({'error': 'El nombre del proveedor es obligatorio y no puede superar 150 caracteres.'}, status=400)
    if not direccion or len(direccion) > 255:
        return JsonResponse({'error': 'La dirección del proveedor es obligatoria y no puede superar 255 caracteres.'}, status=400)
    if not correo:
        return JsonResponse({'error': 'El correo del proveedor es obligatorio.'}, status=400)
    try:
        validate_email(correo)
    except ValidationError:
        return JsonResponse({'error': 'Introduce un correo válido para el proveedor.'}, status=400)

    proveedor = Proveedor.objects.create(
        nombre=nombre,
        telefono=telefono[:30],
        direccion=direccion,
        correo=correo,
    )
    return JsonResponse({'proveedor': _proveedor_json(proveedor)}, status=201)


@require_http_methods(['PATCH', 'DELETE'])
def proveedor_api_detalle(request, proveedor_id):
    proveedor = get_object_or_404(Proveedor, pk=proveedor_id)

    if request.method == 'DELETE':
        proveedor.delete()
        return JsonResponse({'eliminado': True})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos del proveedor no tienen formato JSON válido.'}, status=400)

    nombre = str(payload.get('nombre', proveedor.nombre)).strip()
    telefono = str(payload.get('telefono', proveedor.telefono)).strip()
    direccion = str(payload.get('direccion', proveedor.direccion)).strip()
    correo = str(payload.get('correo', proveedor.correo)).strip()
    if not nombre or len(nombre) > 150:
        return JsonResponse({'error': 'El nombre del proveedor es obligatorio y no puede superar 150 caracteres.'}, status=400)
    if not direccion or len(direccion) > 255:
        return JsonResponse({'error': 'La dirección del proveedor es obligatoria y no puede superar 255 caracteres.'}, status=400)
    if not correo:
        return JsonResponse({'error': 'El correo del proveedor es obligatorio.'}, status=400)
    try:
        validate_email(correo)
    except ValidationError:
        return JsonResponse({'error': 'Introduce un correo válido para el proveedor.'}, status=400)

    proveedor.nombre = nombre
    proveedor.telefono = telefono[:30]
    proveedor.direccion = direccion
    proveedor.correo = correo
    proveedor.save(update_fields=['nombre', 'telefono', 'direccion', 'correo'])
    return JsonResponse({'proveedor': _proveedor_json(proveedor)})


@require_http_methods(['GET', 'POST'])
def categorias_api(request):
    if request.method == 'GET':
        return JsonResponse({'categorias': [
            {'id': categoria.pk, 'nombre': categoria.nombre}
            for categoria in Categoria.objects.all()
        ]})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos de la categoría no tienen formato JSON válido.'}, status=400)
    nombre = str(payload.get('nombre', '')).strip()
    if not nombre or len(nombre) > 100:
        return JsonResponse({'error': 'El nombre de la categoría es obligatorio y no puede superar 100 caracteres.'}, status=400)
    categoria, creada = Categoria.objects.get_or_create(nombre=nombre)
    return JsonResponse({'categoria': {'id': categoria.pk, 'nombre': categoria.nombre}}, status=201 if creada else 200)


@require_http_methods(['PATCH', 'DELETE'])
def categoria_api_detalle(request, categoria_id):
    categoria = get_object_or_404(Categoria, pk=categoria_id)

    if request.method == 'DELETE':
        categoria.delete()
        return JsonResponse({'eliminado': True})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos de la categoría no tienen formato JSON válido.'}, status=400)
    nombre = str(payload.get('nombre', '')).strip()
    if not nombre or len(nombre) > 100:
        return JsonResponse({'error': 'El nombre de la categoría es obligatorio y no puede superar 100 caracteres.'}, status=400)
    if Categoria.objects.filter(nombre__iexact=nombre).exclude(pk=categoria.pk).exists():
        return JsonResponse({'error': 'Ya existe una categoría con ese nombre.'}, status=400)

    categoria.nombre = nombre
    categoria.save(update_fields=['nombre'])
    return JsonResponse({'categoria': {'id': categoria.pk, 'nombre': categoria.nombre}})


@require_http_methods(['GET', 'POST', 'DELETE'])
def productos_api(request):
    if request.method == 'DELETE':
        payload = _json_payload(request)
        if payload is None:
            return JsonResponse({'error': 'Los datos de eliminación no tienen formato JSON válido.'}, status=400)
        producto_id = payload.get('id')
        producto = get_object_or_404(Producto, pk=producto_id)
        producto.delete()
        return JsonResponse({'eliminado': True})

    if request.method == 'GET':
        return JsonResponse({'productos': [{
            'id': producto.pk,
            'nombre': producto.nombre,
            'descripcion': producto.descripcion,
            'categoria': producto.categoria,
            'proveedor': producto.proveedor,
            'precio': str(producto.precio),
            'cantidad': producto.cantidad,
            'estado': producto.estado,
        } for producto in Producto.objects.all()]})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos del producto no tienen formato JSON válido.'}, status=400)
    nombre = str(payload.get('nombre', '')).strip()
    categoria = str(payload.get('categoria', '')).strip()
    if not nombre or len(nombre) > 150 or not categoria or len(categoria) > 100:
        return JsonResponse({'error': 'Completa el nombre y la categoría del producto.'}, status=400)
    try:
        precio = Decimal(str(payload.get('precio', '0')))
        cantidad = int(payload.get('cantidad', 0))
    except (InvalidOperation, TypeError, ValueError):
        return JsonResponse({'error': 'El precio o la cantidad no son válidos.'}, status=400)
    if not precio.is_finite() or precio < 0 or cantidad < 0:
        return JsonResponse({'error': 'El precio y la cantidad deben ser valores positivos.'}, status=400)

    Categoria.objects.get_or_create(nombre=categoria)
    producto = Producto.objects.create(
        nombre=nombre,
        descripcion=str(payload.get('descripcion', '')).strip(),
        categoria=categoria,
        proveedor=str(payload.get('proveedor', '')).strip()[:150],
        precio=precio.quantize(Decimal('0.01')),
        cantidad=cantidad,
    )
    if cantidad:
        MovimientoInventario.objects.create(
            producto=producto,
            tipo='entrada',
            cantidad=cantidad,
            motivo='Stock inicial',
        )
    return JsonResponse({'producto': {
        'id': producto.pk,
        'nombre': producto.nombre,
        'categoria': producto.categoria,
        'precio': str(producto.precio),
        'cantidad': producto.cantidad,
        'estado': producto.estado,
    }}, status=201)


@require_http_methods(['PATCH', 'DELETE'])
def producto_api_detalle(request, producto_id):
    producto = get_object_or_404(Producto, pk=producto_id)

    if request.method == 'DELETE':
        producto.delete()
        return JsonResponse({'eliminado': True})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos del producto no tienen formato JSON válido.'}, status=400)

    nombre = str(payload.get('nombre', producto.nombre)).strip()
    categoria = str(payload.get('categoria', producto.categoria)).strip()
    try:
        precio = Decimal(str(payload.get('precio', producto.precio)))
        cantidad = int(payload.get('cantidad', producto.cantidad))
    except (InvalidOperation, TypeError, ValueError):
        return JsonResponse({'error': 'El precio o la cantidad no son válidos.'}, status=400)
    if not nombre or len(nombre) > 150 or not categoria or len(categoria) > 100:
        return JsonResponse({'error': 'Completa el nombre y la categoría del producto.'}, status=400)
    if not precio.is_finite() or precio < 0 or cantidad < 0:
        return JsonResponse({'error': 'El precio y la cantidad deben ser valores positivos.'}, status=400)

    Categoria.objects.get_or_create(nombre=categoria)
    producto.nombre = nombre
    producto.descripcion = str(payload.get('descripcion', producto.descripcion)).strip()
    producto.categoria = categoria
    producto.proveedor = str(payload.get('proveedor', producto.proveedor)).strip()[:150]
    producto.precio = precio.quantize(Decimal('0.01'))
    producto.cantidad = cantidad
    producto.save()
    return JsonResponse({'producto': {
        'id': producto.pk,
        'nombre': producto.nombre,
        'descripcion': producto.descripcion,
        'categoria': producto.categoria,
        'proveedor': producto.proveedor,
        'precio': str(producto.precio),
        'cantidad': producto.cantidad,
        'estado': producto.estado,
    }})


@require_http_methods(['GET', 'POST'])
def movimientos_inventario_api(request, producto_id):
    if request.method == 'GET':
        producto = get_object_or_404(Producto, pk=producto_id)
        return JsonResponse({'movimientos': [{
            'id': movimiento.pk,
            'tipo': movimiento.tipo,
            'cantidad': movimiento.cantidad,
            'motivo': movimiento.motivo,
            'fecha': movimiento.fecha.isoformat(),
        } for movimiento in producto.movimientos.all()]})

    producto = get_object_or_404(Producto, pk=producto_id)
    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos del movimiento no tienen formato JSON válido.'}, status=400)
    tipo = str(payload.get('tipo', '')).strip()
    try:
        cantidad = int(payload.get('cantidad', 0))
    except (TypeError, ValueError):
        return JsonResponse({'error': 'La cantidad del movimiento no es válida.'}, status=400)
    if tipo not in {'entrada', 'salida', 'ajuste'} or cantidad < 0:
        return JsonResponse({'error': 'Selecciona un tipo válido y una cantidad positiva.'}, status=400)
    if tipo == 'entrada':
        nuevo_stock = producto.cantidad + cantidad
    elif tipo == 'salida':
        nuevo_stock = producto.cantidad - cantidad
        if nuevo_stock < 0:
            return JsonResponse({'error': 'No hay suficiente stock para realizar la salida.'}, status=400)
    else:
        nuevo_stock = cantidad

    with transaction.atomic():
        producto.cantidad = nuevo_stock
        producto.save(update_fields=['cantidad'])
        movimiento = MovimientoInventario.objects.create(
            producto=producto,
            tipo=tipo,
            cantidad=cantidad,
            motivo=str(payload.get('motivo', '')).strip()[:255],
        )
    return JsonResponse({'producto': {
        'id': producto.pk,
        'cantidad': producto.cantidad,
        'estado': producto.estado,
    }, 'movimiento': {
        'tipo': movimiento.tipo,
        'cantidad': movimiento.cantidad,
        'motivo': movimiento.motivo,
    }})


@require_http_methods(['GET', 'POST'])
def ordenes_produccion_api(request):
    if request.method == 'GET':
        return JsonResponse({'ordenes': [
            {
                'id': orden.pk,
                'numero': orden.numero,
                'responsable': orden.responsable,
                'materia_prima': orden.materia_prima,
                'estado': orden.estado,
                'horas_estimadas': str(orden.horas_estimadas),
                'horasTotal': str(orden.horas_estimadas),
                'costo_estimado': str(orden.costo_estimado),
                'costoTotal': str(orden.costo_estimado),
                'fecha': orden.fecha.date().isoformat(),
                'items': [{
                    'producto': item.producto.nombre,
                    'producto_id': item.producto_id,
                    'cantidad': item.cantidad,
                    'materiaPrima': orden.materia_prima,
                    'horas': str(orden.horas_estimadas),
                    'costo_unitario': str(item.costo_unitario),
                    'importe': str(item.importe),
                    'total': str(item.importe),
                } for item in orden.items.select_related('producto')],
            }
            for orden in OrdenProduccion.objects.prefetch_related('items__producto').all()
        ]})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos de la orden no tienen formato JSON válido.'}, status=400)
    responsable = str(payload.get('responsable', '')).strip()
    materia = str(payload.get('materia_prima', '')).strip()
    if not responsable or not materia or len(responsable) > 150 or len(materia) > 255:
        return JsonResponse({'error': 'Completa responsable y materia prima (máximo 150 y 255 caracteres).'}, status=400)
    items_payload = payload.get('items')
    if not isinstance(items_payload, list) or not items_payload:
        return JsonResponse({'error': 'Agrega al menos un producto a la orden.'}, status=400)

    try:
        horas = Decimal(str(payload.get('horas_estimadas', 0)))
        if not horas.is_finite() or horas < 0 or horas > Decimal('999999.99'):
            raise InvalidOperation
        items = []
        costo_total = Decimal('0.00')
        for item in items_payload:
            if not isinstance(item, dict):
                raise ValueError
            producto = Producto.objects.get(pk=int(item['producto_id']))
            cantidad = int(item['cantidad'])
            costo = Decimal(str(item['costo_unitario']))
            if (cantidad < 1 or cantidad > 2147483647 or costo < 0 or not costo.is_finite()
                    or costo > Decimal('9999999999.99')):
                raise ValueError
            importe = (costo * cantidad).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            costo_total += importe
            if costo_total > Decimal('9999999999.99'):
                raise ValueError
            items.append((producto, cantidad, costo.quantize(Decimal('0.01')), importe))
    except (Producto.DoesNotExist, KeyError, InvalidOperation, TypeError, ValueError, OverflowError):
        return JsonResponse({'error': 'Revisa los productos, cantidades y costos de la orden.'}, status=400)

    estado = str(payload.get('estado', 'En proceso'))
    if estado not in {'Pendiente', 'En proceso', 'Terminado', 'Completada', 'Anulada'}:
        return JsonResponse({'error': 'El estado de la orden no es válido.'}, status=400)
    with transaction.atomic():
        orden = OrdenProduccion.objects.create(
            responsable=responsable,
            materia_prima=materia,
            estado=estado,
            horas_estimadas=horas,
            costo_estimado=costo_total,
        )
        DetalleOrdenProduccion.objects.bulk_create([
            DetalleOrdenProduccion(
                orden=orden,
                producto=producto,
                cantidad=cantidad,
                costo_unitario=costo,
                importe=importe,
            )
            for producto, cantidad, costo, importe in items
        ])
        if estado in {'Terminado', 'Completada'}:
            for producto, cantidad, _costo, _importe in items:
                producto.cantidad += cantidad
                producto.save(update_fields=['cantidad'])
                MovimientoInventario.objects.create(
                    producto=producto,
                    tipo='entrada',
                    cantidad=cantidad,
                    motivo=f'Producción completada: {orden.numero}',
                )

    return JsonResponse({'orden': {
        'id': orden.pk,
        'numero': orden.numero,
        'responsable': orden.responsable,
        'materia_prima': orden.materia_prima,
        'estado': orden.estado,
        'horas_estimadas': str(orden.horas_estimadas),
        'horasTotal': str(orden.horas_estimadas),
        'costo_estimado': str(orden.costo_estimado),
        'costoTotal': str(orden.costo_estimado),
        'fecha': orden.fecha.date().isoformat(),
        'items': [{
            'producto': item.producto.nombre,
            'producto_id': item.producto_id,
            'cantidad': item.cantidad,
            'materiaPrima': orden.materia_prima,
            'horas': str(orden.horas_estimadas),
            'costo_unitario': str(item.costo_unitario),
            'importe': str(item.importe),
            'total': str(item.importe),
        } for item in orden.items.select_related('producto')],
    }}, status=201)


@require_http_methods(['PATCH', 'DELETE'])
def orden_produccion_api_detalle(request, orden_id):
    orden = get_object_or_404(
        OrdenProduccion.objects.prefetch_related('items__producto'),
        pk=orden_id,
    )
    if request.method == 'DELETE':
        if orden.estado in {'Terminado', 'Completada'}:
            return JsonResponse(
                {'error': 'No se puede eliminar una orden completada porque su producción ya está en inventario.'},
                status=409,
            )
        orden.delete()
        return JsonResponse({'ok': True})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos de la orden no tienen formato JSON válido.'}, status=400)
    estado = payload.get('estado')
    if not isinstance(estado, str) or estado not in {'Pendiente', 'En proceso', 'Terminado', 'Completada', 'Anulada'}:
        return JsonResponse({'error': 'El estado de la orden no es válido.'}, status=400)
    if orden.estado in {'Terminado', 'Completada', 'Anulada'}:
        return JsonResponse({'error': 'Una orden terminada o anulada no puede reabrirse ni cambiarse.'}, status=409)

    with transaction.atomic():
        orden.estado = estado
        orden.save(update_fields=['estado'])
        if estado in {'Terminado', 'Completada'}:
            for item in orden.items.select_related('producto'):
                producto = item.producto
                producto.cantidad += item.cantidad
                producto.save(update_fields=['cantidad'])
                MovimientoInventario.objects.create(
                    producto=producto,
                    tipo='entrada',
                    cantidad=item.cantidad,
                    motivo=f'Producción completada: {orden.numero}',
                )
    return JsonResponse({'orden': {
        'id': orden.pk,
        'numero': orden.numero,
        'responsable': orden.responsable,
        'materia_prima': orden.materia_prima,
        'estado': orden.estado,
        'horas_estimadas': str(orden.horas_estimadas),
        'horasTotal': str(orden.horas_estimadas),
        'costo_estimado': str(orden.costo_estimado),
        'costoTotal': str(orden.costo_estimado),
        'fecha': orden.fecha.date().isoformat(),
        'items': [{
            'producto': item.producto.nombre,
            'producto_id': item.producto_id,
            'cantidad': item.cantidad,
            'materiaPrima': orden.materia_prima,
            'horas': str(orden.horas_estimadas),
            'total': str(item.importe),
        } for item in orden.items.select_related('producto')],
    }})


def error403(request, exception):
    return render(request, 'A_G_E/403.html', status=403)

# Probando simulacion de copia de seguridad

def buscar_mysqldump():
    ruta = shutil.which('mysqldump')

    if ruta:
        return ruta

    rutas = [
        r'C:\xampp\mysql\bin\mysqldump.exe',
        r'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe',
        r'C:\Program Files\MariaDB 11.0\bin\mysqldump.exe',
    ]

    for ruta in rutas:
        if os.path.isfile(ruta):
            return ruta

    return None

@login_required
def crear_respaldo(request):
    if request.method != 'POST':
        return HttpResponse(status=405)

    db = settings.DATABASES['default']

    mysqldump = buscar_mysqldump()

    if not mysqldump:
        return JsonResponse({
            'error': 'No se encontró mysqldump en este equipo.'
        }, status=500)

    comando = [
        mysqldump,
        '--host=' + db['HOST'],
        '--port=' + str(db['PORT']),
        '--user=' + db['USER'],
        '--single-transaction',
        '--default-character-set=utf8mb4',
        db['NAME']
    ]
    entorno = os.environ.copy()
    entorno['MYSQL_PWD'] = db['PASSWORD']
    try:
        resultado = subprocess.run(
            comando, capture_output=True, env=entorno, check=True)
        nombre = datetime.now().strftime('respaldo_AGE_%Y%m%d_%H%M%S.sql')
        respuesta = HttpResponse(
            resultado.stdout, content_type='application/sql')
        respuesta['Content-Disposition'] = (f'attachment; filename="{nombre}"')
        return respuesta
    except FileNotFoundError:
        return HttpResponse('No se encontró mysqldump. Comprueba la instalación de MySQL.', status=500)
    except subprocess.CalledProcessError:
        return HttpResponse('No se pudo generar el respaldo de la base de datos.', status=500)
