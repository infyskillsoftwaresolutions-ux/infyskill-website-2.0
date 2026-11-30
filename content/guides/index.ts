import type { Guide } from '@/lib/guides';
import fullStack from './full-stack-developer-roadmap';
import tcsNqt from './tcs-nqt-exam-pattern';
import awsCloudPractitioner from './aws-cloud-practitioner-roadmap';
import dsa from './dsa-from-scratch';
import java from './java-developer-roadmap';
import dataAnalyst from './data-analyst-roadmap';

// Every published guide. Order here = order in "Featured" and the default list.
export const guides: Guide[] = [fullStack, tcsNqt, awsCloudPractitioner, dsa, java, dataAnalyst];

export function getGuide(slug: string) {
  return guides.find(g => g.slug === slug);
}
