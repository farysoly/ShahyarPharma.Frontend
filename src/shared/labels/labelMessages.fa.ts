import { referenceLabelMessagesFa } from './labelMessages.reference.fa';
import { workflowLabelMessagesFa } from './labelMessages.workflow.fa';

/** Central Persian labels for seed/workflow codes (`kind.code`). Source: DbMigrator seed/restore + platform lookup seed. */
export const labelMessagesFa: Readonly<Record<string, string>> = {
  ...workflowLabelMessagesFa,
  ...referenceLabelMessagesFa,
};
