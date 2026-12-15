from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('A_G_E', '0006_categoria'),
    ]

    operations = [
        migrations.AddField(
            model_name='proveedor',
            name='telefono',
            field=models.CharField(blank=True, max_length=30),
        ),
    ]
