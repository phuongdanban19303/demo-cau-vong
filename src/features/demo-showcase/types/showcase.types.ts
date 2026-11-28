export type DemoScenarioId =
  'scenario-a-humming' | 'scenario-b-vacuum' | 'scenario-c-echolalia' | 'scenario-now-next-tv-bath';

export interface DemoScenarioDefinition {
  id: DemoScenarioId;
  badgeLabel: string;
  title: string;
  roleFocus: 'Trẻ & Bố mẹ' | 'Bố mẹ & Ông bà' | 'Bố mẹ';
  summary: string;
  walkthroughSteps: string[];
}
