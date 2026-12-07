import json

from django.test import RequestFactory, TestCase
from django.urls import reverse
from users.models import User
from . import view as views

from .models import (
    CompanyProfile,
    Cliente,
    DetalleOrdenProduccion,
    Invoice,
    InvoiceItem,
    MovimientoInventario,
    OrdenProduccion,
    Producto,
)


class InvoicePersistenceTests(TestCase):
    def setUp(self):
        CompanyProfile.objects.create(
            pk=1,
            nombre='Empresa de prueba',
            rnc='101010101',
            correo='empresa@example.com',
            direccion='Calle Principal 123',
        )

    def invoice_payload(self, tasa='18'):
        return {
            'confirmacion_cotizacion': True,
            'tipo': 'normal',
            'cliente': 'Cliente de prueba',
            'rnc': '202020202',
            'direccion': 'Calle Cliente 456',
            'correo': 'cliente@example.com',
            'comprobante_fiscal': 'B0100000001',
            'metodo_pago': 'efectivo',
            'estado': 'Pendiente',
            'tasa_impuesto': tasa,
            'items': [
                {'producto': 'Artículo A', 'cantidad': 2, 'precio': '50.00'},
            ],
        }

    def test_creates_invoice_and_lines_with_18_percent_tax(self):
        response = self.client.post(
            reverse('crear_factura_api'),
            data=json.dumps(self.invoice_payload()),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 201)
        factura = Invoice.objects.get()
        self.assertEqual(factura.empresa_nombre, 'Empresa de prueba')
        self.assertEqual(factura.subtotal, 100)
        self.assertEqual(factura.impuesto, 18)
        self.assertEqual(factura.total, 118)
        self.assertEqual(InvoiceItem.objects.filter(factura=factura).count(), 1)

    def test_accepts_16_percent_tax_and_persists_invoice_history(self):
        response = self.client.post(
            reverse('crear_factura_api'),
            data=json.dumps(self.invoice_payload('16')),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Invoice.objects.get().total, 116)
        historial = self.client.get(reverse('facturas_api'))
        self.assertEqual(historial.status_code, 200)
        self.assertEqual(
            historial.json()['facturas'][0]['numero'],
            Invoice.objects.latest('id').numero,
        )

    def test_credit_invoice_uses_client_rnc_for_fiscal_receipt(self):
        payload = self.invoice_payload()
        payload['tipo'] = 'credito'
        response = self.client.post(
            reverse('crear_factura_api'),
            data=json.dumps(payload),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 201)
        factura = Invoice.objects.get()
        self.assertEqual(factura.rnc, '202020202')
        self.assertEqual(factura.comprobante_fiscal, '202020202')

    def test_normal_invoice_uses_company_rnc_for_fiscal_receipt(self):
        payload = self.invoice_payload()
        payload['rnc'] = ''
        response = self.client.post(
            reverse('crear_factura_api'),
            data=json.dumps(payload),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 201)
        factura = Invoice.objects.get()
        self.assertEqual(factura.rnc, '')
        self.assertEqual(factura.empresa_rnc, '101010101')
        self.assertEqual(factura.comprobante_fiscal, '101010101')

    def test_credit_invoice_requires_client_rnc(self):
        payload = self.invoice_payload()
        payload['tipo'] = 'credito'
        payload['rnc'] = ''
        response = self.client.post(
            reverse('crear_factura_api'),
            data=json.dumps(payload),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(Invoice.objects.exists())

    def test_invoice_requires_quote_confirmation(self):
        payload = self.invoice_payload()
        payload.pop('confirmacion_cotizacion')
        response = self.client.post(
            reverse('crear_factura_api'),
            data=json.dumps(payload),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(Invoice.objects.exists())

    def test_invoice_product_uses_inventory_and_rejects_insufficient_stock(self):
        producto = Producto.objects.create(
            nombre='Producto de inventario',
            categoria='General',
            precio='25.00',
            cantidad=3,
        )
        payload = self.invoice_payload()
        payload['items'][0]['producto'] = producto.nombre
        payload['items'][0]['producto_id'] = producto.pk
        payload['items'][0]['cantidad'] = 4

        response = self.client.post(
            reverse('crear_factura_api'),
            data=json.dumps(payload),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(Invoice.objects.exists())
        producto.refresh_from_db()
        self.assertEqual(producto.cantidad, 3)

        payload['items'][0]['cantidad'] = 2
        response = self.client.post(
            reverse('crear_factura_api'),
            data=json.dumps(payload),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 201)
        producto.refresh_from_db()
        self.assertEqual(producto.cantidad, 1)

    def test_profile_form_saves_company_details(self):
        response = self.client.post(reverse('perfilEmpresa'), {
            'nombre-empresa': 'Empresa actualizada',
            'rnc': '303030303',
            'telefono': '8095550101',
            'email': 'nueva@example.com',
            'direccion': 'Nueva dirección 789',
        })

        self.assertEqual(response.status_code, 302)
        perfil = CompanyProfile.objects.get(pk=1)
        self.assertEqual(perfil.nombre, 'Empresa actualizada')
        self.assertEqual(perfil.correo, 'nueva@example.com')


class OperationalModelsTests(TestCase):
    def test_dashboard_displays_database_stock_and_active_clients(self):
        Cliente.objects.create(nombre='Cliente activo 1')
        Cliente.objects.create(nombre='Cliente activo 2')
        Producto.objects.create(
            nombre='Producto 1',
            categoria='General',
            precio='10.00',
            cantidad=7,
        )
        Producto.objects.create(
            nombre='Producto 2',
            categoria='General',
            precio='20.00',
            cantidad=13,
        )
        user = User.objects.create_user(username='dashboard_test', password='test123')
        request = RequestFactory().get(reverse('dashboard'))
        request.user = user
        response = views.dashboard(request)

        self.assertEqual(response.status_code, 200)
        content = response.content.decode('utf-8')
        self.assertIn('20 items', content)
        self.assertIn('id="dashboard-clientes-activos">2</h3>', content)

    def test_creates_client_and_product_and_registers_initial_stock(self):
        cliente_response = self.client.post(
            reverse('clientes_api'),
            data=json.dumps({
                'nombre': 'Cliente relacionado',
                'rnc': '123',
                'correo': 'cliente@example.com',
                'direccion': 'Santo Domingo',
            }),
            content_type='application/json',
        )
        producto_response = self.client.post(
            reverse('productos_api'),
            data=json.dumps({
                'nombre': 'Producto relacionado',
                'descripcion': 'Descripción',
                'categoria': 'Materia prima',
                'proveedor': 'Proveedor',
                'precio': '25.50',
                'cantidad': 20,
            }),
            content_type='application/json',
        )

        self.assertEqual(cliente_response.status_code, 201)
        self.assertEqual(Producto.objects.get().cantidad, 20)
        self.assertEqual(MovimientoInventario.objects.get().tipo, 'entrada')
        self.assertEqual(producto_response.status_code, 201)
        self.assertTrue(Cliente.objects.filter(nombre='Cliente relacionado').exists())

    def test_inventory_movement_prevents_negative_stock(self):
        producto = Producto.objects.create(
            nombre='Articulo',
            categoria='General',
            precio='10.00',
            cantidad=5,
        )
        response = self.client.post(
            reverse('movimientos_inventario_api', kwargs={'producto_id': producto.pk}),
            data=json.dumps({'tipo': 'salida', 'cantidad': 6, 'motivo': 'Venta'}),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 400)
        producto.refresh_from_db()
        self.assertEqual(producto.cantidad, 5)

    def test_completed_production_order_adds_finished_product_to_stock(self):
        producto = Producto.objects.create(
            nombre='Terminado',
            categoria='Producto',
            precio='30.00',
            cantidad=0,
        )
        response = self.client.post(
            reverse('ordenes_produccion_api'),
            data=json.dumps({
                'responsable': 'Producción',
                'materia_prima': 'Cartón',
                'horas_estimadas': '2.5',
                'estado': 'Completada',
                'items': [{
                    'producto_id': producto.pk,
                    'cantidad': 10,
                    'costo_unitario': '4.25',
                }],
            }),
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 201)
        orden = OrdenProduccion.objects.get()
        producto.refresh_from_db()
        self.assertEqual(DetalleOrdenProduccion.objects.filter(orden=orden).count(), 1)
        self.assertEqual(orden.costo_estimado, 42.5)
        self.assertEqual(producto.cantidad, 10)

    def test_finishing_a_production_order_adds_stock_once(self):
        producto = Producto.objects.create(
            nombre='Producto en proceso',
            categoria='General',
            precio='15.00',
            cantidad=2,
        )
        response = self.client.post(
            reverse('ordenes_produccion_api'),
            data=json.dumps({
                'responsable': 'Producción',
                'materia_prima': 'Empaque',
                'estado': 'En proceso',
                'items': [{
                    'producto_id': producto.pk,
                    'cantidad': 5,
                    'costo_unitario': '3.00',
                }],
            }),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 201)
        orden_id = response.json()['orden']['id']
        producto.refresh_from_db()
        self.assertEqual(producto.cantidad, 2)

        response = self.client.patch(
            reverse('orden_produccion_api_detalle', kwargs={'orden_id': orden_id}),
            data=json.dumps({'estado': 'Terminado'}),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 200)
        producto.refresh_from_db()
        self.assertEqual(producto.cantidad, 7)
        response = self.client.patch(
            reverse('orden_produccion_api_detalle', kwargs={'orden_id': orden_id}),
            data=json.dumps({'estado': 'En proceso'}),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 409)
        producto.refresh_from_db()
        self.assertEqual(producto.cantidad, 7)


class OperationalPageTests(TestCase):
    def test_requested_pages_render_for_an_authenticated_user(self):
        user = User.objects.create_user(username='pages_test', password='test123')
        pages = {
            'dashboard': views.dashboard,
            'facturacion': views.facturacion,
            'produccion': views.produccion,
            'agregar_factura': views.afactura,
            'agregar_orden': views.aorden,
            'configuracion': views.configuracion,
        }

        for name, view in pages.items():
            with self.subTest(page=name):
                request = RequestFactory().get(reverse(name))
                request.user = user
                response = view(request)
                self.assertEqual(response.status_code, 200)
                response.content
