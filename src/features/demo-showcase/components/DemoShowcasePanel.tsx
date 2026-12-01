import { PlayCircle, RotateCcw, Sparkles } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { DEMO_SCENARIOS } from '../data/demoScenarios.data';
import type { DemoScenarioId } from '../types/showcase.types';

export interface DemoShowcasePanelProps {
  activeScenarioId: DemoScenarioId | null;
  onStartScenario: (scenarioId: DemoScenarioId) => void;
  onExitScenario?: () => void;
}

export function DemoShowcasePanel({
  activeScenarioId,
  onStartScenario,
  onExitScenario,
}: DemoShowcasePanelProps) {
  const activeScenario = DEMO_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null;

  return (
    <Card className="demo-showcase-card">
      <div className="progress-card-head">
        <div>
          <Badge tone="warning">
            <Sparkles size={14} aria-hidden="true" />
            Kịch bản trình diễn (Dữ liệu minh họa)
          </Badge>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 800, marginTop: '0.35rem' }}>
            Chạy thử 3 tình huống gia đình &amp; luồng Xem tivi → Đi tắm
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Dữ liệu minh họa chạy tách riêng, không ghi đè dữ liệu thật của gia đình.
          </p>
        </div>
        {activeScenario && onExitScenario ? (
          <Button variant="secondary" onClick={onExitScenario}>
            <RotateCcw size={14} aria-hidden="true" />
            Thoát dữ liệu minh họa
          </Button>
        ) : null}
      </div>

      {activeScenario ? (
        <div className="demo-showcase-active-box" role="status">
          <strong>Đang trình diễn: {activeScenario.title} (Dữ liệu minh họa)</strong>
          <p style={{ fontSize: '0.82rem' }}>{activeScenario.summary}</p>
          <ol className="symptom-list" style={{ fontSize: '0.8rem' }}>
            {activeScenario.walkthroughSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="demo-showcase-grid">
        {DEMO_SCENARIOS.map((scenario) => {
          const isCurrent = activeScenarioId === scenario.id;
          return (
            <div key={scenario.id} className="demo-showcase-item">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '0.4rem',
                  flexWrap: 'wrap',
                }}
              >
                <Badge tone={isCurrent ? 'info' : 'neutral'}>{scenario.badgeLabel}</Badge>
                <span
                  style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)' }}
                >
                  Vai: {scenario.roleFocus}
                </span>
              </div>
              <strong style={{ fontSize: '0.92rem' }}>{scenario.title}</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {scenario.summary}
              </p>
              <Button
                variant={isCurrent ? 'primary' : 'secondary'}
                onClick={() => onStartScenario(scenario.id)}
              >
                <PlayCircle size={15} aria-hidden="true" />
                {isCurrent ? 'Nạp lại ví dụ này' : 'Mở dữ liệu minh họa'}
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
