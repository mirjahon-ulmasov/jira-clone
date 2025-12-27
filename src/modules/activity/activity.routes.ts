import { Router } from 'express';
import { authMiddleware } from '@/middlewares/auth.middleware';
import { activityController } from './activity.controller';
import { requireProjectMember } from '@/middlewares/requireProjectMember.middleware';

export const activityRoutes = Router();

/**
 * @swagger
 * tags:
 *   name: Activity
 *   description: Activity log
 */

activityRoutes.use(authMiddleware);

/**
 * @swagger
 * /projects/{projectId}/activity:
 *   get:
 *     summary: Get project activity log
 *     tags: [Activity]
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
 *         description: List of activites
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
activityRoutes.get(
    '/projects/:projectId/activity',
    requireProjectMember(),
    activityController.list
);

/**
 * @swagger
 * /projects/{projectId}/activity-with-pagination:
 *   get:
 *     summary: Get project activity log (paginated)
 *     tags: [Activity]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           example: 20
 *         description: Number of records to return
 *       - in: query
 *         name: cursor
 *         required: false
 *         schema:
 *           type: string
 *         description: Cursor for pagination
 *     responses:
 *       200:
 *         description: Paginated activity list
 */
activityRoutes.get(
    '/projects/:projectId/activity-with-pagination',
    requireProjectMember(),
    activityController.listPaginated
);

/**
 * @swagger
 * /projects/{projectId}/activity-with-pagination-2:
 *   get:
 *     summary: Get project activity log (paginated)
 *     tags: [Activity]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
 *         description: Which page
 *       - in: query
 *         name: page_size
 *         required: false
 *         schema:
 *           type: integer
 *           example: 20
 *         description: Number of elements in Page
 *     responses:
 *       200:
 *         description: Paginated activity list
 */
activityRoutes.get(
    '/projects/:projectId/activity-with-pagination-2',
    requireProjectMember(),
    activityController.listPaginated2
);
