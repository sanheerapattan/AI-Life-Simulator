import { jsPDF } from 'jspdf';
import type { SimulationResult } from '../types';

export function exportSimulationPdf(sim: SimulationResult, userName = 'Explorer'): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 50;

  const ensureSpace = (needed = 60) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 48) {
      doc.addPage();
      y = 50;
    }
  };

  const addHeading = (title: string) => {
    ensureSpace(40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(88, 28, 135);
    doc.text(title, margin, y);
    y += 18;
  };

  const addBody = (text: string, size = 10, color: [number, number, number] = [35, 35, 45]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 14;
    }
    y += 4;
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(25, 16, 48);
  doc.text('AI Life Simulator — Simulation Report', margin, y);
  y += 22;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(95, 95, 110);
  doc.text(
    `Prepared for ${userName}  ·  Decision: ${sim.decision}  ·  Horizon: ${sim.horizonYears} Years`,
    margin,
    y
  );
  y += 24;

  // Scores Summary
  addHeading('1. Baseline Readiness & Compatibility');
  addBody(
    `Career Readiness Score: ${sim.readinessScore}/100  |  Skill Compatibility: ${sim.skillCompatibilityScore}/100  |  Current Skill Score: ${sim.currentSkillScore}/100  |  Projected Skill Score: ${sim.projectedSkillScore}/100`
  );
  addBody(`Stage Assessment: ${sim.experienceLevelLabel}`);
  addBody(`Required Skills: ${sim.skillsRequired.join(', ')}`);
  addBody(`Skills to Bridge: ${sim.additionalSkillsNeeded.join(', ') || 'Core foundations already aligned'}`);

  // Timeline
  addHeading('2. Horizon Summaries');
  addBody(`Short-Term: ${sim.shortTermSummary}`);
  addBody(`Medium-Term: ${sim.mediumTermSummary}`);
  addBody(`Long-Term: ${sim.longTermSummary}`);

  // Yearly Progression
  addHeading('3. Year-by-Year Illustrative Progression');
  for (const pt of sim.yearlyProgression) {
    addBody(
      `${pt.label}: Skill ${pt.skillScore}/100 · Readiness ${pt.readinessScore}/100 · Baseline Est. $${pt.realisticSalaryUsd.toLocaleString()}/yr · ${pt.milestone}`
    );
  }

  // Three Scenarios
  addHeading('4. Alternative Future Scenarios (Hypothetical)');
  for (const sc of sim.scenarios) {
    ensureSpace(70);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(45, 25, 85);
    doc.text(
      `${sc.type} Future (Score ${sc.learningProgressScore}/100 · Est. $${sc.salaryRangeMinUsd.toLocaleString()}–$${sc.salaryRangeMaxUsd.toLocaleString()}/yr)`,
      margin,
      y
    );
    y += 15;
    addBody(sc.careerSituation);
    addBody(`Next Steps: ${sc.recommendedNextSteps.join(' | ')}`, 9, [70, 70, 85]);
  }

  // Recommendations
  addHeading('5. Personalized Recommendations');
  sim.recommendations.forEach((rec, i) => addBody(`${i + 1}. ${rec}`));

  if (sim.aiSynthesis) {
    addHeading('6. AI Narrative Synthesis');
    addBody(sim.aiSynthesis);
  }

  // Disclaimer
  ensureSpace(50);
  doc.setDrawColor(210, 200, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 14;
  addBody(`Methodology & Disclaimer: ${sim.methodologyNote}`, 8.5, [100, 100, 115]);

  const safeSlug = sim.decision.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
  doc.save(`ai-life-simulator-${safeSlug}-${sim.horizonYears}y.pdf`);
}
