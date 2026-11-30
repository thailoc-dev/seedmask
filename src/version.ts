// package.json sits one level above both src/ (dev) and dist/ (published).
import pkg from '../package.json' with { type: 'json' }

export const version: string = pkg.version
