import * as z from 'zod';

export const permissionSchema = z.object({
    name: z.string(),
});

export type PermissionSchema = z.infer<typeof permissionSchema>;