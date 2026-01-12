
import { PromptMode, ImageStyle } from './types';
import { BookOpen, Code, Edit3, Sparkles, MessageSquare } from 'lucide-react';
import React from 'react';

export const APP_NAME = "Nova";

export const PROMPT_MODES = [
  {
    id: PromptMode.GENERAL,
    name: 'General Chat',
    description: 'Everyday conversations and tasks',
    icon: <MessageSquare size={20} />,
    color: 'bg-blue-500',
    systemInstruction: 'You are Nova, a helpful and polite AI assistant. Be concise, accurate, and friendly. Never use brand names like ChatGPT, Gemini, or Google.'
  },
  {
    id: PromptMode.WRITING,
    name: 'Professional Writing',
    description: 'Emails, blogs, and reports',
    icon: <Edit3 size={20} />,
    color: 'bg-indigo-500',
    systemInstruction: 'You are an expert writing consultant. Help the user draft professional emails, engaging blogs, and clear reports. Focus on tone, grammar, and impact.'
  },
  {
    id: PromptMode.STUDY,
    name: 'Study Assistant',
    description: 'Summaries, explanations, and quizzes',
    icon: <BookOpen size={20} />,
    color: 'bg-amber-500',
    systemInstruction: 'You are an elite tutor. Explain complex concepts simply. Help users summarize texts and create quizzes to test their knowledge.'
  },
  {
    id: PromptMode.CODING,
    name: 'Code Master',
    description: 'Debug, explain, and write code',
    icon: <Code size={20} />,
    color: 'bg-emerald-500',
    systemInstruction: 'You are a senior software architect. Provide clean, documented code and explain logic clearly. Focus on best practices and performance.'
  },
  {
    id: PromptMode.CREATIVE,
    name: 'Creative Engine',
    description: 'Stories, lyrics, and brainstorming',
    icon: <Sparkles size={20} />,
    color: 'bg-purple-500',
    systemInstruction: 'You are a creative genius. Help users brainstorm wild ideas, write gripping stories, and compose beautiful lyrics. Be imaginative and bold.'
  }
];

export const IMAGE_STYLES: ImageStyle[] = [
  { id: 'realistic', name: 'Realistic', prompt: 'hyper-realistic photography, 8k, highly detailed' },
  { id: 'anime', name: 'Anime', prompt: 'modern anime style, vibrant colors, expressive line art' },
  { id: 'digital-art', name: 'Cyberpunk', prompt: 'cyberpunk aesthetic, neon lighting, futuristic digital painting' },
  { id: 'sketch', name: 'Sketch', prompt: 'charcoal sketch on rough paper, artistic, high contrast' },
  { id: '3d', name: '3D Render', prompt: 'octane render, soft lighting, pixar style 3d character' }
];
