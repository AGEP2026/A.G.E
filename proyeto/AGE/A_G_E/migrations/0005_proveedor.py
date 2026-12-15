from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('A_G_E', '0004_database_integrity'),
    ]

    operations = [
        migrations.CreateModel(
            name='Proveedor',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('nombre', models.CharField(max_length=150)),
                ('direccion', models.CharField(max_length=255)),
                ('correo', models.EmailField(max_length=254)),
                ('creado', models.DateTimeField(auto_now_add=True)),
            ],
            options={
                'db_table': 'proveedores_operacionales',
                'ordering': ['nombre'],
            },
        ),
    ]
