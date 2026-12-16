-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 16-12-2026 a las 16:35:11
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `age_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `auth_group`
--

CREATE TABLE `auth_group` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `auth_group_permissions`
--

CREATE TABLE `auth_group_permissions` (
  `id` bigint(20) NOT NULL,
  `group_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `auth_permission`
--

CREATE TABLE `auth_permission` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `content_type_id` int(11) NOT NULL,
  `codename` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `auth_permission`
--

INSERT INTO `auth_permission` (`id`, `name`, `content_type_id`, `codename`) VALUES
(1, 'Can add Rol', 1, 'add_role'),
(2, 'Can change Rol', 1, 'change_role'),
(3, 'Can delete Rol', 1, 'delete_role'),
(4, 'Can view Rol', 1, 'view_role'),
(5, 'Can add User', 2, 'add_user'),
(6, 'Can change User', 2, 'change_user'),
(7, 'Can delete User', 2, 'delete_user'),
(8, 'Can view User', 2, 'view_user'),
(9, 'Can add User Role', 3, 'add_userrole'),
(10, 'Can change User Role', 3, 'change_userrole'),
(11, 'Can delete User Role', 3, 'delete_userrole'),
(12, 'Can view User Role', 3, 'view_userrole'),
(13, 'Can add log entry', 4, 'add_logentry'),
(14, 'Can change log entry', 4, 'change_logentry'),
(15, 'Can delete log entry', 4, 'delete_logentry'),
(16, 'Can view log entry', 4, 'view_logentry'),
(17, 'Can add permission', 5, 'add_permission'),
(18, 'Can change permission', 5, 'change_permission'),
(19, 'Can delete permission', 5, 'delete_permission'),
(20, 'Can view permission', 5, 'view_permission'),
(21, 'Can add group', 6, 'add_group'),
(22, 'Can change group', 6, 'change_group'),
(23, 'Can delete group', 6, 'delete_group'),
(24, 'Can view group', 6, 'view_group'),
(25, 'Can add content type', 7, 'add_contenttype'),
(26, 'Can change content type', 7, 'change_contenttype'),
(27, 'Can delete content type', 7, 'delete_contenttype'),
(28, 'Can view content type', 7, 'view_contenttype'),
(29, 'Can add session', 8, 'add_session'),
(30, 'Can change session', 8, 'change_session'),
(31, 'Can delete session', 8, 'delete_session'),
(32, 'Can view session', 8, 'view_session'),
(33, 'Can add company profile', 9, 'add_companyprofile'),
(34, 'Can change company profile', 9, 'change_companyprofile'),
(35, 'Can delete company profile', 9, 'delete_companyprofile'),
(36, 'Can view company profile', 9, 'view_companyprofile'),
(37, 'Can add invoice', 10, 'add_invoice'),
(38, 'Can change invoice', 10, 'change_invoice'),
(39, 'Can delete invoice', 10, 'delete_invoice'),
(40, 'Can view invoice', 10, 'view_invoice'),
(41, 'Can add invoice item', 11, 'add_invoiceitem'),
(42, 'Can change invoice item', 11, 'change_invoiceitem'),
(43, 'Can delete invoice item', 11, 'delete_invoiceitem'),
(44, 'Can view invoice item', 11, 'view_invoiceitem'),
(45, 'Can add cliente', 12, 'add_cliente'),
(46, 'Can change cliente', 12, 'change_cliente'),
(47, 'Can delete cliente', 12, 'delete_cliente'),
(48, 'Can view cliente', 12, 'view_cliente'),
(49, 'Can add orden produccion', 13, 'add_ordenproduccion'),
(50, 'Can change orden produccion', 13, 'change_ordenproduccion'),
(51, 'Can delete orden produccion', 13, 'delete_ordenproduccion'),
(52, 'Can view orden produccion', 13, 'view_ordenproduccion'),
(53, 'Can add movimiento inventario', 14, 'add_movimientoinventario'),
(54, 'Can change movimiento inventario', 14, 'change_movimientoinventario'),
(55, 'Can delete movimiento inventario', 14, 'delete_movimientoinventario'),
(56, 'Can view movimiento inventario', 14, 'view_movimientoinventario'),
(57, 'Can add detalle orden produccion', 15, 'add_detalleordenproduccion'),
(58, 'Can change detalle orden produccion', 15, 'change_detalleordenproduccion'),
(59, 'Can delete detalle orden produccion', 15, 'delete_detalleordenproduccion'),
(60, 'Can view detalle orden produccion', 15, 'view_detalleordenproduccion'),
(61, 'Can add producto', 16, 'add_producto'),
(62, 'Can change producto', 16, 'change_producto'),
(63, 'Can delete producto', 16, 'delete_producto'),
(64, 'Can view producto', 16, 'view_producto'),
(65, 'Can add codigo recuperacion', 17, 'add_codigorecuperacion'),
(66, 'Can change codigo recuperacion', 17, 'change_codigorecuperacion'),
(67, 'Can delete codigo recuperacion', 17, 'delete_codigorecuperacion'),
(68, 'Can view codigo recuperacion', 17, 'view_codigorecuperacion'),
(69, 'Can add proveedor', 18, 'add_proveedor'),
(70, 'Can change proveedor', 18, 'change_proveedor'),
(71, 'Can delete proveedor', 18, 'delete_proveedor'),
(72, 'Can view proveedor', 18, 'view_proveedor'),
(73, 'Can add categoria', 19, 'add_categoria'),
(74, 'Can change categoria', 19, 'change_categoria'),
(75, 'Can delete categoria', 19, 'delete_categoria'),
(76, 'Can view categoria', 19, 'view_categoria'),
(77, 'Can add empleado', 20, 'add_empleado'),
(78, 'Can change empleado', 20, 'change_empleado'),
(79, 'Can delete empleado', 20, 'delete_empleado'),
(80, 'Can view empleado', 20, 'view_empleado'),
(81, 'Can add Preferencia de usuario', 21, 'add_preferenciasusuario'),
(82, 'Can change Preferencia de usuario', 21, 'change_preferenciasusuario'),
(83, 'Can delete Preferencia de usuario', 21, 'delete_preferenciasusuario'),
(84, 'Can view Preferencia de usuario', 21, 'view_preferenciasusuario'),
(85, 'Can add Configuración de impuestos', 22, 'add_configuracionimpuestos'),
(86, 'Can change Configuración de impuestos', 22, 'change_configuracionimpuestos'),
(87, 'Can delete Configuración de impuestos', 22, 'delete_configuracionimpuestos'),
(88, 'Can view Configuración de impuestos', 22, 'view_configuracionimpuestos');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias_productos`
--

CREATE TABLE `categorias_productos` (
  `id` bigint(20) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `creada` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `categorias_productos`
--

INSERT INTO `categorias_productos` (`id`, `nombre`, `creada`) VALUES
(1, 'Limpieza', '2026-12-15 04:32:55.934623'),
(2, 'Comida', '2026-12-15 04:34:04.006122'),
(5, 'Pepe', '2026-12-15 04:37:00.497188'),
(6, 'Papa', '2026-12-15 05:18:30.212195');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes_operacionales`
--

