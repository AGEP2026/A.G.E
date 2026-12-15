from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('A_G_E', '0005_proveedor'),
    ]

    operations = [
        migrations.CreateModel(
            name='Categoria',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('nombre', models.CharField(max_length=100, unique=True)),
                ('creada', models.DateTimeField(auto_now_add=True)),
            ],
            options={
                'db_table': 'categorias_productos',
                'ordering': ['nombre'],
            },
        ),
    ]
