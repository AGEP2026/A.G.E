from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('A_G_E', '0003_relaciones_operativas'),
    ]

    operations = [
        migrations.AddIndex(
            model_name='invoice',
            index=models.Index(fields=['estado'], name='invoice_estado_idx'),
        ),
        migrations.AddIndex(
            model_name='invoice',
            index=models.Index(fields=['fecha'], name='invoice_fecha_idx'),
        ),
        migrations.AddConstraint(
            model_name='invoice',
            constraint=models.CheckConstraint(condition=models.Q(('subtotal__gte', 0)), name='invoice_subtotal_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='invoice',
            constraint=models.CheckConstraint(condition=models.Q(('impuesto__gte', 0)), name='invoice_impuesto_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='invoice',
            constraint=models.CheckConstraint(condition=models.Q(('total__gte', 0)), name='invoice_total_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='invoiceitem',
            constraint=models.CheckConstraint(condition=models.Q(('cantidad__gt', 0)), name='invoice_item_qty_gt_0'),
        ),
        migrations.AddConstraint(
            model_name='invoiceitem',
            constraint=models.CheckConstraint(condition=models.Q(('precio_unitario__gte', 0)), name='invoice_item_price_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='invoiceitem',
            constraint=models.CheckConstraint(condition=models.Q(('importe__gte', 0)), name='invoice_item_importe_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='producto',
            constraint=models.CheckConstraint(condition=models.Q(('precio__gte', 0)), name='producto_price_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='producto',
            constraint=models.CheckConstraint(condition=models.Q(('cantidad__gte', 0)), name='producto_qty_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='movimientoinventario',
            constraint=models.CheckConstraint(condition=models.Q(('cantidad__gte', 0)), name='movimiento_qty_gte_0'),
        ),
        migrations.AddIndex(
            model_name='ordenproduccion',
            index=models.Index(fields=['estado'], name='orden_estado_idx'),
        ),
        migrations.AddIndex(
            model_name='ordenproduccion',
            index=models.Index(fields=['fecha'], name='orden_fecha_idx'),
        ),
        migrations.AddConstraint(
            model_name='ordenproduccion',
            constraint=models.CheckConstraint(condition=models.Q(('horas_estimadas__gte', 0)), name='orden_horas_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='ordenproduccion',
            constraint=models.CheckConstraint(condition=models.Q(('costo_estimado__gte', 0)), name='orden_cost_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='detalleordenproduccion',
            constraint=models.CheckConstraint(condition=models.Q(('cantidad__gt', 0)), name='orden_item_qty_gt_0'),
        ),
        migrations.AddConstraint(
            model_name='detalleordenproduccion',
            constraint=models.CheckConstraint(condition=models.Q(('costo_unitario__gte', 0)), name='orden_item_cost_gte_0'),
        ),
        migrations.AddConstraint(
            model_name='detalleordenproduccion',
            constraint=models.CheckConstraint(condition=models.Q(('importe__gte', 0)), name='orden_item_importe_gte_0'),
        ),
    ]
