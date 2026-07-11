import { Data } from 'effect';

export class OmeroConfigError extends Data.TaggedError('OmeroConfigError')<{ reason: string }> {}
export class OmeroHttpError extends Data.TaggedError('OmeroHttpError')<{
  action: string; statusCode?: number; responseBody?: unknown; cause?: unknown;
}> {}
export class OmeroTimeoutError extends Data.TaggedError('OmeroTimeoutError')<{ action: string; timeoutMs: number }> {}
export class OmeroDataError extends Data.TaggedError('OmeroDataError')<{ action: string; reason: string; cause?: unknown }> {}
export type OmeroError = OmeroConfigError | OmeroHttpError | OmeroTimeoutError | OmeroDataError;
export const errorMessage = (error: unknown): string => {
  if (error instanceof OmeroConfigError) return error.reason;
  if (error instanceof OmeroTimeoutError) return `OMERO ${error.action} timed out after ${error.timeoutMs}ms.`;
  if (error instanceof OmeroHttpError) return error.statusCode == null
    ? `OMERO ${error.action} request failed.` : `OMERO ${error.action} request failed with status ${error.statusCode}.`;
  if (error instanceof OmeroDataError) return error.reason;
  return error instanceof Error ? error.message : String(error);
};
