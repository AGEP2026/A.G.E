import json
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

from django.contrib import messages
from django.http import JsonResponse
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_GET, require_POST, require_http_methods
from django.db import transaction
from django.db.models import F, Sum
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from users.models import UserRole
from django.contrib.auth import logout
from .models import (
    CompanyProfile,
    Cliente,
    DetalleOrdenProduccion,
    Empleado,
    Invoice,
    InvoiceItem,
    MovimientoInventario,
    OrdenProduccion,
    Producto,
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


def clientes(request):
    return render(request, 'A_G_E/clientes.html')


def facturacion(request):
    return render(request, 'A_G_E/facturacion.html')


def empleados(request):
    return render(request, 'A_G_E/empleados.html')


def inventario(request):
    return render(request, 'A_G_E/inventario.html')


def produccion(request):
    return render(request, 'A_G_E/produccion.html')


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
    return render(request, 'A_G_E/configUsuario.html')


def preferencias(request):
    return render(request, 'A_G_E/preferencias.html')


def impuestos(request):
    return render(request, 'A_G_E/configImpuestos.html')


def respaldos(request):
    return render(request, 'A_G_E/configRespaldos.html')


def seguridad(request):
    return render(request, 'A_G_E/configSeguridad.html')


def acercade(request):
    return render(request, 'A_G_E/configAcercaDe.html')


def aclientes(request):
    return render(request, 'A_G_E/aniadirCliente.html')


def verclientes(request):
    return render(request, 'A_G_E/verCliente.html')


def verempleados(request):
    return render(request, 'A_G_E/verEmpleado.html')

def empleados(request):
    return render(request, 'A_G_E/empleados.html')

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

def aempleado(request):
    return render(request, 'A_G_E/agregarEmpleado.html')

def aproducto(request):
    return render(request, 'A_G_E/agregarProducto.html')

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


@require_http_methods(['GET', 'POST'])
def clientes_api(request):
    if request.method == 'GET':
        return JsonResponse({'clientes': [
            {
                'id': cliente.pk,
                'nombre': cliente.nombre,
                'rnc': cliente.rnc,
                'telefono': cliente.telefono,
                'correo': cliente.correo,
                'direccion': cliente.direccion,
                'ubicacion': cliente.direccion,
                'fechaRegistro': cliente.fecha_registro.isoformat() if cliente.fecha_registro else '',
                'descripcion': cliente.descripcion,
                'estado': cliente.estado,
            }
            for cliente in Cliente.objects.all()
        ]})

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
    ubicacion = str(payload.get('ubicacion') or payload.get('direccion') or '').strip()[:255]
    fecha_registro = str(payload.get('fechaRegistro', '')).strip() or None
    cliente = Cliente.objects.create(
        nombre=nombre,
        rnc=str(payload.get('rnc', '')).strip()[:20],
        telefono=str(payload.get('telefono', '')).strip()[:30],
        correo=correo,
        direccion=ubicacion,
        fecha_registro=fecha_registro,
        descripcion=str(payload.get('descripcion', '')).strip(),
    )
    return JsonResponse({'cliente': {
        'id': cliente.pk,
        'nombre': cliente.nombre,
        'rnc': cliente.rnc,
        'telefono': cliente.telefono,
        'correo': cliente.correo,
        'direccion': cliente.direccion,
        'ubicacion': cliente.direccion,
        'fechaRegistro': cliente.fecha_registro.isoformat() if cliente.fecha_registro else '',
        'descripcion': cliente.descripcion,
        'estado': cliente.estado,
    }}, status=201)


@require_http_methods(['DELETE'])
def cliente_api_detalle(request, cliente_id):
    cliente = get_object_or_404(Cliente, pk=cliente_id)
    cliente.delete()
    return JsonResponse({'ok': True})


@require_http_methods(['GET', 'POST'])
def empleados_api(request):
    if request.method == 'GET':
        return JsonResponse({'empleados': [
            {
                'id': emp.pk,
                'codigo': emp.codigo,
                'nombre': emp.nombre,
                'telefono': emp.telefono,
                'correo': emp.correo,
                'identificacion': emp.identificacion or '',
                'area': emp.area,
                'horario': emp.horario.strftime('%H:%M') if emp.horario else '',
                'descripcion': emp.descripcion,
                'estado': emp.estado,
            }
            for emp in Empleado.objects.all()
        ]})

    payload = _json_payload(request)
    if payload is None:
        return JsonResponse({'error': 'Los datos del empleado no tienen formato JSON válido.'}, status=400)
    nombre = str(payload.get('nombre', '')).strip()
    telefono = str(payload.get('telefono', '')).strip()
    correo = str(payload.get('correo', '')).strip()
    if not nombre or not telefono or not correo:
        return JsonResponse({'error': 'Completa los campos obligatorios del empleado.'}, status=400)
    try:
        validate_email(correo)
    except ValidationError:
        return JsonResponse({'error': 'Introduce un correo válido para el empleado.'}, status=400)

    emp = Empleado.objects.create(
        nombre=nombre[:150],
        telefono=telefono[:30],
        correo=correo,
        identificacion=str(payload.get('identificacion', '')).strip()[:30] or None,
        area=str(payload.get('area', 'Produccion')).strip()[:50] or 'Produccion',
        horario=str(payload.get('horario', '')).strip() or None,
        descripcion=str(payload.get('descripcion', '')).strip(),
    )
    return JsonResponse({'empleado': {
        'id': emp.pk,
        'codigo': emp.codigo,
        'nombre': emp.nombre,
        'area': emp.area,
        'estado': emp.estado,
    }}, status=201)


@require_http_methods(['DELETE'])
def empleado_api_detalle(request, empleado_id):
    emp = get_object_or_404(Empleado, pk=empleado_id)
    emp.delete()
    return JsonResponse({'ok': True})


@require_http_methods(['GET', 'POST'])
def productos_api(request):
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


@require_POST
def movimientos_inventario_api(request, producto_id):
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