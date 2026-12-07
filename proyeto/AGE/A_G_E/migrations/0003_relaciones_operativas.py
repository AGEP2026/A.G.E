import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('A_G_E', '0002_clientes_productos_produccion'),
    ]

    operations = [
        migrations.AddField(
            model_name='invoice',
            name='cliente_rel',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='facturas',
                to='A_G_E.cliente',
            ),
        ),
        migrations.AddField(
            model_name='invoiceitem',
            name='producto_rel',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='lineas_factura',
                to='A_G_E.producto',
            ),
        ),
    ]
