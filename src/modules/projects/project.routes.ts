import { Router } from 'express';
import { authMiddleware } from '@/middlewares/auth.middleware';
import { validate } from '@/middlewares/validate.middleware';
import { projectController } from './project.controller';
import { createProjectSchema } from './project.schema';
import { requireProjectMember } from '@/middlewares/requireProjectMember.middleware';
import { requirePermission } from '@/middlewares/requirePermission.middleware';

export const projectRoutes = Router();

/**
 * @swagger
 * tags:
 *   name: Projects
 *   description: Project management
 */

projectRoutes.use(authMiddleware);

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: Get my projects
 *     tags: [Projects]
 *     security: [ { bearerAuth: [] } ]
 *     responses:
 *       200:
 *         description: List of projects retrieved
 */
projectRoutes.get('/', projectController.myProjects);

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Create project (creates board + default columns)
 *     tags: [Projects]
 *     security: [ { bearerAuth: [] } ]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [key, name]
 *             properties:
 *               key:
 *                 type: string
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Project created successfully
 *       400:
 *         description: Validation error or duplicate key
 */
projectRoutes.post('/', validate(createProjectSchema), projectController.create);

/**
 * @swagger
 * /projects/{projectId}:
 *   get:
 *     summary: Get project details (includes board + columns + members)
 *     tags: [Projects]
 *     security: [ { bearerAuth: [] } ]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *           description: The unique ID of the project
 *     responses:
 *       200:
 *         description: Project details retrieved
 *       404:
 *         description: Project not found
 */
projectRoutes.get(
    '/:projectId',
    requireProjectMember(),
    requirePermission('PROJECT_VIEW'),
    projectController.getById
);

/**
 * @swagger
 * /projects/{projectId}/members:
 *   get:
 *     summary: Get project members
 *     tags: [Projects]
 *     security: [ { bearerAuth: [] } ]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *           description: The unique ID of the project
 *     responses:
 *       200:
 *         description: Project members retrieved
 *       404:
 *         description: Project members not found
 *   post:
 *     summary: Add member to project
 *     tags: [Projects]
 *     security: [ { bearerAuth: [] } ]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *           description: The unique ID of the project
 *     requestBody:
 *           required: true
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 required: [userId, role]
 *                 properties:
 *                   userId:
 *                     type: string
 *                   role:
 *                     type: string
 */
projectRoutes.post(
    '/:projectId/members',
    requireProjectMember(),
    requirePermission('PROJECT_MEMBER_ADD'),
    projectController.addMember
);

projectRoutes.get(
    '/:projectId/members',
    requireProjectMember(),
    requirePermission('PROJECT_MEMBER_VIEW'),
    projectController.getMembers
);