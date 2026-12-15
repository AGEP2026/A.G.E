
from functools import wraps
from users.models import UserRole


def permiso_requerido(modulo, nivel=1):

    modulos_validos = [
        'clientes',
        'facturacion',
        'empleados',
        'inventario',
        'produccion',
        'estadisticas',
        'impuestos',
        'empresa',
        'usuarios',
        'respaldos',
        'seguridad',
        'configuracion'
    ]

    if modulo not in modulos_validos:
        raise ValueError('Módulo de permiso no válido.')

    def decorador(vista):

        @wraps(vista)
        def funcion(request, *args, **kwargs):

            tiene_permiso = UserRole.objects.filter(
                user_id=request.user,
                **{f'role__{modulo}__gte': nivel}
            ).exists()

            if not tiene_permiso:
                from django.core.exceptions import PermissionDenied
                raise PermissionDenied

            return vista(request, *args, **kwargs)

        return funcion

    return decorador
