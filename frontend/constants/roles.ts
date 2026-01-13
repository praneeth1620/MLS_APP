/**
 * User roles and permissions
 */

export enum UserRole {
  ADMIN = 'admin',
  LAWYER = 'lawyer',
  CLIENT = 'client',
  STAFF = 'staff',
  PARALEGAL = 'paralegal',
}

export const RolePermissions = {
  [UserRole.ADMIN]: [
    'manage_users',
    'manage_cases',
    'manage_settings',
    'view_all_chats',
    'manage_calendar',
    'access_reports',
  ],
  [UserRole.LAWYER]: [
    'manage_own_cases',
    'view_assigned_cases',
    'chat_with_clients',
    'manage_calendar',
    'access_documents',
  ],
  [UserRole.CLIENT]: [
    'view_own_cases',
    'chat_with_lawyer',
    'upload_documents',
    'view_calendar',
  ],
  [UserRole.STAFF]: [
    'view_assigned_cases',
    'manage_calendar',
    'chat_with_clients',
    'access_documents',
  ],
  [UserRole.PARALEGAL]: [
    'view_assigned_cases',
    'chat_with_lawyer',
    'manage_calendar',
    'access_documents',
  ],
};

export const RoleLabels = {
  [UserRole.ADMIN]: 'Administrator',
  [UserRole.LAWYER]: 'Lawyer',
  [UserRole.CLIENT]: 'Client',
  [UserRole.STAFF]: 'Staff',
  [UserRole.PARALEGAL]: 'Paralegal',
};



