from django.contrib import admin
from .models import (
    Cliente,
    DetalleOrdenProduccion,
    Invoice,
    InvoiceItem,
    MovimientoInventario,
    OrdenProduccion,
    Producto,
)

admin.site.register([Cliente, Producto, MovimientoInventario, OrdenProduccion, DetalleOrdenProduccion, Invoice, InvoiceItem])
