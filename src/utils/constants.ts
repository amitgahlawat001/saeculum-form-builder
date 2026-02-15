import { QuestionType, ItemType, ActionType } from '../types';

export const QUESTION_TYPES = QuestionType;
export const ITEM_TYPES = ItemType;
export const ACTION_TYPES = ActionType;

export const generateId = (): string => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
