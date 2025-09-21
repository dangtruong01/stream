import { z } from 'zod';

export const livestreamSchema = z.object({
  streamOption: z.enum(['shareScreen', 'camera'], {
    required_error: 'Please select a stream option',
  }),
  screenWindow: z.string().optional(),
  microphone: z.string().optional(),
  camera: z.string().optional(),
  streamTitle: z.string().min(1, 'Stream title is required'),
  streamTime: z.string().min(1, 'Stream time is required'),
  category: z.string().min(1, 'Category is required'),
  rule: z.string().optional(),
  about: z.string().optional(),
  externalLinks: z
    .array(
      z.object({
        title: z.string().min(1, 'Link title is required'),
        url: z.string().url('Invalid URL').min(1, 'URL is required'),
      }),
    )
    .optional(),
});
export type LivestreamFormData = z.infer<typeof livestreamSchema>;