CREATE TABLE `clientes_operacionales` (
  `id` bigint(20) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `rnc` varchar(20) NOT NULL,
  `telefono` varchar(30) NOT NULL,
  `correo` varchar(254) NOT NULL,
  `direccion` varchar(255) NOT NULL,
  `fecha_registro` date DEFAULT NULL,
  `descripcion` text DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo',
  `creado` datetime(6) NOT NULL,
  `ubicacion` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `company_profile`
--

CREATE TABLE `company_profile` (
  `id` bigint(20) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `rnc` varchar(20) NOT NULL,
  `telefono` varchar(30) NOT NULL,
  `correo` varchar(254) NOT NULL,
  `direccion` varchar(255) NOT NULL,
  `actualizado` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `company_profile`
--

INSERT INTO `company_profile` (`id`, `nombre`, `rnc`, `telefono`, `correo`, `direccion`, `actualizado`) VALUES
(1, 'ASEO', '40239576586', '+18294308085', 'nathanmerk200@gmail.com', 'Calle Principal Reparto Peralta', '2026-11-10 20:23:32.593826');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion_impuestos`
--

CREATE TABLE `configuracion_impuestos` (
  `id` bigint(20) NOT NULL,
  `comprobantes` varchar(3) NOT NULL,
  `usuario_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `configuracion_impuestos`
--

INSERT INTO `configuracion_impuestos` (`id`, `comprobantes`, `usuario_id`) VALUES
(1, 'hab', 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalles_orden_produccion`
--

CREATE TABLE `detalles_orden_produccion` (
  `id` bigint(20) NOT NULL,
  `cantidad` int(10) UNSIGNED NOT NULL CHECK (`cantidad` >= 0),
  `costo_unitario` decimal(12,2) NOT NULL,
  `importe` decimal(12,2) NOT NULL,
  `orden_id` bigint(20) NOT NULL,
  `producto_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `detalles_orden_produccion`
--

INSERT INTO `detalles_orden_produccion` (`id`, `cantidad`, `costo_unitario`, `importe`, `orden_id`, `producto_id`) VALUES
(1, 100, 3123.00, 312300.00, 1, 10);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `django_admin_log`
--

CREATE TABLE `django_admin_log` (
  `id` int(11) NOT NULL,
  `action_time` datetime(6) NOT NULL,
  `object_id` longtext DEFAULT NULL,
  `object_repr` varchar(200) NOT NULL,
  `action_flag` smallint(5) UNSIGNED NOT NULL CHECK (`action_flag` >= 0),
  `change_message` longtext NOT NULL,
  `content_type_id` int(11) DEFAULT NULL,
  `user_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `django_admin_log`
--

INSERT INTO `django_admin_log` (`id`, `action_time`, `object_id`, `object_repr`, `action_flag`, `change_message`, `content_type_id`, `user_id`) VALUES
(1, '2026-12-15 02:59:20.979655', '3', 'Nei', 2, '[{\"changed\": {\"fields\": [\"User permissions\"]}}]', 2, 3),
(2, '2026-12-15 03:09:34.341582', '3', 'Nei', 2, '[]', 2, 3),
(3, '2026-12-16 12:12:10.815414', 'Aministrador', 'Aministrador', 1, '[{\"added\": {}}]', 1, 4),
(4, '2026-12-16 12:12:34.676046', 'Recursos Humanos', 'Recursos Humanos', 1, '[{\"added\": {}}]', 1, 4),
(5, '2026-12-16 14:42:17.947339', '1', 'Sebastian - Aministrador', 1, '[{\"added\": {}}]', 3, 4),
(6, '2026-12-16 15:24:14.916885', 'Gerente Operaciones', 'Gerente Operaciones', 1, '[{\"added\": {}}]', 1, 4),
(7, '2026-12-16 15:25:50.068555', 'Contador', 'Contador', 1, '[{\"added\": {}}]', 1, 4),
(8, '2026-12-16 15:27:03.358076', 'Almacén', 'Almacén', 1, '[{\"added\": {}}]', 1, 4),
(9, '2026-12-16 15:28:26.958304', 'Jefe de Producción', 'Jefe de Producción', 1, '[{\"added\": {}}]', 1, 4),
(10, '2026-12-16 15:29:30.985429', 'Ventas', 'Ventas', 1, '[{\"added\": {}}]', 1, 4),
(11, '2026-12-16 15:30:19.647257', 'Recursos Humanos', 'Recursos Humanos', 2, '[{\"changed\": {\"fields\": [\"Usuarios\", \"Configuracion\"]}}]', 1, 4),
(12, '2026-12-16 15:31:02.098230', 'Consulta', 'Consulta', 1, '[{\"added\": {}}]', 1, 4);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `django_content_type`
--

CREATE TABLE `django_content_type` (
  `id` int(11) NOT NULL,
  `app_label` varchar(100) NOT NULL,
  `model` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `django_content_type`
--

INSERT INTO `django_content_type` (`id`, `app_label`, `model`) VALUES
(19, 'A_G_E', 'categoria'),
(12, 'A_G_E', 'cliente'),
(9, 'A_G_E', 'companyprofile'),
(15, 'A_G_E', 'detalleordenproduccion'),
(20, 'A_G_E', 'empleado'),
(10, 'A_G_E', 'invoice'),
(11, 'A_G_E', 'invoiceitem'),
(14, 'A_G_E', 'movimientoinventario'),
(13, 'A_G_E', 'ordenproduccion'),
(16, 'A_G_E', 'producto'),
(18, 'A_G_E', 'proveedor'),
(4, 'admin', 'logentry'),
(6, 'auth', 'group'),
(5, 'auth', 'permission'),
(7, 'contenttypes', 'contenttype'),
(8, 'sessions', 'session'),
(17, 'users', 'codigorecuperacion'),
(22, 'users', 'configuracionimpuestos'),
(21, 'users', 'preferenciasusuario'),
(1, 'users', 'role'),
(2, 'users', 'user'),
(3, 'users', 'userrole');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `django_migrations`
--

CREATE TABLE `django_migrations` (
  `id` bigint(20) NOT NULL,
  `app` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `applied` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `django_migrations`
--

INSERT INTO `django_migrations` (`id`, `app`, `name`, `applied`) VALUES
(1, 'contenttypes', '0001_initial', '2026-11-10 20:07:04.627168'),
(2, 'contenttypes', '0002_remove_content_type_name', '2026-11-10 20:07:04.683062'),
(3, 'auth', '0001_initial', '2026-11-10 20:07:04.888706'),
(4, 'auth', '0002_alter_permission_name_max_length', '2026-11-10 20:07:04.931814'),
(5, 'auth', '0003_alter_user_email_max_length', '2026-11-10 20:07:04.935771'),
(6, 'auth', '0004_alter_user_username_opts', '2026-11-10 20:07:04.939837'),
(7, 'auth', '0005_alter_user_last_login_null', '2026-11-10 20:07:04.945007'),
(8, 'auth', '0006_require_contenttypes_0002', '2026-11-10 20:07:04.947032'),
(9, 'auth', '0007_alter_validators_add_error_messages', '2026-11-10 20:07:04.951192'),
(10, 'auth', '0008_alter_user_username_max_length', '2026-11-10 20:07:04.956149'),
(11, 'auth', '0009_alter_user_last_name_max_length', '2026-11-10 20:07:04.960929'),
(12, 'auth', '0010_alter_group_name_max_length', '2026-11-10 20:07:04.970106'),
(13, 'auth', '0011_update_proxy_permissions', '2026-11-10 20:07:04.975013'),
(14, 'auth', '0012_alter_user_first_name_max_length', '2026-11-10 20:07:04.979023'),
(15, 'users', '0001_initial', '2026-11-10 20:07:05.289798'),
(16, 'admin', '0001_initial', '2026-11-10 20:07:05.376057'),
(17, 'admin', '0002_logentry_remove_auto_add', '2026-11-10 20:07:05.382065'),
(18, 'admin', '0003_logentry_add_action_flag_choices', '2026-11-10 20:07:05.388557'),
(19, 'sessions', '0001_initial', '2026-11-10 20:07:05.415456'),
(20, 'users', '0002_alter_user_password', '2026-11-10 20:07:05.427065'),
(21, 'A_G_E', '0001_initial', '2026-11-10 20:17:54.767517'),
(22, 'A_G_E', '0002_clientes_productos_produccion', '2026-12-07 04:20:10.674362'),
(23, 'users', '0003_codigorecuperacion', '2026-12-07 04:20:10.776927'),
(24, 'A_G_E', '0003_relaciones_operativas', '2026-12-07 04:20:53.220077'),
(25, 'A_G_E', '0004_database_integrity', '2026-12-07 04:28:03.474276'),
(26, 'A_G_E', '0005_add_proveedores', '2026-12-14 02:37:02.841845'),
(27, 'A_G_E', '0005_proveedor', '2026-12-15 04:32:29.469651'),
(28, 'A_G_E', '0006_categoria', '2026-12-15 04:32:30.831643'),
(29, 'A_G_E', '0007_proveedor_telefono', '2026-12-15 05:29:22.925435'),
(30, 'A_G_E', '0008_cliente_empleado_database_fields', '2026-12-15 06:00:43.179926'),
(31, 'users', '0004_preferenciasusuario', '2026-12-16 12:09:45.239277'),
(32, 'users', '0005_configuracionimpuestos', '2026-12-16 12:09:46.295765'),
(33, 'users', '0006_role_configuracion', '2026-12-16 12:09:46.640143'),
(34, 'users', '0007_rename_respaldos_role_categorias_and_more', '2026-12-16 14:39:21.160210');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `django_session`
--

CREATE TABLE `django_session` (
  `session_key` varchar(40) NOT NULL,
  `session_data` longtext NOT NULL,
  `expire_date` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `django_session`
--

INSERT INTO `django_session` (`session_key`, `session_data`, `expire_date`) VALUES
('0mn9cn0fbg1588u2bqp0l9zay7ajbk6n', '.eJxVjEsOgjAUAO_y1qZpKS2FpXvP0LxPn6AGEgor490NCQvdzkzmDRn3bcx7LWueBAbwcPllhPws8yHkgfN9MbzM2zqRORJz2mpui5TX9Wz_BiPWEQagVtUJtY1rxIuQpS521odesbjQuFZQkyhzKNT3IaD6mCSxqo2OkeHzBQdROR4:1xdIcX:FNjqmZ86ckoKxQe6J3vNP4dfl7rsb8p8FgiB0QwqBls', '2026-12-29 02:50:29.498282'),
('1uzbf25xrnitfx7jwzt95infyy9bu6os', '.eJxVjMsOwiAQRf-FtSEM8ui4dN9vIAMMUjU0Ke3K-O_apAvd3nPOfYlA21rD1nkJUxYXYcTpd4uUHtx2kO_UbrNMc1uXKcpdkQftcpwzP6-H-3dQqddvzYjaWusUKQZNPgHEs8kWkZnRFQ0YwZNyWQ1YQCMCOq0Qih4MWS_eH8GgNpY:1xdqpX:N6KxxnThUFVocLtqSVmrPnVD_6pdKx9K1hroWkj2URs', '2026-12-30 15:22:11.987710'),
('bfxq4n0ak4z688zi1p7dm5fjangvwsep', '.eJxVjMsOgjAQAP9lz6bp0nZBjt75hmYfIKgpCY-T8d8NCQe9zkzmDZn3bcz72i95MmgB4fLLhPXZl0PYg8t9djqXbZnEHYk77eq62frX7Wz_BiOvI7QgSIEDImIlpkiCQj5ZZJJrE4wlsNYaLA6NJi_sY-0pIVPSxg9VgM8X3DA3nQ:1xaQ82:b8oq1m-cKuBNZHp32z5ufmkEiVtJSdhuH3vEFvvjEzQ', '2026-12-21 04:15:06.285849'),
('snr2q05l8vg4pxjlf0nbuo3aca9voza7', '.eJxVjMsOwiAQAP9lz4bwWCj06N1vILBspWpoUtqT8d9Nkx70OjOZN8S0bzXundc4FxhBweWX5URPbocoj9Tui6ClbeucxZGI03ZxWwq_rmf7N6ipVxiBLMrBIiOpgkYG7xINbL13lo2UmRUjofa-WKZJm6ADkgo6KKNc1hN8vsMPNus:1xQsmt:dCtcNJf6rmCTHdWvB-IKIMWp4_a9fD01SY3kpfo0Shg', '2026-11-24 20:49:51.980082'),
('wjvkzvltam86sk1gkszuo1ydodyibc00', '.eJxVjL0OgkAQBt9la3NZuB9ZSnuegdzdfghqIOGgMr67IaHQdmYyb-rjvo39XrD2k1JLFV1-WYr5ifkQ-ojzfTF5mbd1SuZIzGmL6RbF63a2f4MxlpFashZVYi9NdsjaQEI9gJ1AGRzEIzWOxSXxVwRvbc2oeQhBIXZQTvT5At0yN7U:1xSnXR:CxDhPR9Wfsa7LjvfR81Bf0O-UUOdhjTDtaB8iafJ6aM', '2026-11-30 03:37:49.920566');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empleados`
--

CREATE TABLE `empleados` (
  `id` bigint(20) NOT NULL,
  `codigo` varchar(20) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `telefono` varchar(30) NOT NULL,
  `correo` varchar(254) NOT NULL,
  `identificacion` varchar(30) DEFAULT NULL,
  `area` varchar(50) NOT NULL DEFAULT 'Produccion',
  `horario` time DEFAULT NULL,
  `descripcion` text DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo',
  `creado` datetime(6) NOT NULL DEFAULT current_timestamp(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empleados_operacionales`
--

CREATE TABLE `empleados_operacionales` (
  `id` bigint(20) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `telefono` varchar(30) NOT NULL,
  `correo` varchar(254) NOT NULL,
  `identificacion` varchar(30) NOT NULL,
  `area` varchar(20) NOT NULL,
  `horario` varchar(20) NOT NULL,
  `descripcion` longtext NOT NULL,
  `estado` varchar(20) NOT NULL,
  `creado` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `empleados_operacionales`
--

INSERT INTO `empleados_operacionales` (`id`, `nombre`, `telefono`, `correo`, `identificacion`, `area`, `horario`, `descripcion`, `estado`, `creado`) VALUES
(3, 'dsa', '1234456789', 'DA@GMAIL.COM', '303030', 'Ventas', '11:07', 'sd', 'Activo', '2026-12-16 15:08:02.052590');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `invoices`
--

CREATE TABLE `invoices` (
  `id` bigint(20) NOT NULL,
  `empresa_nombre` varchar(150) NOT NULL,
  `empresa_rnc` varchar(20) NOT NULL,
  `empresa_direccion` varchar(255) NOT NULL,
  `empresa_correo` varchar(254) NOT NULL,
  `tipo` varchar(10) NOT NULL,
  `cliente` varchar(150) NOT NULL,
  `rnc` varchar(20) NOT NULL,
  `direccion` varchar(255) NOT NULL,
  `correo` varchar(254) NOT NULL,
  `comprobante_fiscal` varchar(30) NOT NULL,
  `metodo_pago` varchar(30) NOT NULL,
  `estado` varchar(12) NOT NULL,
  `tasa_impuesto` decimal(4,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `impuesto` decimal(12,2) NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `fecha` datetime(6) NOT NULL,
  `cliente_rel_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `invoices`
--

INSERT INTO `invoices` (`id`, `empresa_nombre`, `empresa_rnc`, `empresa_direccion`, `empresa_correo`, `tipo`, `cliente`, `rnc`, `direccion`, `correo`, `comprobante_fiscal`, `metodo_pago`, `estado`, `tasa_impuesto`, `subtotal`, `impuesto`, `total`, `fecha`, `cliente_rel_id`) VALUES
(7, 'ASEO', '40239576586', 'Calle Principal Reparto Peralta', 'nathanmerk200@gmail.com', 'normal', '3123', '', 'Barrio Joaquin Balaguer', 'neithansagesse4@gmail.com', '40239576586', 'transferencia', 'Pagada', 18.00, 65583.00, 11804.94, 77387.94, '2026-12-15 06:55:11.588966', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `invoice_items`
--

CREATE TABLE `invoice_items` (
  `id` bigint(20) NOT NULL,
  `producto` varchar(150) NOT NULL,
  `cantidad` int(10) UNSIGNED NOT NULL CHECK (`cantidad` >= 0),
  `precio_unitario` decimal(12,2) NOT NULL,
  `importe` decimal(12,2) NOT NULL,
  `factura_id` bigint(20) NOT NULL,
  `producto_rel_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `invoice_items`
--

INSERT INTO `invoice_items` (`id`, `producto`, `cantidad`, `precio_unitario`, `importe`, `factura_id`, `producto_rel_id`) VALUES
(7, '22131', 21, 3123.00, 65583.00, 7, 10);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `movimientos_inventario`
--

CREATE TABLE `movimientos_inventario` (
  `id` bigint(20) NOT NULL,
  `tipo` varchar(10) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `motivo` varchar(255) NOT NULL,
  `fecha` datetime(6) NOT NULL,
  `producto_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `movimientos_inventario`
--

INSERT INTO `movimientos_inventario` (`id`, `tipo`, `cantidad`, `motivo`, `fecha`, `producto_id`) VALUES
(8, 'entrada', 2313, 'Stock inicial', '2026-12-15 06:11:00.372676', 10),
(9, 'salida', 5, 'Factura F-0005', '2026-12-15 06:35:23.003836', 10),
(10, 'entrada', 100, 'Producción completada: OP-0001', '2026-12-15 06:36:32.533737', 10),
(11, 'salida', 3, 'Factura F-0006', '2026-12-15 06:40:29.918819', 10),
(12, 'salida', 21, 'Factura F-0007', '2026-12-15 06:55:11.590016', 10);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ordenes_produccion`
--

CREATE TABLE `ordenes_produccion` (
  `id` bigint(20) NOT NULL,
  `responsable` varchar(150) NOT NULL,
  `materia_prima` varchar(255) NOT NULL,
  `estado` varchar(12) NOT NULL,
  `horas_estimadas` decimal(8,2) NOT NULL,
  `costo_estimado` decimal(12,2) NOT NULL,
  `fecha` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `ordenes_produccion`
--

INSERT INTO `ordenes_produccion` (`id`, `responsable`, `materia_prima`, `estado`, `horas_estimadas`, `costo_estimado`, `fecha`) VALUES
(1, 'Neithan', 'JAbon', 'Terminado', 50.00, 312300.00, '2026-12-15 06:36:32.527122');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `preferencias_usuario`
--

CREATE TABLE `preferencias_usuario` (
  `id` bigint(20) NOT NULL,
  `idioma` varchar(2) NOT NULL,
  `moneda` varchar(3) NOT NULL,
  `tema` varchar(10) NOT NULL,
  `inicio_automatico` tinyint(1) NOT NULL,
  `usuario_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `preferencias_usuario`
--

INSERT INTO `preferencias_usuario` (`id`, `idioma`, `moneda`, `tema`, `inicio_automatico`, `usuario_id`) VALUES
(1, 'fr', 'usd', 'oscuro', 1, 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos_operacionales`
--

CREATE TABLE `productos_operacionales` (
  `id` bigint(20) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` longtext NOT NULL,
  `categoria` varchar(100) NOT NULL,
  `categoria_rel_id` bigint(20) DEFAULT NULL,
  `proveedor` varchar(150) NOT NULL,
  `proveedor_rel_id` bigint(20) DEFAULT NULL,
  `precio` decimal(12,2) NOT NULL,
  `cantidad` int(10) UNSIGNED NOT NULL CHECK (`cantidad` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `productos_operacionales`
--

INSERT INTO `productos_operacionales` (`id`, `nombre`, `descripcion`, `categoria`, `categoria_rel_id`, `proveedor`, `proveedor_rel_id`, `precio`, `cantidad`) VALUES
(10, '22131', '1232', 'Limpieza', NULL, 'Sosa', NULL, 3123.00, 2384);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proveedores_operacionales`
--

CREATE TABLE `proveedores_operacionales` (
  `id` bigint(20) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `direccion` varchar(255) NOT NULL,
  `correo` varchar(254) NOT NULL,
  `creado` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `proveedores_operacionales`
--

INSERT INTO `proveedores_operacionales` (`id`, `nombre`, `telefono`, `direccion`, `correo`, `creado`) VALUES
(9, 'Neithan', '+18497517505', 'Barrio Joaquin Balaguer', 'neithansagesse4@gmail.com', '2026-12-15 05:28:01.485632'),
(11, 'Sosa', '+18497512424', 'Barrio Joaquin Balaguer', 'sosa@gmail.com', '2026-12-15 05:33:27.852321'),
(12, 'nathan', '+18497517535', 'Barrio Joaquin Balaguer', 'neithansagesse4@gmail.com', '2026-12-15 05:35:52.443603'),
(13, 'SDA', 'AD', 'DA', 'DA@GMAIL.COM', '2026-12-16 15:03:47.681520');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `rol_nombre` varchar(50) NOT NULL,
  `clientes` int(11) NOT NULL,
  `facturacion` int(11) NOT NULL,
  `empleados` int(11) NOT NULL,
  `inventario` int(11) NOT NULL,
  `produccion` int(11) NOT NULL,
  `estadisticas` int(11) NOT NULL,
  `impuestos` int(11) NOT NULL,
  `empresa` int(11) NOT NULL,
  `usuarios` int(11) NOT NULL,
  `categorias` int(11) NOT NULL,
  `proveedores` int(11) NOT NULL,
  `configuracion` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`rol_nombre`, `clientes`, `facturacion`, `empleados`, `inventario`, `produccion`, `estadisticas`, `impuestos`, `empresa`, `usuarios`, `categorias`, `proveedores`, `configuracion`) VALUES
('Almacén', 0, 0, 0, 2, 1, 0, 0, 0, 2, 2, 1, 2),
('Aministrador', 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2),
('Consulta', 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1),
('Contador', 2, 2, 0, 1, 1, 1, 2, 1, 2, 1, 2, 2),
('Gerente Operaciones', 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2),
('Jefe de Producción', 0, 0, 1, 1, 2, 1, 0, 0, 2, 1, 0, 2),
('Recursos Humanos', 0, 0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 2),
('Ventas', 2, 2, 0, 1, 0, 0, 1, 0, 2, 1, 0, 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `last_login` datetime(6) DEFAULT NULL,
  `is_superuser` tinyint(1) NOT NULL,
  `first_name` varchar(150) NOT NULL,
  `last_name` varchar(150) NOT NULL,
  `email` varchar(254) NOT NULL,
  `is_staff` tinyint(1) NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `date_joined` datetime(6) NOT NULL,
  `user_id` int(11) NOT NULL,
  `username` varchar(150) NOT NULL,
  `password` varchar(128) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`last_login`, `is_superuser`, `first_name`, `last_name`, `email`, `is_staff`, `is_active`, `date_joined`, `user_id`, `username`, `password`) VALUES
('2026-12-15 02:49:08.059240', 0, '', '', 'nathanmerk200@gmail.com', 0, 1, '2026-11-10 20:49:49.900696', 1, 'TATAN', 'pbkdf2_sha256$1500000$rW9sBZsg0Jik0iJPpWijd9$8qIYYcz0UQe48+v6XIC22z5Ke2PL8fIPz/z69aklrfM='),
(NULL, 1, '', '', 'ageproyect@gmail.com', 1, 1, '2026-11-10 21:14:13.881041', 2, 'admin', 'pbkdf2_sha256$600000$R123GFgIEwmEome7IsBev4$T/yJHt7cSu0X+huW6KCnXXyTzSThjDtGkOhODdoGOLY='),
('2026-12-15 02:50:29.000000', 1, '', '', 'neithansagesse4@gmail.com', 1, 1, '2026-12-15 02:50:06.000000', 3, 'Nei', 'pbkdf2_sha256$1500000$pw1npt7hZGJByn0AGpLgBp$G1D+oozONN9ZPxZl7c3CuhAPzCSzGLhsSkodfsPgf/c='),
('2026-12-16 15:22:11.961441', 1, '', '', '', 1, 1, '2026-12-15 12:43:52.806835', 4, 'Sebasadmin', 'pbkdf2_sha256$600000$q0V41LPfaFEjiSKru9xPFX$EsKF1tpbxm5uqRIMrz+RNB/S0VXpRPpxZrTxVZXmE34='),
('2026-12-16 14:42:37.847399', 0, '', '', 'josesebastian.031414@gmail.com', 0, 1, '2026-12-16 12:13:54.456359', 5, 'Sebastian', 'pbkdf2_sha256$600000$YXcsaJsfbmRIDXG4Vo605f$RxWtkhtUaX0bAwtWWjlHfzD87Glg9BNw4S72DmI6W+w=');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users_codigorecuperacion`
--

CREATE TABLE `users_codigorecuperacion` (
  `id` bigint(20) NOT NULL,
  `codigo_hash` varchar(128) NOT NULL,
  `fecha_creacion` datetime(6) NOT NULL,
  `fecha_expiracion` datetime(6) NOT NULL,
  `utilizado` tinyint(1) NOT NULL,
  `usuario_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users_groups`
--

CREATE TABLE `users_groups` (
  `id` bigint(20) NOT NULL,
  `user_id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users_user_permissions`
--

CREATE TABLE `users_user_permissions` (
  `id` bigint(20) NOT NULL,
  `user_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users_user_permissions`
--

INSERT INTO `users_user_permissions` (`id`, `user_id`, `permission_id`) VALUES
(1, 3, 1),
(2, 3, 2),
(3, 3, 3),
(4, 3, 4),
(5, 3, 5),
(6, 3, 6),
(7, 3, 7),
(8, 3, 8),
(9, 3, 9),
(10, 3, 10),
(11, 3, 11),
(12, 3, 12),
(13, 3, 13),
(14, 3, 14),
(15, 3, 15),
(16, 3, 16),
(17, 3, 17),
(18, 3, 18),
(19, 3, 19),
(20, 3, 20),
(21, 3, 21),
(22, 3, 22),
(23, 3, 23),
(24, 3, 24),
(25, 3, 25),
(26, 3, 26),
(27, 3, 27),
(28, 3, 28),
(29, 3, 29),
(30, 3, 30),
(31, 3, 31),
(32, 3, 32),
(33, 3, 33),
(34, 3, 34),
(35, 3, 35),
(36, 3, 36),
(37, 3, 37),
(38, 3, 38),
(39, 3, 39),
(40, 3, 40),
(41, 3, 41),
(42, 3, 42),
(43, 3, 43),
(44, 3, 44),
(45, 3, 45),
(46, 3, 46),
(47, 3, 47),
(48, 3, 48),
(49, 3, 49),
(50, 3, 50),
(51, 3, 51),
(52, 3, 52),
(53, 3, 53),
(54, 3, 54),
(55, 3, 55),
(56, 3, 56),
(57, 3, 57),
(58, 3, 58),
(59, 3, 59),
(60, 3, 60),
(61, 3, 61),
(62, 3, 62),
(63, 3, 63),
(64, 3, 64),
(65, 3, 65),
(66, 3, 66),
(67, 3, 67),
(68, 3, 68),
(69, 3, 69),
(70, 3, 70),
(71, 3, 71),
(72, 3, 72);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_roles`
--

CREATE TABLE `user_roles` (
  `id` bigint(20) NOT NULL,
  `role_id` varchar(50) NOT NULL,
  `user_id_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `user_roles`
--

INSERT INTO `user_roles` (`id`, `role_id`, `user_id_id`) VALUES
(1, 'Aministrador', 5);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `auth_group`
--
ALTER TABLE `auth_group`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indices de la tabla `auth_group_permissions`
--
ALTER TABLE `auth_group_permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `auth_group_permissions_group_id_permission_id_0cd325b0_uniq` (`group_id`,`permission_id`),
  ADD KEY `auth_group_permissio_permission_id_84c5c92e_fk_auth_perm` (`permission_id`);

--
-- Indices de la tabla `auth_permission`
--
ALTER TABLE `auth_permission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `auth_permission_content_type_id_codename_01ab375a_uniq` (`content_type_id`,`codename`);

--
-- Indices de la tabla `categorias_productos`
--
ALTER TABLE `categorias_productos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `clientes_operacionales`
--
ALTER TABLE `clientes_operacionales`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `company_profile`
--
ALTER TABLE `company_profile`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `configuracion_impuestos`
--
ALTER TABLE `configuracion_impuestos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `usuario_id` (`usuario_id`);

--
-- Indices de la tabla `detalles_orden_produccion`
--
ALTER TABLE `detalles_orden_produccion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `detalles_orden_produ_orden_id_78beb373_fk_ordenes_p` (`orden_id`),
  ADD KEY `detalles_orden_produ_producto_id_eeb5186d_fk_productos` (`producto_id`);

--
-- Indices de la tabla `django_admin_log`
--
ALTER TABLE `django_admin_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `django_admin_log_content_type_id_c4bce8eb_fk_django_co` (`content_type_id`),
  ADD KEY `django_admin_log_user_id_c564eba6_fk_users_user_id` (`user_id`);

--
-- Indices de la tabla `django_content_type`
--
ALTER TABLE `django_content_type`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `django_content_type_app_label_model_76bd3d3b_uniq` (`app_label`,`model`);

--
-- Indices de la tabla `django_migrations`
--
ALTER TABLE `django_migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `django_session`
--
ALTER TABLE `django_session`
  ADD PRIMARY KEY (`session_key`),
  ADD KEY `django_session_expire_date_a5c62663` (`expire_date`);

--
-- Indices de la tabla `empleados`
--
ALTER TABLE `empleados`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_empleados_codigo` (`codigo`),
  ADD UNIQUE KEY `uq_empleados_identificacion` (`identificacion`);

--
-- Indices de la tabla `empleados_operacionales`
--
ALTER TABLE `empleados_operacionales`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `invoices_cliente_rel_id_6bf83be3_fk_clientes_operacionales_id` (`cliente_rel_id`),
  ADD KEY `invoice_estado_idx` (`estado`),
  ADD KEY `invoice_fecha_idx` (`fecha`);

--
-- Indices de la tabla `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `invoice_items_factura_id_e5f39a9f_fk_invoices_id` (`factura_id`),
  ADD KEY `invoice_items_producto_rel_id_3eedbdd1_fk_productos` (`producto_rel_id`);

--
-- Indices de la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD PRIMARY KEY (`id`),
  ADD KEY `movimientos_inventar_producto_id_07c8fa25_fk_productos` (`producto_id`);

--
-- Indices de la tabla `ordenes_produccion`
--
ALTER TABLE `ordenes_produccion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `orden_estado_idx` (`estado`),
  ADD KEY `orden_fecha_idx` (`fecha`);

--
-- Indices de la tabla `preferencias_usuario`
--
ALTER TABLE `preferencias_usuario`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `usuario_id` (`usuario_id`);

--
-- Indices de la tabla `productos_operacionales`
--
ALTER TABLE `productos_operacionales`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_productos_op_categoria` (`categoria_rel_id`),
  ADD KEY `fk_productos_op_proveedor` (`proveedor_rel_id`);

--
-- Indices de la tabla `proveedores_operacionales`
--
ALTER TABLE `proveedores_operacionales`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`rol_nombre`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indices de la tabla `users_codigorecuperacion`
--
ALTER TABLE `users_codigorecuperacion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `users_codigorecuperacion_usuario_id_5a713c90_fk_users_user_id` (`usuario_id`);

--
-- Indices de la tabla `users_groups`
--
ALTER TABLE `users_groups`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_groups_user_id_group_id_fc7788e8_uniq` (`user_id`,`group_id`),
  ADD KEY `users_groups_group_id_2f3517aa_fk_auth_group_id` (`group_id`);

--
-- Indices de la tabla `users_user_permissions`
--
ALTER TABLE `users_user_permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_user_permissions_user_id_permission_id_3b86cbdf_uniq` (`user_id`,`permission_id`),
  ADD KEY `users_user_permissio_permission_id_6d08dcd2_fk_auth_perm` (`permission_id`);

--
-- Indices de la tabla `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_roles_user_id_id_role_id_7daee607_uniq` (`user_id_id`,`role_id`),
  ADD KEY `user_roles_role_id_816a4486_fk_roles_rol_nombre` (`role_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `auth_group`
--
ALTER TABLE `auth_group`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `auth_group_permissions`
--
ALTER TABLE `auth_group_permissions`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `auth_permission`
--
ALTER TABLE `auth_permission`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=89;

--
-- AUTO_INCREMENT de la tabla `categorias_productos`
--
ALTER TABLE `categorias_productos`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `clientes_operacionales`
--
ALTER TABLE `clientes_operacionales`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `company_profile`
--
ALTER TABLE `company_profile`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `configuracion_impuestos`
--
ALTER TABLE `configuracion_impuestos`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `detalles_orden_produccion`
--
ALTER TABLE `detalles_orden_produccion`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `django_admin_log`
--
ALTER TABLE `django_admin_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `django_content_type`
--
ALTER TABLE `django_content_type`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT de la tabla `django_migrations`
--
ALTER TABLE `django_migrations`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT de la tabla `empleados`
--
ALTER TABLE `empleados`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `empleados_operacionales`
--
ALTER TABLE `empleados_operacionales`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `invoices`
--
ALTER TABLE `invoices`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `invoice_items`
--
ALTER TABLE `invoice_items`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `ordenes_produccion`
--
ALTER TABLE `ordenes_produccion`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `preferencias_usuario`
--
ALTER TABLE `preferencias_usuario`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `productos_operacionales`
--
ALTER TABLE `productos_operacionales`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `proveedores_operacionales`
--
ALTER TABLE `proveedores_operacionales`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `users_codigorecuperacion`
--
ALTER TABLE `users_codigorecuperacion`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `users_groups`
--
ALTER TABLE `users_groups`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `users_user_permissions`
--
ALTER TABLE `users_user_permissions`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=73;

--
-- AUTO_INCREMENT de la tabla `user_roles`
--
ALTER TABLE `user_roles`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `auth_group_permissions`
--
ALTER TABLE `auth_group_permissions`
  ADD CONSTRAINT `auth_group_permissio_permission_id_84c5c92e_fk_auth_perm` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`),
  ADD CONSTRAINT `auth_group_permissions_group_id_b120cbf9_fk_auth_group_id` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`);

--
-- Filtros para la tabla `auth_permission`
--
ALTER TABLE `auth_permission`
  ADD CONSTRAINT `auth_permission_content_type_id_2f476e4b_fk_django_co` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`);

--
-- Filtros para la tabla `configuracion_impuestos`
--
ALTER TABLE `configuracion_impuestos`
  ADD CONSTRAINT `configuracion_impuestos_usuario_id_8a83f941_fk_users_user_id` FOREIGN KEY (`usuario_id`) REFERENCES `users` (`user_id`);

--
-- Filtros para la tabla `detalles_orden_produccion`
--
ALTER TABLE `detalles_orden_produccion`
  ADD CONSTRAINT `detalles_orden_produ_orden_id_78beb373_fk_ordenes_p` FOREIGN KEY (`orden_id`) REFERENCES `ordenes_produccion` (`id`),
  ADD CONSTRAINT `detalles_orden_produ_producto_id_eeb5186d_fk_productos` FOREIGN KEY (`producto_id`) REFERENCES `productos_operacionales` (`id`);

--
-- Filtros para la tabla `django_admin_log`
--
ALTER TABLE `django_admin_log`
  ADD CONSTRAINT `django_admin_log_content_type_id_c4bce8eb_fk_django_co` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`),
  ADD CONSTRAINT `django_admin_log_user_id_c564eba6_fk_users_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Filtros para la tabla `invoices`
--
ALTER TABLE `invoices`
  ADD CONSTRAINT `invoices_cliente_rel_id_6bf83be3_fk_clientes_operacionales_id` FOREIGN KEY (`cliente_rel_id`) REFERENCES `clientes_operacionales` (`id`);

--
-- Filtros para la tabla `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD CONSTRAINT `invoice_items_factura_id_e5f39a9f_fk_invoices_id` FOREIGN KEY (`factura_id`) REFERENCES `invoices` (`id`),
  ADD CONSTRAINT `invoice_items_producto_rel_id_3eedbdd1_fk_productos` FOREIGN KEY (`producto_rel_id`) REFERENCES `productos_operacionales` (`id`);

--
-- Filtros para la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD CONSTRAINT `movimientos_inventar_producto_id_07c8fa25_fk_productos` FOREIGN KEY (`producto_id`) REFERENCES `productos_operacionales` (`id`);

--
-- Filtros para la tabla `preferencias_usuario`
--
ALTER TABLE `preferencias_usuario`
  ADD CONSTRAINT `preferencias_usuario_usuario_id_a234ea71_fk_users_user_id` FOREIGN KEY (`usuario_id`) REFERENCES `users` (`user_id`);

--
-- Filtros para la tabla `productos_operacionales`
--
ALTER TABLE `productos_operacionales`
  ADD CONSTRAINT `fk_productos_op_categoria` FOREIGN KEY (`categoria_rel_id`) REFERENCES `categorias_productos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_productos_op_proveedor` FOREIGN KEY (`proveedor_rel_id`) REFERENCES `proveedores_operacionales` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `users_codigorecuperacion`
--
ALTER TABLE `users_codigorecuperacion`
  ADD CONSTRAINT `users_codigorecuperacion_usuario_id_5a713c90_fk_users_user_id` FOREIGN KEY (`usuario_id`) REFERENCES `users` (`user_id`);

--
-- Filtros para la tabla `users_groups`
--
ALTER TABLE `users_groups`
  ADD CONSTRAINT `users_groups_group_id_2f3517aa_fk_auth_group_id` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`),
  ADD CONSTRAINT `users_groups_user_id_f500bee5_fk_users_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Filtros para la tabla `users_user_permissions`
--
ALTER TABLE `users_user_permissions`
  ADD CONSTRAINT `users_user_permissio_permission_id_6d08dcd2_fk_auth_perm` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`),
  ADD CONSTRAINT `users_user_permissions_user_id_92473840_fk_users_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Filtros para la tabla `user_roles`
--
ALTER TABLE `user_roles`
  ADD CONSTRAINT `user_roles_role_id_816a4486_fk_roles_rol_nombre` FOREIGN KEY (`role_id`) REFERENCES `roles` (`rol_nombre`),
  ADD CONSTRAINT `user_roles_user_id_id_3731845e_fk_users_user_id` FOREIGN KEY (`user_id_id`) REFERENCES `users` (`user_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
