import { Router } from 'express';
import { authMiddleware } from '@/middlewares/auth.middleware';
import { activityController } from './activity.controller';
import { requireProjectRole } from '@/middlewares/rbac.middleware';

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
    requireProjectRole(['OWNER', 'PRODUCT_OWNER', 'PROJECT_MANAGER', 'DEVELOPER', 'QA']),
    activityController.list
);
