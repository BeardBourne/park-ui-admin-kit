/** The kit's texts in Spanish: react-admin's `ra.*` and the kit's `ra_park_ui.*`. */
export const esMessages: Record<string, string> = {
  'ra.action.add': 'Añadir',
  'ra.action.add_filter': 'Añadir filtro',
  'ra.action.back': 'Volver',
  'ra.action.bulk_actions':
    '1 elemento seleccionado |||| %{smart_count} elementos seleccionados',
  'ra.action.cancel': 'Cancelar',
  'ra.action.clear_array_input': 'Vaciar la lista',
  'ra.action.clear_input_value': 'Borrar valor',
  'ra.action.clear_search': 'Borrar búsqueda',
  'ra.action.clone': 'Duplicar',
  'ra.action.close': 'Cerrar',
  'ra.action.close_menu': 'Cerrar menú',
  'ra.action.confirm': 'Confirmar',
  'ra.action.create': 'Crear',
  'ra.action.create_item': 'Crear «%{item}»',
  'ra.action.delete': 'Eliminar',
  'ra.action.edit': 'Editar',
  'ra.action.export': 'Exportar',
  'ra.action.list': 'Lista',
  'ra.action.move_down': 'Bajar',
  'ra.action.move_up': 'Subir',
  'ra.action.open_menu': 'Abrir menú',
  'ra.action.refresh': 'Actualizar',
  'ra.action.remove': 'Quitar',
  'ra.action.remove_all_filters': 'Quitar todos los filtros',
  'ra.action.remove_filter': 'Quitar este filtro',
  'ra.action.reset': 'Restablecer',
  'ra.action.save': 'Guardar',
  'ra.action.search': 'Buscar',
  'ra.action.search_columns': 'Buscar columnas',
  'ra.action.select_all': 'Seleccionar todo',
  'ra.action.select_columns': 'Columnas',
  'ra.action.select_row': 'Seleccionar esta fila',
  'ra.action.show': 'Ver',
  'ra.action.sort': 'Ordenar',
  'ra.action.undo': 'Deshacer',
  'ra.action.unselect': 'Deseleccionar',
  'ra.auth.auth_check_error': 'Inicie sesión para continuar',
  'ra.auth.logout': 'Cerrar sesión',
  'ra.auth.sign_in': 'Iniciar sesión',
  'ra.auth.sign_in_error': 'No se pudo iniciar sesión. Vuelva a intentarlo',
  'ra.auth.user_menu': 'Menú de usuario',
  'ra.boolean.true': 'Sí',
  'ra.boolean.false': 'No',
  'ra.boolean.null': ' ',
  'ra.guesser.empty.message': 'Revise el dataProvider',
  'ra.guesser.empty.title': 'No hay datos que mostrar',
  'ra.input.file.upload_several':
    'Arrastre aquí uno o varios archivos para subirlos, o haga clic para seleccionarlos.',
  'ra.input.file.upload_single':
    'Arrastre aquí un archivo para subirlo, o haga clic para seleccionarlo.',
  'ra.input.password.toggle_hidden': 'Mostrar contraseña',
  'ra.input.password.toggle_visible': 'Ocultar contraseña',
  'ra.message.auth_error':
    'No se pudo comprobar la sesión. Inicie sesión de nuevo.',
  'ra.message.access_denied': 'No tiene permiso para ver esta página.',
  'ra.message.bulk_delete_content':
    '¿Seguro que quiere eliminar 1 %{name}? |||| ¿Seguro que quiere eliminar %{smart_count} %{name}?',
  'ra.message.bulk_delete_title':
    'Eliminar %{name} |||| Eliminar %{smart_count} %{name}',
  'ra.message.clear_array_input': '¿Seguro que quiere vaciar toda la lista?',
  'ra.message.delete_content': '¿Seguro que quiere eliminar este elemento?',
  'ra.message.delete_title': 'Eliminar %{name} #%{id}',
  'ra.message.error':
    'Se ha producido un error y no se ha podido completar la solicitud.',
  'ra.message.invalid_form': 'El formulario no es válido. Revise los errores.',
  'ra.message.loading': 'La página se está cargando. Un momento, por favor.',
  'ra.message.no': 'No',
  'ra.message.not_found':
    'Puede que haya escrito mal la dirección o que el enlace no sea válido.',
  'ra.message.select_all_limit_reached':
    'Hay demasiados elementos para seleccionarlos todos. Solo se han seleccionado los primeros %{max}.',
  'ra.message.unsaved_changes':
    'Hay cambios sin guardar. ¿Seguro que quiere descartarlos?',
  'ra.message.yes': 'Sí',
  'ra.navigation.breadcrumb_drawer_instructions':
    'Elija la página a la que quiere ir.',
  'ra.navigation.breadcrumb_drawer_title': 'Ir a',
  'ra.navigation.next': 'Siguiente',
  'ra.navigation.no_more_results':
    'La página %{page} no existe. Pruebe con la anterior.',
  'ra.navigation.no_results': 'No se han encontrado resultados',
  'ra.navigation.page': 'Ir a la página %{page}',
  'ra.navigation.page_out_from_begin': 'No puede ir antes de la primera página',
  'ra.navigation.page_out_from_end': 'No puede ir después de la última página',
  'ra.navigation.page_out_of_boundaries':
    'La página %{page} está fuera de rango',
  'ra.navigation.page_range_info': '%{offsetBegin}–%{offsetEnd} de %{total}',
  'ra.navigation.partial_page_range_info':
    '%{offsetBegin}–%{offsetEnd} de más de %{offsetEnd}',
  'ra.navigation.page_rows_per_page': 'Filas por página:',
  'ra.navigation.previous': 'Anterior',
  'ra.notification.bad_item': 'Elemento incorrecto',
  'ra.notification.canceled': 'Acción cancelada',
  'ra.notification.created': 'Elemento creado',
  'ra.notification.data_provider_error':
    'Error al procesar los datos. Consulte la consola para ver los detalles.',
  'ra.notification.deleted':
    'Elemento eliminado |||| %{smart_count} elementos eliminados',
  'ra.notification.http_error': 'Error de comunicación con el servidor',
  'ra.notification.i18n_error': 'No se pueden cargar los textos de este idioma',
  'ra.notification.item_doesnt_exist': 'El elemento no existe',
  'ra.notification.logged_out':
    'Su sesión ha terminado. Inicie sesión de nuevo.',
  'ra.notification.not_authorized':
    'No tiene permiso para acceder a este recurso.',
  'ra.notification.offline': 'Sin conexión. No se han podido obtener los datos',
  'ra.notification.updated':
    'Elemento actualizado |||| %{smart_count} elementos actualizados',
  'ra.page.access_denied': 'Acceso denegado',
  'ra.page.create': 'Crear %{name}',
  'ra.page.dashboard': 'Inicio',
  'ra.page.edit': '%{name}: %{recordRepresentation}',
  'ra.page.empty': 'Todavía no hay %{name}',
  'ra.page.error': 'Algo salió mal',
  'ra.page.invite': '¿Quiere crear un elemento?',
  'ra.page.list': '%{name}',
  'ra.page.loading': 'Cargando',
  'ra.page.not_found': 'No se encontró la página',
  'ra.page.show': '%{name}: %{recordRepresentation}',
  'ra.saved_queries.new_dialog_title': 'Guardar la búsqueda actual como',
  'ra.saved_queries.new_label': 'Guardar la búsqueda actual…',
  'ra.saved_queries.query_name': 'Nombre de la búsqueda',
  'ra.saved_queries.remove_dialog_title': '¿Eliminar la búsqueda guardada?',
  'ra.saved_queries.remove_label_with_name': 'Eliminar la búsqueda «%{name}»',
  'ra.saved_queries.remove_message':
    '¿Seguro que quiere quitar esta búsqueda de la lista de búsquedas guardadas?',
  'ra.sort.ASC': 'ascendente',
  'ra.sort.DESC': 'descendente',
  'ra.sort.sort_by': 'Ordenar por %{field_lower_first} %{order}',
  'ra.validation.email':
    'Introduzca una dirección de correo electrónico válida',
  'ra.validation.maxLength': 'Debe tener como máximo %{max} caracteres',
  'ra.validation.maxValue': 'Debe ser %{max} o menos',
  'ra.validation.minLength': 'Debe tener al menos %{min} caracteres',
  'ra.validation.minValue': 'Debe ser %{min} o más',
  'ra.validation.number': 'Introduzca un número',
  'ra.validation.oneOf': 'Debe ser una de estas opciones: %{options}',
  'ra.validation.regex': 'Debe tener el formato indicado (%{pattern})',
  'ra.validation.required': 'Obligatorio',
  'ra.validation.unique': 'Este valor ya está en uso',
  'ra_park_ui.cognito.failure.failed':
    'No se pudo iniciar sesión. Vuelva a intentarlo.',
  'ra_park_ui.cognito.failure.invalid_password':
    'Esta contraseña no cumple la política de contraseñas. Elija otra.',
  'ra_park_ui.cognito.failure.password_reset_required':
    'Tiene que restablecer su contraseña. Póngase en contacto con su administrador.',
  'ra_park_ui.cognito.failure.session_expired':
    'Se acabó el tiempo para crear una contraseña nueva. Vuelva a iniciar sesión con su contraseña temporal.',
  'ra_park_ui.cognito.failure.sign_in_expired':
    'Se acabó el tiempo para iniciar sesión. Vuelva a intentarlo.',
  'ra_park_ui.cognito.failure.temporary_password_expired':
    'Su contraseña temporal ha caducado. Pida una nueva a su administrador.',
  'ra_park_ui.cognito.failure.too_many_attempts':
    'Demasiados intentos. Espere un momento y vuelva a intentarlo.',
  'ra_park_ui.cognito.failure.unsupported_step':
    'Esta cuenta necesita un paso de inicio de sesión que esta página todavía no admite (%{step}).',
  'ra_park_ui.cognito.failure.wrong_code':
    'El código no es correcto. Introduzca el código que muestra ahora su aplicación de autenticación.',
  'ra_park_ui.cognito.failure.wrong_credentials.email':
    'El correo electrónico o la contraseña no son correctos',
  'ra_park_ui.cognito.failure.wrong_credentials.phone':
    'El número de teléfono o la contraseña no son correctos',
  'ra_park_ui.cognito.failure.wrong_credentials.username':
    'El nombre de usuario o la contraseña no son correctos',
  'ra_park_ui.cognito.new_password.back': 'Volver al inicio de sesión',
  'ra_park_ui.cognito.new_password.confirmation':
    'Confirmar la contraseña nueva',
  'ra_park_ui.cognito.new_password.description':
    'Ha iniciado sesión con una contraseña temporal. Elija la contraseña que usará a partir de ahora.',
  'ra_park_ui.cognito.new_password.mismatch': 'Las contraseñas no coinciden',
  'ra_park_ui.cognito.new_password.password': 'Contraseña nueva',
  'ra_park_ui.cognito.new_password.submit':
    'Guardar contraseña e iniciar sesión',
  'ra_park_ui.cognito.new_password.title': 'Crear una contraseña nueva',
  'ra_park_ui.cognito.password': 'Contraseña',
  'ra_park_ui.cognito.totp.back': 'Volver al inicio de sesión',
  'ra_park_ui.cognito.totp.code': 'Código',
  'ra_park_ui.cognito.totp.code_format': 'Introduzca los 6 dígitos',
  'ra_park_ui.cognito.totp.description':
    'Introduzca el código de 6 dígitos que muestra su aplicación de autenticación para esta cuenta.',
  'ra_park_ui.cognito.totp.submit': 'Verificar e iniciar sesión',
  'ra_park_ui.cognito.totp.title': 'Verificación en dos pasos',
  'ra_park_ui.cognito.totp_setup.description':
    'Escanee el código QR con una aplicación de autenticación, como Google Authenticator o Microsoft Authenticator, y luego introduzca el código de 6 dígitos que muestra.',
  'ra_park_ui.cognito.totp_setup.qr_code':
    'Código QR para añadir esta cuenta a una aplicación de autenticación',
  'ra_park_ui.cognito.totp_setup.secret':
    '¿No puede escanearlo? Introduzca esta clave en la aplicación.',
  'ra_park_ui.cognito.totp_setup.title':
    'Configurar la verificación en dos pasos',
  'ra_park_ui.cognito.username.email': 'Correo electrónico',
  'ra_park_ui.cognito.username.phone': 'Número de teléfono',
  'ra_park_ui.cognito.username.phone_hint':
    'Incluya el prefijo del país, por ejemplo +34612345678',
  'ra_park_ui.cognito.username.username': 'Nombre de usuario',
  'ra_park_ui.history.action.create': 'Creado',
  'ra_park_ui.history.action.delete': 'Eliminado',
  'ra_park_ui.history.action.update': 'Actualizado',
  'ra_park_ui.history.changed_to': 'cambió a',
  'ra_park_ui.history.compare_current': 'Versión actual',
  'ra_park_ui.history.compare_previous': 'Versión anterior',
  'ra_park_ui.history.compare_with': 'Comparar con',
  'ra_park_ui.history.empty': 'Todavía no hay historial',
  'ra_park_ui.history.empty_value': 'vacío',
  'ra_park_ui.history.no_changes': 'No hay diferencias.',
  'ra_park_ui.history.restore': 'Restaurar esta versión',
  'ra_park_ui.history.restore_content':
    'El registro volverá a como estaba el %{date}. La versión actual se conserva en el historial.',
  'ra_park_ui.history.restore_kept': 'Se mantienen como están ahora:',
  'ra_park_ui.history.restore_message':
    'Se ha restaurado la versión del %{date}',
  'ra_park_ui.history.restore_title': '¿Restaurar esta versión?',
  'ra_park_ui.history.restored': 'Versión restaurada',
  'ra_park_ui.history.title': 'Historial',
  'ra_park_ui.history.unknown_author': 'Autor desconocido',
  'ra_park_ui.layout.breadcrumb': 'Ruta de navegación',
  'ra_park_ui.layout.language': 'Idioma: %{name}',
  'ra_park_ui.layout.menu': 'Menú principal',
  'ra_park_ui.layout.notifications': 'Notificaciones',
  'ra_park_ui.layout.pages': 'Páginas',
  'ra_park_ui.layout.theme': 'Tema: %{name}',
  'ra_park_ui.layout.theme_dark': 'Oscuro',
  'ra_park_ui.layout.theme_light': 'Claro',
  'ra_park_ui.layout.theme_system': 'Según el dispositivo',
  'ra_park_ui.record_action.done': 'Hecho',
  'ra_park_ui.scope.label': 'Ámbito',
  'ra_park_ui.secret_value.copied': 'Copiado',
  'ra_park_ui.secret_value.copy': 'Copiar',
  'ra_park_ui.secret_value.shown_once':
    'Cópielo ahora: no volverá a mostrarse.',
};
