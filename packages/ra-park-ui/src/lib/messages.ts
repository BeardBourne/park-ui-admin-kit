// Subset of react-admin's English messages used by this kit and by ra-core's controllers, then the kit’s views under their own `ra_park_ui.` namespace.
// Flat dotted keys: lookup is a plain property read.
export const defaultMessages: Record<string, string> = {
  'ra.action.add': 'Add',
  'ra.action.add_filter': 'Add filter',
  'ra.action.back': 'Go Back',
  'ra.action.bulk_actions':
    '1 item selected |||| %{smart_count} items selected',
  'ra.action.cancel': 'Cancel',
  'ra.action.clear_array_input': 'Clear the list',
  'ra.action.clear_input_value': 'Clear value',
  'ra.action.clear_search': 'Clear search',
  'ra.action.clone': 'Clone',
  'ra.action.close': 'Close',
  'ra.action.confirm': 'Confirm',
  'ra.action.create': 'Create',
  'ra.action.create_item': 'Create %{item}',
  'ra.action.delete': 'Delete',
  'ra.action.edit': 'Edit',
  'ra.action.export': 'Export',
  'ra.action.list': 'List',
  'ra.action.move_down': 'Move down',
  'ra.action.move_up': 'Move up',
  'ra.action.open_menu': 'Open menu',
  'ra.action.refresh': 'Refresh',
  'ra.action.remove': 'Remove',
  'ra.action.remove_all_filters': 'Remove all filters',
  'ra.action.remove_filter': 'Remove this filter',
  'ra.action.reset': 'Reset',
  'ra.action.save': 'Save',
  'ra.action.search': 'Search',
  'ra.action.search_columns': 'Search columns',
  'ra.action.select_all': 'Select all',
  'ra.action.select_columns': 'Columns',
  'ra.action.select_row': 'Select this row',
  'ra.action.show': 'Show',
  'ra.action.sort': 'Sort',
  'ra.action.undo': 'Undo',
  'ra.action.unselect': 'Unselect',
  'ra.auth.auth_check_error': 'Please login to continue',
  'ra.auth.logout': 'Logout',
  'ra.auth.sign_in': 'Sign in',
  'ra.auth.sign_in_error': 'Authentication failed, please retry',
  'ra.boolean.true': 'Yes',
  'ra.boolean.false': 'No',
  'ra.boolean.null': ' ',
  'ra.guesser.empty.message': 'Please check your data provider',
  'ra.guesser.empty.title': 'No data to display',
  'ra.input.file.upload_several':
    'Drop some files to upload, or click to select one.',
  'ra.input.file.upload_single':
    'Drop a file to upload, or click to select it.',
  'ra.input.password.toggle_hidden': 'Show password',
  'ra.input.password.toggle_visible': 'Hide password',
  'ra.message.auth_error':
    'A token validity check failed, you cannot be authenticated',
  'ra.message.access_denied':
    "You don't have the right permissions to access this page",
  'ra.message.bulk_delete_content':
    'Are you sure you want to delete this %{name}? |||| Are you sure you want to delete these %{smart_count} items?',
  'ra.message.bulk_delete_title':
    'Delete %{name} |||| Delete %{smart_count} %{name}',
  'ra.message.clear_array_input':
    'Are you sure you want to clear the whole list?',
  'ra.message.delete_content': 'Are you sure you want to delete this item?',
  'ra.message.delete_title': 'Delete %{name} #%{id}',
  'ra.message.error':
    "A client error occurred and your request couldn't be completed.",
  'ra.message.invalid_form': 'The form is not valid. Please check for errors',
  'ra.message.loading': 'The page is loading, just a moment please',
  'ra.message.no': 'No',
  'ra.message.not_found':
    'Either you typed a wrong URL, or you followed a bad link.',
  'ra.message.select_all_limit_reached':
    'There are too many elements to select them all. Only the first %{max} elements were selected.',
  'ra.message.unsaved_changes':
    "Some of your changes weren't saved. Are you sure you want to ignore them?",
  'ra.message.yes': 'Yes',
  'ra.navigation.breadcrumb_drawer_instructions':
    'Select a page to navigate to.',
  'ra.navigation.breadcrumb_drawer_title': 'Navigate to',
  'ra.navigation.next': 'Next',
  'ra.navigation.no_more_results':
    'The page number %{page} is out of boundaries. Try the previous page.',
  'ra.navigation.no_results': 'No results found',
  'ra.navigation.page_out_from_begin': 'Cannot go before page 1',
  'ra.navigation.page_out_from_end': 'Cannot go after last page',
  'ra.navigation.page_out_of_boundaries':
    'Page number %{page} out of boundaries',
  'ra.navigation.page_range_info': '%{offsetBegin}-%{offsetEnd} of %{total}',
  'ra.navigation.page_rows_per_page': 'Rows per page:',
  'ra.navigation.previous': 'Previous',
  'ra.notification.bad_item': 'Incorrect element',
  'ra.notification.canceled': 'Action cancelled',
  'ra.notification.created': 'Element created',
  'ra.notification.data_provider_error':
    'dataProvider error. Check the console for details.',
  'ra.notification.deleted':
    'Element deleted |||| %{smart_count} elements deleted',
  'ra.notification.http_error': 'Server communication error',
  'ra.notification.i18n_error':
    'Cannot load the translations for the specified language',
  'ra.notification.item_doesnt_exist': 'Element does not exist',
  'ra.notification.logged_out': 'Your session has ended, please reconnect.',
  'ra.notification.not_authorized':
    "You're not authorized to access this resource.",
  'ra.notification.offline': "No connectivity. Couldn't fetch data.",
  'ra.notification.updated':
    'Element updated |||| %{smart_count} elements updated',
  'ra.page.access_denied': 'Access denied',
  'ra.page.create': 'Create %{name}',
  'ra.page.dashboard': 'Dashboard',
  'ra.page.edit': '%{name} %{recordRepresentation}',
  'ra.page.empty': 'No %{name} yet.',
  'ra.page.error': 'Something went wrong',
  'ra.page.invite': 'Do you want to add one?',
  'ra.page.list': '%{name}',
  'ra.page.loading': 'Loading',
  'ra.page.not_found': 'Not Found',
  'ra.page.show': '%{name} %{recordRepresentation}',
  'ra.saved_queries.new_dialog_title': 'Save current query as',
  'ra.saved_queries.new_label': 'Save current query...',
  'ra.saved_queries.query_name': 'Query name',
  'ra.saved_queries.remove_dialog_title': 'Remove saved query?',
  'ra.saved_queries.remove_label_with_name': 'Remove query "%{name}"',
  'ra.saved_queries.remove_message':
    'Are you sure you want to remove that item from your list of saved queries?',
  'ra.sort.ASC': 'ascending',
  'ra.sort.DESC': 'descending',
  'ra.sort.sort_by': 'Sort by %{field_lower_first} %{order}',
  'ra.validation.email': 'Must be a valid email',
  'ra.validation.maxLength': 'Must be %{max} characters or less',
  'ra.validation.maxValue': 'Must be %{max} or less',
  'ra.validation.minLength': 'Must be %{min} characters at least',
  'ra.validation.minValue': 'Must be %{min} at least',
  'ra.validation.number': 'Must be a number',
  'ra.validation.oneOf': 'Must be one of: %{options}',
  'ra.validation.regex': 'Must match a specific format (regexp): %{pattern}',
  'ra.validation.required': 'Required',
  'ra.validation.unique': 'Must be unique',
  'ra_park_ui.cognito.failure.failed': 'Signing in failed, please retry',
  'ra_park_ui.cognito.failure.invalid_password':
    'This password does not meet the password policy. Choose another one.',
  'ra_park_ui.cognito.failure.password_reset_required':
    'Your password must be reset. Contact your administrator.',
  'ra_park_ui.cognito.failure.session_expired':
    'The time to set a new password ran out. Sign in again with your temporary password.',
  'ra_park_ui.cognito.failure.sign_in_expired':
    'The time to finish signing in ran out. Sign in again.',
  'ra_park_ui.cognito.failure.temporary_password_expired':
    'Your temporary password has expired. Ask your administrator for a new one.',
  'ra_park_ui.cognito.failure.too_many_attempts':
    'Too many attempts. Wait a while and try again.',
  'ra_park_ui.cognito.failure.unsupported_step':
    'This account needs a sign-in step this page does not support yet (%{step}).',
  'ra_park_ui.cognito.failure.wrong_code':
    'Incorrect code. Enter the code your authenticator app shows now.',
  'ra_park_ui.cognito.failure.wrong_credentials.email':
    'Incorrect email or password',
  'ra_park_ui.cognito.failure.wrong_credentials.phone':
    'Incorrect phone number or password',
  'ra_park_ui.cognito.failure.wrong_credentials.username':
    'Incorrect username or password',
  'ra_park_ui.cognito.new_password.back': 'Back to sign in',
  'ra_park_ui.cognito.new_password.confirmation': 'Confirm new password',
  'ra_park_ui.cognito.new_password.description':
    'You signed in with a temporary password. Choose the password you will use from now on.',
  'ra_park_ui.cognito.new_password.mismatch': 'The passwords do not match',
  'ra_park_ui.cognito.new_password.password': 'New password',
  'ra_park_ui.cognito.new_password.submit': 'Set password and sign in',
  'ra_park_ui.cognito.new_password.title': 'Set a new password',
  'ra_park_ui.cognito.password': 'Password',
  'ra_park_ui.cognito.totp.back': 'Back to sign in',
  'ra_park_ui.cognito.totp.code': 'Code',
  'ra_park_ui.cognito.totp.code_format': 'Enter the 6 digits',
  'ra_park_ui.cognito.totp.description':
    'Enter the 6-digit code your authenticator app shows for this account.',
  'ra_park_ui.cognito.totp.submit': 'Verify and sign in',
  'ra_park_ui.cognito.totp.title': 'Two-step verification',
  'ra_park_ui.cognito.totp_setup.description':
    'Scan the QR code with an authenticator app, such as Google Authenticator or Microsoft Authenticator, then enter the 6-digit code it shows.',
  'ra_park_ui.cognito.totp_setup.qr_code':
    'QR code that adds this account to an authenticator app',
  'ra_park_ui.cognito.totp_setup.secret':
    'Cannot scan it? Enter this key in the app instead',
  'ra_park_ui.cognito.totp_setup.title': 'Set up two-step verification',
  'ra_park_ui.cognito.username.email': 'Email',
  'ra_park_ui.cognito.username.phone': 'Phone number',
  'ra_park_ui.cognito.username.phone_hint':
    'With the country code, e.g. +819012345678',
  'ra_park_ui.cognito.username.username': 'Username',
  'ra_park_ui.history.action.create': 'Created',
  'ra_park_ui.history.action.delete': 'Deleted',
  'ra_park_ui.history.action.update': 'Updated',
  'ra_park_ui.history.changed_to': 'changed to',
  'ra_park_ui.history.compare_current': 'Current',
  'ra_park_ui.history.compare_previous': 'Previous',
  'ra_park_ui.history.compare_with': 'Compare with',
  'ra_park_ui.history.empty': 'No history yet.',
  'ra_park_ui.history.empty_value': 'empty',
  'ra_park_ui.history.no_changes': 'No differences.',
  'ra_park_ui.history.restore': 'Restore this version',
  'ra_park_ui.history.restore_content':
    'The record goes back to how it was on %{date}. The current version stays in the history.',
  'ra_park_ui.history.restore_kept': 'Kept as they are now:',
  'ra_park_ui.history.restore_message': 'Restored the version of %{date}',
  'ra_park_ui.history.restore_title': 'Restore this version?',
  'ra_park_ui.history.restored': 'Version restored',
  'ra_park_ui.history.title': 'History',
  'ra_park_ui.history.unknown_author': 'Unknown author',
  'ra_park_ui.record_action.done': 'Done',
  'ra_park_ui.scope.label': 'Scope',
  'ra_park_ui.secret_value.copied': 'Copied',
  'ra_park_ui.secret_value.copy': 'Copy',
  'ra_park_ui.secret_value.shown_once':
    'Copy it now: it will not be shown again.',
};
