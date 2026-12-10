import { z } from 'zod';

import { REQUIRED } from '../../formText';

export const specFormSchema = z.object({
  itemId: z.string().trim().min(1, REQUIRED),
});

export type SpecForm = z.infer<typeof specFormSchema>;
