import type { OmeroService as OmeroServiceExports } from './OmeroService';
export type HookRedboxServices = { OmeroService: OmeroServiceExports };
const cache: Partial<HookRedboxServices> = {};
export const ServiceExports = { get OmeroService(): OmeroServiceExports { return cache.OmeroService ??= require('./OmeroService') as OmeroServiceExports; } };
