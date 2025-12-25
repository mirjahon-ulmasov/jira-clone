import { Router } from 'express';
import { authMiddleware } from '@/middlewares/auth.middleware';
import { requireProjectRole } from '@/middlewares/rbac.middleware';
import { validate } from '@/middlewares/validate.middleware';
import { issueController } from './issue.controller';
import { createIssueSchema, moveIssueSchema } from './issue.schema';
import { Role } from '@/generated/prisma/enums';
import { assignUserSchema } from './issue-assignee/issue-assignee.schema';
import { createCommentSchema } from './issue-comment/issue-comment.schema';
import { issueAssigneeController } from './issue-assignee/issue-assignee.controller';
import { issueCommentController } from './issue-comment/issue-comment.controller';

export const issueRoutes = Router();

/**
 * @swagger
 * tags:
 *   name: Issues
 *   description: Issue (card) management
 */

issueRoutes.use(authMiddleware);

/**
 * @swagger
 * /projects/{projectId}/issues:
 *   get:
 *     summary: Get all issues for a project (ordered by column and position)
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: Project ID
 *     responses:
 *       200:
 *         description: List of issues
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
issueRoutes.get('/projects/:projectId/issues', issueController.list);

/**
 * @swagger
 * /projects/{projectId}/issues:
 *   post:
 *     summary: Create a new issue (defaults to Backlog)
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: Project ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, type, priority]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [FEATURE, BUG, REFACTOR, SECURITY, TECH_DEBT]
 *               priority:
 *                 type: string
 *                 enum: [CRITICAL, HIGH, MEDIUM, LOW]
 *     responses:
 *       201:
 *         description: Issue created successfully
 */
issueRoutes.post(
    '/projects/:projectId/issues',
    requireProjectRole([Role.OWNER, Role.PRODUCT_OWNER, Role.PROJECT_MANAGER, Role.DEVELOPER, Role.QA]),
    validate(createIssueSchema),
    issueController.create
);

/**
 * @swagger
 * /issues/{issueId}/move:
 *   post:
 *     summary: Move an issue to another column and position
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: string
 *         description: Issue ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [columnId, position]
 *             properties:
 *               columnId:
 *                 type: string
 *               position:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Issue moved successfully
 */
issueRoutes.post(
    '/issues/:issueId/move',
    requireProjectRole([Role.OWNER, Role.PRODUCT_OWNER, Role.PROJECT_MANAGER, Role.DEVELOPER]),
    validate(moveIssueSchema),
    issueController.move
);

/**
 * @swagger
 * /issues/{issueId}/assignees:
 *   post:
 *     summary: Assign a user to an issue
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: string
 *         description: Issue ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *     responses:
 *       200:
 *         description: User successfully assigned to the issue
 */
issueRoutes.post(
    '/issues/:issueId/assignees',
    requireProjectRole([Role.OWNER, Role.PRODUCT_OWNER, Role.PROJECT_MANAGER]),
    validate(assignUserSchema),
    issueAssigneeController.assign
);

issueRoutes.get('/issues/:issueId/assignees', issueAssigneeController.list);

/**
 * @swagger
 * /issues/{issueId}/comments:
 *   post:
 *     summary: Add a comment to an issue
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: string
 *         description: Issue ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: User successfully assigned to the issue
 */
issueRoutes.post('/issues/:issueId/comments', validate(createCommentSchema), issueCommentController.comment);
