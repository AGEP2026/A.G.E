from django.db import migrations, models


def add_missing_cliente_columns(apps, schema_editor):
    if schema_editor.connection.vendor != 'mysql':
        return

    with schema_editor.connection.cursor() as cursor:
        cursor.execute("SHOW COLUMNS FROM clientes_operacionales")
        columnas = {fila[0] for fila in cursor.fetchall()}

        if 'descripcion' not in columnas:
            cursor.execute(
                "ALTER TABLE clientes_operacionales "
                "ADD COLUMN descripcion longtext NULL"
            )
        if 'fecha_registro' not in columnas:
            cursor.execute(
                "ALTER TABLE clientes_operacionales "
                "ADD COLUMN fecha_registro date NULL"
            )
        if 'ubicacion' not in columnas:
            cursor.execute(
                "ALTER TABLE clientes_operacionales "
                "ADD COLUMN ubicacion varchar(255) NOT NULL DEFAULT ''"
            )


class Migration(migrations.Migration):

    dependencies = [
        ('A_G_E', '0007_proveedor_telefono'),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RunPython(add_missing_cliente_columns, migrations.RunPython.noop),
                migrations.CreateModel(
                    name='Empleado',
                    fields=[
                        ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                        ('nombre', models.CharField(max_length=150)),
                        ('telefono', models.CharField(blank=True, max_length=30)),
                        ('correo', models.EmailField(blank=True, max_length=254)),
                        ('identificacion', models.CharField(blank=True, max_length=30)),
                        ('area', models.CharField(choices=[('Produccion', 'Producción'), ('Ventas', 'Ventas'), ('Compras', 'Compras'), ('Otra', 'Otra')], default='Otra', max_length=20)),
                        ('horario', models.CharField(blank=True, max_length=20)),
                        ('descripcion', models.TextField(blank=True)),
                        ('estado', models.CharField(default='Activo', max_length=20)),
                        ('creado', models.DateTimeField(auto_now_add=True)),
                    ],
                    options={
                        'db_table': 'empleados_operacionales',
                        'ordering': ['nombre'],
                    },
                ),
            ],
            state_operations=[
                migrations.AddField(
                    model_name='cliente',
                    name='descripcion',
                    field=models.TextField(blank=True),
                ),
                migrations.AddField(
                    model_name='cliente',
                    name='fecha_registro',
                    field=models.DateField(blank=True, null=True),
                ),
                migrations.AddField(
                    model_name='cliente',
                    name='ubicacion',
                    field=models.CharField(blank=True, max_length=255),
                ),
                migrations.CreateModel(
                    name='Empleado',
                    fields=[
                        ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                        ('nombre', models.CharField(max_length=150)),
                        ('telefono', models.CharField(blank=True, max_length=30)),
                        ('correo', models.EmailField(blank=True, max_length=254)),
                        ('identificacion', models.CharField(blank=True, max_length=30)),
                        ('area', models.CharField(choices=[('Produccion', 'Producción'), ('Ventas', 'Ventas'), ('Compras', 'Compras'), ('Otra', 'Otra')], default='Otra', max_length=20)),
                        ('horario', models.CharField(blank=True, max_length=20)),
                        ('descripcion', models.TextField(blank=True)),
                        ('estado', models.CharField(default='Activo', max_length=20)),
                        ('creado', models.DateTimeField(auto_now_add=True)),
                    ],
                    options={
                        'db_table': 'empleados_operacionales',
                        'ordering': ['nombre'],
                    },
                ),
            ],
        ),
    ]
