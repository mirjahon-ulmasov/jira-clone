import { Options } from 'swagger-jsdoc';

export const swaggerOptions: Options = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'Project Management API',
            version: '1.0.0',
            description: 'Project Management Backend API',
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Local development',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },

    apis: ['./src/modules/**/*.routes.ts', './src/modules/**/*.controller.ts'],
};
