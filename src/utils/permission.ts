import { Role } from '@/generated/prisma/enums';

export type Permission =
    | 'PROJECT_VIEW'
    | 'PROJECT_ROLE_CHANGE'
    | 'PROJECT_MEMBER_VIEW'
    | 'PROJECT_MEMBER_ADD'
    | 'PROJECT_MEMBER_REMOVE'
    | 'ISSUE_CREATE'
    | 'ISSUE_EDIT'
    | 'ISSUE_MOVE'
    | 'ISSUE_ASSIGN'
    | 'ISSUE_SELF_ASSIGN'
    | 'COMMENT_CREATE'
    | 'COMMENT_DELETE_ANY'
    | 'COMMENT_DELETE_OWN';

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
    OWNER: [
        'PROJECT_VIEW',
        'PROJECT_ROLE_CHANGE',
        'PROJECT_MEMBER_VIEW',
        'PROJECT_MEMBER_ADD',
        'PROJECT_MEMBER_REMOVE',
        'ISSUE_CREATE',
        'ISSUE_EDIT',
        'ISSUE_MOVE',
        'ISSUE_ASSIGN',
        'ISSUE_SELF_ASSIGN',
        'COMMENT_CREATE',
        'COMMENT_DELETE_ANY',
        'COMMENT_DELETE_OWN',
    ],
    PRODUCT_OWNER: [
        'PROJECT_VIEW',
        'PROJECT_MEMBER_VIEW',
        'PROJECT_MEMBER_ADD',
        'PROJECT_MEMBER_REMOVE',
        'ISSUE_CREATE',
        'ISSUE_EDIT',
        'ISSUE_MOVE',
        'ISSUE_ASSIGN',
        'ISSUE_SELF_ASSIGN',
        'COMMENT_CREATE',
        'COMMENT_DELETE_OWN',
    ],
    PROJECT_MANAGER: [
        'PROJECT_VIEW',
        'PROJECT_MEMBER_VIEW',
        'PROJECT_MEMBER_ADD',
        'ISSUE_CREATE',
        'ISSUE_EDIT',
        'ISSUE_MOVE',
        'ISSUE_ASSIGN',
        'ISSUE_SELF_ASSIGN',
        'COMMENT_CREATE',
        'COMMENT_DELETE_OWN',
    ],
    DEVELOPER: [
        'PROJECT_VIEW',
        'ISSUE_CREATE',
        'ISSUE_EDIT',
        'ISSUE_MOVE',
        'ISSUE_SELF_ASSIGN',
        'COMMENT_CREATE',
        'COMMENT_DELETE_OWN',
    ],
    QA: ['PROJECT_VIEW', 'ISSUE_CREATE', 'ISSUE_EDIT', 'ISSUE_MOVE', 'COMMENT_CREATE', 'COMMENT_DELETE_OWN'],
};
