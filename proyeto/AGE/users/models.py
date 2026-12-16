from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings
# Create your models here.

class User(AbstractUser):
    user_id = models.AutoField(primary_key=True)
    username = models.CharField(max_length=150, unique=True)

    USERNAME_FIELD = 'username'

    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'

class Role(models.Model):
    PERMISOS = [
        (0, 'No tiene acceso'),
        (1, 'Solo Ver'),
        (2, 'Ver y Editar')
    ]

    rol_nombre = models.CharField(max_length=50, primary_key=True)
    clientes = models.IntegerField(choices=PERMISOS, default=0)
    facturacion = models.IntegerField(choices=PERMISOS, default=0)
    empleados = models.IntegerField(choices=PERMISOS, default=0)
    inventario = models.IntegerField(choices=PERMISOS, default=0)
    produccion = models.IntegerField(choices=PERMISOS, default=0)
    estadisticas = models.IntegerField(choices=PERMISOS, default=0)
    impuestos = models.IntegerField(choices=PERMISOS, default=0)
    empresa = models.IntegerField(choices=PERMISOS, default=0)
    usuarios = models.IntegerField(choices=PERMISOS, default=0)
    proveedores = models.IntegerField(choices=PERMISOS, default=0)
    categorias = models.IntegerField(choices=PERMISOS, default=0)
    configuracion = models.IntegerField(choices=PERMISOS, default=0)

    class Meta:
        db_table = 'roles'
        verbose_name = 'Rol'
        verbose_name_plural = 'Roles'

    def __str__(self):
        return str(self.rol_nombre)

class UserRole(models.Model):
    user_id = models.ForeignKey(User, on_delete=models.CASCADE)
    role = models.ForeignKey(Role, on_delete=models.CASCADE)

    class Meta:
        db_table = 'user_roles'
        verbose_name = 'User Role'
        verbose_name_plural = 'User Roles'
        unique_together = ('user_id', 'role')

    def __str__(self):
        return f"{self.user_id.username} - {self.role.rol_nombre}" 


class CodigoRecuperacion(models.Model):
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="codigos_recuperacion"
    )
    codigo_hash = models.CharField(max_length=128)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_expiracion = models.DateTimeField()
    utilizado = models.BooleanField(default=False)

    def __str__(self):
        return f"Recuperación de {self.usuario.username}"


class PreferenciasUsuario(models.Model):

    IDIOMAS = [
        ('es', 'Español'),
        ('en', 'English'),
        ('fr', 'Francés'),
    ]

    MONEDAS = [
        ('dop', 'DOP (RD$)'),
        ('usd', 'USD (US$)'),
    ]

    TEMAS = [
        ('claro', 'Claro'),
        ('oscuro', 'Oscuro'),
    ]

    usuario = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='preferencias')
    idioma = models.CharField(max_length=2, choices=IDIOMAS, default='es')
    moneda = models.CharField(max_length=3, choices=MONEDAS, default='dop')
    tema = models.CharField(max_length=10,choices=TEMAS,default='oscuro')
    inicio_automatico = models.BooleanField(default=True)

    class Meta:
        db_table = 'preferencias_usuario'
        verbose_name = 'Preferencia de usuario'
        verbose_name_plural = 'Preferencias de usuarios'

    def __str__(self):
        return f'Preferencias de {self.usuario.username}'


class ConfiguracionImpuestos(models.Model):
    COMPROBANTES = [
        ('hab', 'Habilitado'),
        ('des', 'Deshabilitado'),
    ]

    usuario = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='configuracion_impuestos'
    )

    comprobantes = models.CharField(
        max_length=3,
        choices=COMPROBANTES,
        default='hab'
    )

    class Meta:
        db_table = 'configuracion_impuestos'
        verbose_name = 'Configuración de impuestos'
        verbose_name_plural = 'Configuraciones de impuestos'

    def __str__(self):
        return f'Configuración de impuestos de {self.usuario.username}'
