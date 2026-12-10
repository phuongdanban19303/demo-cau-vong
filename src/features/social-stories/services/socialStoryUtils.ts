import type { SocialStory, SocialStoryFilter } from '../types/socialStory.types';

export function formatStoryText(template: string, childName?: string): string {
  const safeName = childName?.trim() || 'Con';
  return template.replace(/\{childName\}/g, safeName);
}

export function filterSocialStories(
  stories: SocialStory[],
  filter: SocialStoryFilter
): SocialStory[] {
  if (filter === 'all') {
    return stories;
  }
  return stories.filter((story) => story.category === filter);
}

export function markSocialStoryCompleted(completedIds: string[], storyId: string): string[] {
  if (completedIds.includes(storyId)) {
    return completedIds;
  }
  return [...completedIds, storyId];
}
