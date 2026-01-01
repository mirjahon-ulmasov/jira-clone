import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';

import { swaggerOptions } from './config/swagger.config';
import { authRoutes } from './modules/auth/auth.routes';
import { issueRoutes } from './modules/issues/issue.routes';
import { errorMiddleware } from './middlewares/error.middleware';
import { projectRoutes } from './modules/projects/project.routes';
import { activityRoutes } from './modules/activity/activity.routes';
import { attachmentRoutes } from './modules/attachments/attachment.routes';

export const app = express();

// 1. helmet: Secures your Express apps by setting various HTTP headers.
// It helps protect against common attacks like XSS and Clickjacking.
app.use(helmet());

// 2. cors: Cross-Origin Resource Sharing.
// 'credentials: true' allows your frontend to send and receive Cookies (important for your refresh token).
app.use(cors({ origin: true, credentials: true }));

// 3. express.json: The built-in body parser.
// It takes the raw JSON string from a request and turns it into a JavaScript object in 'req.body'.
app.use(express.json());

// 4. cookieParser: Parses the 'Cookie' header.
// It populates 'req.cookies', which your AuthController uses to find the refresh token.
app.use(cookieParser());

// 5. morgan('dev'): A logger.
// It prints every request to your console (e.g., "GET /projects 200 15ms") so you can debug easily.
app.use(morgan('dev'));

// 6. swaggerUi: Serves the interactive API documentation.
// Accessible at /docs, allowing you to test endpoints directly in the browser.
const swaggerSpec = swaggerJSDoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 7. Route Handlers: Mounting your modular routes.
app.use('/auth', authRoutes);
app.use('/projects', projectRoutes);
app.use(issueRoutes);
app.use(activityRoutes);
app.use('/attachments', attachmentRoutes);

// 8. errorMiddleware: The LAST piece of the puzzle.
// Because it has 4 arguments (err, req, res, next), Express knows this is the global error handler.
// Any error thrown in your services or controllers ends up here.
app.use(errorMiddleware);
