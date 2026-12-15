from django.db import models


class CompanyProfile(models.Model):
    nombre = models.CharField(max_length=150)
    rnc = models.CharField(max_length=20)
    telefono = models.CharField(max_length=30, blank=True)
    correo = models.EmailField()
    direccion = models.CharField(max_length=255)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'company_profile'

    def __str__(self):
        return self.nombre


class Invoice(models.Model):
    TIPOS = [
        ('normal', 'Factura Normal'),
        ('credito', 'Factura de Crédito Fiscal'),
    ]
    ESTADOS = [
        ('Pendiente', 'Pendiente'),
        ('Pagada', 'Pagada'),
        ('Anulada', 'Anulada'),
    ]

    empresa_nombre = models.CharField(max_length=150)
    empresa_rnc = models.CharField(max_length=20)
    empresa_direccion = models.CharField(max_length=255)
    empresa_correo = models.EmailField()
    tipo = models.CharField(max_length=10, choices=TIPOS, default='normal')
    cliente = models.CharField(max_length=150)
    rnc = models.CharField(max_length=20)
    direccion = models.CharField(max_length=255)
    correo = models.EmailField()
    comprobante_fiscal = models.CharField(max_length=30, blank=True)
    metodo_pago = models.CharField(max_length=30)
    estado = models.CharField(max_length=12, choices=ESTADOS, default='Pendiente')
    tasa_impuesto = models.DecimalField(max_digits=4, decimal_places=2)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    impuesto = models.DecimalField(max_digits=12, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)
    fecha = models.DateTimeField(auto_now_add=True)
    cliente_rel = models.ForeignKey(
        'Cliente',
        related_name='facturas',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )

    class Meta:
        db_table = 'invoices'
        ordering = ['-fecha', '-id']
        indexes = [
            models.Index(fields=['estado'], name='invoice_estado_idx'),
            models.Index(fields=['fecha'], name='invoice_fecha_idx'),
        ]
        constraints = [
            models.CheckConstraint(condition=models.Q(subtotal__gte=0), name='invoice_subtotal_gte_0'),
            models.CheckConstraint(condition=models.Q(impuesto__gte=0), name='invoice_impuesto_gte_0'),
            models.CheckConstraint(condition=models.Q(total__gte=0), name='invoice_total_gte_0'),
        ]

    @property
    def numero(self):
        return f'F-{self.pk:04d}'

    def __str__(self):
        return self.numero


