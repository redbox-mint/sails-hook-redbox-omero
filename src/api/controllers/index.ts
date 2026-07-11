import type { OmeroController as OmeroControllerExports } from './OmeroController';
export type HookRedboxControllers = { OmeroController: OmeroControllerExports };
const cache: Partial<HookRedboxControllers> = {};
export const ControllerExports = { get OmeroController(): OmeroControllerExports { return cache.OmeroController ??= require('./OmeroController') as OmeroControllerExports; } };
