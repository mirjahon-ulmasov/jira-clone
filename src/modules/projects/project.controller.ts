import type { Request, Response } from 'express';
import { NotFoundError } from '@/errors/NotFoundError';
import { projectRepo, ProjectRepo } from './project.repository';
import { projectService, ProjectService } from './project.service';

export class ProjectController {
    constructor(private projectService: ProjectService, private projectRepo: ProjectRepo) {}

    create = async (req: Request, res: Response) => {
        const { key, name } = req.body;
        const project = await this.projectService.createProject({
            userId: req.user!.id,
            key,
            name,
        });

        return res.status(201).json({ ok: true, data: project });
    };

    myProjects = async (req: Request, res: Response) => {
        const list = await this.projectRepo.findMyProjects(req.user!.id);

        return res.json({ ok: true, data: list });
    };

    getById = async (req: Request, res: Response) => {
        const project = await this.projectRepo.findById(req.params.projectId);
        if (!project) throw new NotFoundError('Project not found');

        return res.json({ ok: true, data: project });
    };

    addMember = async (req: Request, res: Response) => {
        const result = await this.projectService.addMember({
            projectId: req.params.projectId,
            actorId: req.user!.id,
            userId: req.body.userId,
            role: req.body.role,
        });

        return res.json({ ok: true, data: result });
    };

    getMembers = async (req: Request, res: Response) => {
        const result = await this.projectRepo.findProjectMembers(req.params.projectId);
        return res.json({ ok: true, data: result });
    };
}

export const projectController = new ProjectController(projectService, projectRepo);
