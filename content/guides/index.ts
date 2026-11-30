import type { Guide } from '@/lib/guides';
import fullStack from './full-stack-developer-roadmap';
import tcsNqt from './tcs-nqt-exam-pattern';
import awsCloudPractitioner from './aws-cloud-practitioner-roadmap';
import dsa from './dsa-from-scratch';
import java from './java-developer-roadmap';
import dataAnalyst from './data-analyst-roadmap';
import infosys from './infosys-exam-pattern';
import wipro from './wipro-elite-nth-exam-pattern';
import accenture from './accenture-exam-pattern';
import azure from './azure-az-900-roadmap';
import googleCloud from './google-cloud-digital-leader-roadmap';
import sql from './sql-from-scratch';
import aptitude from './quantitative-aptitude-guide';
import interview from './interview-preparation-guide';
import aiml from './ai-ml-engineer-roadmap';

// Every published guide. Order here = order in "Featured" and the default list.
export const guides: Guide[] = [
  fullStack, tcsNqt, awsCloudPractitioner, dsa, java, dataAnalyst, infosys, wipro, accenture,
  azure, googleCloud, sql, aptitude, interview, aiml,
];

export function getGuide(slug: string) {
  return guides.find(g => g.slug === slug);
}
