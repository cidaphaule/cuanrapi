import { MODULES_PART_1 } from './businessModulesPart1';
import { MODULES_PART_2 } from './businessModulesPart2';
import type { BusinessModule } from '../types';

export const BUSINESS_MODULES: BusinessModule[] = [...MODULES_PART_1, ...MODULES_PART_2];