class InvoiceItem(models.Model):
    factura = models.ForeignKey(Invoice, related_name='items', on_delete=models.CASCADE)
    producto = models.CharField(max_length=150)
    producto_rel = models.ForeignKey(
        'Producto',
        related_name='lineas_factura',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    cantidad = models.PositiveIntegerField()
    precio_unitario = models.DecimalField(max_digits=12, decimal_places=2)
    importe = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = 'invoice_items'
        constraints = [
            models.CheckConstraint(condition=models.Q(cantidad__gt=0), name='invoice_item_qty_gt_0'),
            models.CheckConstraint(condition=models.Q(precio_unitario__gte=0), name='invoice_item_price_gte_0'),
            models.CheckConstraint(condition=models.Q(importe__gte=0), name='invoice_item_importe_gte_0'),
        ]

    def __str__(self):
        return f'{self.producto} x {self.cantidad}'


class Cliente(models.Model):
    nombre = models.CharField(max_length=150)
    rnc = models.CharField(max_length=20, blank=True)
    telefono = models.CharField(max_length=30, blank=True)
    correo = models.EmailField(blank=True)
    direccion = models.CharField(max_length=255, blank=True)
    ubicacion = models.CharField(max_length=255, blank=True)
    fecha_registro = models.DateField(null=True, blank=True)
    descripcion = models.TextField(blank=True)
    creado = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'clientes_operacionales'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Categoria(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    creada = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'categorias_productos'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Proveedor(models.Model):
    nombre = models.CharField(max_length=150)
    telefono = models.CharField(max_length=30, blank=True)
    direccion = models.CharField(max_length=255)
    correo = models.EmailField()
    creado = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'proveedores_operacionales'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Empleado(models.Model):
    AREAS = [
        ('Produccion', 'Producción'),
        ('Ventas', 'Ventas'),
        ('Compras', 'Compras'),
        ('Otra', 'Otra'),
    ]
    nombre = models.CharField(max_length=150)
    telefono = models.CharField(max_length=30, blank=True)
    correo = models.EmailField(blank=True)
    identificacion = models.CharField(max_length=30, blank=True)
    area = models.CharField(max_length=20, choices=AREAS, default='Otra')
    horario = models.CharField(max_length=20, blank=True)
    descripcion = models.TextField(blank=True)
    estado = models.CharField(max_length=20, default='Activo')
    creado = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'empleados_operacionales'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Producto(models.Model):
    ESTADOS = [
        ('Disponible', 'Disponible'),
        ('Bajo stock', 'Bajo stock'),
        ('Agotado', 'Agotado'),
    ]

    nombre = models.CharField(max_length=150)
    descripcion = models.TextField(blank=True)
    categoria = models.CharField(max_length=100)
    proveedor = models.CharField(max_length=150, blank=True)
    precio = models.DecimalField(max_digits=12, decimal_places=2)
    cantidad = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = 'productos_operacionales'
        ordering = ['nombre']
        constraints = [
            models.CheckConstraint(condition=models.Q(precio__gte=0), name='producto_price_gte_0'),
            models.CheckConstraint(condition=models.Q(cantidad__gte=0), name='producto_qty_gte_0'),
        ]

    @property
    def estado(self):
        if self.cantidad == 0:
            return 'Agotado'
        if self.cantidad < 10:
            return 'Bajo stock'
        return 'Disponible'

    def __str__(self):
        return self.nombre


class MovimientoInventario(models.Model):
    TIPOS = [
        ('entrada', 'Entrada'),
        ('salida', 'Salida'),
        ('ajuste', 'Ajuste'),
    ]

    producto = models.ForeignKey(Producto, related_name='movimientos', on_delete=models.CASCADE)
    tipo = models.CharField(max_length=10, choices=TIPOS)
    cantidad = models.IntegerField()
    motivo = models.CharField(max_length=255, blank=True)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'movimientos_inventario'
        ordering = ['-fecha', '-id']
        constraints = [
            models.CheckConstraint(condition=models.Q(cantidad__gte=0), name='movimiento_qty_gte_0'),
        ]


class OrdenProduccion(models.Model):
    ESTADOS = [
        ('Pendiente', 'Pendiente'),
        ('En proceso', 'En proceso'),
        ('Terminado', 'Terminado'),
        ('Completada', 'Completada'),
        ('Anulada', 'Anulada'),
    ]

    responsable = models.CharField(max_length=150)
    materia_prima = models.CharField(max_length=255)
    estado = models.CharField(max_length=12, choices=ESTADOS, default='En proceso')
    horas_estimadas = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    costo_estimado = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'ordenes_produccion'
        ordering = ['-fecha', '-id']
        indexes = [
            models.Index(fields=['estado'], name='orden_estado_idx'),
            models.Index(fields=['fecha'], name='orden_fecha_idx'),
        ]
        constraints = [
            models.CheckConstraint(condition=models.Q(horas_estimadas__gte=0), name='orden_horas_gte_0'),
            models.CheckConstraint(condition=models.Q(costo_estimado__gte=0), name='orden_cost_gte_0'),
        ]

    @property
    def numero(self):
        return f'OP-{self.pk:04d}'


class DetalleOrdenProduccion(models.Model):
    orden = models.ForeignKey(OrdenProduccion, related_name='items', on_delete=models.CASCADE)
    producto = models.ForeignKey(Producto, related_name='ordenes', on_delete=models.PROTECT)
    cantidad = models.PositiveIntegerField()
    costo_unitario = models.DecimalField(max_digits=12, decimal_places=2)
    importe = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = 'detalles_orden_produccion'
        constraints = [
            models.CheckConstraint(condition=models.Q(cantidad__gt=0), name='orden_item_qty_gt_0'),
            models.CheckConstraint(condition=models.Q(costo_unitario__gte=0), name='orden_item_cost_gte_0'),
            models.CheckConstraint(condition=models.Q(importe__gte=0), name='orden_item_importe_gte_0'),
        ]